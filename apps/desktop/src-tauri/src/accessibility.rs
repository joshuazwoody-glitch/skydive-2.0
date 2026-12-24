use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct UiNode {
    pub control_type: String,
    pub name: Option<String>,
    pub automation_id: Option<String>,
    pub enabled: bool,
    pub keyboard_focusable: bool,
    pub is_password: bool,
    pub offscreen: bool,
    pub depth: usize,
    pub bounds: Option<UiBounds>,
}

#[derive(Debug, Clone, Serialize)]
pub struct UiBounds {
    pub left: i32,
    pub top: i32,
    pub right: i32,
    pub bottom: i32,
}

#[derive(Debug, Clone, Serialize)]
pub struct AccessibilitySnapshot {
    pub window_title: String,
    pub nodes: Vec<UiNode>,
    pub truncated: bool,
    pub captured_at_ms: u128,
}

#[cfg(target_os = "windows")]
pub fn inspect_active_window() -> Result<AccessibilitySnapshot, String> {
    use windows::{
        Win32::{
            System::Com::{
                CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_INPROC_SERVER,
                COINIT_MULTITHREADED,
            },
            UI::{
                Accessibility::{
                    CUIAutomation, IUIAutomation, IUIAutomationCondition,
                    IUIAutomationElement, TreeScope_Children,
                },
                WindowsAndMessaging::GetForegroundWindow,
            },
        },
    };
    use std::time::{SystemTime, UNIX_EPOCH};

    unsafe {
        let initialized = CoInitializeEx(None, COINIT_MULTITHREADED).is_ok();
        let result = (|| {
            let automation: IUIAutomation = CoCreateInstance(
                &CUIAutomation,
                None,
                CLSCTX_INPROC_SERVER,
            )
            .map_err(|e| format!("Could not initialize Windows UI Automation: {e}"))?;
            let hwnd = GetForegroundWindow();
            if hwnd.0.is_null() {
                return Err("There is no foreground window to inspect.".to_string());
            }
            let root = automation
                .ElementFromHandle(hwnd)
                .map_err(|e| format!("Could not inspect the foreground window: {e}"))?;
            let condition: IUIAutomationCondition = automation
                .CreateTrueCondition()
                .map_err(|e| format!("Could not create an accessibility query: {e}"))?;
            let title = root
                .CurrentName()
                .map(|s| s.to_string())
                .unwrap_or_default();
            let mut nodes = Vec::new();
            let mut truncated = false;
            walk_element(&root, &condition, 0, &mut nodes, &mut truncated)?;
            let captured_at_ms = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap_or_default()
                .as_millis();
            Ok(AccessibilitySnapshot {
                window_title: title,
                nodes,
                truncated,
                captured_at_ms,
            })
        })();
        if initialized {
            CoUninitialize();
        }
        result
    }
}

#[cfg(target_os = "windows")]
unsafe fn walk_element(
    element: &windows::Win32::UI::Accessibility::IUIAutomationElement,
    condition: &windows::Win32::UI::Accessibility::IUIAutomationCondition,
    depth: usize,
    nodes: &mut Vec<UiNode>,
    truncated: &mut bool,
) -> Result<(), String> {
    use windows::Win32::UI::Accessibility::TreeScope_Children;

    const MAX_DEPTH: usize = 5;
    const MAX_NODES: usize = 250;
    const MAX_CHILDREN_PER_NODE: i32 = 60;

    if nodes.len() >= MAX_NODES {
        *truncated = true;
        return Ok(());
    }

    let control_type = element
        .CurrentLocalizedControlType()
        .map(|s| s.to_string())
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|_| "control".to_string());
    let is_password = element
        .CurrentIsPassword()
        .map(|v| v.as_bool())
        .unwrap_or(false);
    let name = if is_password {
        None
    } else {
        element
            .CurrentName()
            .map(|s| s.to_string())
            .ok()
            .filter(|s| !s.trim().is_empty())
    };
    let automation_id = element
        .CurrentAutomationId()
        .map(|s| s.to_string())
        .ok()
        .filter(|s| !s.trim().is_empty());
    let enabled = element
        .CurrentIsEnabled()
        .map(|v| v.as_bool())
        .unwrap_or(false);
    let keyboard_focusable = element
        .CurrentIsKeyboardFocusable()
        .map(|v| v.as_bool())
        .unwrap_or(false);
    let offscreen = element
        .CurrentIsOffscreen()
        .map(|v| v.as_bool())
        .unwrap_or(false);
    let bounds = element.CurrentBoundingRectangle().ok().and_then(|r| {
        (r.right > r.left && r.bottom > r.top).then_some(UiBounds {
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
        })
    });

    nodes.push(UiNode {
        control_type,
        name,
        automation_id,
        enabled,
        keyboard_focusable,
        is_password,
        offscreen,
        depth,
        bounds,
    });

    if depth >= MAX_DEPTH || nodes.len() >= MAX_NODES {
        *truncated |= depth >= MAX_DEPTH;
        return Ok(());
    }

    let children = match element.FindAll(TreeScope_Children, condition) {
        Ok(children) => children,
        Err(_) => return Ok(()),
    };
    let length = children.Length().unwrap_or(0);
    let count = length.min(MAX_CHILDREN_PER_NODE);
    if length > count {
        *truncated = true;
    }
    for index in 0..count {
        if nodes.len() >= MAX_NODES {
            *truncated = true;
            break;
        }
        if let Ok(child) = children.GetElement(index) {
            walk_element(&child, condition, depth + 1, nodes, truncated)?;
        }
    }
    Ok(())
}

#[cfg(not(target_os = "windows"))]
pub fn inspect_active_window() -> Result<AccessibilitySnapshot, String> {
    Err("Windows UI Automation is available only on Windows.".to_string())
}
