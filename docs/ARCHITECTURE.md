# Skydive 2.0 architecture

## Design objective

Consolidate the Skydive ecosystem without collapsing distinct runtimes into one fragile application. The engine remains the single source of truth for topology, flow capture, flow enrichment, Gremlin, REST, WebSocket, and history. Companion tools are adapters around that contract.

## Runtime/data flow

~~~text
Host / VM / container / SDN / Kubernetes APIs
                  |
            Topology probes
                  |
              Agent graph
                  |
      Flow probes -> Flow tables
                  |
          Agent -> Analyzer
                  |
       Flow enrichment + Gremlin
                  |
       Graph/flow datastore
                  |
      REST + WebSocket + CLI
          /        |         \
      Web UI     Python     Integrations
                  SDK     /    |     \
                       Grafana Matrix Exporter
~~~

Control flow for on-demand capture:

1. A client creates a capture using a Gremlin selector through the REST API.
2. The capture object is stored in etcd.
3. Agents watch the control-plane object and resolve the selector against their local graph.
4. The matching capture handler starts the requested flow probe.
5. Per-flow metrics are forwarded to the analyzer and enriched with graph context.
6. Clients consume query results or subscribe to flow events.

The exact semantics and endpoint paths remain those of upstream Skydive.

## Repository layout and ownership

- upstream/skydive: upstream monolith. Owns the core graph, probes, analyzer, REST/WS APIs, Gremlin engine, CLI, SDK source, embedded UI, datastore integrations and upstream deployment assets.
- integrations/skydive-ui: external UI client. It must not fork server-side graph semantics or silently substitute its own query model.
- integrations/grafana-datasource: Grafana adapter. Keep its JavaScript toolchain isolated from the web UI.
- integrations/flow-matrix: Python/Graphviz analysis utility. Keep its Python dependency set independent.
- integrations/flow-exporter: pipeline consumer of the Skydive flow WebSocket/API. Keep it as a separate process.
- integrations/probe-plugins: plugin examples and extension source. It may be promoted into a maintained plugin catalog only after API and build tests.
- integrations/collectd-plugin: optional collectd shared-object build.
- integrations/ansible-collection: separately licensed Ansible modules and lookup adapter; preserve its GPL-3.0 boundary.
- deployment/golang-operator: optional Kubernetes/OpenShift deployment controller.
- deployment/openshift-operator-legacy: older CRD/controller implementation kept as a separate compatibility reference.
- deployment/tripleo-inventory: OpenStack TripleO deployment scripts.
- docs/, skills/, and scripts/: project governance, repeatable engineering workflows, and source integrity helpers.

## Compatibility boundaries

### Core contracts

The following are versioned compatibility surfaces:

- REST routes, request/response fields, status behavior, and authentication.
- WebSocket paths, message types, payload shapes, and JSON/Protobuf flow modes.
- Graph node/edge identity and metadata fields.
- Flow schemas, counters, timestamps, tracking IDs, and topology references.
- Gremlin traversal steps, filters, and live-vs-history semantics.
- Capture types, probe names, and configuration keys.
- CLI command names and flags.
- Python client public APIs.

An integration may add UI/analysis/export functionality, but should not own or duplicate the authoritative data model.

### Process boundaries

Initially keep integrations as independent submodules and separate builds. Do not merge:

- the core Go module with an operator built against an older Go toolchain;
- the React/TypeScript UI with the Grafana plugin's separate legacy build;
- the Python flow matrix with Go modules;
- the collectd shared-object build with the core binary.

The REST/WebSocket interfaces are the safe integration seam. A later code-level consolidation can copy selected source into this repo only after license, dependency, test, and ownership review.

## Persistence and deployment

Use upstream datastore and etcd semantics first. Deployment profiles should make the following explicit:

- Analyzer and agent roles.
- Elasticsearch/history requirements.
- etcd/control-plane location and retention.
- Agent privileges and host mounts needed by individual probes.
- Authentication, TLS, ports and exposed network boundaries.
- Optional integrations (Grafana, exporter, operator, collectd).

No default deployment should silently run with broad network exposure or claim all native capture modes are present on every OS.

## Future extension modules

Add a new module only when the feature matrix proves a gap. Candidate modules should be thin and testable, such as:

- A UI compatibility/adaptation layer with feature-flagged screens.
- A capability-reporting API/CLI that accurately reports which probes were compiled and can run on the host.
- A supported integration test harness for REST, WebSocket, Gremlin, capture lifecycle, and history.

These are candidates, not claimed implemented features.
