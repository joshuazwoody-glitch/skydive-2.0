# Merge and execution plan

## Guiding decision

Use the official Skydive engine as the initial implementation of record. The source is the only baseline that already contains the complete graph, agent, analyzer, probe, Gremlin, datastore, REST, WebSocket, CLI, and embedded-UI behavior. Companion projects add focused integrations, not replacement engines.

The safest first merge is therefore a source-preserving monorepo using pinned Git submodules. This is an actual repository consolidation: the code is present as submodules at fixed commit IDs, with upstream history and license notices retained. It is not yet a source-level rewrite or a claim that all old tools have been modernized.

## Phase 0 — Research and baseline (completed)

- Read official architecture, topology/flow probe, API, Gremlin, CLI, Python client, deployment, and getting-started documentation.
- Inspected core README, go.mod, LICENSE, source tree, and agent/analyzer probe registries.
- Compared the core with companion UI, Grafana datasource, flow-matrix, flow-exporter, probe-plugin, collectd, and operator projects.
- Recorded documentation/source discrepancies, license holds, toolchain differences, and a no-regression feature matrix.

## Phase 1 — Preserve upstream source (in progress)

Add pinned submodules:

- upstream/skydive
- integrations/skydive-ui
- integrations/grafana-datasource
- integrations/flow-matrix
- integrations/flow-exporter
- integrations/probe-plugins
- integrations/collectd-plugin
- deployment/golang-operator
- deployment/openshift-operator-legacy
- deployment/tripleo-inventory
- integrations/ansible-collection (independent GPL-3.0 component)

The root README and bootstrap helper must document recursive submodule checkout. Keep independent histories and each project's own build instructions.

Do not add the older skydive-operator or Puppet module until their licenses are verified. Do not add duplicate graffiti or legacy UI source trees when the core already contains them.

## Phase 2 — Reproducible build and runtime profiles

Create explicit profiles:

1. **Core-only:** build/test Skydive engine and its existing embedded WebUI.
2. **Core + next UI:** compile the optional React UI and validate login, topology, selection, Gremlin queries, flow display, history, and capture controls.
3. **Core + Grafana:** build the datasource and validate it against explicitly supported Grafana versions.
4. **Core + analytics:** run flow-matrix and flow-exporter as separate consumers of the REST/WebSocket APIs.
5. **Core + extensions:** build sample plugins and collectd adapter only in their own environments.
6. **Kubernetes/OpenShift:** build the operator separately and validate CRDs against the selected core release.
7. **Datastore:** test the pinned core against a pinned OpenSearch version; keep it experimental until graph/flow history and index behavior match the supported baseline.

## Phase 3 — Compatibility test harness (first slice implemented)

Implemented in the initial execution pass:

- Static probe-name inventory guard and CI step.
- Read-only REST compatibility client for topology dump, Gremlin topology, Gremlin flow query and capture listing.
- Optional flow WebSocket handshake check.
- Unit tests using an in-process fake HTTP analyzer and a dedicated GitHub Actions workflow.

Still required before declaring full API parity:

- OpenAPI/Swagger schema snapshots and route/method comparison.
- Graph WebSocket event round-trip and full flow WebSocket JSON/Protobuf payload tests.
- Capture create/delete tests in a disposable isolated analyzer (not run by the read-only smoke client).
- Historical graph/flow datastore tests and analyzer/agent end-to-end tests.

Add further tests before refactoring:

- Probe and capture-type registry snapshot.
- Graph node/edge schema fixtures.
- Gremlin golden queries for documented traversal steps and flow paths.
- REST contract tests for topology queries and capture lifecycle.
- WebSocket tests for graph events, flow subscriptions, JSON and Protobuf payloads.
- Historical graph/flow query tests.
- CLI command and Python client smoke tests.
- UI workflow parity checklist.
- Flow export and matrix fixture tests.

The source-vs-doc discrepancies in RESEARCH.md must be turned into explicit tests.

## Phase 4 — Build missing modules only where a gap is proven

The official core already implements the official features currently documented. Do not rewrite those features as new services.

Candidate additions, subject to tests, are thin modules around genuine gaps:

- Capability reporting: tell operators which probes were compiled and which can run on this host.
- Compatibility layer: allow a modern UI to use the existing REST/WebSocket contract while keeping legacy workflows available.
- Integration test harness: start a local analyzer, exercise REST/WS/Gremlin/capture/history, then emit a regression report.
- Current-version Grafana adapter and updated dashboards, only after the legacy datasource's required behavior is understood.
- A maintained plugin catalog and plugin example tests.

Every new module needs an API contract, owner, tests, license record, and independent rollback path.

## Phase 5 — Self-hosted packaging

Produce a documented Compose profile for the core services and optional profiles for each integration. Include configuration samples for authentication, TLS, storage, etcd, ports, persistent volumes, and agent privileges. Use upstream deployment assets as the baseline; do not invent a new datastore migration.

## Phase 6 — Safe release and maintenance

- Pin all submodule commit IDs.
- Record update diffs and run the complete parity suite before advancing a pin.
- Generate SBOM and license reports.
- Publish known limitations and supported version matrix.
- Keep a changelog that distinguishes upstream changes from Skydive 2.0 additions.

## Definition of done

A feature is not “merged” merely because a directory exists. It is complete only when the code builds, tests pass, runtime prerequisites are documented, compatibility evidence exists, and the feature is reachable from the documented self-hosted workflow without removing the upstream behavior.
