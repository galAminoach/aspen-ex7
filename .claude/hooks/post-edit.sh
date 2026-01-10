#!/bin/bash
# Claude Code Hook: Runs after file modifications
# Automatically rebuilds script.js when scripts/ or styles/ are modified

CHANGED_FILE="$1"

# Check if the changed file is in scripts/ or styles/
if [[ "$CHANGED_FILE" == scripts/* ]] || [[ "$CHANGED_FILE" == styles/* ]]; then
    echo "📦 Auto-rebuilding script.js..."
    ./build.sh
fi
