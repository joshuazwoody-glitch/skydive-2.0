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


## Additional independently licensed components

| Repository | License evidence | Treatment |
|---|---|---|
| ansible-collections/skydive | GitHub repository metadata identifies GPL-3.0; repository contains a LICENSE file and galaxy.yml | Included only as its own submodule under integrations/ansible-collection. Keep its GPL-3.0 terms and dependencies intact. Do not relicense it as Apache-2.0 or copy its modules into the core package. |
| openshift/skydive-operator | GitHub repository metadata identifies Apache-2.0; repository contains LICENSE | Included separately as a legacy/alternate operator reference. |
| skydive-project/skydive-tripleo-inventory | GitHub repository metadata and README identify Apache-2.0 | Included separately as an OpenStack TripleO deployment adapter. |

The Ansible collection and Apache-2.0 projects are separate components in this aggregate repository. Their independent licenses must remain visible in source archives, release manifests, package metadata and SBOMs. Before producing a combined distribution or redistributing the Ansible collection together with other artifacts, review the distribution format and its GPL-3.0 obligations.

## Representative fork comparison

The following default-branch refs were compared against skydive-project/skydive master using GitHub's compare endpoint:

- lebauce/skydive: zero commits ahead, 575 behind.
- redhat-cip/skydive: zero commits ahead, 4,249 behind.
- Orange-OpenSource/skydive: zero commits ahead, 1,501 behind; repository is archived.

These refs are older ancestors of upstream rather than default branches with unique commits. No fork source was copied. The beacon-cetic/skydive project self-describes as a Beacon-specific modification, but a merge-base diff was not verified; it remains excluded until its unique patch set is reviewed.

