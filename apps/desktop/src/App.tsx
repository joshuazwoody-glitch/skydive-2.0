import { useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type {
  ActionExecution,
  AppStatus,
  AuditEntry,
  PendingProposal,
  PlanResponse,
  ScreenFrame,
} from "./types";

function isDesktopRuntime() {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function describeAction(action: PendingProposal["action"]) {
  switch (action.kind) {
    case "click":
      return { title: "Click", detail: `Position ${action.x}, ${action.y}`, reason: action.reason };
    case "type_text":
      return { title: "Type text", detail: action.text, reason: action.reason };
    case "scroll":
      return { title: "Scroll", detail: `${action.delta} units`, reason: action.reason };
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
  const [model, setModel] = useState("");
  const [frame, setFrame] = useState<ScreenFrame | null>(null);
  const [pending, setPending] = useState<PendingProposal | null>(null);
  const [history, setHistory] = useState<AuditEntry[]>([]);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const action = useMemo(() => pending ? describeAction(pending.action) : null, [pending]);

  useEffect(() => {
    if (!desktop) return;
    void invoke<AppStatus>("get_status").then(setStatus).catch((e) => setError(String(e)));
    void refreshHistory();
  }, [desktop]);

  async function refreshHistory() {
    if (!desktop) return;
    try {
      setHistory(await invoke<AuditEntry[]>("get_audit_log"));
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
      const next = await invoke<ScreenFrame>("capture_screen");
      setFrame(next);
      setNotice(`Captured ${next.width} × ${next.height} pixels locally.`);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  async function plan() {
    if (!desktop) return;
    if (!task.trim() || !model.trim()) {
      setError("Enter a task and the exact vision model name from your local model server.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("Capturing the screen and asking your local model for one next step…");
    setPending(null);
    setSummary("");
    try {
      const result = await invoke<PlanResponse>("plan_next_step", {
        task: task.trim(),
        endpoint: endpoint.trim(),
        model: model.trim(),
      });
      setFrame(result.screen);
      if (result.status === "action") {
        setPending(result.proposal);
        setNotice("One action is ready. Nothing has been executed.");
      } else {
        setSummary(result.summary);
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
    setNotice("Executing the single action you approved, then checking the screen…");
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
    setBusy(true);
    setError("");
    try {
      const message = await invoke<string>("emergency_stop");
      setPending(null);
      setNotice(message);
      await refreshHistory();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  const ready = Boolean(desktop && task.trim() && model.trim() && !busy);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span>✳</span></div>
          <div><strong>SKYDIVE</strong><small>DESKTOP AGENT · 2.0</small></div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="nav-item active"><span className="nav-icon">◈</span> Task cockpit <span className="nav-dot" /></div>
        <div className="nav-item muted"><span className="nav-icon">⌘</span> Skills <span className="coming">PHASE 2</span></div>
        <div className="nav-item muted"><span className="nav-icon">◷</span> Memory <span className="coming">PHASE 2</span></div>
        <div className="nav-item muted"><span className="nav-icon">◇</span> Integrations <span className="coming">PHASE 2</span></div>
        <div className="sidebar-spacer" />
        <div className="runtime-card">
          <div className="runtime-heading"><span className="pulse" /> RUNTIME STATUS</div>
          <div className="runtime-line"><span>Desktop bridge</span><b>{desktop ? "Connected" : "Browser preview"}</b></div>
          <div className="runtime-line"><span>Model routing</span><b>Local only</b></div>
          <div className="runtime-line"><span>Action policy</span><b>Ask every time</b></div>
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
          <p>Describe a task. Skydive observes your screen and suggests one next action at a time. You approve every action.</p>
        </section>

        {!desktop && (
          <div className="runtime-warning">
            <b>Desktop runtime not connected.</b>
            <span>This is the UI preview. Launch the Tauri desktop app to enable screen capture and computer control.</span>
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
            <div className="textarea-meta"><span>Be specific. The agent takes one step at a time.</span><span>{task.length}/1500</span></div>

            <div className="section-rule" />
            <div className="panel-head model-head">
              <div><span className="step-index">02</span><h2>Local model connection</h2></div>
              <span className="secure-label">↳ NO CLOUD</span>
            </div>
            <div className="field-row">
              <div className="field-group">
                <label className="field-label" htmlFor="endpoint">OpenAI-compatible local URL</label>
                <input id="endpoint" value={endpoint} onChange={(e) => setEndpoint(e.target.value)} spellCheck={false} />
              </div>
              <div className="field-group model-field">
                <label className="field-label" htmlFor="model">Vision model name</label>
                <input id="model" value={model} onChange={(e) => setModel(e.target.value)} placeholder="Exact local model identifier" spellCheck={false} />
              </div>
            </div>
            <div className="connection-note"><span className="lock">⌑</span> Phase 1 only accepts localhost endpoints. Your screenshot is sent to this local model server, not a remote provider.</div>
            <div className="action-row">
              <button className="secondary-button" onClick={capture} disabled={!desktop || busy}><span>▣</span> Capture screen</button>
              <button className="primary-button" onClick={plan} disabled={!ready}><span>✧</span> Plan next step <span className="button-arrow">→</span></button>
            </div>
            {error && <div className="alert error"><b>Something needs attention</b><span>{error}</span></div>}
            {notice && <div className="alert notice"><span>{notice}</span></div>}
            {summary && <div className="summary-card"><b>Agent update</b><span>{summary}</span></div>}
          </section>

          <section className="panel screen-panel">
            <div className="panel-head">
              <div><span className="step-index">03</span><h2>Screen observation</h2></div>
              <span className={frame ? "tiny-label live" : "tiny-label"}>{frame ? "CAPTURED LOCALLY" : "AWAITING CAPTURE"}</span>
            </div>
            <div className="screen-preview">
              {frame ? (
                <img src={frame.data_url} alt="The latest local screen capture" />
              ) : (
                <div className="screen-empty">
                  <div className="screen-glyph">▧</div>
                  <b>No screen capture yet</b>
                  <span>Press Capture screen when you're ready. Nothing is captured automatically on launch.</span>
                </div>
              )}
            </div>
            {frame && <div className="screen-meta"><span>{frame.width} × {frame.height}</span><span>Captured {timeLabel(Number(frame.captured_at_ms))}</span></div>}
            <div className="screen-footer"><span className="privacy-dot" /> Capture stays in this app until you request a local model step.</div>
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
            <div className="approval-empty"><span>✓</span><div><b>Nothing can act without your approval.</b><p>A model suggestion will appear here before any mouse or keyboard input is sent.</p></div></div>
          )}
        </section>

        <section className="panel history-panel">
          <div className="panel-head">
            <div><span className="step-index">05</span><h2>Recent activity</h2></div>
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
            <div className="history-empty">Actions and emergency stops will appear here. This first milestone keeps history in memory only.</div>
          )}
        </section>

        <footer className="bottom-bar">
          <div><span className="status-light" /> {busy ? "WORKING" : "READY"} <span className="bottom-separator">·</span> Single-action mode</div>
          <button className="stop-button" onClick={stop} disabled={!desktop}>■ <span>Emergency stop</span></button>
        </footer>
      </main>
    </div>
  );
}
