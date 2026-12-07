#!/usr/bin/env bash
# Installs (or updates) the saas-explainer-video skill for Claude Code.
# Usage: curl -fsSL https://raw.githubusercontent.com/shifatbinjesun/saas-explainer-video-skill/main/install.sh | bash
set -euo pipefail

REPO="https://github.com/shifatbinjesun/saas-explainer-video-skill.git"
NAME="saas-explainer-video"
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}/$NAME"

command -v git >/dev/null 2>&1 || { echo "git is required: https://git-scm.com/downloads" >&2; exit 1; }
mkdir -p "$(dirname "$DEST")"

if [ -d "$DEST/.git" ]; then
  echo "Updating $NAME in $DEST"
  git -C "$DEST" pull --ff-only --quiet
else
  if [ -e "$DEST" ]; then
    BAK="$DEST.bak-$(date +%Y%m%d%H%M%S)"
    echo "Existing copy moved to $BAK"
    mv "$DEST" "$BAK"
  fi
  echo "Installing $NAME to $DEST"
  git clone --depth 1 --quiet "$REPO" "$DEST"
fi

echo
echo "Done. Restart Claude Code, then ask: \"Make a 3D SaaS explainer video for <your product>\"."
echo "Optional Python tools: python3 -m pip install -r \"$DEST/scripts/requirements.txt\""
