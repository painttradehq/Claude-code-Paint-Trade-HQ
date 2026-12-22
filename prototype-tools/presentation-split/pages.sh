#!/usr/bin/env bash
# Usage: pages.sh DIR — PDFs → page JPEGs about 900px wide, quality 70.
set -e
cd "$1"
for n in today quote presentation; do
  rm -f "$n"-p*.jpg
  pdftoppm -r 109 -jpeg -jpegopt quality=70 "$n.pdf" "$n-p"
done
ls -la *.jpg
