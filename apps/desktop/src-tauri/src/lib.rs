use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use enigo::{Axis, Button, Coordinate, Direction, Enigo, Keyboard, Mouse, Settings};
use reqwest::Client;
use screenshots::Screen;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::{HashMap, VecDeque},
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::State;
use url::Url;
use uuid::Uuid;

const MAX_TASK_CHARS: usize = 1_500;
const MAX_TYPED_CHARS: usize = 1_000;
const MAX_AUDIT_ENTRIES: usize = 100;

#[derive(Default)]
struct RuntimeState {
    pending: Mutex<HashMap<String, ActionProposal>>,
    audit: Mutex<VecDeque<AuditEntry>>,
    stopped: AtomicBool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
enum ActionProposal {
    Click { x: i32, y: i32, reason: String },
    TypeText { text: String, reason: String },
    Scroll { delta: i32, reason: String },
}

#[derive(Debug, Clone, Serialize)]
struct PendingProposal {
    proposal_id: String,
    action: ActionProposal,
}

#[derive(Debug, Clone, Serialize)]
struct ScreenFrame {
    width: u32,
    height: u32,
    data_url: String,
    captured_at_ms: u128,
}

#[derive(Debug, Serialize)]
#[serde(tag = "status", rename_all = "snake_case")]
enum PlanResponse {
    Action { proposal: PendingProposal, screen: ScreenFrame },
    Done { summary: String, screen: ScreenFrame },
}

#[derive(Debug, Clone, Serialize)]
struct AuditEntry {
    timestamp_ms: u128,
    action: String,
    detail: String,
    outcome: String,
}

#[derive(Debug, Serialize)]
struct ActionExecution {
    entry: AuditEntry,
    screen: ScreenFrame,
}

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis()
}

fn record(state: &RuntimeState, action: &str, detail: &str, outcome: &str) {
    if let Ok(mut entries) = state.audit.lock() {
        entries.push_front(AuditEntry {
            timestamp_ms: now_ms(),
            action: action.to_string(),
            detail: detail.to_string(),
            outcome: outcome.to_string(),
        });
        while entries.len() > MAX_AUDIT_ENTRIES {
            entries.pop_back();
        }
    }
}

fn capture_frame() -> Result<ScreenFrame, String> {
    let screens = Screen::all().map_err(|e| format!("Could not enumerate displays: {e}"))?;
    let screen = screens.first().ok_or_else(|| "No display was found.".to_string())?;
    let image = screen
        .capture()
        .map_err(|e| format!("Screen capture failed: {e}"))?;

    let width = image.width();
    let height = image.height();
    let mut png_bytes = Vec::new();
    {
        let mut encoder = png::Encoder::new(&mut png_bytes, width, height);
        encoder.set_color(png::ColorType::Rgba);
        encoder.set_depth(png::BitDepth::Eight);
        let mut writer = encoder
            .write_header()
            .map_err(|e| format!("Could not encode screenshot: {e}"))?;
        writer
            .write_image_data(image.as_raw())
            .map_err(|e| format!("Could not encode screenshot pixels: {e}"))?;
    }

    Ok(ScreenFrame {
        width,
        height,
        data_url: format!("data:image/png;base64,{}", BASE64.encode(png_bytes)),
        captured_at_ms: now_ms(),
    })
}

fn validate_local_endpoint(endpoint: &str) -> Result<String, String> {
    let parsed = Url::parse(endpoint.trim()).map_err(|_| "Enter a valid local model URL.".to_string())?;
    let host = parsed.host_str().unwrap_or_default().to_ascii_lowercase();
    if parsed.scheme() != "http" || !(host == "127.0.0.1" || host == "localhost" || host == "::1" || host == "[::1]") {
        return Err("For Phase 1, the model endpoint must use HTTP on this computer (localhost, 127.0.0.1 or ::1). Screen images are not sent to remote services.".to_string());
    }
    if parsed.port_or_known_default().is_none() {
        return Err("The local model URL must include a valid port.".to_string());
    }
    let base = endpoint.trim().trim_end_matches('/');
    if base.ends_with("/chat/completions") {
        Ok(base.to_string())
    } else {
        Ok(format!("{base}/chat/completions"))
    }
}

