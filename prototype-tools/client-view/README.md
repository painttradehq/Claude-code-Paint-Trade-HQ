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
4. `./build.sh [out.html]` bundles everything into one file, `../../client-view-today.html` by default. It uses esbuild@0.24.2 with react@19.1.0 and react-dom@19.1.0 (the app's React) installed in `$NM`, and embeds `fonts/`.

**Fonts:** `fonts/` holds the app's own font files from `@expo-google-fonts`. The versions are the ones in `frontend/yarn.lock`: Fraunces 0.4.1, Inter 0.4.2, IBM Plex Mono 0.4.1. They were converted from TTF to woff2, which is lossless, and are registered under the same names the app uses.

**To try a design change:** edit the files in `src/`, then run `./build.sh`. `diff` against the app clone shows exactly what changed.
