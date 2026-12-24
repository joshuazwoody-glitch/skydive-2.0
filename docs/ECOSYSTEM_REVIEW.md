# Desktop-agent ecosystem review

This review informed the feature roadmap. These repositories are distinct end-user desktop agents, not plug-in modules that can safely be stacked together. The new Skydive 2.0 architecture uses selected feature ideas and ports isolated functionality only when it can be independently tested and its exact source license verified.

## Ten selected repositories

| Repository | Feature or architecture idea selected | Phase 1 status |
|---|---|---|
| [walidboulanouar/freefall](https://github.com/walidboulanouar/freefall) | Low-latency observe/act/re-observe loop with separate planning and fast action lanes | Design reference; streaming and fast lane planned |
| [Anil-matcha/open-skydive](https://github.com/Anil-matcha/open-skydive) | Typed action interface and MCP interoperability | Design reference; MCP planned |
| [ThinkFlowLab/openSkydive](https://github.com/ThinkFlowLab/openSkydive) | Accessibility-aware perception combined with visual context | Design reference; Windows UI Automation planned |
| [Valen-Team/open-skydive](https://github.com/Valen-Team/open-skydive) | Local-first workflows and user-visible action approvals | Design reference only; its application is not included |
| [MiG-NJU/MiniSkydive](https://github.com/MiG-NJU/MiniSkydive) | Desktop overlay and local speech/vision interaction ideas | Design reference; voice planned |
| [Mars-CRM-Agent/OpenSkydive](https://github.com/Mars-CRM-Agent/OpenSkydive) | Parallel agent sessions with independent action lanes | Design reference; scheduler planned |
| [aryamthecodebreaker/openskydive](https://github.com/aryamthecodebreaker/openskydive) | Privacy boundaries and user takeover | Design reference; stop and local endpoint checks implemented |
| [Konohamaru04/Computer-Use-Agent](https://github.com/Konohamaru04/Computer-Use-Agent) | Windows-native element discovery as a design reference | **No code copied. Design-reference-only because no license was identified.** |
| [zhuaqian/ZhuaQianDesktop](https://github.com/zhuaqian/ZhuaQianDesktop) | Plan → approval → execution → audit pipeline | Backend approval gate and in-memory audit implemented |
| [approximatelabs/OpenSkydive](https://github.com/approximatelabs/OpenSkydive) | Short-horizon visual feedback loop and fast correction | One-action planner and post-action recapture implemented; streaming planned |

An additional reference reviewed was [walidboulanouar/freefall](https://github.com/walidboulanouar/freefall); the list above includes it as the first candidate because it contributes a distinct real-time architecture idea. Repository names overlap and do not imply shared ownership or common lineage.

## License and reuse procedure

No source code from these ten repositories is copied into the Phase 1 application. The initial code is independently authored using Tauri, React, Rust and their package dependencies. The root project uses the Apache License 2.0; third-party dependency licenses remain separate.

Before copying any future source module, record:
1. Exact repository URL and commit SHA.
2. Exact source file paths and whether the upstream license actually covers them.
3. Required MIT copyright/permission notices or Apache-2.0 license, attribution and NOTICE material.
4. Changes made to copied files.
5. Dependency licenses and Windows tests for the reused module.

A repository with no license is not available for source reuse. `Konohamaru04/Computer-Use-Agent` is design-reference-only.
