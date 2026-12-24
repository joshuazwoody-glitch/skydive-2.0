import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type {
  AccessibilitySnapshot,
  ActionExecution,
  AppStatus,
  AuditEntry,
  DisplaySummary,
  MemoryEntry,
  PendingProposal,
  PlanResponse,
  ScreenFrame,
  VoiceModelStatus,
} from "./types";

function isDesktopRuntime() {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function describeAction(action: PendingProposal["action"]) {
  switch (action.kind) {
    case "click":
      return { title: "Click", detail: `Display ${action.display_index + 1} · ${action.x}, ${action.y}`, reason: action.reason };
    case "type_text":
      return { title: "Type text", detail: action.text, reason: action.reason };
    case "scroll":
      return { title: "Scroll", detail: `Display ${action.display_index + 1} · ${action.delta} units`, reason: action.reason };
  }
}

function timeLabel(timestamp: number) {
  return new Date(Number(timestamp)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function App() {
  const desktop = isDesktopRuntime();
  const [status, setStatus] = useState<AppStatus | null>(null);
  const [task, setTask] = useState("");
  const [endpoint, setEndpoint] = useState("http://127.0.0.1:1234/v1");
  const [fastModel, setFastModel] = useState("");
  const [deepModel, setDeepModel] = useState("");
  const [routeMode, setRouteMode] = useState("auto");
  const [includeAccessibility, setIncludeAccessibility] = useState(false);
  const [useMemory, setUseMemory] = useState(false);
  const [displays, setDisplays] = useState<DisplaySummary[]>([]);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [frame, setFrame] = useState<ScreenFrame | null>(null);
  const [pending, setPending] = useState<PendingProposal | null>(null);
  const [history, setHistory] = useState<AuditEntry[]>([]);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [routeLabel, setRouteLabel] = useState("");

  const [streaming, setStreaming] = useState(false);
  const [accessibility, setAccessibility] = useState<AccessibilitySnapshot | null>(null);
  const [accessibilityBusy, setAccessibilityBusy] = useState(false);

  const [voiceStatus, setVoiceStatus] = useState<VoiceModelStatus | null>(null);
  const [voiceBusy, setVoiceBusy] = useState(false);
  const [recording, setRecording] = useState(false);

  const [memoryDraft, setMemoryDraft] = useState("");
  const [memoryQuery, setMemoryQuery] = useState("");
  const [memoryEntries, setMemoryEntries] = useState<MemoryEntry[]>([]);

  const action = useMemo(() => pending ? describeAction(pending.action) : null, [pending]);
  const selectedDisplay = displays.find((display) => display.index === displayIndex);

  useEffect(() => {
    if (!desktop) return;
    let disposed = false;
    let unlistenFrame: (() => void) | undefined;
    let unlistenError: (() => void) | undefined;

    void Promise.all([
      invoke<AppStatus>("get_status"),
      invoke<DisplaySummary[]>("list_displays"),
      invoke<VoiceModelStatus>("get_voice_model_status"),
      invoke<AuditEntry[]>("get_audit_log"),
      invoke<MemoryEntry[]>("search_memory", { query: "" }),
    ]).then(([appStatus, foundDisplays, voice, audit, memories]) => {
      if (disposed) return;
      setStatus(appStatus);
      setDisplays(foundDisplays);
      const primary = foundDisplays.find((display) => display.is_primary) ?? foundDisplays[0];
      if (primary) setDisplayIndex(primary.index);
      setVoiceStatus(voice);
      setHistory(audit);
      setMemoryEntries(memories);
    }).catch((e) => {
      if (!disposed) setError(String(e));
    });

    void listen<ScreenFrame>("screen-frame", (event) => {
      if (!disposed) setFrame(event.payload);
    }).then((unlisten) => {
      if (disposed) unlisten();
      else unlistenFrame = unlisten;
    }).catch((e) => {
      if (!disposed) setError(`Live preview listener failed: ${String(e)}`);
    });

    void listen<string>("screen-stream-error", (event) => {
      if (!disposed) {
        setStreaming(false);
        setError(event.payload);
      }
    }).then((unlisten) => {
      if (disposed) unlisten();
      else unlistenError = unlisten;
    });

    return () => {
      disposed = true;
      unlistenFrame?.();
      unlistenError?.();
    };
  }, [desktop]);

  async function refreshHistory() {
    if (!desktop) return;
    try {
      setHistory(await invoke<AuditEntry[]>("get_audit_log"));
    } catch (e) {
      setError(String(e));
    }
  }

  async function refreshMemory(query = memoryQuery) {
    if (!desktop) return;
    try {
      setMemoryEntries(await invoke<MemoryEntry[]>("search_memory", { query }));
    } catch (e) {
      setError(String(e));
    }
  }

  async function refreshVoiceStatus() {
    if (!desktop) return;
    try {
      setVoiceStatus(await invoke<VoiceModelStatus>("get_voice_model_status"));
    } catch (e) {
      setError(String(e));
    }
  }

  async function capture() {
    if (!desktop) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const next = await invoke<ScreenFrame>("capture_screen", { displayIndex });
      setFrame(next);
      setNotice(`Captured display ${displayIndex + 1}: ${next.width} × ${next.height} locally.`);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  async function plan() {
    if (!desktop) return;
    if (!task.trim() || !fastModel.trim() || !deepModel.trim()) {
      setError("Enter a task and both local model names (they can be the same model).");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("Capturing the selected display and asking your local model for one next step…");
    setPending(null);
    setSummary("");
    try {
      const result = await invoke<PlanResponse>("plan_next_step", {
        task: task.trim(),
        endpoint: endpoint.trim(),
        fastModel: fastModel.trim(),
        deepModel: deepModel.trim(),
        mode: routeMode,
        displayIndex,
        includeAccessibility,
        useMemory,
      });
      setFrame(result.screen);
      setRouteLabel(`${result.route.toUpperCase()} ROUTE · ${result.model}`);
      if (result.status === "action" && result.proposal) {
        setPending(result.proposal);
        setNotice("One action is ready. Nothing has been executed.");
      } else {
        setSummary(result.summary ?? "The model did not request an action.");
        setNotice("The model did not request an action.");
      }
    } catch (e) {
      setError(String(e));
      setNotice("");
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    if (!desktop || !pending) return;
    setBusy(true);
    setError("");
    try {
      const message = await invoke<string>("reject_action", { proposalId: pending.proposal_id });
      setPending(null);
      setNotice(message);
      await refreshHistory();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  async function approve() {
    if (!desktop || !pending) return;
    setBusy(true);
    setError("");
    setNotice("Executing the single action you approved, then checking the same display…");
    try {
      const result = await invoke<ActionExecution>("approve_action", {
        proposalId: pending.proposal_id,
      });
      setFrame(result.screen);
      setPending(null);
      setNotice("Approved action executed. A fresh screen capture is available.");
      await refreshHistory();
    } catch (e) {
      setError(String(e));
      setNotice("");
      setPending(null);
      await refreshHistory();
    } finally {
      setBusy(false);
    }
  }

  async function stop() {
    if (!desktop) return;
    setError("");
    try {
      const message = await invoke<string>("emergency_stop");
      setPending(null);
      setStreaming(false);
      setNotice(message);
      await refreshHistory();
    } catch (e) {
      setError(String(e));
    }
  }

  async function toggleStream() {
    if (!desktop) return;
    setError("");
    try {
      if (streaming) {
        const message = await invoke<string>("stop_screen_stream");
        setStreaming(false);
        setNotice(message);
      } else {
        const message = await invoke<string>("start_screen_stream", { displayIndex });
        setStreaming(true);
        setNotice(message);
      }
    } catch (e) {
      setError(String(e));
      setStreaming(false);
    }
  }

  async function inspectControls() {
    if (!desktop) return;
    setAccessibilityBusy(true);
    setError("");
    try {
      const snapshot = await invoke<AccessibilitySnapshot>("inspect_accessibility");
      setAccessibility(snapshot);
      setNotice(`Found ${snapshot.nodes.length} UI Automation controls in the active window.`);
    } catch (e) {
      setError(String(e));
    } finally {
      setAccessibilityBusy(false);
    }
  }

  async function installVoiceModel() {
    if (!desktop) return;
    setVoiceBusy(true);
    setError("");
    setNotice("Downloading and checksum-verifying the offline English speech model…");
    try {
      const next = await invoke<VoiceModelStatus>("download_voice_model");
      setVoiceStatus(next);
      setNotice("Offline speech model installed and checksum verified.");
    } catch (e) {
      setError(String(e));
      setNotice("");
    } finally {
      setVoiceBusy(false);
    }
  }

  async function recordVoice() {
    if (!desktop || !voiceStatus?.installed || recording || voiceBusy) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Microphone recording is not supported by this WebView.");
      return;
    }
    setVoiceBusy(true);
    setError("");
    let activeStream: MediaStream | null = null;
    let activeAudioContext: AudioContext | null = null;
    try {
      activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(activeStream);
      const chunks: BlobPart[] = [];
      setRecording(true);
      setNotice("Recording for up to 7 seconds. Speak your task, then Skydive will transcribe it offline.");
      const stopped = new Promise<Blob>((resolve, rejectPromise) => {
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        };
        recorder.onerror = () => rejectPromise(new Error("Microphone recording failed."));
        recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
      });
      recorder.start();
      await new Promise((resolve) => window.setTimeout(resolve, 7_000));
      if (recorder.state !== "inactive") recorder.stop();
      const blob = await stopped;
      activeStream.getTracks().forEach((track) => track.stop());
      activeStream = null;
      setRecording(false);

      activeAudioContext = new AudioContext();
      const decoded = await activeAudioContext.decodeAudioData(await blob.arrayBuffer());
      const channel = decoded.getChannelData(0);
      const outputLength = Math.floor(channel.length * 16_000 / decoded.sampleRate);
      const samples = new Float32Array(outputLength);
      for (let i = 0; i < outputLength; i++) {
        const sourcePosition = i * decoded.sampleRate / 16_000;
        const left = Math.floor(sourcePosition);
        const fraction = sourcePosition - left;
        const a = channel[Math.min(left, channel.length - 1)] ?? 0;
        const b = channel[Math.min(left + 1, channel.length - 1)] ?? a;
        samples[i] = a + (b - a) * fraction;
      }
      await activeAudioContext.close();
      activeAudioContext = null;
      const transcript = await invoke<string>("transcribe_audio", { samples: Array.from(samples) });
      if (transcript.trim()) {
        setTask((current) => current ? `${current.trim()} ${transcript.trim()}` : transcript.trim());
        setNotice("Voice transcription complete. Review the text before running the task.");
      } else {
        setNotice("No speech was recognized. Try a shorter recording in a quieter place.");
      }
    } catch (e) {
      setError(String(e));
      setRecording(false);
    } finally {
      activeStream?.getTracks().forEach((track) => track.stop());
      if (activeAudioContext && activeAudioContext.state !== "closed") {
        void activeAudioContext.close().catch(() => undefined);
      }
      setRecording(false);
      setVoiceBusy(false);
    }
  }

  async function saveMemory() {
    if (!desktop || !memoryDraft.trim()) return;
    try {
      await invoke<MemoryEntry>("save_memory", { content: memoryDraft.trim() });
      setMemoryDraft("");
      await refreshMemory("");
      setNotice("Saved to this device's local memory.");
    } catch (e) {
      setError(String(e));
    }
  }

  async function deleteMemory(id: string) {
    if (!desktop) return;
    try {
      await invoke<boolean>("delete_memory", { id });
      await refreshMemory();
    } catch (e) {
      setError(String(e));
    }
  }

  const ready = Boolean(desktop && task.trim() && fastModel.trim() && deepModel.trim() && !busy);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>✳</span></div>
          <div><strong>SKYDIVE</strong><small>DESKTOP AGENT · 2.0</small></div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="nav-item active"><span className="nav-icon">◈</span> Task cockpit <span className="nav-dot" /></div>
        <div className="nav-item"><span className="nav-icon">⌁</span> Live preview <span className="coming">PHASE 2</span></div>
        <div className="nav-item"><span className="nav-icon">◷</span> Local memory <span className="coming">PHASE 2</span></div>
        <div className="nav-item"><span className="nav-icon">♬</span> Offline voice <span className="coming">PHASE 2</span></div>
        <div className="sidebar-spacer" />
        <div className="runtime-card">
          <div className="runtime-heading"><span className="pulse" /> RUNTIME STATUS</div>
          <div className="runtime-line"><span>Desktop bridge</span><b>{desktop ? "Connected" : "Browser preview"}</b></div>
          <div className="runtime-line"><span>Model routing</span><b>Local fast/deep</b></div>
          <div className="runtime-line"><span>Action policy</span><b>Ask every time</b></div>
          <div className="runtime-line"><span>Voice</span><b>{voiceStatus?.installed ? "Offline ready" : "Not installed"}</b></div>
        </div>
        <div className="sidebar-footer">Independent project · Windows-first</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <b>Task cockpit</b></div>
          <div className="topbar-right">
            <span className="local-pill"><span /> LOCAL MODE</span>
            <span className="version">{status ? `v${status.version}` : "v0.1.0"}</span>
          </div>
        </header>

        <section className="welcome">
          <div className="eyebrow">YOUR DESKTOP, WITH YOU IN CONTROL</div>
          <h1>What should we <em>work on?</em></h1>
          <p>Skydive sees the selected display, proposes one next action, and waits for your approval before controlling your computer.</p>
        </section>

        {!desktop && (
          <div className="runtime-warning">
            <b>Desktop runtime not connected.</b>
            <span>This is the UI preview. Launch the Tauri desktop app to enable screen capture, voice, memory and computer control.</span>
          </div>
        )}

        <div className="work-grid">
          <section className="panel task-panel">
            <div className="panel-head">
              <div><span className="step-index">01</span><h2>Task instructions</h2></div>
              <span className="tiny-label">LOCAL TASK</span>
            </div>
            <label className="field-label" htmlFor="task">What do you want Skydive to do?</label>
            <textarea
              id="task"
              value={task}
              maxLength={1500}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Example: Open the settings window and find the display theme option. Don't change it yet."
            />
            <div className="textarea-meta"><span>One action at a time. Review the proposal before approving.</span><span>{task.length}/1500</span></div>
            <div className="voice-row">
              <button className="secondary-button" onClick={recordVoice} disabled={!desktop || !voiceStatus?.installed || voiceBusy}>
                <span>♬</span> {recording ? "Recording…" : voiceBusy ? "Transcribing…" : "Record voice · 7 sec"}
              </button>
              <span className="field-hint">{voiceStatus?.installed ? "Offline English speech recognition" : "Install the small speech model below to enable voice input"}</span>
            </div>

            <div className="section-rule" />
            <div className="panel-head model-head">
              <div><span className="step-index">02</span><h2>Local model routing</h2></div>
              <span className="secure-label">↳ NO CLOUD</span>
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="endpoint">OpenAI-compatible local URL</label>
              <input id="endpoint" value={endpoint} onChange={(e) => setEndpoint(e.target.value)} spellCheck={false} />
            </div>
            <div className="field-row model-names">
              <div className="field-group">
                <label className="field-label" htmlFor="fast-model">Fast model</label>
                <input id="fast-model" value={fastModel} onChange={(e) => setFastModel(e.target.value)} placeholder="Fast vision model" spellCheck={false} />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="deep-model">Deep model</label>
                <input id="deep-model" value={deepModel} onChange={(e) => setDeepModel(e.target.value)} placeholder="Reasoning vision model" spellCheck={false} />
              </div>
            </div>
            <div className="field-group route-mode">
              <label className="field-label" htmlFor="route-mode">Routing strategy</label>
              <select id="route-mode" value={routeMode} onChange={(e) => setRouteMode(e.target.value)}>
                <option value="auto">Auto · choose based on task complexity</option>
                <option value="fast">Fast · low latency</option>
                <option value="deep">Deep · more reasoning</option>
              </select>
            </div>
            <div className="context-options">
              <label className="context-toggle">
                <input
                  type="checkbox"
                  checked={includeAccessibility}
                  onChange={(e) => setIncludeAccessibility(e.target.checked)}
                />
                <span><b>Use Windows control tree</b><small>Attach the read-only active-window control names and bounds to the next plan.</small></span>
              </label>
              <label className="context-toggle">
                <input
                  type="checkbox"
                  checked={useMemory}
                  onChange={(e) => setUseMemory(e.target.checked)}
                />
                <span><b>Use saved local notes</b><small>Include matching notes you explicitly saved on this device.</small></span>
              </label>
            </div>
            <div className="connection-note"><span className="lock">⌑</span> Phase 1/2 only accepts loopback endpoints. Screenshots are sent only to your local model server when you request a plan.</div>
            <div className="action-row">
              <button className="secondary-button" onClick={capture} disabled={!desktop || busy}><span>▣</span> Capture screen</button>
              <button className="primary-button" onClick={plan} disabled={!ready}><span>✧</span> Plan next step <span className="button-arrow">→</span></button>
            </div>
            {routeLabel && <div className="route-chip">{routeLabel}</div>}
            {error && <div className="alert error"><b>Something needs attention</b><span>{error}</span></div>}
            {notice && <div className="alert notice"><span>{notice}</span></div>}
            {summary && <div className="summary-card"><b>Agent update</b><span>{summary}</span></div>}
          </section>

          <section className="panel screen-panel">
            <div className="panel-head">
              <div><span className="step-index">03</span><h2>Screen observation</h2></div>
              <span className={frame ? "tiny-label live" : "tiny-label"}>{frame ? "CAPTURED LOCALLY" : "AWAITING CAPTURE"}</span>
            </div>
            <div className="display-picker">
              <label className="field-label" htmlFor="display">Target display</label>
              <select id="display" value={displayIndex} onChange={(e) => setDisplayIndex(Number(e.target.value))} disabled={!displays.length}>
                {displays.map((display) => (
                  <option key={display.index} value={display.index}>
                    {display.is_primary ? "Primary" : `Display ${display.index + 1}`} · {display.width} × {display.height} · origin {display.x},{display.y}
                  </option>
                ))}
              </select>
            </div>
            <div className="screen-preview">
              {frame ? (
                <img src={frame.data_url} alt={`Local screen capture from display ${frame.display_index + 1}`} />
              ) : (
                <div className="screen-empty">
                  <div className="screen-glyph">▧</div>
                  <b>No screen capture yet</b>
                  <span>Capture once or start live preview. Nothing is captured automatically on launch.</span>
                </div>
              )}
            </div>
            {frame && <div className="screen-meta"><span>Display {frame.display_index + 1} · {frame.width} × {frame.height}</span><span>Captured {timeLabel(Number(frame.captured_at_ms))}</span></div>}
            <div className="screen-footer"><span className="privacy-dot" /> {selectedDisplay ? `Scale ${selectedDisplay.scale_factor.toFixed(1)}× · screen coordinates normalized` : "Local display capture"}</div>
            <div className="action-row stream-row">
              <button className={streaming ? "secondary-button stream-active" : "secondary-button"} onClick={toggleStream} disabled={!desktop || busy}>
                <span>◉</span> {streaming ? "Stop live preview" : "Start live preview"}
              </button>
              <span className="field-hint">{streaming ? "Frames refresh locally every ~0.9s" : "Preview never auto-sends frames to the model"}</span>
            </div>
          </section>
        </div>

        <section className="panel approval-panel">
          <div className="panel-head">
            <div><span className="step-index">04</span><h2>Action approval</h2></div>
            <span className={pending ? "approval-state pending-state" : "approval-state"}>{pending ? "REVIEW REQUIRED" : "NO PENDING ACTION"}</span>
          </div>
          {pending && action ? (
            <div className="approval-content">
              <div className="action-symbol">↗</div>
              <div className="action-copy"><span className="action-type">PROPOSED ACTION · {action.title.toUpperCase()}</span><strong>{action.detail}</strong><p>{action.reason}</p></div>
              <div className="approval-buttons">
                <button className="reject-button" onClick={reject} disabled={busy}>Reject</button>
                <button className="approve-button" onClick={approve} disabled={busy}>Approve &amp; execute <span>→</span></button>
              </div>
            </div>
          ) : (
            <div className="approval-empty"><span>✓</span><div><b>Nothing can act without your approval.</b><p>A model suggestion appears here before any mouse or keyboard input is sent.</p></div></div>
          )}
        </section>

        <section className="panel accessibility-panel">
          <div className="panel-head">
            <div><span className="step-index">05</span><h2>Windows accessibility tree</h2></div>
            <span className="tiny-label">{accessibility ? `${accessibility.nodes.length} CONTROLS` : "NOT INSPECTED"}</span>
          </div>
          <div className="accessibility-toolbar">
            <p>Inspect named buttons, fields and controls in the active window. Password values are never collected.</p>
            <button className="secondary-button" onClick={inspectControls} disabled={!desktop || accessibilityBusy}>
              {accessibilityBusy ? "Inspecting…" : "Inspect active window"}
            </button>
          </div>
          {accessibility && (
            <>
              <div className="accessibility-meta">
                <b>{accessibility.window_title || "Active window"}</b>
                <span>{accessibility.truncated ? "Limited snapshot · more controls may exist" : "Snapshot complete within configured limits"}</span>
              </div>
              <div className="control-list">
                {accessibility.nodes.slice(0, 60).map((node, index) => (
                  <div className="control-row" key={`${node.automation_id ?? node.name ?? node.control_type}-${index}`} style={{ paddingLeft: 10 + node.depth * 13 }}>
                    <span className="control-type">{node.control_type}</span>
                    <b>{node.is_password ? "Password field · value withheld" : node.name || "(unnamed control)"}</b>
                    {node.automation_id && <code>{node.automation_id}</code>}
                    {node.bounds && <span className="control-bounds">{node.bounds.left},{node.bounds.top}–{node.bounds.right},{node.bounds.bottom}</span>}
                    <span className={node.enabled ? "control-enabled" : "control-disabled"}>{node.enabled ? "enabled" : "disabled"}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel memory-panel">
          <div className="panel-head">
            <div><span className="step-index">06</span><h2>Persistent local memory</h2></div>
            <span className="tiny-label">{memoryEntries.length} MATCHES · ON THIS DEVICE</span>
          </div>
          <div className="memory-compose">
            <div className="field-group">
              <label className="field-label" htmlFor="memory-draft">Save a note for future tasks</label>
              <textarea id="memory-draft" className="memory-input" value={memoryDraft} maxLength={4000} onChange={(e) => setMemoryDraft(e.target.value)} placeholder="A preference, project detail, or reminder you choose to store…" />
            </div>
            <button className="secondary-button" onClick={saveMemory} disabled={!desktop || !memoryDraft.trim()}>＋ Save note</button>
          </div>
          <div className="memory-search">
            <input value={memoryQuery} onChange={(e) => setMemoryQuery(e.target.value)} placeholder="Search saved notes…" />
            <button className="secondary-button" onClick={() => refreshMemory(memoryQuery)} disabled={!desktop}>Search</button>
            <button className="reject-button" onClick={() => { setMemoryQuery(""); void refreshMemory(""); }} disabled={!desktop}>Show all</button>
          </div>
          {memoryEntries.length ? (
            <div className="memory-list">
              {memoryEntries.slice(0, 8).map((entry) => (
                <div className="memory-item" key={entry.id}>
                  <span>{entry.content}</span>
                  <time>{new Date(Number(entry.created_at_ms)).toLocaleDateString()}</time>
                  <button className="memory-delete" onClick={() => deleteMemory(entry.id)} aria-label="Delete saved memory">×</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="history-empty">No saved notes matched. Memory is opt-in: Skydive does not automatically save screenshots or task conversations.</div>
          )}
          <div className="memory-privacy">Local JSON store · editable and deletable · no cloud sync in this milestone</div>
        </section>

        <section className="panel voice-panel">
          <div className="panel-head">
            <div><span className="step-index">07</span><h2>Offline voice input</h2></div>
            <span className={voiceStatus?.installed ? "tiny-label live" : "tiny-label"}>{voiceStatus?.installed ? "MODEL INSTALLED" : "OPTIONAL MODEL"}</span>
          </div>
          <div className="voice-status-row">
            <div><b>Whisper tiny.en</b><p>{voiceStatus?.installed ? `Installed · ${(voiceStatus.size_bytes / (1024 * 1024)).toFixed(1)} MiB` : "Approximately 75 MiB · English speech-to-text · runs on this PC"}</p></div>
            <button className="secondary-button" onClick={installVoiceModel} disabled={!desktop || voiceBusy || Boolean(voiceStatus?.installed)}>
              {voiceBusy ? "Working…" : voiceStatus?.installed ? "Installed" : "Download model"}
            </button>
          </div>
          <div className="memory-privacy">Microphone access requires your permission. Audio is transcribed locally and is not retained after the task text is filled in.</div>
        </section>

        <section className="panel history-panel">
          <div className="panel-head">
            <div><span className="step-index">08</span><h2>Recent activity</h2></div>
            <span className="tiny-label">{history.length} EVENTS · IN MEMORY</span>
          </div>
          {history.length ? (
            <div className="history-list">
              {history.slice(0, 6).map((entry, index) => (
                <div className="history-row" key={`${entry.timestamp_ms}-${index}`}>
                  <span className={`history-status ${entry.outcome}`}>{entry.outcome === "success" ? "✓" : entry.outcome === "stopped" ? "Ⅱ" : "!"}</span>
                  <span className="history-kind">{entry.action.replaceAll("_", " ")}</span>
                  <span className="history-detail">{entry.detail}</span>
                  <time>{timeLabel(Number(entry.timestamp_ms))}</time>
                </div>
              ))}
            </div>
          ) : (
            <div className="history-empty">Actions and emergency stops appear here. This activity feed is kept in memory only.</div>
          )}
        </section>

        <footer className="bottom-bar">
          <div><span className="status-light" /> {busy ? "WORKING" : "READY"} <span className="bottom-separator">·</span> Local single-action mode</div>
          <button className="stop-button" onClick={stop} disabled={!desktop}>■ <span>Emergency stop</span></button>
        </footer>
      </main>
    </div>
  );
}
