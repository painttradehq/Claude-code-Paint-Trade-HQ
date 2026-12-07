# A hand-typed line can carry a paint and a colour — SENT to Emergent 7 Dec 20:17 UTC on Josh's "send" (he had seen the prototype and uploaded it to Emergent himself; sent after the crew paint fix reported)

Josh, 7 Dec: "I don't think the paints and the colours that are chosen in the library or manual in the estimates are coming into the live project." Asked whether a hand-typed line should get the same Product and Colour block as a Library line (prototype first, its own round): "fix".

## What the code shows (app repo `3bb3f49`, read-only)

- **A hand-typed line** ("Custom line" in Add work; `kind: "custom"`, a Kind of labour / material / equipment / trade) has a description, quantity, unit, rate, labour hours, note. **No product picker and no colour box** (`components/estimate/v2/LinePanel.tsx`, the `l.kind === 'custom'` block).
- **The server counts paint only on Library lines**: `services/paint.py` `line_paint` returns nothing unless `kind == "library"`, and `paint_summary`'s list of products without litres takes Library lines only; the editor's `paintFor` (`estModel.ts`) has the same test.
- A Library line's block, to copy from: Product (search, the chips, "No product on this line", "New product…"), "Colour / shade" once a product is picked, and "Paint for this line" (`PaintBlock`: Auto from m² × coats ÷ coverage, or By hand with litres and a why).
- A hand-typed line has no coats and no measured area, so there is nothing for Auto to work from.

## Prototype

`custom-line-paint.html` — two screens, each with Today and Fixed: the hand-typed line's panel; where its paint then shows (the quote's Paint section, the client's Products and colours, the job). Checks: `tools/test_custom_line_paint.js` — 74 of 74 at 1440, 1024 and inside the locked-down viewer.

## Choices made in this draft

1. **Only a hand-typed line whose Kind is Labour** gets the block — a Material, Equipment or Trade line does not.
2. **Litres by hand only** on a hand-typed line; Auto is greyed with the reason. Without litres the paint is still listed everywhere, with "set litres" (the rule of 3 Dec).
3. **No "Recommended for this item" group and no "Use this product and colour for all …"** — a hand-typed line has no Library item behind it.
4. **Switching the Kind away from Labour drops the paint** from the line on save.
5. **Money does not move:** the line's price is its quantity × rate as today; the paint costs only what the Paint card's rules say (In my rates / Charge on top), as for a Library line.
6. **Lucy and the connector are not touched.**

---

## The message for Emergent

# A hand-typed line can carry a paint and a colour

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. One round, two commits in this order, one report at the end. **The prototype is already with you** — `memory/specs/admin/custom-line-paint.html`, which Josh uploaded on 7 Dec; build the panel as it shows. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "The paints and the colours that are chosen in the library **or manual** in the estimates are not coming into the live project."

**Today** only a line added from the Library can have a product and a colour. A line typed by hand ("Custom line") cannot — a paint written there is words, so it reaches no Paint section, no client table and no job. **This round:** a hand-typed **Labour** line gets the same Product and Colour picker, and from there its paint goes everywhere a Library line's paint goes.

**Nothing under `app/employee/*` or `components/crew/*`. Lucy's and the connector's tools and words are not touched. A Library line and a repair line are not changed. No stored row is rewritten. No backfill.**

## Part 1 — The server counts a hand-typed Labour line's paint

**Where:** `services/paint.py` (`line_paint`, `paint_summary`), `services/estimate_lines.py` (`_product_row` / `flatten_estimate_lines`, `products_rows`), and check only: `routes/projects.py` (`write_quote_paint` and the bring-in-step function, the crew job read).

1. **A hand-typed line whose Kind is Labour (`kind: "custom"`, `category: "labour"`) with a `product_id`** counts as a Library line with a product does, with one difference: **its litres are only ever the ones typed by hand** (`paint.mode: "manual"`); there is no Auto for it.
   - With litres by hand → it is in `paint_summary`'s `products`, summed with the same product's other lines, tins fitted, cost as today's rules.
   - Without litres → it is in `without` (and counts in `lines_without` when the product has litres from another line), with a new reason for the row: **"typed by hand — set the litres on the line"**.
