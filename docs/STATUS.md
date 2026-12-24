# Project status

Updated: 2026-12-24.

## Active product

The active product is now a new standalone Tauri 2 + React + Rust application under `apps/desktop`.

The former `app/open-skydive` Git submodule is being removed from the active application tree. The existing archive branch and Git history remain separate references; neither is loaded or launched by the new app.

## Phase 1 implementation

The initial source implementation contains:
- A real desktop shell and local task cockpit.
- Explicit screen capture and local screenshot preview.
- An OpenAI-compatible vision request restricted in Rust to a loopback HTTP endpoint.
- Structured one-action proposals for click, type text and scroll.
- Server-side validation and one-use approvals.
- Reject and emergency-stop pathways.
- Post-action screenshot capture and a bounded in-memory activity history.
- PowerShell setup/start/doctor/test scripts.
- A Windows CI workflow that builds and tests the standalone app.

## Verification state

The initial source files have been written to the repository's Git object database. The branch build has not yet been verified. The first Windows workflow run must confirm:
- npm dependency installation and frontend test/build.
- Rust compilation and unit tests.
- Tauri Windows NSIS bundle creation.

Real desktop interaction must then be checked on a Windows machine with a supported local vision model. Do not call Phase 1 complete or the installer tested until those checks succeed.

## Known unfinished parts

Accessibility-tree discovery, multi-display targeting, keyboard shortcuts and drag/drop, live streaming, voice, persistent memory, multi-agent sessions, MCP and rollback are later milestones.
