# Upstream pin maintenance

Skydive 2.0 uses Git submodules so each upstream project retains its source history, independent build and license notice. The parent repository records exact commit pins; updates must be deliberate and reviewable.

## Preview

Run:

    python3 scripts/sync_upstreams.py

This reads each submodule's configured remote branch from .gitmodules and prints the planned targets. It does not fetch or change any source.

## Apply an update

Only when the parent worktree is clean and you have time to review the changes:

    python3 scripts/sync_upstreams.py --apply

The helper fetches configured remote branches and updates local submodule checkouts. It does not make a parent-repository commit.

## Review checklist

1. Inspect git status and git diff --submodule=log.
2. Read each changed submodule's changelog, source diff, license/NOTICE changes and dependency manifests.
3. Check that the selected commit still comes from the intended canonical repository and configured branch.
4. Update UPSTREAMS.md with exact commit SHA and commit date.
5. Re-run make audit and make probe-inventory.
6. Run make compat-test and, against a suitable disposable analyzer, make compat-smoke.
7. Run relevant component builds/tests and record skipped tests with their prerequisites.
8. Advance the parent gitlinks and UPSTREAMS.md together in a clearly named commit.

Never use a blanket force update to overwrite an unexpected local branch or parent commit. Do not auto-merge fork branches into upstream. If a fork has unique commits, first compare its merge base and review each patch independently.

## Rollback

The parent gitlinks are versioned. To roll back, restore the prior gitlink commit from Git history and run:

    git submodule update --init --recursive

Do not delete source history or rewrite shared commits to undo a submodule update.
