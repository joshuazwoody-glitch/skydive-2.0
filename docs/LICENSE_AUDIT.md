# License audit

**Checked:** 2026-12-23  
**Policy:** do not import a third-party tree until its license is positively identified and required notices can be retained.

## Selected source modules

GitHub repository metadata identifies the following selected repositories as Apache-2.0. The upstream READMEs for the core, UI, datasource, probe plugins, and collectd plugin also state Apache License 2.0.

| Repository | License evidence | Inclusion |
|---|---|---|
| skydive-project/skydive | Apache-2.0 GitHub metadata and LICENSE file | Included as core submodule |
| skydive-project/skydive-ui | Apache-2.0 GitHub metadata and README | Included as optional UI submodule |
| skydive-project/skydive-grafana-datasource | Apache-2.0 GitHub metadata; package.json says Apache 2.0 | Included as optional integration |
| skydive-project/skydive-flow-matrix | Apache-2.0 GitHub metadata and setup.py license field | Included as optional Python tool |
| skydive-project/skydive-flow-exporter | Apache-2.0 GitHub metadata | Included as optional flow pipeline |
| skydive-project/skydive-plugins | Apache-2.0 GitHub metadata and README | Included as plugin reference |
| skydive-project/skydive-collectd-plugin | Apache-2.0 GitHub metadata and README | Included as optional metrics integration |
| skydive-project/skydive-golang-operator | Apache-2.0 GitHub metadata | Included as optional deployment controller |
| skydive-project/goloxi | Apache-2.0 GitHub metadata and README | Kept as upstream Go dependency; not duplicated |
| skydive-project/graffiti | Apache-2.0 GitHub metadata | Do not duplicate; core contains its own graffiti/ source tree |
| skydive-project/graffiti-ui | Apache-2.0 GitHub metadata | Not selected; no distinct need shown in the initial feature audit |
| skydive-project/skydive-ui-legacy | Apache-2.0 GitHub metadata | Not selected as a second source tree; core already embeds the legacy UI |

Selected submodules keep their original remotes, pinned commits, license files, notices, and independent history. The root repository's license does not replace a submodule's license.

## Hold / exclude until reviewed

- **skydive-project/skydive-operator:** GitHub's repository metadata did not identify a license in the audit. The README describes a full analyzer/agent deployment and a NetFlow collector option, but no license has been positively established here. Do not import or copy it until its LICENSE and file-level notices are inspected.
- **skydive-project/puppet-skydive:** GitHub's repository metadata did not identify a license. Its README also lists old Puppet module constraints and old tested operating systems. Keep it out of the combined source until license and maintenance review.
- **skydive-project/skydive-topology-dumps:** useful as test fixtures, but its license and the provenance of every dump must be checked before redistribution.
- **dede:** appears in the core Go module dependency graph, but was not selected as a separately vendored project. Audit its license along with the complete resolved dependency graph before publishing a binary bundle.

Missing GitHub license metadata does not prove that a repository is unlicensed; it means the evidence is insufficient for inclusion in this merge.

## Forks

The official core repository reports hundreds of forks. Fork count is not a feature. A fork should be considered only when a diff against the selected upstream commit demonstrates maintained, unique code or fixes not already upstream. The sampled redhat-cip/skydive repository is marked as a fork of the official project and its repository metadata shows an old last push (2017-02-22); it is not selected as a separate product implementation.

This audit is a source-selection record, not a legal opinion. Before publishing a binary or source archive, run an automated license inventory over all submodules and resolved Go, npm, and Python dependencies, and retain NOTICE / attribution material.
