# Skydive 2.0 architecture

## Product boundary

The active product is a standalone Tauri desktop app. It does not depend on a Skydive remake as an executable, webview, submodule or runtime service. The old upstream source pin is removed from the active application tree.

## Phase 1 data flow

```text
User task
   |
   v
React task cockpit -- explicit Plan request
   |
   v
Tauri IPC command: plan_next_step
   |
   +--> capture first detected display
   |
   +--> POST screenshot + task to loopback vision endpoint
   |
   v
Parse strict one-action JSON response
   |
   v
Validate action shape, reason, bounds and size
   |
   v
Store proposal in Rust-only pending map
   |
   v
Render exact proposal for user review
   |
   +--> Reject: discard proposal
   |
   +--> Approve: send one-use proposal ID
             |
             v
       Consume ID and validate again
             |
             v
       Execute one bounded input action
             |
             v
       Capture a fresh screen and append in-memory audit entry
```

## Runtime responsibilities

- `apps/desktop/src`: React user interface, task input, local model settings, screen preview, approval and activity list.
- `apps/desktop/src-tauri/src/lib.rs`: native command boundary, loopback endpoint validation, screenshot encoding, model response parsing, action validation, one-use approval state, input execution, emergency stop and bounded audit history.
- `apps/desktop/src-tauri/tauri.conf.json`: Tauri product configuration, frontend build commands, window dimensions and content security policy.
- `apps/desktop/src-tauri/capabilities/default.json`: minimum default Tauri core permissions.
- `scripts/`: PowerShell setup, startup, diagnostics and tests.
- `.github/workflows/windows-ci.yml`: Windows build and test checks.

## Deliberate constraints

1. The model endpoint is loopback-only; the application does not expose a cloud provider in this milestone.
2. The screenshot is user-triggered and is passed to the configured local vision model only on a Plan request.
3. The model response is data, not executable code. Only the explicitly defined action enum is deserialized.
4. Only a single action is accepted per planner response.
5. The model cannot create its own approvals. Pending approval IDs exist only inside the Rust process.
6. A proposal ID is consumed before execution and cannot be replayed.
7. Action execution is deliberately narrow. There is no shell, process, arbitrary file or network tool.
8. A fresh screen capture follows successful input so the user can inspect the result.

## Planned expansion points

- A separate Windows UI Automation module will expose visible control names, roles and bounding rectangles. It must still pass through the same action validator.
- A perception module will combine accessibility context with screenshots.
- A model-router module will add more local inference adapters while retaining provider-level privacy controls.
- A session manager will serialize actions per target window and isolate concurrent agents.
- Voice, memory and MCP will be separate optional services, not privileged escape hatches.
