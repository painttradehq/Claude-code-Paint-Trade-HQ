# A hand-typed Material line keeps its product — SENT to Emergent 8 Dec 00:43 UTC on Josh's "send"

Found on Josh's "check", 8 Dec, reading the app code on GitHub at `8bba307` against the 7 Dec brief (`custom-line-paint-message.md`). **The fault is in my brief, not in Emergent's build** — Emergent built what the brief said.

## What the code shows

- **A hand-typed Material line can already carry a product.** Add work › Custom line › Material lists the business's products as chips; picking one writes the line with `product_id` and `pack` (`components/estimate/v2/AddWorkSheet.tsx`, the `kind === 'material'` chips and `addCustom`). This was there before 7 Dec. My brief said a hand-typed line has no product picker — true of the line's panel, not of Add work.
- **My brief then said: "a `product_id`, `colour` or `paint` sent on a line that is not Labour is dropped on save."** Built as written, so since `6004444` / `3f6bb8b`:
  1. **Every save of a quote** (`POST` and `PUT /estimates`, which send every line) runs `drop_hand_paint` and clears `product_id` from each hand-typed Material line. Nothing refuses it — an accepted quote's lock covers a line's name, note, unit and colour, not its product.
  2. **Saving the line's panel** also clears `pack` (`LinePanel.tsx`, the Save for a hand-typed line that is not Labour), so the pack size leaves the small text under the line.
  3. **Without any save**, the crew's job read no longer gets that line's product: `_product_row` (`services/estimate_lines.py`) now returns nothing for a hand-typed line that is not Labour, so the product leaves the crew's list of quote products and the "Paint …" detail under the line.
- **Run, not only read** (the old and new `services/estimate_lines.py` and `services/paint.py` side by side on a made-up quote, no database): before — the Material line's row carries `{Dulux Wash&Wear, pack 10L}`; now — `null`; after the save step — `product_id` gone, `pack` kept (the server) .
- **Not changed by any of this:** the line's name, quantity, rate and price; the client's "Products and colours" (it never listed a Material line); the quote's Paint card and the job's "Paint for this job" (they never counted a Material line).

## The fix, in one line

A hand-typed **Material** line is as it was before 7 Dec: it keeps its product and pack on save, and the crew's job read gets its product. Everything else from the 7 Dec round stays.

---

## The message for Emergent

# A hand-typed Material line keeps its product

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

From the admin chat, on Josh's word. One small round, one commit, one short report. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

**The mistake was in my 7 Dec brief, not in your build.** I wrote that a hand-typed line has no product picker and that a product sent on a line that is not Labour is dropped on save. But Add work › Custom line › **Material** has had product chips all along — picking one writes the line with `product_id` and `pack`. So since `6004444` / `3f6bb8b` every save of a quote clears the product from those lines, the panel's Save clears the pack, and the crew's job read no longer gets the product. This round puts a Material line back exactly as it was before 7 Dec.

**Nothing under `app/employee/*` or `components/crew/*`. A hand-typed Labour line, a Library line and a repair line stay as they are now. Lucy's and the connector's tools and words are not touched. No stored row is rewritten. No backfill.**

## The changes

**Where:** `services/paint.py` (`drop_hand_paint`), `services/estimate_lines.py` (`_product_row`), `components/estimate/v2/LinePanel.tsx` (the Save of a hand-typed line), `tests/test_custom_line_paint.py`.

1. **`drop_hand_paint` — a hand-typed Material line keeps `product_id` and `pack`.** On such a line clear only `colour` and `paint`. An Equipment or Trade line: as built on 7 Dec.
2. **`_product_row` — a hand-typed Material line gives its product row again**, as before 7 Dec, so the crew's job read lists it and shows it under the line. An Equipment or Trade line: as built on 7 Dec.
3. **The panel's Save:**
   - a line that was **Labour when the panel opened** and is saved as another Kind → product, pack, colour and litres are dropped, as built on 7 Dec (the prototype's rule);
   - a line that was **already Material when the panel opened** → saved as it is; its `product_id` and `pack` are not touched.
4. **The 7 Dec check "a `product_id` sent on the Material line → saved without it" is replaced** by: saved **with** it. Change the test with the rule.
5. **Still true, check only:** a Material line is in no Paint card, no `paint_summary`, no job paint row and no client "Products and colours" — as before 7 Dec.

## Checks

**In-process, TS_ business:**
- a TS_ quote with a hand-typed Material line carrying `product_id` and `pack` → `PUT` → the stored line still has both; a second `PUT` the same;
- the crew's job read for its TS_ job lists that product with its pack, and the line shows it — the same answer as at `3bb3f49`;
- the client document's `products_rows` does not list it; `paint_summary` has it in neither `products` nor `without`; the job gains no paint row from it;
- a hand-typed Labour line with a product, colour and by-hand litres → everything as on 7 Dec (the 7 Dec tests pass unchanged apart from point 4);
- a `product_id` sent on an Equipment line → saved without it, as on 7 Dec;
- another business's quote → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- Add work › Custom line › Material, pick a product chip, add; the line's small text shows the pack; open its panel, Save → the small text still shows the pack; reload → the same;
- a hand-typed Labour line with a product: switch its Kind to Material, Save → product, colour and litres gone, as on 7 Dec;
- nothing else in the panel differs from 7 Dec.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill: a line that already lost its product stays as it is (its name still carries the product and pack). No key, password or admin id in any reply. Report: `memory/reports/material-line-keeps-product-report.md`. **No What's new card** — nothing a customer sees is new; it puts one thing back. Save to GitHub and Publish are Josh's clicks.
