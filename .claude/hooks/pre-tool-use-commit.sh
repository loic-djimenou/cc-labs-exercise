#!/bin/bash
#
# PreToolUse hook: reject `git commit` commands whose message is not a
# Conventional Commit.
#
# Exit codes follow the Claude Code hook contract:
#   0 - allow the tool call
#   2 - block it and show stderr to Claude so it can correct the message
#
# All validation logic lives in lib/conventional_commit.py so that the
# .githooks/commit-msg hook enforces exactly the same rules.

HOOK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VALIDATOR="${HOOK_DIR}/lib/conventional_commit.py"

if [ ! -f "$VALIDATOR" ]; then
    # Never block because our own tooling is missing.
    exit 0
fi

if ! command -v python3 >/dev/null 2>&1; then
    exit 0
fi

if python3 "$VALIDATOR" --stdin-hook; then
    exit 0
fi

exit 2
