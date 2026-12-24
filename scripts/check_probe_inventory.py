#!/usr/bin/env python3
"""Fail when a pinned upstream source no longer contains a required probe name."""

from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
CORE = ROOT / "upstream" / "skydive"
INVENTORY = ROOT / "compat" / "probe-inventory.json"

SOURCE_MAP = {
    "agent_topology": CORE / "agent" / "topology_probes.go",
    "analyzer_topology": CORE / "analyzer" / "probes.go",
    "agent_flow": CORE / "agent" / "flow_probes.go",
}


def main() -> int:
    if not INVENTORY.is_file():
        print(f"ERROR: inventory not found: {INVENTORY}", file=sys.stderr)
        return 2

    try:
        inventory = json.loads(INVENTORY.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: could not read inventory: {exc}", file=sys.stderr)
        return 2

    failures: list[str] = []

    for group, source_path in SOURCE_MAP.items():
        if not source_path.is_file():
            failures.append(f"{group}: source file missing: {source_path.relative_to(ROOT)}")
            continue

        try:
            source = source_path.read_text(encoding="utf-8")
        except OSError as exc:
            failures.append(f"{group}: could not read source: {exc}")
            continue

        expected = inventory.get(group)
        if not isinstance(expected, list) or not all(isinstance(item, str) for item in expected):
            failures.append(f"{group}: inventory entry must be a list of strings")
            continue

        missing = [name for name in expected if f'"{name}"' not in source]
        duplicates = sorted({name for name in expected if expected.count(name) > 1})

        if missing:
            failures.append(f"{group}: probe names missing from source: {', '.join(missing)}")
        if duplicates:
            failures.append(f"{group}: duplicate inventory entries: {', '.join(duplicates)}")

        print(f"{group}: checked {len(expected)} expected names")

    if failures:
        print("\nPROBE INVENTORY FAILED:")
        for failure in failures:
            print(f"  - {failure}")
        return 1

    print("\nPROBE INVENTORY PASSED: all baseline probe names remain present in upstream source.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
