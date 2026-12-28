#!/usr/bin/env bash
# Bundles the presentation makeover mock-up into one HTML file (React 19.1.0 as the app, the app's fonts embedded).
set -euo pipefail
cd "$(dirname "$0")"
NM=${NM:-/tmp/claude-0/s/636486737165/scratchpad/cvbuild/node_modules}
OUT=${1:-../../presentation-makeover.html}
ENTRY=${ENTRY:-entry.tsx}                       # ENTRY=InApp.tsx ./build.sh ../../presentation-in-app.html
TITLE=${TITLE:-Presentation makeover — mock-up}
NODE_PATH="$NM" "$NM/.bin/esbuild" "$ENTRY" --bundle --minify --format=iife --jsx=automatic --target=es2019 \
  --define:process.env.NODE_ENV='"production"' --legal-comments=none --outfile="$NM/../pv2-bundle.js" --log-level=warning
TITLE="$TITLE" python3 - "$OUT" "$NM/../pv2-bundle.js" <<'PY'
import sys, base64, os
t = open('template.html').read().replace('<title>Presentation makeover — mock-up</title>', '<title>%s</title>' % os.environ['TITLE']); js = open(sys.argv[2]).read().replace('</script', '<\\/script')
fd = '../client-view/fonts/'
ff = ''.join("@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (f[:-6], base64.b64encode(open(fd + f, 'rb').read()).decode()) for f in sorted(os.listdir(fd)) if f.endswith('.woff2'))
assert t.count('/*FONTS*/') == 1 and t.count('/*BUNDLE*/') == 1
open(sys.argv[1], 'w').write(t.replace('/*FONTS*/', ff).replace('/*BUNDLE*/', js))
print('wrote', sys.argv[1], len(t) + len(js), 'bytes')
PY