fn extract_model_text(value: &Value) -> Result<String, String> {
    let content = value
        .pointer("/choices/0/message/content")
        .ok_or_else(|| "The model response did not contain choices[0].message.content.".to_string())?;
    if let Some(text) = content.as_str() {
        return Ok(text.to_string());
    }
    if let Some(parts) = content.as_array() {
        let combined = parts
            .iter()
            .filter_map(|part| part.get("text").and_then(Value::as_str))
            .collect::<Vec<_>>()
            .join("\n");
        if !combined.is_empty() {
            return Ok(combined);
        }
    }
    Err("The model returned an unsupported message format.".to_string())
}

fn extract_json(text: &str) -> Result<Value, String> {
    let start = text.find('{').ok_or_else(|| "The model did not return a JSON action.".to_string())?;
    let end = text.rfind('}').ok_or_else(|| "The model returned incomplete JSON.".to_string())?;
    if end < start {
        return Err("The model returned malformed JSON.".to_string());
    }
    serde_json::from_str(&text[start..=end])
        .map_err(|e| format!("Could not parse the model's proposed action: {e}"))
}

fn validate_action(action: &ActionProposal, width: u32, height: u32) -> Result<(), String> {
    match action {
        ActionProposal::Click { x, y, reason } => {
            if *x < 0 || *y < 0 || *x as u32 >= width || *y as u32 >= height {
                return Err("The proposed click is outside the captured display.".to_string());
            }
            if reason.trim().is_empty() || reason.len() > 240 {
                return Err("The proposed action needs a short explanation.".to_string());
            }
        }
        ActionProposal::TypeText { text, reason } => {
            if text.is_empty() || text.chars().count() > MAX_TYPED_CHARS {
                return Err(format!("Typed text must contain between 1 and {MAX_TYPED_CHARS} characters."));
            }
            if reason.trim().is_empty() || reason.len() > 240 {
                return Err("The proposed action needs a short explanation.".to_string());
            }
        }
        ActionProposal::Scroll { delta, reason } => {
            if *delta == 0 || delta.unsigned_abs() > 1_000 {
                return Err("Scroll distance must be between 1 and 1,000 units.".to_string());
            }
            if reason.trim().is_empty() || reason.len() > 240 {
                return Err("The proposed action needs a short explanation.".to_string());
            }
        }
    }
    Ok(())
}

#[tauri::command]
fn get_status() -> AppStatus {
    AppStatus {
        app_name: "Skydive 2.0",
        version: env!("CARGO_PKG_VERSION"),
        platform: std::env::consts::OS,
        local_only: true,
        approval_required: true,
        native_desktop_control: true,
    }
}

#[derive(Debug, Serialize)]
struct AppStatus {
    app_name: &'static str,
    version: &'static str,
    platform: &'static str,
    local_only: bool,
    approval_required: bool,
    native_desktop_control: bool,
}

#[tauri::command]
fn capture_screen() -> Result<ScreenFrame, String> {
    capture_frame()
}

