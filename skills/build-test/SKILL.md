---
name: build-test
description: Build Skydive components in isolated toolchains and verify API, graph, flow and UI compatibility.
---

# Build and regression testing skill

## Purpose

Create repeatable builds and demonstrate that upstream capabilities survive integration. Do not equate compilation with runtime correctness.

## Before building

- Read the component's own build documentation and dependency manifest.
- Record OS, architecture, Go, Node, Python, Grafana, Kubernetes, Elasticsearch, etcd and relevant native-library versions.
- Confirm the exact submodule commit and clean working tree.
- Identify build tags, environment variables, secrets, kernel features and privileges.
- Keep toolchains isolated unless a compatibility review explicitly approves a shared workspace.

## Core checks

1. Build the upstream Go project using its declared Go version and documented targets.
2. Run unit tests for graph, Gremlin, API, agent, analyzer, topology probes and flow probes.
3. Capture go list -m all and retain the dependency inventory.
4. Generate the Swagger/OpenAPI artifact from source and compare it with the checked-in or published reference.
5. Run CLI help/command smoke checks.
6. Start an analyzer and agent in a disposable test environment where possible.
7. Exercise REST topology queries, capture create/list/delete and authentication behavior.
8. Exercise graph event and flow subscriber WebSockets, including JSON and Protobuf where supported.
9. Verify live and historical Gremlin queries and graph/flow enrichment.
10. Test Linux-only/native capture backends on a Linux host with required capabilities; mark unsupported cases as skipped with a reason.

## Integration checks

- **UI:** build in its own Node environment. Test login, analyzer endpoint selection, topology view, node/edge inspection, Gremlin query, flow view, history, and capture controls. Keep the legacy UI until all equivalent workflows are verified.
- **Grafana:** build the datasource independently and test query editor, auth, time ranges and actual supported Grafana release(s). A successful npm install is not a compatibility certificate.
- **Flow matrix:** create a dedicated Python environment; install the pinned client and Graphviz; test a deterministic socket/flow fixture and CLI output.
- **Flow exporter:** use a local test analyzer and fake/local object store; test every pipeline stage and assert record counts, encodings, compression, accounting and retry/error handling.
- **Plugins:** compile sample and memory plugins against the pinned core. Confirm the analyzer/agent loads them and graph updates are emitted.
- **Collectd:** build only against a recorded collectd source/API; test metrics under the expected Host metadata field.
- **Operator:** build its own Go module, validate CRDs and deploy to an ephemeral Kind/OpenShift test cluster. Verify generated resources and analyzer connectivity.

## Compatibility assertions

- Probe registry names equal the baseline inventory unless a removal is explicitly documented and approved.
- API route/method/body/schema changes are intentional and versioned.
- WebSocket paths and envelopes remain compatible.
- Gremlin golden tests preserve results and path semantics.
- Flow metadata, counters and timestamps preserve meaning.
- History queries return the correct time-bound state.
- Exporter pipelines do not silently drop, duplicate or reorder records beyond their documented guarantees.
- UI replacement does not remove legacy workflows.

## Test result recording

Every run should record:

- commit SHA and dirty state;
- environment/toolchain versions;
- command and exit code;
- passed/failed/skipped tests;
- skip reason and runtime prerequisites;
- logs/artifacts location;
- unresolved blockers.

Never state "all tests pass" when only a subset was run. Separate "compiled", "unit tests passed", "integration test passed", and "deployed successfully" statuses.

## Completion report

Provide a compact matrix of components, commands, build result, tests run, skipped coverage, and unresolved issues. Link to logs or retained artifacts.
