# Skydive 2.0

**A standalone, local-first Windows desktop agent.** This repository contains the application's own React interface, Rust runtime, screen capture, Windows accessibility bridge, model router, action approvals and local data store. It does not wrap another desktop-agent application or use one as a submodule.

## What is implemented in the current source

- **Standalone desktop application:** Tauri 2 + React/TypeScript + Rust.
- **Multi-monitor capture:** lists connected displays, lets you pick one, and translates local click coordinates using that monitor's virtual-desktop origin.
- **Windows accessibility discovery:** reads a bounded UI Automation snapshot of the active foreground window, including control names, roles, IDs, enabled/focusable state and bounds. Password values are withheld. The snapshot is read-only.
- **Local vision planning:** OpenAI-compatible chat-completions endpoint restricted in Rust to loopback HTTP.
- **Fast/deep routing:** Auto uses a transparent task-complexity heuristic; Fast and Deep can be selected manually.
- **Supervised desktop actions:** one click, typing or scroll proposal at a time with backend-held one-use approval, reject and emergency stop.
- **Live preview:** explicitly started low-rate screenshot events sent to the local UI; no frame is automatically sent to the model.
- **Offline voice:** optional English Whisper tiny.en model, downloaded only when requested and SHA-1 verified before use.
- **Persistent local memory:** user-authored notes in the app-data folder, searchable and individually deletable. The app does not automatically save screenshots or conversations.

## Windows setup

Requirements:
- Windows 10/11 x64.
- Node.js 22.12 or newer and npm.
- Stable Rust using rustup and the MSVC toolchain.
- Microsoft C++ Build Tools / Visual Studio Build Tools with the C++ desktop workload.
- CMake and LLVM/Clang, including `libclang.dll`.
- WebView2 Runtime (normally already present on supported Windows installations).

Set `LIBCLANG_PATH` to the folder containing `libclang.dll` when it is not installed at `%ProgramFiles%\LLVM\bin`.

From PowerShell:

```powershell
git clone https://github.com/joshuazwoody-glitch/skydive-2.0.git
cd skydive-2.0
.\scripts\setup.ps1
.\scripts\doctor.ps1
.\scripts\start.ps1
```

Run checks with:

```powershell
.\scripts\test.ps1
```

No Docker or paid API key is required. The first native build compiles Rust, Tauri and Whisper's C++ runtime, so it can take longer and use disk space.

## Local vision models

The app uses an OpenAI-compatible local chat-completions endpoint. Common base URLs:
- LM Studio: `http://127.0.0.1:1234/v1`
- Ollama: `http://127.0.0.1:11434/v1`

Configure Fast and Deep vision model identifiers; they can be the same model. The Rust runtime rejects non-loopback endpoints. Screenshots are sent only when you press **Plan next step**.

## Voice, live preview and memory

- **Voice:** download Whisper tiny.en from the Offline voice panel. It is an optional English speech model of about 75 MiB. Press Record voice, speak a short task, then review the transcript in the task box before running it. Audio is transcribed locally and is not saved.
- **Streaming:** start live preview to receive local screenshot events about once per second. The desktop window briefly hides for each frame so the preview sees the app behind Skydive; the window may blink slightly. Frames are not automatically sent to the model.
- **Memory:** save notes explicitly. They are stored in a local `memory.json` file under the Skydive app-data directory. Search and delete notes in the app. Memory is opt-in and is never synced to a cloud service in this milestone.

## Safety model

- No screen or microphone access occurs automatically on launch.
- The app temporarily hides its own window during screen capture and accessibility inspection, then restores it.
- The model may propose only one click, type-text or scroll action at a time.
- Approval IDs are generated and held in Rust, expire when a new plan or stop occurs, and are consumed once.
- Clicks and scrolls are checked against the selected display's dimensions. Coordinates are translated using that monitor's desktop origin.
- Text and scroll amounts have hard limits.
- Emergency stop clears pending approvals, stops preview and interrupts multi-character typing between characters.
- Accessibility snapshots are read-only; no UIA control invocation is exposed.
- No shell, process-launch, arbitrary file, payment or messaging tool is exposed.

Read each proposed action carefully. An approved click can still activate a consequential control. Start with an empty test window, do not test on private accounts or sensitive documents, and do not run the app elevated.

## Known limitations

- UI Automation inspects the active foreground window and returns a bounded snapshot. Semantic click/invoke actions by AutomationId are not yet wired.
- Multi-monitor origins are handled in code, but mixed-DPI and rotated display setups still need real-device validation.
- Live preview is a low-rate screenshot stream, not a video codec or remote desktop.
- Fast/deep Auto routing is a simple heuristic, not a trained model router.
- Voice is short-clip English transcription, not always-on conversation or text-to-speech.
- Memory uses ranked keyword matching, not embeddings or graph retrieval.
- Multi-agent scheduling, MCP, durable audit logs and rollback remain future work.

## Layout and licensing

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/PHASE1.md](docs/PHASE1.md), [docs/PHASE2.md](docs/PHASE2.md), [SECURITY.md](SECURITY.md), and [LICENSES.md](LICENSES.md). The unlicensed `Konohamaru04/Computer-Use-Agent` remains design-reference-only; no code or assets are copied from it.