#[tauri::command]
async fn plan_next_step(
    task: String,
    endpoint: String,
    model: String,
    state: State<'_, Arc<RuntimeState>>,
) -> Result<PlanResponse, String> {
    let task = task.trim();
    let model = model.trim();
    if task.is_empty() || task.chars().count() > MAX_TASK_CHARS {
        return Err(format!("Task must contain between 1 and {MAX_TASK_CHARS} characters."));
    }
    if model.is_empty() || model.len() > 160 {
        return Err("Enter the exact model name configured in your local model server.".to_string());
    }
    let endpoint = validate_local_endpoint(&endpoint)?;
    state.stopped.store(false, Ordering::SeqCst);
    if let Ok(mut pending) = state.pending.lock() {
        pending.clear();
    }

    let screen = capture_frame()?;
    let system_prompt = format!(
        "You are Skydive 2.0, a supervised desktop assistant. The user asked: {task}\n         You can propose exactly ONE small next UI action based on the screenshot.\n         Allowed actions: click, type_text, scroll. Do not propose shell commands, file deletion,          purchases, payments, sending messages, or credential entry. If the screen is unclear,          the next step is sensitive, or the task is already complete, return a done response and          explain what the user should check.\n         Return ONLY JSON in one of these formats:\n         {{\"status\":\"action\",\"action\":{{\"kind\":\"click\",\"x\":100,\"y\":100,\"reason\":\"short reason\"}}}}\n         {{\"status\":\"action\",\"action\":{{\"kind\":\"type_text\",\"text\":\"visible text\",\"reason\":\"short reason\"}}}}\n         {{\"status\":\"action\",\"action\":{{\"kind\":\"scroll\",\"delta\":400,\"reason\":\"short reason\"}}}}\n         {{\"status\":\"done\",\"summary\":\"short status or question for the user\"}}\n         Coordinates refer to the top-left of the supplied screenshot. Never invent controls that are not visible."
    );
    let payload = json!({
        "model": model,
        "temperature": 0.1,
        "max_tokens": 500,
        "messages": [
            { "role": "system", "content": system_prompt },
            {
                "role": "user",
                "content": [
                    { "type": "text", "text": "Inspect this current screen and propose one next action, or report done." },
                    { "type": "image_url", "image_url": { "url": screen.data_url } }
                ]
            }
        ]
    });

    let client = Client::builder()
        .timeout(Duration::from_secs(90))
        .build()
        .map_err(|e| format!("Could not start the local model client: {e}"))?;
    let response = client
        .post(endpoint)
        .json(&payload)
        .send()
        .await
        .map_err(|e| format!("Could not reach the local model. Check that it is running and supports vision: {e}"))?
        .error_for_status()
        .map_err(|e| format!("The local model server returned an error: {e}"))?;
    let response: Value = response
        .json()
        .await
        .map_err(|e| format!("The local model returned invalid JSON: {e}"))?;
    let text = extract_model_text(&response)?;
    let parsed = extract_json(&text)?;

    match parsed.get("status").and_then(Value::as_str) {
        Some("done") => {
            let summary = parsed
                .get("summary")
                .and_then(Value::as_str)
                .unwrap_or("The model did not identify another safe action.")
                .chars()
                .take(500)
                .collect::<String>();
            Ok(PlanResponse::Done { summary, screen })
        }
        Some("action") => {
            let action_value = parsed.get("action").cloned().ok_or_else(|| "The model omitted its action.".to_string())?;
            let action: ActionProposal = serde_json::from_value(action_value)
                .map_err(|e| format!("The model proposed an unsupported action: {e}"))?;
            validate_action(&action, screen.width, screen.height)?;
            if state.stopped.load(Ordering::SeqCst) {
                return Err("The task was stopped before a proposal could be created.".to_string());
            }
            let proposal = PendingProposal {
                proposal_id: Uuid::new_v4().to_string(),
                action,
            };
            state
                .pending
                .lock()
                .map_err(|_| "The approval queue is unavailable.".to_string())?
                .insert(proposal.proposal_id.clone(), proposal.action.clone());
            Ok(PlanResponse::Action { proposal, screen })
        }
        _ => Err("The model response must contain status=action or status=done.".to_string()),
    }
}

#[tauri::command]
async fn approve_action(
    proposal_id: String,
    state: State<'_, Arc<RuntimeState>>,
) -> Result<ActionExecution, String> {
    let shared_state = Arc::clone(state.inner());
    tauri::async_runtime::spawn_blocking(move || approve_action_blocking(proposal_id, shared_state))
        .await
        .map_err(|e| format!("The desktop action worker failed: {e}"))?
}

fn approve_action_blocking(
    proposal_id: String,
    state: Arc<RuntimeState>,
) -> Result<ActionExecution, String> {
    if state.stopped.load(Ordering::SeqCst) {
        return Err("Emergency stop is active. Start a new task before approving anything.".to_string());
    }
    let action = state
        .pending
        .lock()
        .map_err(|_| "The approval queue is unavailable.".to_string())?
        .remove(&proposal_id)
        .ok_or_else(|| "This approval is expired, cancelled or already used.".to_string())?;

    let before = capture_frame()?;
    validate_action(&action, before.width, before.height)?;
    match execute_action(&action, &state) {
        Ok(()) => {
            let (kind, detail) = action_summary(&action);
            record(&state, kind, &detail, "success");
            let screen = capture_frame()?;
            let entry = state
                .audit
                .lock()
                .map_err(|_| "The audit history is unavailable.".to_string())?
                .front()
                .cloned()
                .ok_or_else(|| "The action completed but its audit entry was unavailable.".to_string())?;
            Ok(ActionExecution { entry, screen })
        }
        Err(error) => {
            record(&state, "action", &error, "error");
            Err(error)
        }
    }
}

#[tauri::command]
fn reject_action(proposal_id: String, state: State<'_, Arc<RuntimeState>>) -> Result<String, String> {
    let removed = state
        .pending
        .lock()
        .map_err(|_| "The approval queue is unavailable.".to_string())?
        .remove(&proposal_id);
    if removed.is_none() {
        return Err("This proposal is expired, cancelled or already used.".to_string());
    }
    record(&state, "rejected", "The user rejected the pending action.", "blocked");
    Ok("Proposal rejected. No desktop input was sent.".to_string())
}

