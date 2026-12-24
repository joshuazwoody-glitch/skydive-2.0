# Skydive 2.0 architecture

## Product boundary

The active product is a standalone Tauri desktop app. It does not depend on a Skydive remake as an executable, webview, submodule or runtime service.

## Phase 1/2 data flow

```text
User task + selected display
       |
       v
React task cockpit -- explicit Plan request
       |
       v
Tauri IPC
       |
       +--> temporarily hide Skydive window
       |
       +--> capture selected monitor and its virtual-desktop origin
       |
       +--> optionally inspect active window with UI Automation
       |
       +--> optionally retrieve user-approved local notes
       |
       +--> restore Skydive window
       |
       +--> choose fast/deep local model based on selected route
       |
       +--> POST screen + task + optional context to loopback vision endpoint
       |
       v
Parse one strict action response
       |
       v
Validate action type, reason, display, bounds and length
       |
       v
Store one-use proposal in Rust-only pending map
       |
       v
Render exact proposal for user review
       |
       +--> Reject: discard proposal
       |
       +--> Approve: temporarily hide Skydive, consume ID, revalidate,
                     execute one action, capture same selected monitor,
                     then restore Skydive
```

Optional side paths:

- **Accessibility:** explicit inspect request → hide Skydive → COM UI Automation → bounded active-window tree snapshot → restore Skydive → render names, IDs, types, state and bounds. It is read-only.
- **Live preview:** explicit start → briefly hide the app for each capture → repeated local screenshots → Tauri events → UI preview. No implicit model calls; the window may blink.
- **Voice:** explicit microphone recording → 16 kHz mono samples → local Whisper tiny.en model → task-field text for review.
- **Memory:** explicit user note → local app-data JSON file; ranked keyword search/delete remain local. Planner use is separately opt-in.

## Runtime responsibilities

- `apps/desktop/src`: React task cockpit, screen preview, monitor selector, action approval, UI Automation snapshot, voice and memory UI.
- `apps/desktop/src-tauri/src/lib.rs`: IPC commands, loopback endpoint enforcement, capture, routing, action validation, one-use approvals, window hide/restore, stream lifecycle, voice model download and local memory commands.
- `apps/desktop/src-tauri/src/accessibility.rs`: Windows COM/UI Automation tree discovery, bounded by depth and total elements.
- `apps/desktop/src-tauri/src/voice.rs`: offline Whisper transcription.
- `apps/desktop/src-tauri/src/memory.rs`: local note persistence, ranked keyword search and delete.
- `apps/desktop/src-tauri/tauri.conf.json`: Tauri window, CSP and bundle config.
- `scripts/`: PowerShell setup, startup, diagnostics and tests.

## Deliberate constraints

1. The model endpoint is loopback-only. No cloud provider is exposed.
2. Screen capture is user-requested or part of an explicitly started live preview.
3. Live preview frames are not automatically sent to the model.
4. Skydive temporarily hides its own window so capture and UI Automation can observe the application behind it.
5. The model response is data, not executable code. Only the explicitly defined action enum is deserialized.
6. Only one action is accepted per planner response.
7. Approval IDs exist only inside Rust and are consumed exactly once.
8. There is no shell, process, arbitrary file or general-purpose network tool.
9. Accessibility inspection is read-only and does not invoke UI controls.
10. Memory saves only user-authored notes, not automatic conversation or screen history. Attaching notes to a plan is a separate opt-in.
11. Voice transcription is local after the model is downloaded.

## Future expansion points

A semantic UI action API, streaming model tokens, a richer model router, embeddings-based memory, agent session scheduler, MCP server and durable audit/rollback remain separate future modules. They must preserve the same permission and approval boundary.
