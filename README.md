# Skydive 2.0

A free, self-hosted consolidation of the Skydive network-topology and flow-observability ecosystem.

**Current status:** source-preserving consolidation with pinned upstream components, research/audit documents, reusable skills, CI integrity checks, and a first executable read-only compatibility harness. The companion integrations have not all been modernized or runtime-tested. The original Skydive engine remains the compatibility source of truth.

## What this project preserves

- Distributed agents and analyzer architecture.
- Live network topology, graph history, flow capture, flow enrichment, and Gremlin queries.
- The original REST API, WebSocket graph/flow channels, CLI, and Python client contracts.
- Existing topology and flow probes, including capabilities present in the source registries but not enumerated in the high-level docs.
- The embedded legacy WebUI while the separate next-generation UI is evaluated for feature parity.
- Companion tools for Grafana metrics, flow matrices, flow export pipelines, probe extensions, collectd metrics, Ansible automation, and Kubernetes/OpenStack deployment.

## Repository layout

```text
upstream/skydive/                  # authoritative engine, agent, analyzer, CLI, API and embedded UI
integrations/skydive-ui/           # next-generation UI; optional until parity is demonstrated
integrations/grafana-datasource/   # legacy Grafana datasource; compatibility review required
integrations/flow-matrix/          # Python service-communication matrix
integrations/flow-exporter/        # WebSocket-to-pipeline flow export framework
integrations/probe-plugins/        # sample and memory probe plugin examples
integrations/collectd-plugin/      # collectd metrics sender
integrations/ansible-collection/   # separately licensed Ansible modules and lookup plugin
deployment/golang-operator/        # Kubernetes/OpenShift deployment operator
deployment/openshift-operator-legacy/ # older CRD-based OpenShift operator
deployment/tripleo-inventory/      # OpenStack TripleO deployment helpers
docs/                             # research, feature parity, licensing and merge plan
skills/                           # repeatable documentation, merge, build and module workflows
scripts/                          # bootstrap and repository audit helpers
tools/compat-smoke/               # read-only REST/WebSocket compatibility test client
```

The integration projects remain independently buildable. They are not forced into a single Go module, npm package, or Python environment.

## Get the source

Clone with the pinned upstream projects:

```bash
git clone --recurse-submodules https://github.com/joshuazwoody-glitch/skydive-2.0.git
cd skydive-2.0
```

If the repository was cloned without submodules:

```bash
git submodule sync --recursive
git submodule update --init --recursive
```

On Windows, use Git for Windows or PowerShell for repository operations. Network probes that depend on Linux facilities (for example, Linux netlink, network namespaces, eBPF, or packet capture) should be exercised with a suitable Linux agent/VM; a Windows checkout alone does not make those host probes available.

## Build and verify

After cloning the recursive submodules, use the root Makefile on a Unix-like shell:

    make audit
    make probe-inventory
    make compat-test
    make core-build
    make core-test

Use `make compat-smoke ARGS="--url http://127.0.0.1:8082"` to run read-only checks against a live analyzer. See [the compatibility smoke test](tools/compat-smoke/README.md) and [build profiles](docs/BUILD_PROFILES.md) for details. These commands are component-specific; they do not claim every optional integration has been built.

## Run the original engine

The engine's own deployment instructions remain authoritative. Start with the [official Skydive documentation](https://skydive.network/documentation) and the [upstream README](https://github.com/skydive-project/skydive). The upstream repository includes Docker Compose, Kubernetes, Ansible, and all-in-one deployment assets.

Do not expose an analyzer or packet-capture agent to untrusted networks. Configure authentication and network access controls before using it outside a trusted lab.

## Compatibility rules

1. Do not remove or silently rename upstream REST routes, WebSocket message types, graph metadata, flow fields, Gremlin steps, capture types, or probe names.
2. Preserve the core's embedded UI until the next-generation UI passes a documented feature-parity review.
3. Keep integrations in their own build contexts until dependency and runtime compatibility tests justify consolidation.
4. Pin every upstream submodule to a specific commit. Updates require a source/license/dependency review and a regression run.
5. Add a new module only when the official-docs checklist and source inventory demonstrate a real gap. Do not duplicate a capability already present in the engine.

## Research and implementation plan

- [Research baseline](docs/RESEARCH.md)
- [Feature parity matrix](docs/FEATURE_MATRIX.md)
- [Compatibility smoke test](tools/compat-smoke/README.md)
- [Ecosystem and fork catalog](docs/ECOSYSTEM_CATALOG.md)
- [Architecture and boundaries](docs/ARCHITECTURE.md)
- [License audit](docs/LICENSE_AUDIT.md)
- [Dependency audit](docs/DEPENDENCY_AUDIT.md)
- [Datastore compatibility](docs/DATASTORE_COMPATIBILITY.md)
- [Deployment security](docs/DEPLOYMENT_SECURITY.md)
- [Build profiles](docs/BUILD_PROFILES.md)
- [Merge and execution plan](docs/MERGE_PLAN.md)
- [Pinned upstream inventory](UPSTREAMS.md)
- [Upstream pin maintenance](docs/UPSTREAM_MAINTENANCE.md)

## Reusable workflows

- [Documentation audit](skills/docs-audit/SKILL.md)
- [Repository intake and merge](skills/repo-intake/SKILL.md)
- [Build and regression testing](skills/build-test/SKILL.md)
- [New module development](skills/module-development/SKILL.md)

## License

The original Skydive engine and most selected companion projects are distributed under Apache-2.0. The Ansible collection is GPL-3.0 and remains a separately licensed submodule. Submodule licenses and notices are not replaced by the root repository's license; see [the license audit](docs/LICENSE_AUDIT.md) before redistributing a combined build.
