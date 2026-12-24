---
name: docs-audit
description: Audit official product documentation and source registries into a testable compatibility inventory.
---

# Documentation audit skill

## Purpose

Use this workflow before merging, replacing, or extending a project that has official documentation and a public source repository. Produce evidence-backed architecture notes, an API contract inventory, and a feature checklist that can become tests.

## Inputs

- Canonical project name and repository.
- Official documentation root and API/schema reference.
- Target branch or release tag.
- Intended deployment environments and supported operating systems.

If the official documentation URL is a placeholder or ambiguous, resolve the canonical project first. Do not assume similarly named GitHub projects are related.

## Procedure

1. **Establish identity**
   - Verify the canonical project through its official website and upstream repository.
   - Record repository owner, default branch, license, current branch commit, latest release/tag, and maintenance signals.
   - Distinguish the default branch tip date from repository-wide last-push metadata.

2. **Read official documentation**
   - Read overview, architecture, concepts, install/deployment, configuration, security, API, query language, CLI, SDK/client, plugin and troubleshooting sections.
   - Record components, process boundaries, storage, control plane, event flow, transports, supported integrations, and optional/native prerequisites.
   - Capture exact endpoints, HTTP methods, request fields, response fields, status semantics, auth modes, WebSocket routes/message encodings, CLI names and config keys.
   - Prefer official generated API schemas (OpenAPI/Swagger/protobuf/IDL) over prose if they are available.

3. **Cross-check source**
   - Inspect the source tree and entry points.
   - Find registries/factory functions for plugins, probes, drivers, exporters, command handlers and APIs.
   - Compare source-implemented behavior with documentation. Record undocumented-but-present features as preservation requirements.
   - Search tests and fixtures to find compatibility assumptions.

4. **Audit companion repositories**
   - Search the official organization and references linked from official docs.
   - For each candidate inspect README, repository metadata, default branch tip, latest releases, source language, build/test entry points and LICENSE/NOTICE.
   - Inspect forks by comparing diffs against the selected upstream commit. Do not treat a fork count or similarly named repository as evidence of unique features.
   - Keep name-collision and unrelated projects out of the integration plan.

5. **Build the feature matrix**
   - Use one row per independently testable capability.
   - Record official/core behavior, companion implementation, selected owner, merge decision, dependencies, and acceptance evidence.
   - Mark status as verified, partially verified, unverified, deprecated, or blocked.
   - Never describe a directory, package, or documentation item as a working feature without runtime evidence.

6. **Record risks**
   - List license and notice obligations, unknown licenses, transitive dependency risks, toolchain differences, API/version compatibility, native libraries, operating-system constraints, security assumptions, and unmaintained components.
   - Distinguish confirmed conflicts from risks requiring further verification.

7. **Propose additions only for proven gaps**
   - Compare official documentation and source registries against the feature matrix.
   - Prefer adapters to existing APIs over parallel implementations.
   - For any proposed module specify owner, API, data model, dependencies, security boundary, tests, rollback, and whether it is optional.

## Required outputs

- docs/RESEARCH.md: architecture and source/doc discrepancies.
- docs/FEATURE_MATRIX.md: feature inventory and measurable acceptance criteria.
- docs/ARCHITECTURE.md: system boundaries and data-flow diagram.
- docs/LICENSE_AUDIT.md: license evidence, exclusions, notices and unresolved questions.
- docs/DEPENDENCY_AUDIT.md: language runtimes, dependencies, native prerequisites and compatibility risks.
- docs/MERGE_PLAN.md: phased implementation and definition of done.
- UPSTREAMS.md: exact pinned source commit inventory.

## Quality gates

- Every factual claim has a source URL or repository path.
- API paths and field names are copied exactly and verified against a schema or implementation.
- High-level docs are cross-checked against implementation registries.
- Unknown licenses remain excluded from copied source.
- No feature is marked complete without a repeatable test.
- Research date and inspected commit SHAs are recorded.

## Completion report

Summarize canonical identity, source repos inspected, preserved feature groups, API compatibility surfaces, license/dependency blockers, unverified assumptions, and next tests. State explicitly when the fork inventory is sampled rather than exhaustive.
