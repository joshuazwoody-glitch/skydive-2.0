# Phase 1 — standalone desktop foundation

## Implemented in the initial pass

- Tauri 2 desktop shell with React/TypeScript interface.
- Rust-native screenshot capture of the first detected display.
- OpenAI-compatible local vision model connection restricted to loopback HTTP.
- One-step structured planner output.
- Three action types: click, type text and scroll.
- Backend validation for screen bounds, text length and scroll bounds.
- Rust-owned, one-use approval IDs.
- Explicit Reject and Emergency Stop controls.
- Fresh screenshot after successful execution.
- Bounded in-memory activity log.
- Rust unit tests for action validation, loopback endpoint checks and JSON response extraction.
- Windows scripts for setup, start, doctor and tests.

## Not yet implemented

- Windows UI Automation accessibility tree / semantic control selection.
- Multiple monitor selection and coordinate normalization.
- Keyboard shortcuts, drag/drop or clipboard.
- Streaming frame updates or continuous fast action loop.
- Voice capture or offline speech recognition.
- Persistent task memory or audit storage.
- Multiple concurrent agents and per-window queues.
- MCP server.
- Rollback or undo.
- Installer signing and release pipeline hardening.

## Verification needed

A Windows GitHub Actions run must confirm:
- npm dependencies install and TypeScript builds.
- Rust dependencies compile for Windows.
- Rust unit tests pass.
- Tauri creates the NSIS installer.

A real Windows machine must then verify display capture, local vision inference, the approval UI, each input type, rejection, emergency stop and application restart. Do not describe Phase 1 as complete until these checks pass.
