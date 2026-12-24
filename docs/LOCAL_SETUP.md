# Local Windows setup

## Prerequisites

- Windows 10/11 x64.
- Node.js 22.12+ and npm.
- Stable Rust using rustup and the MSVC toolchain.
- Visual Studio Build Tools / C++ desktop workload.
- WebView2 Runtime.

## Install and start

From PowerShell in the repository root:

```powershell
.\scripts\setup.ps1
.\scripts\doctor.ps1
.\scripts\start.ps1
```

The setup script installs npm packages for the standalone Tauri app. The first Tauri run downloads and compiles Rust dependencies. It does not install Docker and does not require a cloud API key.

Run local checks with:

```powershell
.\scripts\test.ps1
```

## Configure local vision

The app expects an OpenAI-compatible local chat-completions endpoint with image input. Common local base URLs:

- LM Studio: `http://127.0.0.1:1234/v1`
- Ollama: `http://127.0.0.1:11434/v1`

Use the exact model name from the local server. The selected model must support images; a text-only model cannot understand screenshots.

Phase 1 enforces loopback-only HTTP in the Rust backend. A screenshot is sent to the local model only when the user presses **Plan next step**.

## First-run safety

Begin with an empty test window. Capture only when ready, inspect every proposed action, and reject anything unclear. Keep approval required. Do not use personal inboxes, private documents, password managers or financial accounts for initial tests. Do not run as Administrator or leave the agent unattended.

The app currently uses the first detected display. Multi-monitor selection and Windows accessibility-tree targeting are not implemented yet.
