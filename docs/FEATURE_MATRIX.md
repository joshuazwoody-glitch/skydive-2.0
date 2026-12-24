# Feature parity matrix

This matrix is the no-regression checklist for Skydive 2.0. The upstream engine remains the implementation baseline. “Preserve” means keep the original implementation and public contract; it does not imply that every companion's old dependencies are already compatible with current releases.

| Capability | Official/core baseline | Related project | Merge decision | Acceptance evidence |
|---|---|---|---|---|
| Distributed agent + analyzer | Core Go application; all-in-one and separate modes | Kubernetes operator | Preserve core process boundaries; operator optional | Start agent and analyzer separately and in all-in-one mode |
| Topology graph | Event-driven nodes/edges, graph events and selectable graph storage | Next-generation UI | Preserve core graph model; use UI as client | Graph fixtures and live event subscription |
| Full topology history | Analyzer datastore stores graph mutations | Elasticsearch deployment | Preserve historical query semantics | Query past graph state after an entity changes/disappears |
| Agent topology probes | Docker, ethtool, libvirt, LLDP, LXD, Netlink, NetNS, Neutron, OVSDB, OpenContrail, runC, socketinfo, VPP; source also names BESS, blockdev and hardware | Probe plugin examples | Preserve all registered probes and plugin loading | Registry snapshot + per-probe build/runtime smoke tests |
| Analyzer topology probes | Istio, Kubernetes, OVN; source also adds OVN-Kubernetes, fabric and peering | Kubernetes/OpenShift operator | Preserve all handlers | Fixture-based graph output tests |
| Kubernetes graph | Cluster, namespace, node, pod, container, storage, network, workload and configuration resources | Operator | Preserve mappings, metadata fields and edge relations | Kubernetes fixtures cover each documented resource family |
| Flow capture | sFlow, AFPacket, PCAP, PCAP socket, DPDK, eBPF, OVS mirror; source also registers OVS sFlow and OVS NetFlow | Flow exporter | Preserve capture names and schemas; exporter consumes flow stream | Build-capability matrix and flow fixture compatibility |
| Flow enrichment | Analyzer enriches flows with graph context | Flow matrix / exporter | Keep enrichment in core; companion tools consume the enriched flow model | Assert source/destination/capture-node enrichment |
| Flow metrics/history | Per-flow counters, packet/byte metrics and time ranges | Grafana datasource | Preserve core model; Grafana remains optional | Query metrics across live and historical ranges |
| Gremlin query language | Topology and flow traversals, live and datastore queries | Grafana datasource, Python client | Keep Gremlin as canonical query contract | Golden query suite for documented traversal steps and predicates |
| REST API | /api/topology, capture lifecycle, Swagger-defined API | Python client and integrations | No breaking route/body/schema change | OpenAPI/Swagger diff + REST contract tests; read-only tools/compat-smoke checks topology dump, Gremlin topology/flow and capture list |
| Graph WebSocket | Graph event subscription and graph publication | Python client, next-generation UI | Preserve message types and payloads | WebSocket round-trip tests for node/edge events |
| Flow WebSocket | /ws/subscriber/flow, JSON and Protobuf modes | Flow exporter | Preserve stream envelopes and flow schema | Subscriber tests in both encodings; optional compatibility client handshake check |
| CLI | Topology/flow query, captures, packet injection, alerts and topology rules | Python client | Preserve commands and flags | CLI snapshot tests and command-level smoke tests |
| Python SDK | REST, WebSocket, query, capture, graph events, dump/inject | Flow matrix | Keep separate Python package and API compatibility | SDK contract tests against local analyzer |
| Embedded legacy WebUI | Shipped within core statics/ | skydive-ui-legacy | Keep until new UI parity is demonstrated | Legacy UI smoke suite |
| Next-generation WebUI | Separate TypeScript/React app; README warns feature coverage is incomplete | skydive-ui | Optional second UI; do not remove legacy UI | Completed UI parity checklist and analyzer compatibility tests |
| Grafana panels/queries | External datasource querying Gremlin | Grafana datasource | Keep isolated and label legacy until current Grafana is tested | Plugin build + query editor/data-source tests on target Grafana versions |
| Flow matrix | Socket-information-derived service communication matrix | skydive-flow-matrix | Preserve as standalone Python adapter | Golden matrix fixture from known socket/flow data |
| Export pipelines | Classify, filter, transform, mangle, group/store, encode, compress, account and write | skydive-flow-exporter | Preserve pipeline stages and targets | Local end-to-end export test; no dropped flow records |
| Probe extension system | Agent/analyzer plugin loading and probe bundles | skydive-plugins | Keep extension seam; include samples as references | Sample plugin load and graph update test |
| Collectd metrics | Agent receives collectd metric metadata | skydive-collectd-plugin | Optional external build | Metrics appear on intended host graph node |
| Deployment | Docker/Compose, Kubernetes, Ansible, DevStack, Vagrant | Golang operator; upstream charts | Preserve upstream deployments; modernize separately | Repeatable documented self-hosted install |
| Topology dumps and examples | API graph data, fixtures and samples | skydive-topology-dumps | Evaluate as test fixtures after license audit | Fixture provenance and schema checks |

## Known implementation-vs-documentation gaps

- The overview page lists seven broad flow capture families. agent/flow_probes.go registers eight handler names (pcapsocket, ovssflow, sflow, gopacket, dpdk, ebpf, ovsmirror, ovsnetflow).
- agent/topology_probes.go contains additional factories not called out in the overview documentation, including bess, blockdev, and hardware.
- analyzer/probes.go creates fabric and peering handlers and supports ovnk8s in addition to the docs' primary analyzer probe list.
- Optional build tags mean the runtime's actual capture capabilities can be smaller than the source registry.

## Implemented compatibility checks

- `scripts/check_probe_inventory.py` verifies that the source files in the pinned core still contain each known agent topology, analyzer topology and flow probe name.
- `tools/compat-smoke/skydive_compat_smoke.py` performs non-destructive REST checks for topology dump, Gremlin topology, Gremlin flows and capture listing; its optional WebSocket mode verifies the flow subscriber handshake.
- Unit tests for the smoke client use an in-process fake HTTP analyzer, so the client contract can be tested without a running Skydive service.

These checks are first-line guards, not a substitute for integration tests against a real agent/analyzer and datastore.

## Required parity gates

No source project may be replaced or removed until all relevant gates pass:

1. Public API and serialized schema comparisons show no unintended breaking changes.
2. Probe/capture registry snapshots contain every upstream-supported name.
3. Gremlin golden tests return the same result sets and flow paths.
4. Graph and flow WebSocket contracts pass in their supported encodings.
5. Historical queries retain their time semantics.
6. Legacy WebUI flows remain usable until a replacement has equivalent workflows.
7. Each companion integration builds and runs in its own environment before any dependency consolidation.
