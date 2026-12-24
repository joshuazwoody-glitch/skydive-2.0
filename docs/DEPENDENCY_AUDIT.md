# Dependency and toolchain audit

**Checked:** 2026-12-23

## Confirmed toolchains

| Component | Observed baseline | Risk / treatment |
|---|---|---|
| Core engine | Go module declares Go 1.21 and toolchain go1.21.1 | Use a pinned Go 1.21-compatible build initially. Upgrade core dependencies in small tested batches. |
| Core storage / control plane | Elasticsearch client v7.0.32, etcd v2 client v2.305.13 and other etcd v3 modules | Keep upstream storage semantics. Test supported Elasticsearch and etcd versions before changing clients or migration formats. |
| Core Kubernetes integrations | Kubernetes API/apimachinery/client-go v0.29.3, Istio API/client 2021-era versions | Keep as core-owned dependencies; test Kubernetes API compatibility before updating. |
| Core packet/network support | gopacket, eBPF, DPDK, OVS, libvirt, netlink and native/system libraries | Linux/kernel/library/permission-specific. A successful Go compile does not prove every capture mode works on a host. |
| Next-generation UI | React 16.14, TypeScript 3.9, Material UI 4, Webpack 5.21, webpack-dev-server 3.11 | Old frontend stack and incomplete feature parity. Keep isolated; update framework packages only after analyzer/UI smoke tests. |
| Grafana datasource | package version 1.2.0; Grunt, Babel 7, Mocha 6; README claims Grafana >=3.x | Legacy toolchain and no verified compatibility with current Grafana. Keep isolated and mark as compatibility hold until built/tested on target Grafana versions. |
| Flow matrix | Python package depends on skydive-client >=0.4.2 and requires Graphviz | Keep a separate Python environment; test against the chosen Python version and the pinned analyzer/client. |
| Flow exporter | Independent Go pipeline consuming Skydive flow WebSocket data | Keep as a separate process/module; preserve its stages and avoid pulling its dependency versions into the core module. |
| Go operator | README says it was built with Go 1.15.7 and targets OpenShift/Kind workflows | Keep a separate Go module and deployment artifact. Validate API compatibility against the selected core commit before enabling it. |
| Collectd plugin | Requires collectd source tree/API and builds a shared object | Separate native build; do not make it a core build requirement. |
| Probe plugin examples | Plugin repository is explicitly described as work in progress | Use as examples only; add maintained compatibility tests before relying on third-party plugins. |

## Risks and mitigations

### Multiple Go toolchains

The core uses Go 1.21. The Go operator documentation refers to Go 1.15.7. Flattening these into one Go module can change module resolution and make old generated code or Kubernetes dependencies fail.

**Mitigation:** each submodule keeps its own go.mod and CI job. A shared root go.work file should not be added until the exact module versions and replace directives are reconciled.

### Separate JavaScript applications

The UI and Grafana datasource are different applications with different dependency graphs and build tooling. The UI pins older React/TypeScript and a legacy Material UI generation; the datasource has a Grunt-based project and no meaningful npm test script in its package manifest.

**Mitigation:** keep separate package manifests, lockfiles, build commands, and test jobs. Do not create one root package.json.

### Python and native builds

The flow matrix requires the Skydive Python client and Graphviz. The collectd plugin requires the collectd source/API and produces a shared object. DPDK/eBPF/pcap features also depend on system libraries, kernel capabilities, and privileges.

**Mitigation:** define optional build profiles and surface exact prerequisites. Do not make optional native features look universally available.

### Operating system boundary

The core registers or enables some topology probes only on Linux, and several flow capture backends rely on Linux networking/kernel features. Windows can be used for source editing and repository management, but host-level capture should be tested with a Linux agent/VM and the required permissions.

### Dependency upgrades

The core go.mod contains a large historical dependency graph and replacement directives (including eBPF and Viper forks). Blindly running broad dependency upgrades can break APIs or change capture behavior.

**Mitigation:** capture the baseline with go list -m all, test one dependency family at a time, and keep probe/REST/Gremlin regression suites as upgrade gates.

## Required checks before release

- Record Go, Node, Python, Grafana, Elasticsearch, etcd, Kubernetes, collectd, kernel, and native-library versions.
- Generate an SBOM and license inventory for the entire release, including submodule and transitive dependencies.
- Build optional probes individually and record compile-time/runtime availability.
- Run API, WebSocket, Gremlin, UI, and export compatibility tests.
- Document Linux capabilities and required privileges for every packet capture backend.


## Additional integration toolchains

| Component | Observed baseline | Risk / treatment |
|---|---|---|
| Ansible collection | Ansible collection metadata lists ansible.netcommon as a dependency; source exposes capture, edge and node modules plus a lookup plugin | GPL-3.0 component with its own Python/Ansible runtime. Keep independently licensed and separately packaged; verify compatibility with the selected ansible-core and ansible.netcommon versions. |
| OpenShift operator (legacy) | Go module declares Go 1.13, Kubernetes API/client-go v0.18.6 and controller-runtime v0.6.3 | Historical operator generation. Keep isolated from the Go 1.21 core and Go 1.15.7 operator; do not combine modules or assume current cluster compatibility. |
| TripleO inventory | Shell/YAML deployment helpers for OpenStack TripleO | Keep optional; verify against the target TripleO release and configuration conventions. |

The broader license and fork inventory is documented in docs/ECOSYSTEM_CATALOG.md. A repository's pushed_at value is not necessarily the date of its default-branch tip; the exact commit date is the pin recorded in UPSTREAMS.md.


## Datastore licensing and compatibility

The core uses the Elasticsearch 7 client library and historical datastore APIs. Elasticsearch's licensing changed before 7.11; the current Elastic FAQ describes AGPLv3 as an additional source option alongside SSPL and Elastic License 2.0, while default release distributions remain under Elastic License 2.0. OpenSearch is Apache-2.0 and documents backward REST compatibility with Elasticsearch 7.10.

OpenSearch is therefore a candidate for a fully open-source self-hosted storage profile, but it is not yet certified against Skydive's mappings, index lifecycle, history queries, or Gremlin-backed datastore access. Do not advertise it as a drop-in backend until the contract test in docs/DATASTORE_COMPATIBILITY.md passes.

Sources: https://www.elastic.co/pricing/faq/licensing and https://opensearch.org/faq/.
