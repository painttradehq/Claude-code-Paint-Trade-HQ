#!/usr/bin/env bash
# Receipts + variation preview: the job page's Expenses card (Today / New) and the variation Preview & send window, from GitHub main.
set -euo pipefail
cd "$(dirname "$0")"
SP=/tmp/claude-0/s/636486737165/scratchpad
rm -rf "$SP/pthq-src" && mkdir -p "$SP/pthq-src"
( cd /home/user/the-newest-update-of-pthq && git fetch -q origin main && git archive FETCH_HEAD frontend/app frontend/components frontend/utils frontend/theme frontend/hooks frontend/store frontend/assets 2>/dev/null | tar -x -C "$SP/pthq-src" || git archive FETCH_HEAD frontend/app frontend/components frontend/utils frontend/theme frontend/hooks frontend/store | tar -x -C "$SP/pthq-src" )
ENTRY=receipts-entry.tsx node build.mjs
python3 page.py "${1:-../../receipts-preview.html}" "Receipts and variation preview"
