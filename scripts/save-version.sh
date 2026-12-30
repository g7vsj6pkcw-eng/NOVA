#!/usr/bin/env bash
set -euo pipefail

# Saves current project changes as a new Git commit (and optional version tag vX.Y.Z).
# Refuses to delete tracked files without --allow-delete and blocks accidental secrets.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

ALLOW_DELETE="false"
MESSAGE=""
VERSION_TAG=""

while [ "$#" -gt 0 ]; do
  case "$1" in
    --allow-delete)
      ALLOW_DELETE="true"
      shift
      ;;
    --tag)
      VERSION_TAG="${2:-}"
      shift 2
      ;;
    -h|--help)
      echo "Usage: ./scripts/save-version.sh \"Commit message\" [--tag v0.2.0] [--allow-delete]"
      exit 0
      ;;
    *)
      if [ -z "$MESSAGE" ]; then
        MESSAGE="$1"
      else
        echo "Error: unexpected argument: $1" >&2
        exit 1
      fi
      shift
      ;;
  esac
done

if [ -z "$MESSAGE" ]; then
  echo "Error: please provide a version message." >&2
  echo "Usage: ./scripts/save-version.sh \"Commit message\" [--tag v0.2.0] [--allow-delete]" >&2
  exit 1
fi

if [ "$ALLOW_DELETE" != "true" ]; then
  DELETED="$(git ls-files --deleted)"
  if [ -n "$DELETED" ]; then
    echo "Refusing to save: tracked files were deleted without --allow-delete:" >&2
    echo "$DELETED" >&2
    exit 1
  fi
fi

git add -A

if git diff --cached --quiet; then
  echo "No changes to save."
  exit 0
fi

# Scan staged added lines for obvious secrets or API keys (excluding this scanner script itself)
if git diff --cached -U0 -- ':!scripts/save-version.sh' ':!.github/workflows/*' | grep -E '^\+' | grep -vE '^\+\+\+' | grep -qE '(AIza[0-9A-Za-z_-]{35}|sk-[0-9A-Za-z]{20,}|ghp_[0-9A-Za-z]{36}|gho_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{22,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)'; then
  echo "Refusing to commit: potential secret or API key detected in staged changes." >&2
  git reset
  exit 1
fi

git commit -m "$MESSAGE"

if [ -n "$VERSION_TAG" ]; then
  if git rev-parse "$VERSION_TAG" >/dev/null 2>&1; then
    echo "Error: tag $VERSION_TAG already exists." >&2
    exit 1
  fi
  git tag -a "$VERSION_TAG" -m "$MESSAGE"
  echo "Saved version $VERSION_TAG ($(git rev-parse --short HEAD))."
  echo "To push to private GitHub repo: git push origin main && git push origin $VERSION_TAG"
else
  echo "Saved commit $(git rev-parse --short HEAD)."
  echo "To push to private GitHub repo: git push origin main"
fi
