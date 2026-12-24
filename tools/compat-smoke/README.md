# Skydive compatibility smoke test

This small, read-only test client checks the stable REST contracts documented by Skydive and optionally checks the flow WebSocket handshake. It does not create captures, inject packets, modify graph data, or change analyzer configuration.

## Requirements

- Python 3.10 or newer.
- A reachable Skydive analyzer.
- Optional WebSocket test: install requirements-websocket.txt.

## Run

From the repository root:

    python tools/compat-smoke/skydive_compat_smoke.py --url http://127.0.0.1:8082

For an authenticated analyzer, use environment variables so the password does not need to appear in shell history:

    export SKYDIVE_ANALYZER=https://analyzer.example.internal:8082
    export SKYDIVE_USERNAME=admin
    export SKYDIVE_PASSWORD='your-password'
    python tools/compat-smoke/skydive_compat_smoke.py --websocket

The analyzer URL and credentials can also be passed as command-line options, but environment variables are preferable.

For CI or machine parsing:

    python tools/compat-smoke/skydive_compat_smoke.py --json

## Checks performed

| Check | Request | Purpose |
|---|---|---|
| Topology dump | GET /api/topology | Confirm the graph export endpoint returns JSON |
| Gremlin topology | POST /api/topology with GremlinQuery=G.V() | Confirm topology traversal contract |
| Gremlin flows | POST /api/topology with GremlinQuery=G.Flows().Limit(1) | Confirm flow traversal contract |
| Capture list | GET /api/capture | Confirm capture listing is reachable |
| Flow WebSocket (optional) | WebSocket handshake to /ws/subscriber/flow | Confirm the documented subscriber endpoint accepts a handshake |

All REST calls are read-only. The WebSocket test connects and closes immediately; it does not subscribe to or store traffic.

## Exit codes

- 0: required REST checks passed. An optional WebSocket check that was skipped because its dependency is missing does not fail the command.
- 1: one or more required checks failed, or an enabled WebSocket check failed.
- 2: invalid command-line configuration.

The JSON report records endpoint names, HTTP status and a safe, short outcome. It never includes authorization headers or passwords.

## Tests

Run the unit tests without a Skydive server:

    python -m unittest discover -s tools/compat-smoke/tests -v

These tests use an in-process fake HTTP server. Passing them validates the smoke client's HTTP request methods, request payloads and error handling; it does not certify a live Skydive deployment.
