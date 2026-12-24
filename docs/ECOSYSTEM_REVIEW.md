# Open Skydive ecosystem review

Checked 2026-12-23. These are independent desktop-agent projects that appeared in GitHub searches for Open Skydive/Skydive. They are not interchangeable modules and most are not forks of one another. Star counts below are the counts observed during the review, not a quality score.

| Project | Stars observed | Licence | Platform evidence | Decision |
|---|---:|---|---|---|
| [Anil-matcha/open-skydive](https://github.com/Anil-matcha/open-skydive) | 4,791 | MIT | README install/source path targets macOS 14+ Apple silicon | Not selected: not the right Windows-first base |
| [MiG-NJU/MiniSkydive](https://github.com/MiG-NJU/MiniSkydive) | 910 | Apache-2.0 | Windows 10/11 x64 installer and CI; Windows described as preview | Reference for real-time voice/vision and Windows overlay ideas |
| [Valen-Team/open-skydive](https://github.com/Valen-Team/open-skydive) | 674 | Apache-2.0 | Windows x64 installer, source, CI and local-model setup | **Selected active app**: best fit across Windows support, local model path and approval flow |
| [Mars-CRM-Agent/OpenSkydive](https://github.com/Mars-CRM-Agent/OpenSkydive) | 312 | MIT | macOS available, Windows 11 preview | Reference only |
| [ThinkFlowLab/openSkydive](https://github.com/ThinkFlowLab/openSkydive) | 283 | Apache-2.0 | Windows-supported Tauri app, Windows CI and installers | Reference for desktop shell/build pipeline; its Python private-mode check explicitly documents limitations, so it is not blindly merged |
| [Steelman-Labs/open-skydive](https://github.com/Steelman-Labs/open-skydive) | 210 | Apache-2.0 | macOS-focused | Not selected for Windows |
| [nafisfaysal/OpenSkydive](https://github.com/nafisfaysal/OpenSkydive) | 191 | MIT | macOS-focused | Not selected for Windows |
| [TianyuCodings/NanoSkydive](https://github.com/TianyuCodings/NanoSkydive) | 124 | MIT | macOS/Linux; not Windows-first | Reference for small agent loop only |
| [UllrAI/OpenSkydive](https://github.com/UllrAI/OpenSkydive) | 67 | Apache-2.0 | macOS native app | Not selected for Windows |
| [Rikinshah787/open-skydive](https://github.com/Rikinshah787/open-skydive) | 48 | Apache-2.0 | macOS primary, Linux experimental, Windows early | Reference for remote/phone and realtime concepts, not main Windows base |

An additional candidate, [walidboulanouar/freefall](https://github.com/walidboulanouar/freefall), is MIT-licensed and has a Windows preview build, but its README positions macOS as the primary platform. It was reviewed as an extra reference.

## Why not merge all ten source trees?

These are competing end-user applications, not plug-in libraries. They each implement their own desktop capture, native input, permissions, event loop, model protocol, action policy and app lifecycle. Combining these internals mechanically would create duplicate input drivers and conflicting permission/safety behavior. It would also multiply licensing, dependency and test obligations.

The chosen approach is to use one complete app as the actual product, pin it to a tested commit, and preserve the other projects as documented implementation references. A feature should be ported only as an isolated change with its own licence review and Windows test—not copied wholesale.

## Selected app pin

- Repository: https://github.com/Valen-Team/open-skydive
- Commit: `0cbc23a18377c9a5d6bf93a0c113cb78dff386c5`
- Upstream CI at that commit: https://github.com/Valen-Team/open-skydive/actions/runs/51483980275
- Licence: Apache-2.0
- Source location: `app/open-skydive`
