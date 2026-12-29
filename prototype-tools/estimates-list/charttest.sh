#!/usr/bin/env bash
# Business performance chart: today's vs the fix, side by side, with four sets of numbers.
set -euo pipefail
cd "$(dirname "$0")"
SP=/tmp/claude-0/s/636486737165/scratchpad
rm -rf "$SP/pthq-src" && mkdir -p "$SP/pthq-src"
( cd /home/user/the-newest-update-of-pthq && git fetch -q origin main && git archive FETCH_HEAD frontend/app frontend/components frontend/utils frontend/theme frontend/hooks frontend/store | tar -x -C "$SP/pthq-src" )
cp "$SP/pthq-src/frontend/components/project/BusinessPerformance.tsx" "$SP/pthq-src/frontend/components/project/BusinessPerformance.today.tsx"
cp components/BusinessPerformance.tsx "$SP/pthq-src/frontend/components/project/BusinessPerformance.tsx"
ENTRY=charttest.tsx node build.mjs
python3 page.py "${1:-../../business-performance-chart.html}" "Business performance chart"
