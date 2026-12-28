#!/usr/bin/env bash
# Copies the app's own client-view files, unchanged, from the read-only app clone.
set -euo pipefail
APP=${APP:-/home/user/the-newest-update-of-pthq}; REV=${REV:-FETCH_HEAD}
cd "$(dirname "$0")"
mkdir -p src/components/estimate/v2 src/components/invoice/v2 src/components/calendar src/utils
for f in components/estimate/v2/ClientDoc.tsx components/estimate/v2/PresentationPages.tsx components/invoice/v2/InvoiceDoc.tsx components/calendar/categories.ts utils/format.ts; do
  git -C "$APP" show "$REV:frontend/$f" > "src/$f"
done
# estModel.ts / invModel.ts also load the app's API client, so these two shims keep only what the three files import, each line copied unchanged.
E=$(git -C "$APP" show "$REV:frontend/components/estimate/v2/estModel.ts")
{ echo "// SHIM: only what ClientDoc and PresentationPages import from estModel.ts, each line copied unchanged."
  echo "$E" | grep -E "^export \{ C, FONT \} from"
  echo "$E" | grep -E "^export const r2 ="
  echo "$E" | grep -E "^export const isIsoDate ="
  echo "$E" | grep -E "^export const fmtStart ="
} > src/components/estimate/v2/estModel.ts
I=$(git -C "$APP" show "$REV:frontend/components/invoice/v2/invModel.ts")
{ echo "// SHIM: only what InvoiceDoc imports from invModel.ts, each line copied unchanged."
  echo "$I" | grep -E "^export \{ C, FONT \} from"
  echo "$I" | grep -E "^export const GREEN ="
  echo "$I" | grep -E "^export const UNITS ="
  echo "$I" | grep -E "^export const ul ="
} > src/components/invoice/v2/invModel.ts
git -C "$APP" rev-parse --short "$REV" > src/REV
echo "copied from $(cat src/REV)"
