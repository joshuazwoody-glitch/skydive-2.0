# Build profiles

The repository intentionally does not use one root dependency environment. Each upstream component has its own language runtime, lockfiles, native prerequisites and test commands.

## Bootstrap

From Linux, macOS or Git Bash:

    bash scripts/bootstrap.sh

On Windows PowerShell:

    .\scripts\bootstrap.ps1

The bootstrap initializes the exact commit pins in the parent repository. It does not advance the modules to newer branch heads.

## Root helper targets

Run make help to see available targets. Run make probe-inventory after initializing the core submodule to protect the source registry baseline. Use make sync-upstreams for a dry-run view of configured remote branches; only use make sync-upstreams ARGS=--apply when the parent worktree is clean and you are ready to review updated pins.

| Target | Action | Important caveat |
|---|---|---|
| make bootstrap | Initialize recursive submodules | Requires Git and network access to public GitHub repositories |
| make sync-upstreams | Preview configured source branches; use ARGS=--apply to advance pins | Requires a clean parent worktree; review changes before committing |
| make audit | Check submodule initialization, pin state and root license files | Does not scan transitive package licenses |
| make probe-inventory | Verify expected agent/analyzer/flow probe names remain in the pinned core source | Static source-presence check; not a runtime capability test |
| make compat-test | Run the compatibility smoke client's unit tests with an in-process fake analyzer | Does not require a live Skydive instance |
| make compat-smoke ARGS="--url ..." | Run read-only topology, Gremlin, and capture-list checks against an analyzer | Requires a reachable analyzer; optional WebSocket check needs websocket-client |
| make core-build | Run the upstream default binary build | Requires Go, native development libraries, protoc and npm as documented upstream |
| make core-static | Attempt the optional statically linked binary build | Also requires compatible static system libraries; may not be available on every runner |
| make core-test | Run upstream Go unit tests | This is not a substitute for privileged functional capture tests |
| make ui-build | Install and compile the next-generation UI | Old React/TypeScript/Material UI dependency set; legacy feature parity is incomplete |
| make grafana-build | Install and compile the Grafana datasource | Legacy Grunt toolchain; modern Grafana compatibility remains unverified |
| make matrix-venv | Create .venv-flow-matrix and install the flow matrix | Graphviz must also be installed at OS level |

The Makefile assumes a Unix-like shell. Windows users can use Git Bash or WSL for Make targets; the PowerShell script is provided for submodule bootstrap.

## Compatibility smoke client

The standard-library client under tools/compat-smoke checks GET /api/topology, POST /api/topology with G.V() and G.Flows().Limit(1), and GET /api/capture. It does not create captures or modify analyzer state. Add --websocket after installing tools/compat-smoke/requirements-websocket.txt to check the documented flow-subscriber handshake.

Run make compat-test without a server. Run make compat-smoke ARGS="--url http://127.0.0.1:8082" against a live analyzer. Use SKYDIVE_USERNAME and SKYDIVE_PASSWORD environment variables for authentication rather than putting secrets into command history.

## Core engine

A separate GitHub Actions workflow installs the upstream-documented Linux prerequisites, builds the pinned engine with Go 1.21.1 and runs its Go unit tests. Follow [the official build guide](https://skydive.network/documentation/build) for additional optional capture backends.

The engine's own Makefile is the authoritative build interface. The root core-build target uses its default binary build; core-static is an optional static-link attempt. The upstream README also documents all-in-one, Docker, Compose and Kubernetes deployment modes.

Record Go version, build tags, OS, architecture, native library versions and command output for each build. The core module declares Go 1.21 and toolchain go1.21.1 at the pinned source revision.

## Optional integrations

### Next-generation WebUI

Build inside integrations/skydive-ui. Its README provides npm install, npm start and npm build workflows. Do not remove the embedded legacy UI based only on a successful build: feature parity is a separate test gate.

### Grafana datasource

Build inside integrations/grafana-datasource following its README. It advertises Grafana 3.x-era support, so test against a specific modern Grafana version before deployment.

### Flow matrix

Use the dedicated .venv-flow-matrix environment. Install Graphviz separately, and test the CLI against a deterministic Skydive flow/socket dataset.

### Flow exporter

Use its own Go module and README. Test the websocket flow input, each pipeline stage, output target, retry behavior and record counts with a local analyzer and local object store.

### Probe plugins and collectd

The plugin examples and collectd shared object have native/core-version requirements. Compile only against the pinned core and record the host libraries, collectd version, build flags and plugin load result.

### Operators and Ansible

Keep the Go operators in their own module/toolchain. The old OpenShift operator uses Go 1.13/Kubernetes 0.18-era libraries; the newer Go operator documents Go 1.15.7. The Ansible collection is GPL-3.0 and requires its own Ansible/ansible.netcommon compatibility environment.

## What has not been run yet

The GitHub Actions workflows verify submodule integrity, license-file presence, probe-name retention, and the compatibility client's unit tests. A recursive clone and native core/integration builds have not been executed in this remote editing environment; follow make bootstrap and make audit, then run the build profiles required for the intended host.


## Datastore backend

Skydive's existing Elasticsearch storage path remains the baseline. OpenSearch is an Apache-2.0 candidate for a self-hosted open-source profile, but it is not yet certified as a drop-in replacement. Follow docs/DATASTORE_COMPATIBILITY.md and run the full graph/flow/history contract test before using it for persistent deployments.
