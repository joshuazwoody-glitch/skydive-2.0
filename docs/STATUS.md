# Project status

Updated: 2026-12-24.

## Active product

The active product is a standalone Tauri 2 + React + Rust application under `apps/desktop`. The former `Valen-Team/open-skydive` submodule is not in the active tree. No upstream desktop-agent application is launched or embedded.

## Phase 1 and Phase 2 source features

- Native desktop shell and React task cockpit.
- Explicit multi-monitor capture and monitor-origin-aware click/scroll coordinates.
- Bounded Windows UI Automation snapshot of the active foreground window.
- Loopback-only local vision model connection.
- Fast/deep model routing with Auto heuristic and manual override.
- Single-action planner, one-use backend approvals, reject and emergency stop.
- Explicit low-rate screen streaming to the local UI.
- Optional Whisper tiny.en offline speech transcription.
- Explicit user-authored persistent local memory with ranked keyword search and delete.
- Windows setup/start/doctor/test scripts and Windows CI.

## Verification status

The initial standalone Phase 1 Windows workflow succeeded at:
https://github.com/joshuazwoody-glitch/skydive-2.0/actions/runs/51600273916

That run verified the earlier standalone shell, initial Rust tests and initial NSIS installer. The accessibility, monitor-targeting, voice, streaming, routing and memory additions described here require a new Windows build and test run. A prior successful installer is not verification of later changes.

## Real-machine checks still needed

- Multi-monitor coordinate behavior, including negative origins, rotated screens and mixed DPI.
- UI Automation snapshots across Win32, Chromium/Electron and UWP apps.
- Microphone permission and offline transcription quality.
- Live-preview flicker and memory/CPU usage.
- Memory persistence across restarts and individual delete behavior.
- Real inference with the user's local fast/deep vision models.

Do not describe the new feature set as fully verified until its follow-up Windows workflow passes and the relevant real-device checks are performed.
