# A paint picked on a line shows everywhere: the quote's Paint section · the job's Paint for this job — SENT to Emergent 3 Dec 10:38 UTC on Josh's "and send"

Josh, 3 Dec: "also investigate why the chosen product won't appear in the product section in the project details page." · "it feels like things aren't in the right places." · "creating estimate: if choosing a paint and colours in the lines, that paint should also appear in the paint section of the quote, of client preview and the project page." To the proposal (one rule; where litres cannot be worked out, the product and colour show with the litres left to fill in; a "bring products from the quote" button for jobs already made): "yes thank you" — then "check" · "and send".

## What the code shows (app repo `092a700`, read-only)

- **Where a paint is picked:** in the quote editor, on a Library line's panel — a product from Products, then "Colour / shade" (`components/estimate/v2/LinePanel.tsx`). Lines typed by hand have no product picker.
- **The client's "Products and colours"** (preview `ClientDoc.tsx`, the online quote, the PDF — `services/estimate_lines.py`, `products_rows`): every labour line with a product picked, with its colour. No litres needed. **Already does what Josh asks.**
- **The quote's "Paint for this quote"** (`estModel.ts` `paintSummary`, `PaintCard.tsx`; server `services/paint.py` `paint_summary`): a product is listed only when its line gives litres — an m² line with a quantity and a product that has a coverage figure, or litres typed by hand on the line. A paint picked on a line priced by the lineal metre, each or the hour, or one with no coverage figure, is left out (a red sentence names the no-coverage ones).
- **The job's "Paint for this job"** (`JobPaintCard.tsx`, `project_materials`): rows are copied from the quote's paint summary once, when the job is made (`routes/projects.py`, `write_quote_paint`) — so the same products are left out, and nothing chosen on the quote later reaches the job. "Re-sync from the estimate" re-syncs the address and contact only. A second acceptance of a revised quote brings the figures only (`services/quote_revise.py`, `on_reaccept`).
- **Job money** takes its materials cost from the job's product rows when there are any, and otherwise from the job's older materials list (`routes/projects.py`, the materials block of the cost snapshot).
- **The crew's job screen** lists the job's product rows first, then the quote's products not already among them (`routes/projects.py`, the crew job read). It shows the colour, the product and a size — no litres.

## Prototype

`paint-everywhere.html` — three screens, each with Today and Fixed: the quote's Paint section; the client's preview (no change); the job page. Checks: `tools/test_paint_everywhere.js` — 102 of 102 at 1440, 1024 and inside the locked-down viewer.

## Choices made in this draft

