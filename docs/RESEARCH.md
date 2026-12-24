# Official Skydive research baseline

**Research date:** 2026-12-23  
**Primary project:** [skydive-project/skydive](https://github.com/skydive-project/skydive)  
**Official documentation:** https://skydive.network/documentation  
**API reference:** https://skydive.network/documentation/api  
**Swagger UI:** https://skydive.network/swagger/

## 1. System shape

Skydive is a distributed network topology and traffic-flow analyzer. Agents collect local topology and flow observations and forward them to an analyzer. The analyzer enriches flow records with graph context, exposes query/control APIs, and persists graph history and flow data.

The important subsystems described by the official architecture page are:

- **Event-based graph engine:** nodes and edges represent network entities and relationships. Graph mutations generate notifications, exposed over WebSocket. Agent graph state uses the memory backend; analyzer persistence can use a configured graph backend.
- **Topology probes:** collect host, virtual networking, container, SDN, and control-plane metadata into the graph.
- **Flow probes and flow tables:** capture/receive packets and maintain per-flow counters and metrics. Agent flow records are forwarded periodically or when flows expire.
- **Flow enhancer:** analyzer-side enrichment attaches topology context such as capture location, origin, and destination.
- **Gremlin engine:** one traversal/query language supports topology and flow requests, including live agent requests and historical datastore queries.
- **Etcd control plane:** API objects such as captures are stored in etcd and watched by agents.
- **On-demand probes:** watch capture objects and graph state; a Gremlin selector is matched against nodes before capture starts.

Sources: [official overview and architecture](https://skydive.network/documentation/), [official API documentation](https://skydive.network/documentation/api), [upstream source](https://github.com/skydive-project/skydive).

## 2. Topology probe inventory

The overview documentation lists these agent topology probes:

- Docker, ethtool, libvirt, LLDP, LXD, Netlink, network namespaces, Neutron, OVSDB, OpenContrail, runC, socket information, and VPP.

It lists these analyzer probes:

- Istio, Kubernetes, and OVN.

The current upstream source registry is a more complete parity source than the older overview list. The agent source also names BESS, block devices, and hardware, and wires the host/container, Docker, libvirt, LLDP, LXD, Netlink, NetNS, Neutron, OpenContrail, OVSDB, runC, socketinfo, and VPP probes. Analyzer registration adds fabric and peering handlers and includes OVN-Kubernetes alongside OVN, Kubernetes, and Istio.

For Kubernetes, the docs describe graph entities covering clusters/namespaces; nodes/pods/containers; PV/PVC/storage classes; services/endpoints/ingress/network policies; workloads; and configuration objects. They also describe ownership, logical relationship, and Kubernetes-to-physical-host edges.

**Merge rule:** use both documentation and source registries. Do not trim an implemented probe just because it is missing from an older docs page.

## 3. Flow capture inventory

The official overview names sFlow, AFPacket, PCAP, PCAP socket, DPDK, eBPF, and Open vSwitch port mirroring.

The source registry in agent/flow_probes.go names eight handlers:

- pcapsocket
- ovssflow
- sflow
- gopacket (the gopacket package provides AFPacket and PCAP paths)
- dpdk
- ebpf
- ovsmirror
- ovsnetflow

The source tree also includes capture targets such as local, ERSPAN, and NetFlow v5. Build tags / native dependencies can make some capture modes unavailable in a particular build, so a registered probe is not proof that every host supports it.

**Merge rule:** preserve capture type names and schemas. Make optional/native capture capabilities explicit at build and runtime rather than silently reporting them as available.

## 4. Gremlin and query contract

The docs define Gremlin as a left-to-right chain of traversal steps over graph vertices and edges. Documented steps include V, E, Has, HasEither, HasKey, In, Out, Both, Descendants, and edge traversal steps. The language also adds network-specific flow traversal operations.

Representative requests:

- POST /api/topology with a JSON body containing GremlinQuery for topology or flow results.
- G.V() to retrieve graph vertices.
- G.Flows() to traverse captured flows.
- G.V().Has('Name', 'br-int').Out() to traverse graph relationships.

Do not replace Gremlin with an incompatible query DSL. Any new query UI or query adapter must compile to, or faithfully call, the upstream query contract.

Source: [Gremlin documentation](https://skydive.network/documentation/api-gremlin).

## 5. API and client contract

### REST

The documentation demonstrates:

- POST /api/topology for topology and flow queries.
- POST /api/capture to create an on-demand capture from a Gremlin selector.
- GET /api/capture to list captures.
- DELETE /api/capture/{id} to stop/remove a capture.
- A Swagger-described API for the remaining API resources and operations.

The Swagger UI is published at https://skydive.network/swagger/. In the source tree, Swagger base/definition/operation templates live under api/server/; generated API specifications should be regenerated from source rather than hand-maintained as a competing contract.

### WebSocket

The flow subscriber endpoint is /ws/subscriber/flow; documentation says flow events can be streamed as JSON or Protobuf. The Python client docs also demonstrate graph event subscription and graph publication through /ws/publisher.

### Python client

The skydive-client package contains REST and WebSocket clients. The docs describe topology/flow lookup, capture create/list/delete, graph event listening, graph injection, CLI usage, and dump/inject workflows.

Sources: [API docs](https://skydive.network/documentation/api), [Python client docs](https://skydive.network/documentation/api-python).

## 6. CLI and operational functionality

The official documentation includes CLI areas for topology requests, flow requests, flow capture, packet injection, alerting, and topology rules. The core also ships configuration, packaging, Docker, Kubernetes, Ansible, OpenStack/DevStack, and Vagrant assets.

Deployment modes documented upstream include:

- All-in-one (agent and analyzer in one process).
- Separate agent, analyzer, and client commands.
- Docker and Docker Compose, including Elasticsearch.
- Kubernetes deployment with analyzer service and agent DaemonSet.
- Ansible roles for analyzer and agent.
- OpenStack/DevStack integration.

Source: [getting started](https://skydive.network/documentation/getting-started), [deployment docs](https://skydive.network/documentation/deployment).

## 7. Companion projects discovered

| Project | Purpose | Initial disposition |
|---|---|---|
| [skydive-ui](https://github.com/skydive-project/skydive-ui) | Next-generation TypeScript/React web UI | Preserve as optional UI; its own README warns it does not yet implement every legacy feature. |
| [skydive-grafana-datasource](https://github.com/skydive-project/skydive-grafana-datasource) | Grafana datasource using Gremlin queries | Preserve separately; compatibility with current Grafana must be tested. |
| [skydive-flow-matrix](https://github.com/skydive-project/skydive-flow-matrix) | Python flow matrix built from socket information | Preserve as a separate optional tool. |
| [skydive-flow-exporter](https://github.com/skydive-project/skydive-flow-exporter) | Flow pipeline: classify/filter/transform/mangle/store/encode/compress/account/write | Preserve as a separate process/module. |
| [skydive-plugins](https://github.com/skydive-project/skydive-plugins) | Agent/analyzer probe plugin examples, including sample and memory probes | Preserve as extension reference; project describes itself as work in progress. |
| [skydive-collectd-plugin](https://github.com/skydive-project/skydive-collectd-plugin) | Sends collectd metrics to Skydive Agent | Preserve as optional external metrics integration. |
| [skydive-golang-operator](https://github.com/skydive-project/skydive-golang-operator) | Kubernetes/OpenShift operator for analyzer, agents, exporter, and Prometheus connector | Preserve as an optional deployment integration; isolate its toolchain. |
| [goloxi](https://github.com/skydive-project/goloxi) | Generated Go OpenFlow 1.0–1.5 serialization library | Keep as a Go dependency; the core already imports it. |
| [graffiti](https://github.com/skydive-project/graffiti) | Graph framework | Do not duplicate: the core has a local graffiti/ tree and replaces the module with ./graffiti. |

This is a shortlist of projects with a direct technical relationship to the official Skydive ecosystem, not a claim that every repository with “skydive” in its name is related. Generic/name-collision repositories and unchanged forks do not add a separate capability.

## 8. Source-vs-doc discrepancies to track

1. High-level docs omit BESS, blockdev, and hardware entries that appear in the agent source.
2. High-level docs omit OVS NetFlow and OVS sFlow handlers present in the flow registry.
3. The separate next-generation UI explicitly says it lacks some legacy features; it cannot replace the embedded UI until a feature-by-feature parity test passes.
4. The Grafana datasource describes Grafana 3.x-era support and uses an old Grunt-based build. Current Grafana support is unverified.
5. Some native probes are conditional on platform, build tags, libraries, kernel facilities, or host permissions. Capability reporting must reflect runtime reality.


## 9. Additional deployment integrations and fork results

The expanded organization and community search identified three more useful deployment adapters:

- [Ansible collection](https://github.com/ansible-collections/skydive): contains Ansible modules for captures, graph edges and nodes, plus a Skydive lookup plugin. Its repository metadata identifies GPL-3.0, so it is included as a separate component with its own license boundary.
- [OpenShift operator](https://github.com/openshift/skydive-operator): a CRD/controller-based operator with RBAC, webhook and certificate-management assets. Its go.mod targets Go 1.13, Kubernetes 0.18.6 and controller-runtime 0.6.3. It is retained as a legacy/alternate deployment reference, not the default operator.
- [TripleO inventory](https://github.com/skydive-project/skydive-tripleo-inventory): scripts and inventory helpers for deploying Skydive on OpenStack TripleO; Apache-2.0.

### Fork comparison

GitHub compare was run for three confirmed forks against the official upstream master. Each had zero commits ahead of upstream on its default branch:

- lebauce/skydive: 575 commits behind.
- redhat-cip/skydive: 4,249 commits behind.
- Orange-OpenSource/skydive: archived and 1,501 commits behind.

These forks were not merged because their selected default-branch histories contain no unique commits ahead of upstream. [beacon-cetic/skydive](https://github.com/beacon-cetic/skydive) describes Beacon-specific modifications and is old, but the audit did not establish a safe merge-base diff; it remains a patch-review candidate only.

The organization catalog also includes deployment/build/documentation repositories, Go helper dependencies, and duplicate components. See [ECOSYSTEM_CATALOG.md](ECOSYSTEM_CATALOG.md) for the full disposition, license status, and excluded name-collision projects. This is a structured review of the official organization and representative fork candidates, not a claim that every public GitHub search hit was inspected.
