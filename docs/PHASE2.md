# Phase 2 — local intelligence and continuity

## Implemented in source

### Offline speech
- Optional Whisper tiny.en model, downloaded only when requested.
- Download capped at 100 MiB and checked against the published model SHA-1 before installation.
- Microphone recording is user-initiated and limited to seven seconds per capture.
- Audio is converted to 16 kHz mono float samples and transcribed by whisper-rs on a blocking worker.
- Transcript is inserted into the task field for review; it is not automatically submitted or executed.
- Microphone tracks are released when recording ends or fails.

### Streaming
- Explicit start/stop controls for a low-rate screen preview.
- Selected-display screenshots are emitted to the desktop UI about once per second.
- The main window is briefly hidden for each capture so the preview can see the desktop behind Skydive; the preview may visibly blink.
- Preview frames are not automatically forwarded to the vision model. A model request still requires pressing Plan next step.

### Fast/deep model routing
- Two model identifiers can be configured against one loopback endpoint.
- Fast, Deep or Auto mode can be selected.
- Auto uses task length and simple complexity words as an inspectable heuristic.
- The selected route and model name are displayed after a planning request.

### Persistent local memory
- User-authored notes are stored in the Tauri app-data directory.
- Notes can be searched through ranked keyword matching.
- Individual notes can be deleted.
- Notes are attached to a planner request only when the user enables the saved-memory context toggle.
- Screenshots, transcripts and task conversations are not automatically stored.

## Still planned

- Voice activity detection and longer conversational sessions.
- Streaming model tokens and interruptible generation.
- Better fast/deep routing using observed latency and task feedback.
- Embedding-based memory search, categories and retention controls.
- Multiple agent sessions with per-window action queues.
- MCP server and independently permissioned tools.
- A durable audit log with export and retention controls.

## Limitations

The first voice model is English-only. Model download requires a one-time internet connection. Fast/deep Auto routing is a heuristic. Streaming is a low-rate local screenshot preview, not video encoding or remote desktop. Memory search uses lexical overlap, not semantic embeddings. UI Automation is an optional read-only snapshot; it does not yet invoke buttons or other controls.
