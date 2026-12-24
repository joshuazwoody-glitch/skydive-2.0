# Upstream source inventory

These references are pinned to exact default-branch commits selected during the initial audit on 2026-12-23. Git submodule entries use the same commit IDs. Advance a pin only after reviewing its diff, license, dependencies, and parity tests.

| Local path | Upstream repository | Branch | Pinned commit | Commit date | Role |
|---|---|---|---|---|---|
| upstream/skydive | https://github.com/skydive-project/skydive.git | master | a4452f21475423ba507db191901357fec8ac98fe | 2024-07-17 | Core engine |
| integrations/skydive-ui | https://github.com/skydive-project/skydive-ui.git | master | 1f732f4e5ab30ed40eb7db8a589ec2bd8df2c2bc | 2021-06-29 | Next-generation UI |
| integrations/grafana-datasource | https://github.com/skydive-project/skydive-grafana-datasource.git | master | bdfa03eda0d55067d89d8ba2a12344249ecebb97 | 2019-05-24 | Grafana datasource |
| integrations/flow-matrix | https://github.com/skydive-project/skydive-flow-matrix.git | master | 0219f3732820e8af0594ead91fe6f4115f8658e9 | 2020-10-21 | Python flow matrix |
| integrations/flow-exporter | https://github.com/skydive-project/skydive-flow-exporter.git | master | 45e41924254e92734fce75c126c4c8a4bf4b2f8f | 2021-09-15 | Flow pipeline |
| integrations/probe-plugins | https://github.com/skydive-project/skydive-plugins.git | master | 069924d33bc1f2af070d683aefffe754e3caeeaf | 2020-05-25 | Probe plugin examples |
| integrations/collectd-plugin | https://github.com/skydive-project/skydive-collectd-plugin.git | master | 1aa21181954be32dfc515ba45adcd056ed826c77 | 2019-11-04 | Collectd metrics adapter |
| deployment/golang-operator | https://github.com/skydive-project/skydive-golang-operator.git | main | 43f93aaaa9c3c888d0645ad5b68ab7091d7e0249 | 2021-03-25 | Kubernetes/OpenShift operator |
| integrations/ansible-collection | https://github.com/ansible-collections/skydive.git | master | 21d837f14ca27dfce9fc35843a27b0d962b4da4b | 2021-03-04 | Ansible modules and lookup plugin (GPL-3.0) |
| deployment/openshift-operator-legacy | https://github.com/openshift/skydive-operator.git | master | e9be85ef3882665541e5ede3880b0d5cdc2e2106 | 2020-10-30 | Legacy CRD-based OpenShift operator |
| deployment/tripleo-inventory | https://github.com/skydive-project/skydive-tripleo-inventory.git | master | 325793166364d0b35ab26b072c081101352364ab | 2019-10-11 | OpenStack TripleO deployment scripts |

## Deliberately not included yet

- skydive-project/skydive-operator: no license metadata verified; another older operator implementation exists.
- skydive-project/puppet-skydive: no license metadata verified and its documented dependency/OS expectations are old.
- skydive-project/skydive-helm: archived; the core repository already has chart assets under contrib/charts.
- skydive-project/skydive-ui-legacy: core already embeds the legacy WebUI in statics/.
- skydive-project/graffiti: core has a local graffiti/ tree and a go.mod replacement to ./graffiti.
- skydive-project/goloxi: remains a core Go module dependency rather than a duplicate source subtree.

The Ansible collection is a separately licensed GPL-3.0 component. The default-branch commit dates of several companion projects are old. Their presence as submodules preserves functionality and provenance; it does not certify modern-runtime compatibility.
