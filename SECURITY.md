# Security and privacy

Skydive can observe a selected display and send mouse or keyboard input. Treat it as a powerful local automation tool.

## Current protections

- No screen or microphone access happens automatically at launch.
- Screen capture is explicit. Live preview must be started and stopped by the user.
- The app temporarily hides its own window during screen capture, active-window accessibility inspection and approved input so the application behind Skydive is the target.
- Live preview events go to the local desktop UI; they are not automatically sent to the vision model.
- The AI endpoint is parsed and restricted in Rust to HTTP loopback addresses: `localhost`, `127.0.0.1`, or `::1`.
- The model can propose only one click, type-text or scroll action at a time.
- Every action is presented before execution.
- Approval IDs are Rust-owned, one-use and discarded on reject, new plan or emergency stop.
- Clicks and scrolls are bound to the selected display; coordinates are checked against that display's dimensions and translated using its desktop origin.
- Typed text and scroll sizes are bounded.
- Emergency stop clears pending approvals, stops streaming and interrupts typing between characters.
- No shell, process, file-system, payment or messaging tool is exposed.
- UI Automation is a read-only snapshot and never reads password field values.
- Accessibility and saved-memory context are separate opt-in toggles for each plan.
- Voice recording is user initiated and limited to seven seconds. Audio is transcribed locally and is not saved after transcription.
- Persistent memory stores only user-authored notes when the user presses Save. Notes can be searched and deleted individually.

## Important limitations

A user-approved click can still activate a consequential button. Models can misunderstand a screen, and a local model server is still software you choose to trust. Read every proposal before approving it. Do not use first-run tests with personal inboxes, password managers, financial services or private documents. Do not leave the agent unattended or run it as Administrator.

The emergency stop is checked between input operations; it cannot reverse an input event already delivered to Windows. UI Automation calls are bounded by depth and node count, but the current version does not have a hard deadline for a provider that hangs inside COM. The live preview briefly hides the window for each frame and may visibly blink.

The downloaded voice model is stored locally in the app-data folder. Its SHA-1 check is an integrity check against the model publisher's published digest, not a digital signature or identity guarantee.

## Reporting

Use the GitHub repository issue tracker for ordinary bugs. Do not post secrets, API credentials, private screenshots or personal documents in issues.
