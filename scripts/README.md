# Repository scripts

## Bootstrap

- Linux/macOS/Git Bash: run bash scripts/bootstrap.sh
- Windows PowerShell: run .\scripts\bootstrap.ps1

These commands synchronize .gitmodules URLs and initialize the exact gitlink commits recorded in the parent repository. They do not update submodules to newer branch tips.

## Preview or update upstream pins

Preview configured upstream branches without changing anything:

    python3 scripts/sync_upstreams.py

Explicitly fetch and move submodules to the configured remote branches:

    python3 scripts/sync_upstreams.py --apply

The updater refuses to run when the parent worktree has uncommitted changes. It does not commit for you. After applying an update, review git diff --submodule=log, inspect license/dependency changes, run compatibility tests, update UPSTREAMS.md with the new exact commit SHAs, then create a deliberate commit.

## Integrity audit

Run the following from the repository root:

    python3 scripts/audit_repo.py

The audit checks that every declared submodule is initialized, has a Git marker, has a root license/notice file, and matches the parent repository's recorded commit. It is an integrity check, not a source-code license scanner or a build/test suite.
