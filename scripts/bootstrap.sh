#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel)"
cd "$ROOT_DIR"

if ! command -v git >/dev/null 2>&1; then
  echo "ERROR: Git is required. Install Git and rerun this script." >&2
  exit 127
fi

if [[ ! -f .gitmodules ]]; then
  echo "ERROR: .gitmodules is missing. This checkout has no recorded upstream modules." >&2
  exit 2
fi

echo "Synchronizing recorded upstream URLs..."
git submodule sync --recursive

echo "Initializing pinned upstream sources..."
git submodule update --init --recursive

echo
echo "Submodule status:"
git submodule status --recursive

if git submodule status --recursive | grep -E '^[+-U]'; then
  echo "ERROR: One or more submodules are uninitialized, at a different commit, or conflicted." >&2
  exit 3
fi

echo
echo "Bootstrap complete. Each project remains in its own build context."
