#!/usr/bin/env bash
set -euo pipefail

# Creates a non-destructive restore point (Git tag + local .tar.gz archive in .backups/).
# Never deletes files, never overwrites previous backups, and never pushes automatically.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

LABEL="${1:-manual}"
SAFE_LABEL="$(echo "$LABEL" | tr -cd 'a-zA-Z0-9._-')"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
TAG="restore-${STAMP}-${SAFE_LABEL}"
ARCHIVE_DIR="$ROOT/.backups"
ARCHIVE_PATH="$ARCHIVE_DIR/${TAG}.tar.gz"

mkdir -p "$ARCHIVE_DIR"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: not inside a Git repository." >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "Warning: working tree has uncommitted changes."
  echo "The local archive includes all current working files (except .git and .backups)."
  echo "The Git restore tag points to the last committed state (HEAD)."
fi

if git rev-parse "$TAG" >/dev/null 2>&1; then
  echo "Error: tag $TAG already exists." >&2
  exit 1
fi

git tag -a "$TAG" -m "Restore point: ${LABEL} (${STAMP} UTC)"

tar --exclude='.git' --exclude='.backups' --exclude='node_modules' \
  -czf "$ARCHIVE_PATH" -C "$ROOT" .

echo "Restore point created successfully:"
echo "  Git tag:       $TAG"
echo "  Local archive: $ARCHIVE_PATH"
echo "  Commit:        $(git rev-parse --short HEAD)"
echo ""
echo "To upload this restore point tag to your private GitHub repo:"
echo "  git push origin $TAG"
