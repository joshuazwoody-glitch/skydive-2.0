# License and source reuse register

## This project

Original Skydive 2.0 source in this repository is licensed under the Apache License 2.0; see [LICENSE](LICENSE).

## Reviewed desktop-agent repositories

The repositories below informed feature selection and architecture. **Phase 1 does not copy source code from them**, so their source licenses do not automatically apply to Skydive 2.0.

| Project | Repository | Source license status for this review | Phase 1 treatment |
|---|---|---|---|
| Freefall | https://github.com/walidboulanouar/freefall | MIT reported by repository metadata | Short-horizon interaction and streaming ideas only |
| Anil-matcha Open Skydive | https://github.com/Anil-matcha/open-skydive | MIT reported by repository metadata | Typed MCP/action contracts as an architectural reference |
| ThinkFlowLab openSkydive | https://github.com/ThinkFlowLab/openSkydive | Apache-2.0 | Accessibility-first perception idea |
| Valen-Team Open Skydive | https://github.com/Valen-Team/open-skydive | Apache-2.0 | Local speech and safety workflow ideas; no app source included |
| MiniSkydive | https://github.com/MiG-NJU/MiniSkydive | Apache-2.0 reported by repository metadata | Local task-context and memory ideas |
| Mars-CRM-Agent OpenSkydive | https://github.com/Mars-CRM-Agent/OpenSkydive | MIT | Independent agent-session scheduling idea |
| Aryam OpenSkydive | https://github.com/aryamthecodebreaker/openskydive | MIT reported by repository metadata | Privacy and user-takeover design reference |
| Computer-Use-Agent | https://github.com/Konohamaru04/Computer-Use-Agent | No license file was identified in the review | **Design reference only. No code, assets or copied text.** |
| ZhuaQian Desktop | https://github.com/zhuaqian/ZhuaQianDesktop | MIT | Plan/approval/execute/audit pipeline idea |
| Approximate Labs OpenSkydive | https://github.com/approximatelabs/OpenSkydive | Apache-2.0 code license reported by repository | Fast visual feedback-loop idea. Model weights are separate and are not bundled. |

License metadata above is a review note, not a substitute for checking the exact license file and commit before reusing any source. For any later code reuse, record the exact repository, commit, source paths, modifications, copyright notices and license text here. For Apache-2.0 material, preserve the license and applicable NOTICE/attribution material and mark modified files. For MIT material, retain its copyright and permission notice.

## Phase 1 dependencies

The initial desktop uses these direct dependencies:

| Dependency | Purpose | License recorded by upstream package |
|---|---|---|
| Tauri | Desktop shell and IPC | MIT or Apache-2.0 |
| React / React DOM | Desktop interface | MIT |
| Vite | Frontend build | MIT |
| TypeScript | Type checking | Apache-2.0 |
| Enigo | Mouse/keyboard input | MIT |
| screenshots | Display capture | Apache-2.0 |
| Reqwest | Local model HTTP client | MIT or Apache-2.0 |
| Serde / Serde JSON | Typed IPC and model response parsing | MIT or Apache-2.0 |
| PNG | Screenshot encoding | MIT |
| UUID | One-time approval IDs | MIT or Apache-2.0 |
| URL | Local endpoint validation | MIT or Apache-2.0 |

Transitive dependencies are not exhaustively listed here. Review Cargo and npm lockfile license metadata before each public binary release.
