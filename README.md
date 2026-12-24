# Skydive 2.0 — free, local-first desktop agent

**This is the desktop-agent project. It is not the unrelated legacy Skydive network-topology analyzer.**

Skydive 2.0 packages a Windows-capable desktop-agent codebase: [Open Skydive by Valen Team](https://github.com/Valen-Team/open-skydive), pinned to a source revision whose upstream CI passed. It can interpret a task, observe a selected screen area, and interact with desktop apps through its approval and takeover controls.

The complete application source is in `app/open-skydive/` as a Git submodule. Clone recursively or run the setup script so the source is present.

## Start on Windows 10/11 x64

Requirements:
- Git for Windows
- Node.js **22.12 or newer**
- npm (included with Node.js)
- Internet access for the first source/dependency download

From PowerShell:

```powershell
git clone --recurse-submodules https://github.com/joshuazwoody-glitch/skydive-2.0.git
cd skydive-2.0
.\scripts\setup.ps1
.\scripts\doctor.ps1
.\scripts\start.ps1
```

Already cloned without submodules? Run `.\scripts\setup.ps1` from the repository root. It initializes the pinned app source and installs its locked npm dependencies.

To run the app again later:

```powershell
.\scripts\start.ps1
```

## Free and local mode

You can use the built-in practice canvas and supported local commands without an API key. For AI vision over your desktop, connect a local vision model through **Ollama** or **LM Studio** in the app's model settings. Use the app's local-model recommendation/check flow rather than assuming a model that works on another PC will fit yours.

For a local-only setup:
1. Choose a local Ollama or LM Studio model that supports images/vision and tool calls.
2. Use **Single** mode and keep hosted/cloud verification and live cloud features off.
3. Do not add a hosted API key. Local speech recognition is bundled with the app release.
4. Keep model downloads and local caches in mind; they take disk space and RAM.

**A text-only model is not automatically a screen-vision model.** The desktop agent needs a model that accepts images. The app's model setup can scan a local service and check image support before you use it.

## Safe first run

- Start with the offline practice canvas before granting desktop permissions.
- Use a blank test window, not a personal inbox, financial account, password manager or private document.
- Keep action approval enabled. Review every action, and use **Esc** to interrupt. The app documents **Esc twice** as the desktop-control exit shortcut.
- Do not leave it unattended to send messages, submit forms, buy things, delete data or make account changes.
- Keep MCP integration disabled unless you deliberately configure it. Some visual MCP functions can send screen images to the configured Valen service; that is not the local-only path.
- Do not run the app elevated as Administrator.

## Commands

| PowerShell command | What it does |
|---|---|
| `.\scripts\setup.ps1` | Initialize the exact app source pin and install dependencies |
| `.\scripts\start.ps1` | Start the desktop app |
| `.\scripts\doctor.ps1` | Show local readiness checks |
| `.\scripts\test.ps1` | Run the app's Node.js unit tests |

Equivalent commands from `app/open-skydive`:
`npm start`, `npm run doctor -- --json`, and `npm test`.

## What this repository pins

- App: [Valen-Team/open-skydive](https://github.com/Valen-Team/open-skydive)
- App source commit: `0cbc23a18377c9a5d6bf93a0c113cb78dff386c5`
- Upstream package version at that pin: `0.6.4`
- Upstream licence: Apache-2.0 (retained in the submodule)
- Root Windows CI: checks out the submodule and runs the upstream Node test suite on Windows.

The original network-observability experiment was preserved on branch `archive/network-observability-2026-12-23`; it is not the active product.

## Known limits

This repository pins and packages an upstream open-source desktop agent; it does not claim to be an independently rewritten or officially affiliated OpenAI product. Some features depend on the permissions and model provider you choose. Windows automation must still be tested on the actual Windows machine and target apps. Local inference speed and capability depend on the installed vision model and available RAM/VRAM.

See:
- [Ecosystem review and selection](docs/ECOSYSTEM_REVIEW.md)
- [Local setup and privacy notes](docs/LOCAL_SETUP.md)
- [Current verification status](docs/STATUS.md)
- [Security notes](SECURITY.md)
