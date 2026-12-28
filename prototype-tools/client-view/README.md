# client-view prototype tooling

Renders the client view of the quote and the invoice with **the app's own components**, so the prototype looks exactly like the app.

1. `./fetch.sh` copies, unchanged, from the read-only app clone (`/home/user/the-newest-update-of-pthq`, `FETCH_HEAD` = GitHub `main`) into `src/`:
   - `ClientDoc.tsx`
   - `PresentationPages.tsx`
   - `InvoiceDoc.tsx`
   - `calendar/categories.ts` (the colours `C` and fonts `FONT`)
   - `utils/format.ts`

   `estModel.ts` / `invModel.ts` are small shims that keep only the lines those files import, each copied unchanged; the real files also load the app's API client. `src/REV` records the commit.
2. `sample.ts` is the data, shaped like the server's `client-rows`:
   - The lines visible in Josh's 28 Dec screenshots (EST-0073, INV-0043) are word for word.
   - The client is made up.
   - The hidden rooms are sample lines chosen so the totals match the screenshot.
   - The logo and photos are stand-ins.
3. `entry.tsx` puts the components in the builders' own wrappers (Builder.tsx line 165, InvoiceBuilder.tsx line 191). Only the dark bar on top belongs to the prototype.
4. `./build.sh [out.html]` bundles everything into one file, `../../client-view-header.html` by default. (`../../client-view-today.html` is the first build, before the header switch; it shows today's app only.) It uses esbuild@0.24.2 with react@19.1.0 and react-dom@19.1.0 (the app's React) installed in `$NM`, and embeds `fonts/`.

**Fonts:** `fonts/` holds the app's own font files from `@expo-google-fonts`. The versions are the ones in `frontend/yarn.lock`: Fraunces 0.4.1, Inter 0.4.2, IBM Plex Mono 0.4.1. They were converted from TTF to woff2, which is lossless, and are registered under the same names the app uses.

**To try a design change:** edit the files in `src/`, then run `./build.sh`. `diff` against the app clone shows exactly what changed.

**Proposed changes (`next/`):** a design change is tried in `next/`, never in `src/`, so `src/` stays an exact copy of the app.
- `next/Tops.tsx` — two versions of the top of the quote, from the header down to "What we will do" (28 Dec): **A · Letterhead** and **B · Brand band**. B's band is also used on the invoice.
- `next/DocHeader.tsx` — A's header (step 1), shared by the quote and the invoice.
- `next/ClientDocA.tsx`, `ClientDocB.tsx`, `InvoiceDocA.tsx`, `InvoiceDocB.tsx` — copies of the two views with only the top swapped (imports pointed back at `src/`). `diff src/components/estimate/v2/ClientDoc.tsx next/ClientDocA.tsx` shows the whole change.
- The dark bar has **A · Letterhead / B · Brand band / Today** buttons, so all three can be compared on the same sample.
- Both use the business's own `pdf_accent_color` (Settings, already used by the PDF), falling back to the app's purple.
