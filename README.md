# Skydive 2.0

**A standalone, local-first Windows desktop agent.** This repository contains the application's own UI, Rust runtime, screen-capture layer, model connection, action contracts and approval system. It does not wrap or include another desktop-agent application as a submodule.

Skydive takes one supervised step at a time:

1. You describe a task.
2. The app captures the screen only when you request it.
3. A vision model running on your own computer proposes one small action.
4. The proposed action is shown to you before execution.
5. You approve or reject it. Approval is one-time and cannot be replayed.
6. The app captures the screen again after execution so you can inspect the result.

Phase 1 supports screen capture and three approval-gated actions: click, type text and scroll. It is a foundation, not a claim that every planned desktop-agent feature is complete.

## Windows setup

Requirements:
- Windows 10/11 x64.
- Node.js 22.12 or newer and npm.
- Stable Rust via rustup, using the MSVC toolchain.
- Microsoft C++ Build Tools / Visual Studio Build Tools with the C++ desktop workload.
- WebView2 Runtime (normally already present on supported Windows installations).

From PowerShell:

```powershell
git clone https://github.com/joshuazwoody-glitch/skydive-2.0.git
cd skydive-2.0
.\scripts\setup.ps1
.\scripts\doctor.ps1
.\scripts\start.ps1
```

Run tests:

```powershell
.\scripts\test.ps1
```

The first native build downloads Rust crates and can take longer than later starts. The scripts do not install Docker, run as Administrator, or require a paid API key.

## Connect a local vision model

Phase 1 uses an OpenAI-compatible local chat-completions endpoint. Examples of local server base URLs include:

- LM Studio: `http://127.0.0.1:1234/v1`
- Ollama's OpenAI-compatible API: `http://127.0.0.1:11434/v1`

Enter the exact model identifier shown by your local server. The model must accept image input; text-only models cannot inspect the screen.

**Privacy boundary:** the Rust runtime rejects non-loopback endpoints. A screenshot is captured on this computer and sent to the local model only when you press **Plan next step**. The app does not contact a hosted AI provider in Phase 1.

## Safety model

- No screen capture on application launch.
- Every suggested action is presented before execution.
- The approval identifier is generated and held by the Rust backend, expires when a new plan or stop occurs, and is consumed exactly once.
- Click coordinates are checked against the captured display size.
- Typed text and scroll amounts have hard limits.
- Emergency stop clears every pending approval and interrupts multi-character typing between characters.
- Only click, type text and scroll are available in this milestone. There is no shell, process-launch, file-deletion, purchase or send-message tool.
- Action history is currently kept in memory; it is not silently written to disk.

Review the actual text and coordinates before approving. The approval screen is a safety boundary, not a guarantee that an action is harmless. Start with a blank test window, do not use private accounts or sensitive documents for initial testing, and do not run the app elevated.

## Phase 1 implementation

| Area | Current implementation |
|---|---|
| Desktop shell | Tauri 2 + React + TypeScript |
| Native runtime | Rust command layer |
| Screen perception | Explicit primary/first-display screenshot capture |
| Local AI | OpenAI-compatible vision endpoint restricted to loopback |
| Action contract | One typed click, text or scroll proposal |
| Approval | Backend-held, single-use proposal IDs |
| Stop control | Clears pending proposals and interrupts typing |
| Verification | Fresh screenshot after an approved action |
| Audit | Bounded in-memory activity history |

Not yet implemented: Windows UI Automation accessibility-tree discovery, multi-display targeting, voice input, continuous streaming, persistent memory, multiple agent sessions, MCP tools and rollback. Those are later milestones, not hidden behind nonfunctional UI controls.

## Repository layout

```text
apps/desktop/
  src/                 React task cockpit
  src-tauri/src/       Native Rust runtime and action gate
  src-tauri/           Tauri configuration and capabilities
  tests/               Frontend smoke checks
crates/                Reserved for future independently testable Rust modules
docs/                  Architecture, security and milestone notes
scripts/               Windows setup, start, doctor and test scripts
.github/workflows/     Windows build and test pipeline
```

## Project and third-party licensing

The project's original source is distributed under the Apache License 2.0 in `LICENSE`. See [LICENSES.md](LICENSES.md) for the repository review, dependency notices and reuse policy. No application source from the reviewed Skydive/desktop-agent repositories has been copied into Phase 1. The unlicensed `Konohamaru04/Computer-Use-Agent` remains design-reference-only.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [SECURITY.md](SECURITY.md), and [docs/PHASE1.md](docs/PHASE1.md).
