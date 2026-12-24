#!/usr/bin/env python3
"""Preview or explicitly apply updates to the pinned upstream submodules."""

from __future__ import annotations

import argparse
import configparser
import pathlib
import subprocess
import sys
from typing import Sequence

ROOT = pathlib.Path(__file__).resolve().parents[1]


def run_git(args: Sequence[str], check: bool = True) -> subprocess.CompletedProcess[str]:
    result = subprocess.run(
        ["git", *args],
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    if check and result.returncode != 0:
        message = result.stderr.strip() or f"git {' '.join(args)} failed"
        raise RuntimeError(message)
    return result


def read_manifest() -> list[tuple[str, str, str, str]]:
    manifest = ROOT / ".gitmodules"
    if not manifest.is_file():
        raise RuntimeError(".gitmodules is missing")
    parser = configparser.ConfigParser()
    parser.read(manifest, encoding="utf-8")
    entries: list[tuple[str, str, str, str]] = []
    for section in parser.sections():
        path = parser.get(section, "path", fallback="").strip()
        url = parser.get(section, "url", fallback="").strip()
        branch = parser.get(section, "branch", fallback="").strip()
        if not path or not url or not branch:
            raise RuntimeError(f"{section} must define path, url and branch")
        entries.append((section, path, url, branch))
    if not entries:
        raise RuntimeError("no submodules are declared in .gitmodules")
    return entries


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--apply",
        action="store_true",
        help="fetch and advance each submodule to its configured remote branch",
    )
    args = parser.parse_args(argv)

    inside = run_git(["rev-parse", "--is-inside-work-tree"], check=False)
    if inside.returncode != 0:
        print("ERROR: run this script inside a Git checkout.", file=sys.stderr)
        return 2

    try:
        entries = read_manifest()
        dirty = run_git(["status", "--porcelain"])
        if dirty.stdout.strip():
            print("ERROR: parent worktree is not clean; commit or stash changes before syncing.", file=sys.stderr)
            return 2

        print(f"Declared upstream modules: {len(entries)}")
        for _, path, url, branch in entries:
            print(f"- {path}: {url} @ {branch}")

        if not args.apply:
            print("\nPreview only. No remote refs were fetched and no files were changed.")
            print("To apply these configured branch updates, rerun with --apply.")
            return 0

        print("\nUpdating submodules to their configured remote branches...")
        run_git(["submodule", "update", "--init", "--remote", "--recursive"])
        status = run_git(["submodule", "status", "--recursive"])
        print(status.stdout, end="")
        changed = run_git(["status", "--short"])
        if changed.stdout.strip():
            print("\nSubmodule pins changed. Review the diffs, run compatibility tests, update UPSTREAMS.md, then commit explicitly:")
            print(changed.stdout, end="")
        else:
            print("\nAll submodules were already at their configured remote branch commits.")
        return 0
    except (OSError, RuntimeError, configparser.Error) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