2. **A hand-typed line of any other Kind, or with no product, is as today** — and a `product_id`, `colour` or `paint` sent on a line that is not Labour is dropped on save.
3. **The client's "Products and colours"** (preview, online quote, PDF) lists the hand-typed Labour line's product and colour, with its area, exactly as a Library line's. Never litres.
4. **The job follows without new code:** check that job creation, the second acceptance, the save of an accepted quote and "Bring from the quote" all carry it (they read `paint_summary`), and that the crew's job read lists it once. If one does not, say which and fix it there — except the crew app: for that, stop and report.
5. **Money and the lock do not change:** the line's price is quantity × rate as today; `paint_total`, the totals' Paint row and the client's Paint line follow the same rules as for Library lines; a quote's money signature does not move by picking a product; on an accepted quote a colour change is refused as for any line.

## Part 2 — The hand-typed line's panel

**Where:** `components/estimate/v2/LinePanel.tsx` (the `kind === 'custom'` block, `PaintBlock`), `components/estimate/v2/estModel.ts` (`paintFor`, `paintSummary`, `lineMeta`), `components/estimate/v2/PaintCard.tsx` (the new reason).

Shown only while the line's Kind is **Labour**, below "Labour hours" and above "Note and photo" — as the prototype:

1. **Product** — the search box and the product chips a Library line has, listing all the business's Products in the picker's own order under "Your Products" ("Matches" while searching); "No product on this line"; "New product…" opening the same short form. No "Recommended for this item" group.
2. **Colour / shade** — once a product is picked. No "Use this product and colour for…" buttons.
3. **Paint for this line** — the existing block with: Auto disabled; the sentence "A hand-typed line has no coats or measured area to work from — set the litres by hand."; By hand → Litres and "Why (for you and the crew)", as on a Library line; before a product is picked: "Pick a product above, then set the litres for this line by hand."
4. **The line's small text** under its name in the editor: product · colour · litres · hours.
5. **Switching the Kind away from Labour** hides the block, and Save drops the product, colour and litres from the line.
6. **The Paint card's row** for a product that has no litres because its line is hand-typed: "typed by hand — set the litres on the line"; "set litres" opens that line's panel at the litres box.
7. The prototype's green "NEW" outlines and its "from the hand-typed line" tag are the prototype's own marks — do not build them.

## Checks

**In-process, TS_ business** — a TS_ quote with one Library line (walls, m², a product with coverage) and two hand-typed lines (Labour, Material):
- the hand-typed Labour line with a product and no litres → the product is in `without` with the new reason; the client document's `products_rows` has it with its colour and area; `paint_total`, the totals and the money signature are the same as before the product was picked;
- litres typed by hand on it → the product moves to `products` with tins and cost; the same product on the Library line → one row, litres summed;
- a `product_id` sent on the Material line → saved without it;
- Kind changed from Labour to Material and saved → product, colour and litres gone from the line; the summary no longer lists it;
- a job made from the quote has a row for the hand-typed line's product with its colour; on an accepted quote, picking a product on a hand-typed Labour line and saving → the job gains the row;
- an optional hand-typed line the client did not choose → not listed;
- another business's quote → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- Add work › Custom line › Labour, save, open it: Product, then Colour / shade once picked, then Paint for this line — as the prototype; a Material line has none of it;
- search narrows the chips and keeps the cursor; "No product on this line" clears the colour; "New product…" adds and picks;
- By hand: litres and why; the line's small text shows product · colour · litres · hours;
- the Paint card lists it (with "set litres" opening the line when there are none); the client preview's "Products and colours" lists it; the TS_ job's "Paint for this job" has it;
- a Library line's panel and a repair line's panel are the same as before;
- a TS_ crew member at phone width, check only: the job screen lists that product once with its colour;
- nothing runs off sideways.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/custom-line-paint-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Paint on a hand-typed line": "A line you type by hand can now carry a paint and a colour, the same as a Library line — pick it on the line (Kind: Labour) and it shows in the quote's Paint section, on the client's quote and on the job. Set its litres by hand." Save to GitHub and Publish are Josh's clicks.
