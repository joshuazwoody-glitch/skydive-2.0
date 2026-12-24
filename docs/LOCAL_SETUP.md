# Local Windows setup

## Prerequisites

- Windows 10/11 x64.
- Node.js 22.12+ and npm.
- Stable Rust via rustup using the MSVC toolchain.
- Microsoft C++ Build Tools / Visual Studio Build Tools with the C++ desktop workload.
- CMake.
- LLVM/Clang including `libclang.dll`.
- WebView2 Runtime.

Whisper's Windows build uses CMake and LLVM/Clang. Set `LIBCLANG_PATH` to the directory containing `libclang.dll` when it is not found at `%ProgramFiles%\LLVM\bin`.

## Install and start

From PowerShell in the repository root:

```powershell
.\scripts\setup.ps1
.\scripts\doctor.ps1
.\scripts\start.ps1
```

Run tests with:

```powershell
.\scripts\test.ps1
```

The first native build compiles Rust, Tauri and Whisper's C++ runtime. It may take longer and use substantial disk space. No Docker or paid API key is required.

## Local vision

Use an OpenAI-compatible vision-capable service running on the same PC. Typical base URLs:
- LM Studio: `http://127.0.0.1:1234/v1`
- Ollama: `http://127.0.0.1:11434/v1`

Configure Fast and Deep model names. They can be the same identifier. The app rejects remote endpoints.

## Offline voice

The optional Whisper tiny.en model is downloaded only when you press Download model. It is approximately 75 MiB and English-only. Once installed, press Record voice and grant microphone access when Windows/WebView asks. The transcription goes into the task field for review; it does not submit a task.

## Monitors and accessibility

Choose a monitor from Target display. Coordinates are local to that monitor in the planner and are converted to virtual-desktop coordinates by the native layer. Screen capture and active-window UIA inspection temporarily hide the Skydive window, then restore it, so the target app behind Skydive is observed. Live preview repeats this hide/capture/show cycle and may blink.

Use Inspect active window to request a read-only Windows UI Automation tree. Password values are not collected. You can optionally attach this snapshot to the next planner request.

## Memory

Only explicit notes saved with Save note are persisted. They live in the app-data folder as `memory.json`. You can search and delete each note in the app. The app does not automatically keep screen captures or full conversations. Saved notes are attached to a planner request only when you enable **Use saved local notes**.

## First-run safety

Begin with an empty test window. Keep action approval enabled and reject unclear proposals. Do not test on personal accounts, inboxes, private documents or financial services. Do not run as Administrator or leave the agent unattended.
