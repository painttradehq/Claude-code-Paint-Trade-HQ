# Two faults from Josh's picture of a job's Paint card — SENT to Emergent 09 Dec 22:37 UTC (Josh, 9 Dec: "if you also find other bugs on the tin paint that we just fixed please fix those too")

Josh, 9 Dec, with the same picture of a job's "Paint for this job" card: "also check these bugs, some of them might have been fixed, but take a look and test on the test account and if legitimate fix them."

**Only the picture came with the message — no list.** Taken as: the faults this picture shows. (Told to Josh; if he meant a list, it did not arrive.)

## What the picture shows, checked against the code (`e605728`) and run here

| # | In the picture | Status |
|---|---|---|
| 1 | The tins, the cost and the rows "added by the tin" cannot be changed | **Sent 9 Dec** — the editable Paint card round |
| 2 | 10 L of Porter's Eggshell Acrylic → "1 × 15L", "no price"; the card's total ($202.75) and so the job's cost leave the Porter's paint out | **Legitimate, not fixed** — Part 1 below |
| 3 | The same paint twice, in two colours typed on the job (Blue Fin, Vintage Blue) | **Legitimate, not fixed** — the crew are shown the first colour beside every line of that paint — Part 2 below. From this chat's own round of 7 Dec. |
| 4 | "4 products" for four rows of three products | Not treated as a fault: the card counts rows |

**Fault 2, run:** the app's own `product_sizes` + `fit_tins` on the catalogue's Porter's Eggshell Acrylic (1L no price, 2L $105, 4L $169, 10L $377, 15L no price): 4 L, 6 L, 10 L and 12 L each come out "1 × 15L", cost 0, not priced. A size with no price counts as $0, so it wins "cheapest". With every size priced, 10 L is one 10 L tin.

**Fault 3, run:** the app's own `_job_colours` and `_crew_areas_and_products` (lifted from `routes/projects.py`) on a made-up job — one product on two quote lines (Living room: Blue Fin; Master bedroom: Vintage Blue) and two paint rows on the job with those two colours typed: the crew are shown **Blue Fin beside the Master bedroom walls**. With no colour typed on the job, each line shows its own.

## Kept out of this round, for Josh's word

