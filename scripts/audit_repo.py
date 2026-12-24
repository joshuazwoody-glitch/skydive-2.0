#!/usr/bin/env python3
"""Check that all pinned Skydive 2.0 submodules are initialized and clean."""

from __future__ import annotations

import configparser
import pathlib
import subprocess
import sys
from typing import Sequence

ROOT = pathlib.Path(__file__).resolve().parents[1]
LICENSE_NAMES = ("LICENSE", "LICENSE.txt", "LICENSE.md", "COPYING", "COPYING.txt")


def run_git(args: Sequence[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", *args],
        cwd=ROOT,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )


def read_submodules() -> list[tuple[str, str, str]]:
    manifest = ROOT / ".gitmodules"
    if not manifest.is_file():
        raise RuntimeError(".gitmodules is missing")

    parser = configparser.ConfigParser()
    parser.read(manifest, encoding="utf-8")
    entries: list[tuple[str, str, str]] = []

    for section in parser.sections():
        path = parser.get(section, "path", fallback="").strip()
        url = parser.get(section, "url", fallback="").strip()
        if not path or not url:
            raise RuntimeError(f"{section} must define both path and url")
        entries.append((section, path, url))

    if not entries:
        raise RuntimeError(".gitmodules does not declare any submodules")
    return entries


def main() -> int:
    failures: list[str] = []

    inside = run_git(["rev-parse", "--is-inside-work-tree"])
    if inside.returncode != 0 or inside.stdout.strip() != "true":
        print("ERROR: run this audit from a Git checkout.", file=sys.stderr)
        return 2

    try:
        entries = read_submodules()
    except (OSError, RuntimeError, configparser.Error) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2

    status = run_git(["submodule", "status", "--recursive"])
    if status.returncode != 0:
        failures.append(status.stderr.strip() or "git submodule status failed")
        status_lines: list[str] = []
    else:
        status_lines = [line for line in status.stdout.splitlines() if line.strip()]

    print(f"Repository: {ROOT}")
    print(f"Declared submodules: {len(entries)}")

    for section, relative_path, url in entries:
        path = (ROOT / relative_path).resolve()
        try:
            path.relative_to(ROOT.resolve())
        except ValueError:
            failures.append(f"{section}: path escapes the repository: {relative_path}")
            continue

        print(f"- {relative_path} ({url})")

        if not path.is_dir():
            failures.append(f"{relative_path}: directory is missing or submodule is uninitialized")
            continue

        git_marker = path / ".git"
        if not git_marker.exists():
            failures.append(f"{relative_path}: no .git marker; expected an initialized submodule")
            continue

        if not any((path / name).is_file() for name in LICENSE_NAMES):
            failures.append(f"{relative_path}: no root LICENSE/COPYING file found")

    for line in status_lines:
        if line[0] in "-+U":
            failures.append(f"submodule pin mismatch: {line}")

    if failures:
        print("\nAUDIT FAILED:")
        for failure in failures:
            print(f"  - {failure}")
        return 1

    print("\nAUDIT PASSED: all declared submodules are initialized at their recorded commits.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
