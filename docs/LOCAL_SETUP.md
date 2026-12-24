# Windows local setup

## 1. Install prerequisites

Install Git for Windows and Node.js 22.12 or newer. Open a fresh PowerShell window so PATH changes are picked up.

From the project root:

```powershell
.\scripts\setup.ps1
```

This runs:
- `git submodule sync --recursive`
- `git submodule update --init --recursive`
- `npm ci` inside `app/open-skydive`

The first setup downloads the pinned source and dependencies. It does not download a vision model or require an API key.

## 2. Start and check

```powershell
.\scripts\doctor.ps1
.\scripts\start.ps1
```

The doctor output is a readiness report, not proof that every desktop permission or model is configured. Complete the app's own setup and permissions prompts.

## 3. Try the offline demo first

Choose the built-in practice/demo flow. It is local and does not need a cloud model. Only after that works should you test control on a blank browser page.

## 4. Set up local vision

For real screen understanding, install Ollama or LM Studio separately. In Open Skydive choose the local service option, scan the local endpoint, select a vision-capable model and run the app's image-input test.

A text-only model cannot interpret screenshots. Do not assume an existing text-only Ollama model will work as the screen agent's vision model. Model downloads are large and consume disk space; inference consumes RAM/VRAM. Start with the app's model recommendation based on the hardware it detects.

For screen data to remain on the PC, use a local provider in **Single** mode, turn off cloud/hosted verification and avoid live-cloud modes. If the app shows a provider disclosure, read it before sharing any screen area.

## 5. Permissions and safety

Grant only the permissions needed for screen capture and input. Share only the intended window/area where the app supports that option. Do not use elevated Administrator permissions to make automation work.

Keep per-action approvals on. Interrupt with Esc. Never hand the agent an unattended task involving sending, purchases, account changes, private messages, destructive file operations or other consequential activity.

MCP is an optional integration, not necessary to run the desktop app. Keep it off for a simple local setup. The upstream MCP documentation notes that some visual decision/verification tools can send screenshots to a hosted decision endpoint.

## Source and release distinction

The repository's main app is source-pinned as a submodule. The upstream v0.6.4 Windows release EXE is documented as unsigned. This repository does not instruct you to ignore SmartScreen or bypass publisher checks. Build from this pinned source or obtain a later signed release from the upstream maintainers after checking its published hashes and signing status.
