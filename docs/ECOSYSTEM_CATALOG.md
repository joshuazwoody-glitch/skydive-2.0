# Skydive ecosystem and fork catalog

**Search date:** 2026-12-23  
**Canonical source:** https://github.com/skydive-project/skydive  
**Method:** official organization repository search, related-repository search, selected README/license/tree inspection, and GitHub compare for representative forks.

This catalog intentionally separates runtime components from deployment helpers, build infrastructure, documentation, forks and name collisions. A GitHub search hit containing “skydive” is not sufficient evidence that it implements the network analyzer.

## Selected source components

| Repository | Purpose found in source/docs | License | Pinned path | Decision |
|---|---|---|---|---|
| [skydive-project/skydive](https://github.com/skydive-project/skydive) | Main engine: agent, analyzer, graph, probes, Gremlin, REST, WebSocket, CLI, Python client and embedded UI | Apache-2.0 | upstream/skydive | Core compatibility anchor |
| [skydive-project/skydive-ui](https://github.com/skydive-project/skydive-ui) | Next-generation React/TypeScript UI | Apache-2.0 | integrations/skydive-ui | Optional client; README explicitly states it does not yet include all legacy features |
| [skydive-project/skydive-grafana-datasource](https://github.com/skydive-project/skydive-grafana-datasource) | Grafana datasource with Gremlin query editor | Apache-2.0 | integrations/grafana-datasource | Preserve as isolated legacy integration; modern Grafana support unverified |
| [skydive-project/skydive-flow-matrix](https://github.com/skydive-project/skydive-flow-matrix) | Python/Graphviz service communication matrix based on socket information | Apache-2.0 | integrations/flow-matrix | Optional analysis tool |
| [skydive-project/skydive-flow-exporter](https://github.com/skydive-project/skydive-flow-exporter) | WebSocket flow pipeline with classification, filtering, transform/mangle, storage, encoding, compression, accounting and write stages | Apache-2.0 | integrations/flow-exporter | Optional flow-processing service |
| [skydive-project/skydive-plugins](https://github.com/skydive-project/skydive-plugins) | Agent/analyzer probe plugin examples, including sample and memory | Apache-2.0 | integrations/probe-plugins | Extension reference; README calls it work in progress |
| [skydive-project/skydive-collectd-plugin](https://github.com/skydive-project/skydive-collectd-plugin) | Collectd metrics sender to the Skydive Agent | Apache-2.0 | integrations/collectd-plugin | Optional native integration |
| [skydive-project/skydive-golang-operator](https://github.com/skydive-project/skydive-golang-operator) | Operator to deploy analyzer, agents, flow exporter, and Prometheus connector | Apache-2.0 | deployment/golang-operator | Main optional operator candidate; isolated old Go toolchain |
| [openshift/skydive-operator](https://github.com/openshift/skydive-operator) | Kubernetes operator with Skydive CRD/controller, RBAC and webhook/cert-manager deployment assets | Apache-2.0 | deployment/openshift-operator-legacy | Preserve as a legacy/alternate controller reference; Go 1.13 and Kubernetes 0.18-era dependencies |
| [skydive-project/skydive-tripleo-inventory](https://github.com/skydive-project/skydive-tripleo-inventory) | Scripts and inventory helpers for deploying Skydive on OpenStack TripleO | Apache-2.0 | deployment/tripleo-inventory | Optional OpenStack deployment adapter |
| [ansible-collections/skydive](https://github.com/ansible-collections/skydive) | Ansible collection with capture, edge and node modules plus a Skydive lookup plugin | GPL-3.0 | integrations/ansible-collection | Preserve as a separately licensed automation package; do not relicense or statically combine with Apache components |

All selected submodules are pinned to exact commits in UPSTREAMS.md. Their source and license files are retrieved by cloning with recursive submodules.

## Other official organization repositories

The official organization search surfaced the following additional related projects. These are not ignored; each has a recorded disposition.

| Repository | Category | Disposition |
|---|---|---|
| skydive-project/skydive-ui-legacy | Legacy UI | The core repository already contains its legacy UI under statics/ui. Keep that implementation until the newer UI passes parity. |
| skydive-project/graffiti | Graph framework | Core has its own graffiti/ source tree and a Go module replace directive to ./graffiti. Do not add a duplicate copy. |
| skydive-project/goloxi | OpenFlow Go library | Already a core dependency; its README describes OpenFlow 1.0–1.5 support and experimental status. |
| skydive-project/go-debouncer | Go helper library | Core dependency, not a separate runtime feature. |
| skydive-project/dede | Go helper/dependency | Appears in core go.mod; keep as a transitive dependency and include in the final SBOM/license scan. |
| skydive-project/skydive-operator | Older operator/NetFlow collector installation path | GitHub repository metadata did not expose a license; hold until its actual LICENSE and notices are verified. |
| skydive-project/puppet-skydive | Puppet modules for analyzer/agent installation | License metadata was not identified; README describes old Puppet dependencies and CentOS 7-era testing. Hold pending license and compatibility review. |
| skydive-project/skydive-helm | Helm deployment charts | Archived; core already contains deployment chart material under contrib/charts. Keep the core copy as the baseline. |
| skydive-project/skydive-topology-dumps | Topology dump examples | Apache-2.0 metadata, but the inspected main tree at audit time contained only README.md and LICENSE. No data fixtures to merge at that pin. |
| skydive-project/skydive.network | Documentation website | Documentation source, not a runtime module. Official hosted docs remain the user-facing reference. |
| skydive-project/skydive-binaries | Published binaries | Release artifact repository; do not mix generated binaries into source modules. |
| skydive-project/skydive-ci | CI/build infrastructure | Development infrastructure, not an end-user runtime feature. Reuse selected build ideas only after reviewing workflows. |
| skydive-project/skydive-presentations | Presentations | Documentation/community material, not runtime code. |
| skydive-project/github-webhook-proxy | Webhook/CI infrastructure | Not part of the analyzer feature surface. |
| skydive-project/graffiti-ui | Graph UI helper | Inspect if a later UI feature requires unique reusable components; not selected as a separate source dependency in this first pass. |

## Fork audit

Representative fork refs were compared with the official upstream master using GitHub's compare endpoint. The compare showed zero commits ahead of upstream for all three selected forks; they are older ancestors, not independently maintained feature branches on their default branch.

| Repository | GitHub relation | Compare result vs upstream master | Decision |
|---|---|---|---|
| [lebauce/skydive](https://github.com/lebauce/skydive) | Fork of skydive-project/skydive | 0 ahead; 575 behind | No unique default-branch commits to merge |
| [redhat-cip/skydive](https://github.com/redhat-cip/skydive) | Fork of skydive-project/skydive | 0 ahead; 4,249 behind | No unique default-branch commits to merge |
| [Orange-OpenSource/skydive](https://github.com/Orange-OpenSource/skydive) | Archived fork of skydive-project/skydive | 0 ahead; 1,501 behind | Archived; no unique default-branch commits to merge |

Other fork candidates and clones were found by name search. The search also returned unrelated skydiving applications, iOS projects, generic “open-skydive” names, and repositories with no verified connection to the Skydive network analyzer. They are not treated as relevant forks without a confirmed parent or code relationship.

[beacon-cetic/skydive](https://github.com/beacon-cetic/skydive) describes itself as “skydive modifications for Beacon project” and has an old activity date (2017). GitHub does not mark it as a fork, and no merge-base comparison was established during this audit. Treat it as a possible historical patch source only; do not import until its diff is inspected against upstream and unique changes pass tests.

## Remaining search limits

- This is an audit of the official organization catalog and representative fork candidates, not a byte-for-byte review of every public GitHub repository with the word “skydive”.
- The three official forks above were compared; other third-party copies need their own diff if evidence of unique maintained code appears.
- Repositories with unknown licenses remain listed as held rather than silently copied.
- Project commit dates are from the pinned default-branch commit, not merely the repository-wide last-push field.
