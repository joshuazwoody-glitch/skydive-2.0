# Security and privacy

Skydive 2.0 can view the current display and send mouse or keyboard input. Treat it as a powerful local automation tool.

## Phase 1 guarantees

- The application does not capture the screen automatically on launch.
- The screen is captured only after a user-initiated capture or plan request.
- The AI endpoint is parsed and restricted to HTTP loopback addresses: `localhost`, `127.0.0.1`, or `::1`.
- The model server receives a screenshot only when the user asks it to plan a next step.
- The model can propose only one click, text entry or scroll action at a time.
- Every action is presented for user review before execution.
- Approval IDs are held by the Rust process and consumed once. A new plan or emergency stop clears pending approvals.
- Coordinates must be inside the captured display. Text and scroll sizes are bounded.
- Emergency stop clears pending approvals; character-by-character typing checks the stop flag.
- No shell, process, file-system, payment or messaging actions are exposed.
- Activity history is held in memory in this milestone.

## Important limitations

A user-approved click can still activate a consequential button in the active application. Models can misunderstand screenshots, and a local model server is still software you choose to trust. Read the full proposal before approving it. Do not use the first tests with password managers, personal inboxes, financial services, private documents or other sensitive windows. Do not leave the agent unattended, and do not run it as Administrator.

The emergency stop is checked between input operations; it cannot reverse an input event already delivered to Windows. Phase 1 does not guarantee cancellation of a click that has already been sent.

## Reporting

Please use the GitHub repository's issue tracker for ordinary bugs. Do not post secrets, private screenshots, API credentials or personal documents in issues.