1. **Money and the client's Paint line do not change.** A product without litres is listed, but costs nothing and is not named in the client's "Paint supplied by us" line until it has litres.
2. **"Bring from the quote" only adds.** It never changes or removes a row already on the job — litres and colours typed on the job are safe.
3. **A second acceptance of a revised quote adds the new products by itself.**
4. **No backfill:** jobs already made change only when "Bring from the quote" is pressed on them.
5. **Not in this round:** teaching Lucy and the outside Claude to pick a real product on a line (the connector is "leave alone" since 28 Nov — Josh's call). A paint named only in a line's wording stays words.

---

## The message for Emergent

# A paint picked on a line shows everywhere: the quote's Paint section · the job's Paint for this job

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. One round, three commits in this order, one report at the end. Josh uploads `paint-everywhere.html` with this message — save it as `memory/specs/admin/paint-everywhere.html` and build the screens as it shows. **If the file is not with you yet, wait for it.** This is not an answer to the open points in your earlier reports; change nothing for those.

Josh: "creating estimate: if choosing a paint and colours in the lines, that paint should also appear in the paint section of the quote, of client preview and the project page."

**Today the app has two rules.** The client's "Products and colours" lists every product picked on a line. "Paint for this quote" and the job's "Paint for this job" list a product only when its line gives litres. This round makes them agree: **a product picked on a line is listed in all three.**

**Nothing under `app/employee/*` or `components/crew/*`. Lucy's and the connector's tools are not touched. No stored row is rewritten.**

## Part 1 — "Paint for this quote" lists every product picked on a line

**Where:** `components/estimate/v2/estModel.ts` (`paintSummary`), `components/estimate/v2/PaintCard.tsx`, `components/estimate/v2/Builder.tsx` (opening a line's panel from the card), `services/paint.py` (`paint_summary`).

1. **The rule.** A product picked on a live Library line — not an optional line the client has not chosen — always has a row. Lines that give litres are summed exactly as today.
2. **A product none of whose lines gives litres.** Its row shows the product, its coverage (or "no coverage") and colours, and the Lines count as today. Where the litres are: **"No litres yet"** and a link **"set litres"**. In place of Tins and Cost, why — taken from its first line without litres:
   - the line is not priced per m²: "priced per {the unit, as the line's panel words it} — set the litres on the line"
   - the product has no coverage figure: "no coverage figure — set the litres on the line, or add the m²/L in the Library" ("the Library" opens that product, as the red sentence does today)
   - otherwise: "area not measured yet"

   **"set litres"** opens that line's own panel at "Paint for this line". The panel itself is unchanged; litres typed there "By hand" fill the row as today.
3. **A product with litres from some lines and none from others.** The row is as today; the Lines count takes in every line of that product; its sub-line adds "· {n} line without litres" / "· {n} lines without litres".
4. **The subtitle** counts every row: "{n} products · {litres} L needed · {cost} at your prices".
5. **No duplication.** The two "No coverage figure on …" sentences go — the row says it now. The empty text ("Pick a product on a line…") shows only when no product is picked on any line.
6. **Money and the client's Paint line do not change.** The cost, `paint_total`, the totals' Paint row under "Charge on top" (and whether it shows), the client's "Paint supplied by us (…)" line with its product names, and the PDF are worked out from the products that have litres, exactly as today. Build the no-litres rows as an addition beside the existing summary — a second list, or a mark every existing reader ignores; say which in the report. A quote's signature must not move: an accepted quote with a no-litres product opens and saves with no refusal and no change.

## Part 2 — The job gets every product on the quote's lines

**Where:** `routes/projects.py` (`write_quote_paint`, the job's materials routes, the cost snapshot's materials block), `services/quote_revise.py` (`on_reaccept`), `components/project/detail/JobPaintCard.tsx`, `app/admin/project/[id].tsx`.

1. **When a job is made from a quote** (`write_quote_paint`): one row for every product picked on the quote's live lines. A product with litres on the quote: as today. A product without: a row with the product, its colour from the quote (`colour_from: "estimate"`), litres 0, no tins, quantity 0, cost 0.
2. **The card "Paint for this job".** A row without litres shows **"set litres"** where the litres are — the same click-to-type as today, saved through the existing litres route, which fits the tins and the cost — and "—" for Tins and for Cost. Its Colour box works as today.
3. **"Bring from the quote"** — a button in the card's head, left of "+ Add paint", shown only when the job has a quote. One new route, `POST /projects/{id}/materials/from-quote`: adds a row (as in point 1) for every product on the quote's live lines that the job has no row for, matched by product. **A row already on the job is never changed or removed.** Then: "{n} product added from {quote number}" / "{n} products added from {quote number}", or "Nothing to add — every product on {quote number} is already here".
4. **A second acceptance of a revised quote** (`on_reaccept`, both ways it is reached): the same adding runs by itself. Rows already on the job are untouched.
5. **Job money does not move.** A row without litres costs nothing, and it must not switch off the fall-back to the job's older materials list: a job whose only rows are without litres is costed exactly as before this round.
6. **No backfill.** This round adds nothing to any job that exists; the button is the way.
7. **The crew's job screen** reads these rows. No crew file changes. Check only (below); if a row without litres shows wrongly there, stop and report — do not change the crew app.

## Part 3 — The client's quote: check only

"Products and colours" on the preview, the online quote and the PDF already lists every product picked on a line, with its colour, and never litres. Nothing is changed here.

## Checks

**In-process, TS_ business** — a TS_ quote with Library lines: walls per m² with a product that has coverage; skirtings per lineal metre with a product; a ceiling per m² with a product that has no coverage figure; an optional line with a fourth product, not chosen:
- the summary's existing products, total and litres are the same before and after; the skirting and ceiling products are reported without litres, each with its reason; the optional one is left out; a product on two lines, one with litres and one without → one row, the litres of the one, one line without;
- `paint_total`, the client's Paint line, the quote's totals and its signature are the same before and after, with "In my rates" and with "Charge on top"; the accepted TS_ quote saves with no refusal;
- a job made from that quote has three rows; the two without litres carry the colour, litres 0, no tins, cost 0; Job money for the job equals Job money with the first row alone; a TS_ job with an older materials list and only no-litres rows keeps the older cost;
- `from-quote` on a TS_ job that has one row → two added; again → none; a row whose litres and colour were changed by hand is the same after; a job with no quote → refused with a plain line; another business → 404;
- revise the TS_ quote, pick a new product on a line, accept again → the job gains that row and its other rows are the same;
- the litres route on a no-litres row → tins and cost fitted.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- the quote editor: three rows as the prototype; the two reasons; "set litres" opens that line's panel on the right; litres typed by hand fill the row and the subtitle; the coverage sentences are gone; with "Charge on top" the totals' Paint row and the client's Paint line are the same as before for the same quote;
- the client's preview: "Products and colours" the same as before;
- the job page: three rows; "set litres" → type → tins and cost; a colour typed on a row stays; "Bring from the quote" on a TS_ job with one row → two added, then "Nothing to add…"; a job with no quote has no button;
- a TS_ crew member at phone width: the job screen shows the no-litres product and its colour, with no "0" and no "null";
- nothing runs off sideways.

## Rules

This round only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/paint-everywhere-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "A paint picked on a line shows everywhere": "Every product you pick on a quote's line is now listed in the quote's Paint section, even when the litres can't be worked out yet — the row says why. The job gets them all too, with their colours, and 'Bring from the quote' on the job's Paint card adds any that are missing." Save to GitHub and Publish are Josh's clicks.