fn action_summary(action: &ActionProposal) -> (&'static str, String) {
    match action {
        ActionProposal::Click { x, y, reason } => ("click", format!("({x}, {y}) — {reason}")),
        ActionProposal::TypeText { text, reason } => {
            let preview = text.chars().take(120).collect::<String>();
            ("type_text", format!("{preview} — {reason}"))
        }
        ActionProposal::Scroll { delta, reason } => ("scroll", format!("{delta} units — {reason}")),
    }
}

fn execute_action(action: &ActionProposal, state: &RuntimeState) -> Result<(), String> {
    if state.stopped.load(Ordering::SeqCst) {
        return Err("Emergency stop was triggered.".to_string());
    }
    let mut enigo = Enigo::new(&Settings::default())
        .map_err(|e| format!("Could not initialize desktop input: {e}"))?;
    match action {
        ActionProposal::Click { x, y, .. } => {
            enigo
                .move_mouse(*x, *y, Coordinate::Abs)
                .map_err(|e| format!("Could not move pointer: {e}"))?;
            if state.stopped.load(Ordering::SeqCst) {
                return Err("Emergency stop was triggered.".to_string());
            }
            enigo
                .button(Button::Left, Direction::Click)
                .map_err(|e| format!("Could not click: {e}"))?;
        }
        ActionProposal::TypeText { text, .. } => {
            for character in text.chars() {
                if state.stopped.load(Ordering::SeqCst) {
                    return Err("Typing was interrupted by emergency stop.".to_string());
                }
                enigo
                    .text(&character.to_string())
                    .map_err(|e| format!("Could not type text: {e}"))?;
            }
        }
        ActionProposal::Scroll { delta, .. } => {
            enigo
                .scroll(*delta, Axis::Vertical)
                .map_err(|e| format!("Could not scroll: {e}"))?;
        }
    }
    Ok(())
}

#[tauri::command]
fn emergency_stop(state: State<'_, Arc<RuntimeState>>) -> Result<String, String> {
    state.stopped.store(true, Ordering::SeqCst);
    state
        .pending
        .lock()
        .map_err(|_| "The approval queue is unavailable.".to_string())?
        .clear();
    record(&state, "emergency_stop", "Pending actions were discarded.", "stopped");
    Ok("Stopped. All pending approvals were discarded.".to_string())
}

#[tauri::command]
fn get_audit_log(state: State<'_, Arc<RuntimeState>>) -> Result<Vec<AuditEntry>, String> {
    let entries = state
        .audit
        .lock()
        .map_err(|_| "The audit history is unavailable.".to_string())?;
    Ok(entries.iter().cloned().collect())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(Arc::new(RuntimeState::default()))
        .invoke_handler(tauri::generate_handler![
            get_status,
            capture_screen,
            plan_next_step,
            approve_action,
            reject_action,
            emergency_stop,
            get_audit_log
        ])
        .run(tauri::generate_context!())
        .expect("error while running Skydive 2.0");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_out_of_bounds_click() {
        let action = ActionProposal::Click {
            x: 1920,
            y: 20,
            reason: "Test".into(),
        };
        assert!(validate_action(&action, 1920, 1080).is_err());
    }

    #[test]
    fn rejects_oversized_text() {
        let action = ActionProposal::TypeText {
            text: "x".repeat(MAX_TYPED_CHARS + 1),
            reason: "Test".into(),
        };
        assert!(validate_action(&action, 1920, 1080).is_err());
    }

    #[test]
    fn accepts_a_valid_scroll() {
        let action = ActionProposal::Scroll {
            delta: 300,
            reason: "Move down the visible list".into(),
        };
        assert!(validate_action(&action, 1920, 1080).is_ok());
    }

    #[test]
    fn remote_model_endpoints_are_rejected() {
        assert!(validate_local_endpoint("https://example.com/v1").is_err());
        assert!(validate_local_endpoint("http://127.0.0.1:1234/v1").is_ok());
    }

    #[test]
    fn model_reply_json_can_be_extracted() {
        let value = extract_json("result: {\"status\":\"done\",\"summary\":\"Finished\"}").unwrap();
        assert_eq!(value["status"], "done");
    }
}
