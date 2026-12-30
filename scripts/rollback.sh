#!/usr/bin/env bash
set -euo pipefail

# Safely rolls back to an earlier tag or commit WITHOUT deleting history or force-pushing.
# Always creates a restore point of the current state first, then opens a recovery branch.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

TARGET="${1:-}"
if [ -z "$TARGET" ]; then
  echo "Usage: ./scripts/rollback.sh <tag-or-commit>" >&2
  echo ""
  echo "Available tags / restore points:"
  git tag --sort=-creatordate | head -n 20 || true
  echo ""
  echo "Recent commits:"
  git log --oneline -n 10
  exit 1
fi

if ! git rev-parse --verify "$TARGET^{commit}" >/dev/null 2>&1; then
  echo "Error: target '$TARGET' does not exist in Git history." >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "Error: working tree has uncommitted changes. Run ./scripts/backup.sh or save them first." >&2
  exit 1
fi

# 1. Safety restore point before touching anything
"$ROOT/scripts/backup.sh" "before-rollback"

# 2. Non-destructive recovery branch at the target commit/tag
SAFE_TARGET="$(echo "$TARGET" | tr -cd 'a-zA-Z0-9._-')"
BRANCH="rollback-${SAFE_TARGET}-$(date -u +%Y%m%d-%H%M%S)"
git checkout -b "$BRANCH" "$TARGET"

echo ""
echo "Now viewing recovery branch '$BRANCH' at '$TARGET'."
echo "Nothing was deleted and 'main' was NOT modified."
echo ""
echo "Options:"
echo "  - Test this version locally."
echo "  - Return to main anytime: git checkout main"
echo "  - Keep this version as a new commit on main (after reviewing): git checkout main && git restore --source=$BRANCH --worktree --staged . && git commit -m \"Rollback to $TARGET\""
