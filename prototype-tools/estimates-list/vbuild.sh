#!/usr/bin/env bash
# Variations preview: the quote builder and the Estimates list from GitHub main, Today and New (make_variations.py).
set -euo pipefail
cd "$(dirname "$0")"
SP=/tmp/claude-0/s/636486737165/scratchpad
rm -rf "$SP/pthq-src" && mkdir -p "$SP/pthq-src"
( cd /home/user/the-newest-update-of-pthq && git fetch -q origin main && git archive FETCH_HEAD frontend/app frontend/components frontend/utils frontend/theme frontend/hooks frontend/store frontend/assets 2>/dev/null | tar -x -C "$SP/pthq-src" || git archive FETCH_HEAD frontend/app frontend/components frontend/utils frontend/theme frontend/hooks frontend/store | tar -x -C "$SP/pthq-src" )
python3 make_variations.py "$SP/pthq-src/frontend"
ENTRY=variations-entry.tsx node build.mjs
python3 page.py "${1:-../../variations-preview.html}" "Variations preview"
