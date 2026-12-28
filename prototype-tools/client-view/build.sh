#!/usr/bin/env bash
# Bundles entry.tsx (the app's own components in src/ + sample.ts) into one HTML file.
# Needs esbuild@0.24.2, react@19.1.0 and react-dom@19.1.0 installed in $NM (the app's React version).
set -euo pipefail
cd "$(dirname "$0")"
NM=${NM:-/tmp/claude-0/s/636486737165/scratchpad/cvbuild/node_modules}
OUT=${1:-../../client-view-header.html}
REV=$(cat src/REV)
NODE_PATH="$NM" "$NM/.bin/esbuild" entry.tsx --bundle --minify --format=iife --jsx=automatic --target=es2019 \
  --define:process.env.NODE_ENV='"production"' --define:__REV__="\"$REV\"" --legal-comments=none --outfile="$NM/../cv-bundle.js" --log-level=warning
python3 - "$OUT" "$NM/../cv-bundle.js" <<'PY'
import sys
t = open('template.html').read(); js = open(sys.argv[2]).read().replace('</script', '<\\/script')
import base64, os
ff = ''.join("@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (f[:-6], base64.b64encode(open('fonts/' + f, 'rb').read()).decode()) for f in sorted(os.listdir('fonts')) if f.endswith('.woff2'))
assert t.count('/*FONTS*/') == 1
t = t.replace('/*FONTS*/', ff)
assert t.count('/*BUNDLE*/') == 1
open(sys.argv[1], 'w').write(t.replace('/*BUNDLE*/', js))
print('wrote', sys.argv[1], len(t) + len(js), 'bytes')
PY
