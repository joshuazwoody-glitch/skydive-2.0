# Repository scripts

## Bootstrap

- Linux/macOS/Git Bash: run bash scripts/bootstrap.sh
- Windows PowerShell: run .\scripts\bootstrap.ps1

These commands synchronize .gitmodules URLs and initialize the exact gitlink commits recorded in the parent repository. They do not update submodules to the latest branch tips.

## Integrity audit

Run the following from the repository root:

    python3 scripts/audit_repo.py

The audit checks that every declared submodule is initialized, has a Git marker, has a root license/notice file, and matches the parent repository's recorded commit. It is an integrity check, not a source-code license scanner or a build/test suite.
