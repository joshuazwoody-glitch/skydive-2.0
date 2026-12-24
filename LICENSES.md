# License and source reuse register

## This project

Original Skydive 2.0 source in this repository is licensed under Apache License 2.0; see [LICENSE](LICENSE).

## Reviewed desktop-agent repositories

The repositories below informed feature selection and architecture. Phase 1/2 does not copy their application source code.

| Project | Repository | Source license status in review | Treatment |
|---|---|---|---|
| Freefall | https://github.com/walidboulanouar/freefall | MIT reported by repository metadata | Low-latency observe/act ideas only |
| Anil-matcha Open Skydive | https://github.com/Anil-matcha/open-skydive | MIT reported by repository metadata | Typed action contracts and MCP concepts |
| ThinkFlowLab openSkydive | https://github.com/ThinkFlowLab/openSkydive | Apache-2.0 | Accessibility-aware perception concept |
| Valen-Team Open Skydive | https://github.com/Valen-Team/open-skydive | Apache-2.0 | Approval and local-first design reference; app source removed |
| MiniSkydive | https://github.com/MiG-NJU/MiniSkydive | Apache-2.0 reported by repository metadata | Overlay and voice concepts |
| Mars-CRM-Agent OpenSkydive | https://github.com/Mars-CRM-Agent/OpenSkydive | MIT | Agent-session scheduling idea |
| Aryam OpenSkydive | https://github.com/aryamthecodebreaker/openskydive | MIT reported by repository metadata | Privacy and takeover design |
| Computer-Use-Agent | https://github.com/Konohamaru04/Computer-Use-Agent | No license file identified | **Design-reference-only. No source or assets copied.** |
| ZhuaQian Desktop | https://github.com/zhuaqian/ZhuaQianDesktop | MIT | Plan/approval/audit architecture |
| Approximate Labs OpenSkydive | https://github.com/approximatelabs/OpenSkydive | Apache-2.0 reported by repository metadata | Short-horizon visual feedback concept |

License metadata above is a review note, not a substitute for checking an exact license file and commit before any source reuse. If future code is copied, record exact repository, commit, paths, modifications, copyright and license notices here. MIT reuse requires retaining the copyright and permission notice. Apache-2.0 reuse requires the license, applicable NOTICE/attribution material and change markings.

## Direct runtime dependencies

| Dependency | Purpose | Upstream license |
|---|---|---|
| Tauri | Desktop shell and IPC | MIT or Apache-2.0 |
| React / React DOM | UI | MIT |
| Vite | Frontend build | MIT |
| TypeScript | Type checking | Apache-2.0 |
| Enigo | Mouse and keyboard input | MIT |
| screenshots | Monitor capture | MIT or Apache-2.0 |
| windows-rs | Windows UI Automation bindings | MIT or Apache-2.0 |
| Reqwest | Loopback model and model download HTTP | MIT or Apache-2.0 |
| Serde / Serde JSON | IPC and data serialization | MIT or Apache-2.0 |
| PNG | Screenshot encoding | MIT |
| UUID | One-use approval IDs | MIT or Apache-2.0 |
| SHA-1 crate | Published model checksum verification | MIT or Apache-2.0 |
| whisper-rs | Rust bindings to whisper.cpp | Unlicense |
| whisper.cpp native library | Offline speech recognition engine | MIT |

The optional `ggml-tiny.en.bin` speech model is downloaded from the ggerganov/whisper.cpp Hugging Face model repository. The upstream Whisper model release is under MIT terms. The app checks the published tiny.en SHA-1 before installing the model. Model files are not bundled in the Windows installer.

Transitive dependency licenses are not exhaustively enumerated here. Review Cargo and npm lockfile license metadata before each public binary release.
