---
name: repo-intake
description: Intake and preserve upstream repositories as pinned submodules or reviewed source imports.
---

# Repository intake and merge skill

## Purpose

Bring related upstream projects into a unified workspace without losing source history, license notices, feature ownership, or build reproducibility.

## Default strategy

Start with pinned Git submodules when projects have different runtimes, toolchains, release cycles, or licenses. Only copy source into a shared module when there is an evidence-based reason and the dependency and notice audit has passed.

## Intake procedure

1. Confirm the destination repository is the intended repository and inspect its default branch, working tree, permissions and existing conventions.
2. For each upstream, record canonical URL, default branch, exact commit SHA, commit date, license SPDX identifier, release/tag state and maintenance signal.
3. Fetch README, LICENSE, NOTICE, dependency manifests, build scripts, CI workflows and top-level source tree.
4. Compare candidate forks against the selected upstream base. Use a three-way diff or GitHub compare API; record genuinely unique changes and upstream status.
5. Reject or hold projects with unverified license terms, suspicious provenance, incompatible restrictions, or unclear ownership.
6. Check for overlapping code and responsibilities. Reuse the upstream core instead of copying a capability already implemented there.
7. Create a submodule mapping with stable path and canonical clone URL. Pin to a full commit SHA; a moving branch name is not a reproducible pin.
8. Add a short integration README at the parent path when users need commands or environment-specific warnings.
9. Initialize and update recursively, then verify each submodule's HEAD exactly matches the pin.
10. Keep each project's lockfile, module manifest, license/notice files, CI and build instructions with its source.

## Submodule rules

- Use stable local paths; do not put unrelated apps under the core module.
- Include each path and SHA in UPSTREAMS.md.
- Avoid a root go.work or package manager workspace until module versions and replacement directives have been reconciled.
- Do not edit inside a submodule in the parent repository. Changes should be upstream commits or explicitly maintained patches with provenance.
- Update a pin only after fetching upstream changes, checking license changes, reading the diff, and running integration tests.
- Keep unlicensed or license-unknown repositories in the audit report, not in the submodule list.
- Never remove an older UI or API path until feature-parity tests prove the replacement covers it.

## Git update procedure

For a local checkout:

1. git submodule sync --recursive
2. git submodule update --init --recursive
3. git submodule status --recursive
4. Verify no line begins with '-' (uninitialized) or '+' (checked-out commit differs from the recorded pin).
5. Record the new SHA and reason in UPSTREAMS.md.
6. Commit the .gitmodules and gitlink update together with the audit change.

If GitHub's web API is used for gitlinks, create tree entries with mode 160000 and type commit, using the exact audited SHA. Create a commit with the current branch tip as parent and advance the branch using an expected-SHA guard; never force-push over an unexpected branch update.

## Required outputs

- A submodule map in .gitmodules.
- Exact commit pins in UPSTREAMS.md.
- License and dependency review in docs/.
- A reproducible bootstrap script.
- A CI check that detects missing or uninitialized submodules.

## Completion report

List added repos and local paths, exact commit pins, license evidence, feature ownership, build status, and projects held out of scope.
