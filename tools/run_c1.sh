#!/bin/bash
# The prototype suite, both phone sizes, three parts each, side by side. Usage: tools/run_c1.sh <shots-dir>
D=${1:-/tmp/c1-shots}; mkdir -p "$D"; export NODE_PATH=$(npm root -g); cd "$(dirname "$0")/.."
for s in 390 360; do for n in 1 2 3; do (timeout 400 node tools/test_c1.js "$D" $s $n > "$D/log-$s-$n.txt" 2>&1; echo "EXIT $?" >> "$D/log-$s-$n.txt") & done; done; wait
grep -h "^FAIL" "$D"/log-*.txt | cut -c1-260; grep -hA1 -i "Error:" "$D"/log-*.txt | cut -c1-260 | head -12
echo "passed $(cat "$D"/log-*.txt | grep -c '^PASS'), failed $(cat "$D"/log-*.txt | grep -c '^FAIL'), clean exits $(cat "$D"/log-*.txt | grep -c '^EXIT 0') of 6"
