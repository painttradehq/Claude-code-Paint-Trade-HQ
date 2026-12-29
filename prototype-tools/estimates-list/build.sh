#!/usr/bin/env bash
# List pages preview (Estimates, Invoices, Live Projects, CRM): the app's own pages at 3710150 (the base the round was made on), drawn with React Native for web.
#  1. extract the front end from the read-only clone (git archive, nothing written there)
#  2. write the two variants beside it (make_variants.py, exact edits)
#  3. bundle (build.mjs) and wrap with the app's fonts (page.py)
set -euo pipefail
cd "$(dirname "$0")"
SP=/tmp/claude-0/s/636486737165/scratchpad
rm -rf "$SP/pthq-src" && mkdir -p "$SP/pthq-src"
( cd /home/user/the-newest-update-of-pthq && git fetch -q origin main && git archive 3710150 frontend/app frontend/components frontend/utils frontend/theme frontend/hooks frontend/store | tar -x -C "$SP/pthq-src" )
python3 make_variants.py "$SP/pthq-src/frontend"
node build.mjs
python3 page.py "${1:-../../list-pages-preview.html}"