**The quote's Paint card has the same fitting fault** (it shares `fit_tins`). Fixing it there changes what a quote's paint costs when paint is charged on top. Read from the code, not run: every save of a quote re-costs its paint (`routes/estimates.py` → `apply_totals`), whatever its status, and the lock on an accepted quote does not look at the paint total — so on an accepted quote with paint charged on top and such a product, the fix would move the accepted total at its next save (the same already happens today when a product's price changes in the Library after acceptance). So this round fixes the **job's** card only; the quote side waits for Josh.

---

## The message for Emergent

# Two faults on a job's paint: an unpriced tin wins the fit, and two colours of one paint show the crew the first

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, two commits in this order, one report at the end. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

The admin chat found these two faults while reading Josh's picture of a job's "Paint for this job" card. Josh: "If you also find other bugs on the paint that we just fixed, please fix those too." His standing word for bugs: "take a look and **test on the test account**, and if legitimate fix them."

**So each part starts by showing the fault on the TS_ business, before any code changes. If a fault does not show, stop that part and say what you saw.**

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: the quote's Paint card and everything a quote's paint costs (`fit_tins` itself, `paint_summary`, the editor's `fitTins` / `paintSummary`), the by-hand tins of the round before this one, Lucy's and the connector's tools and words. No stored row is rewritten. No backfill.**

## Part 1 — On a job, a size with no price does not win the fit

**The fault:** the fit picks the cheapest tins and counts a size with no price as $0, so that size always wins. Josh's job: 10 L of a paint sold in 1L (no price), 2L $105, 4L $169, 10L $377, 15L (no price) shows "1 × 15L · no price", and the job's cost leaves that paint out.

**Show it first (TS_):** a TS_ product with those five sizes and prices; a TS_ job; add that paint at 10 L → the row reads 1 × 15L, `line_cost` null, and the job's materials cost does not count it.

**The fix — the job's fit only** (`routes/projects.py` `_fit_material`, and the card's own preview `fitText` in `components/project/detail/JobPaintCard.tsx`):
1. **When at least one of the product's sizes has a price, only the priced sizes take part in the fit.** When none has a price, all take part as today.
2. A size counts as priced when the fit has a price for it — the product's, or the row's own typed price from the round before this one.
3. Everything else in the fit is as it is (largest whole tins, the rest from the sizes below, or all one size; cheapest, then fewest). **`services/paint.py` `fit_tins` and the editor's `fitTins` are not changed** — do the choosing of sizes before calling them.
4. This is every place a job's paint row is fitted: Add paint, a litres change, Back to auto, the quote's paint brought to a job (job creation, the second acceptance, the save of an accepted quote, "Bring from the quote").
5. **Tins set by hand are untouched** — he may still choose a size with no price; the row then says "no price".
6. **No backfill:** a stored row keeps its tins until its litres change or Back to auto.
7. The card's hint gains one sentence after "cheapest first.": "A size with no price is left out while another size has one."

## Part 2 — One paint in two colours on a job: each line keeps its own colour

**The fault** (from the admin chat's own round of 7 Dec, "a colour typed on the job wins beside each line"): `_job_colours` keeps the first typed colour per product. A job with two paint rows of the same product, each with its own typed colour, shows the crew the **first** colour beside every line of that product — the job screen and Scope.

**Show it first (TS_):** a TS_ quote with one product on two lines in two areas, a colour each (A, B); its job; two paint rows on the job for that product with A and B typed → the crew's job read and Scope show A beside both lines.

**The fix** (`routes/projects.py` `_job_colours` only):
1. **A colour typed on the job wins beside a line only when the job has exactly one typed colour for that product.**
2. **With two or more different typed colours for one product, no job colour is applied beside the lines** — each line shows the quote's own colour (or none, when the quote has none).
3. The same colour typed on two rows of a product counts as one.
4. The crew's paint list is not changed: it lists every job row with its own colour, as now.
5. The answer's shape to the crew app is the same.

## Checks

**In-process, TS_ business:**
- Part 1: the five-size product at 4, 6, 10 and 12 L on a job → 1 × 4L; 1 × 4L + 1 × 2L; 1 × 10L; 1 × 10L + 1 × 2L, each priced, and the job's materials cost counts them; a product with **no** priced size → fitted as today, "no price"; a product with every size priced → the same tins as before this round for 1, 4, 6, 10, 12, 20 L;
- a job made from a TS_ quote that carries the five-size product at 10 L → the job's row is 1 × 10L, priced;
- **the quote is untouched:** that TS_ quote's `paint_summary`, `paint_total` and `total` are identical before and after this round, Charge on top on and off;
- a row whose tins were set by hand to the unpriced 15L stays so;
- Part 2: the two-colour job → the crew's job read and Scope show A beside the first line and B beside the second; one row with one typed colour → that colour beside every line of the product (as on 7 Dec); two rows with the same typed colour → that colour; no typed colour → the quote's;
- the 7 Dec crew tests pass, changed only where they assert the first-colour rule for two different typed colours — say which lines changed;
- another business's job → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- the job's Paint card: Add paint, the five-size product, 10 L → the preview and the row read 1 × 10L with its price; the hint carries the new sentence;
- a row already showing 1 × 15L (made before the change) stays until its litres are clicked and changed — then it re-fits;
- a TS_ crew member at phone width, check only: the two-colour job shows each line its own colour; the paint list shows both rows.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/job-paint-faults-report.md` — the "show it first" result for each part at the top. What's new **Draft** (never publish) — one card in the current draft, title "A tin with no price no longer wins on a job": "On a job's Paint card, a size with no price is left out when another size has one — 10 L now picks your priced 10 L tin, and the job's cost counts it. Rows already there keep their tins until you change the litres." Save to GitHub and Publish are Josh's clicks.
