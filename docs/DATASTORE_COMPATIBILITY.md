# Datastore compatibility decision

**Research date:** 2026-12-23  
**Status:** candidate for testing; not yet certified as a Skydive backend

## Current Skydive dependency

The pinned Skydive core uses the Elasticsearch API for analyzer graph/flow storage. Its Go module includes the Elasticsearch 7 client library github.com/olivere/elastic/v7 at v7.0.32. The documentation and deployment assets use an Elasticsearch datastore for historical graph and flow data.

The datastore is not merely a generic document store. Skydive relies on its query, indexing, timestamp and historical traversal semantics. Compatibility must cover the actual requests and index mappings emitted by Skydive, not just whether the cluster starts.

## Licensing options

Elastic's current licensing FAQ explains that Elasticsearch/Kibana source moved away from Apache-2.0 shortly before 7.11. Elastic later added AGPLv3 as an option for source code, alongside SSPL and Elastic License 2.0; Elastic says its default release distribution remains under Elastic License 2.0. The FAQ also says the Elasticsearch client libraries remain Apache-2.0.

OpenSearch states that it is derived from Elasticsearch 7.10.2, is released under Apache-2.0, and maintains backward REST APIs for Elasticsearch 7.10. OpenSearch is a separate project with its own roadmap.

Sources:
- [Elastic software licensing FAQ](https://www.elastic.co/pricing/faq/licensing)
- [OpenSearch FAQ](https://opensearch.org/faq/)

## Decision

1. Keep the existing Skydive Elasticsearch storage implementation unchanged in the compatibility baseline.
2. Evaluate OpenSearch as the preferred fully open-source self-hosted datastore option.
3. Do not claim support until Skydive is run against a pinned OpenSearch image and passes the full storage contract suite.
4. Do not assume an Elasticsearch 7 client automatically supports every later OpenSearch release.
5. Do not migrate existing Elasticsearch indices without a tested backup, restore and index-compatibility plan.

## Required compatibility test

Run the pinned core against a disposable OpenSearch instance and verify:

- analyzer startup, health and authentication;
- graph node/edge mutation writes and retrieval;
- historical graph queries at and between timestamps;
- flow document indexing, counters, timestamps and filtering;
- Gremlin queries that read stored graph and flow data;
- index creation, mappings, aliases, templates and rollover behavior used by the core;
- restart recovery and retention/deletion behavior;
- error handling when the datastore is unavailable or rejects a request.

Capture HTTP request/response traces with secrets removed, compare result sets against the supported Elasticsearch baseline, and save the exact server/client versions.

## Release policy

- Until the test passes, label OpenSearch as experimental/under evaluation.
- If it passes, document the tested OpenSearch major/minor version range and make datastore selection an explicit configuration option.
- If it fails, implement a narrow adapter or patch only after documenting the incompatible APIs and their tests.
- Keep Elasticsearch-compatible support where needed for users with existing deployments; do not remove the original backend as part of the initial repository consolidation.
