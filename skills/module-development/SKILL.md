---
name: module-development
description: Design and implement a new Skydive extension only when the official parity audit proves a missing capability.
---

# New module development skill

## Purpose

Implement extensions without creating a competing topology/flow model or breaking the existing Skydive client ecosystem.

## Entry criteria

Before creating a module:

1. Identify the official documentation requirement.
2. Search the core source, probe registries, generated API definitions and companion repositories.
3. Add a row to FEATURE_MATRIX.md showing the gap and why existing functionality does not satisfy it.
4. Decide whether the capability belongs in the core, an agent probe, an analyzer plugin, a client adapter, or deployment tooling.
5. Confirm license compatibility and dependency/toolchain isolation.

If existing core behavior already satisfies the requirement, improve tests or documentation instead of implementing a duplicate.

## Design checklist

- Define one responsibility and explicit ownership.
- Reuse the existing graph node/edge and flow schemas.
- Use the existing Gremlin, REST or WebSocket contract when integrating with the analyzer.
- Keep API additions additive; define versioning for any unavoidable breaking change.
- Specify authn/authz, TLS, input validation, secrets, logs, resource limits and failure behavior.
- Make native privileges and OS requirements explicit.
- Avoid mandatory cloud services or paid APIs for a self-hosted deployment.
- Keep optional integrations optional and separate from the core's default install.
- Preserve upstream license notices for copied/generated code.
- Record configuration keys and safe defaults in documentation.

## Implementation workflow

1. Write a small design note with problem statement, API/data model, alternatives and compatibility plan.
2. Add schema and contract tests before implementation.
3. Implement the smallest working vertical slice.
4. Add unit tests for normal, malformed, unavailable and failure cases.
5. Add integration tests against a pinned local analyzer/agent.
6. Test upgrade/downgrade and behavior when the module is disabled.
7. Add install, configuration, troubleshooting and security documentation.
8. Add CI for the module's own toolchain.
9. Update FEATURE_MATRIX.md, ARCHITECTURE.md, DEPENDENCY_AUDIT.md and UPSTREAMS.md if applicable.
10. Do a final review for scope creep, untrusted input, secrets in logs, privilege overreach and accidental API drift.

## Module template

Create the following when appropriate:

- README.md — purpose, prerequisites, install/run/configure, limitations.
- DESIGN.md — responsibility, data flow, APIs, security, alternatives.
- src/ — implementation.
- tests/unit/ — isolated tests.
- tests/integration/ — tests against local Skydive services.
- examples/ — minimal working config and data fixture.
- LICENSE / NOTICE — only when the module is separately licensed or contains reused code; preserve source notices.
- .github/workflows/ — isolated build/test workflow.

## Definition of done

The feature is documented, builds in its declared environment, passes unit and integration checks, has a clear security boundary, retains all relevant upstream contracts, and can be disabled or rolled back without damaging the core.
