# Phase 1 — standalone desktop foundation

## Implemented in source

- Tauri 2 native Windows desktop shell with React/TypeScript interface.
- Rust-native screen capture and display enumeration.
- User-selected multi-monitor screenshot capture, including virtual-desktop origin and scale metadata.
- A tested pure coordinate transform from display-local pixels to virtual-desktop coordinates, including negative monitor origins.
- Bounded Windows UI Automation snapshot of the active foreground window.
- Screen capture and UI Automation temporarily hide the Skydive window so they observe the app behind it, then restore it.
- Local vision model connection restricted by Rust to loopback HTTP.
- One-step structured planning and validation.
- Click, type text and scroll actions with backend-held one-use approvals.
- Display-bound coordinate validation and monitor-origin translation.
- Explicit reject and emergency-stop pathways.
- Fresh screenshot after an approved action.
- Bounded in-memory activity history.

## Real-machine verification still required

CI can compile and test the Windows app, but it cannot prove behavior against the user's actual display setup. Verify on Windows:
- One display and multiple displays, including a monitor positioned left of or above the primary.
- Different DPI scale factors and rotated monitors.
- UI Automation snapshots on a standard Win32 app, a browser and an Electron app.
- Password fields do not reveal contents.
- Approval, rejection and emergency stop.
- Screen capture after the app is moved between displays.
- The window hide/restore sequence reliably returns Skydive to a usable state.

The accessibility walk is intentionally bounded by depth and node limits. A slow or nonconforming UI Automation provider can still delay the inspection; this version does not yet use a hard COM cancellation deadline.
