# Paint on quotes: an accepted price stays put, and a tin with no price no longer wins — READY, goes when the test-email round reports (Josh: "send", 10 Dec)

Asked three times on 9–10 Dec: "An accepted quote with paint charged on top is re-costed every time it's saved, and that isn't part of the 'has the price changed' check. This is why I've kept the tin-fitting fix off quotes. Do you want that closed?" Josh, 10 Dec: **"send"** — taken as yes; said to him with what it does before it goes.

## What the code shows (app repo `9c5793e`) — run, not only read

- **Every save re-costs a quote's paint, whatever its status.** `routes/estimates.py` `update_estimate` → `services/estimate_lines.py` `apply_totals(…, products, …)` → `paint_summary` at today's prices and today's fit → `paint_total`, `paint_line`, `total`.
- **The accepted lock does not look at it.** `services/quote_guard.py` `money_signature` holds the lines' quantity, rate and total, the discount, the tax, the plan's percentages, `paint_charge` and `paint_tins` — not the paint's cost. `content_signature` adds the words. `services/quote_revise.py` `back_to_accepted` compares the same measure.
- **Run here on the app's own `apply_totals`, `money_signature` and `content_signature`** — a made-up accepted quote, 80 m² of walls, paint charged on top: **$1,925.00** as accepted; the same quote saved again after the product's 10 L price went from $150 to $190: **$1,969.00**. Both signatures identical before and after. So an accepted quote's total can move at a save with nothing refusing it, and a revised quote can go back to Accepted at a different price.
- **The editor** (`components/estimate/v2/estModel.ts` `calc`) re-costs the paint live from the product cards whenever it has them, accepted or not.
- **The tin fit** (`services/paint.py` `fit_tins`, mirrored by `estModel.ts` `fitTins`) counts a size with no price as $0, so it wins: 10 L of a paint with an unpriced 15 L comes out "1 × 15L", cost 0 — with paint charged on top the quote charges nothing for that paint. Fixed on **jobs** on 9 Dec (`b38d157`, a filter before the fit); the quote still has it.

## Choices made

1. **Order: protect first, then change the fit** — Parts 1 and 2 before Part 3, so no accepted quote's money can move because of the new fit.
2. **Accepted = the paint money is frozen**; the paint *list* (products, litres, tins) still refreshes, so ordering and the job still follow.
3. **Back to Accepted needs the same total to the cent** — the simplest test that also covers quotes already being revised.
4. **A Draft or a sent, not-yet-accepted quote takes the new fit at its next save** — its Paint row can rise where it was $0 for such a product. That is the right price; nothing is rewritten until it is saved.

---

## The message for Emergent

# Paint on quotes: an accepted price stays put, and a tin with no price no longer wins

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, three commits **in this order**, one report at the end. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

**Each part starts by showing the fault on the TS_ business, before any code changes. If one does not show, stop that part and say what you saw.**

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: the job's paint (its fit, its by-hand tins, its prices), the quote's by-hand tins (`paint_tins`), "In my rates" / "Charge on top" themselves, what a Draft or a sent quote does at a save other than Part 3's fit, Lucy's and the connector's words. No stored quote is rewritten by this round. No backfill.**

## Part 1 — An accepted quote's paint money stays as accepted

**The fault:** every save re-costs a quote's paint at today's prices (`update_estimate` → `apply_totals` with the products), accepted or not, and the accepted lock (`money_signature` / `content_signature`) does not hold the paint's cost. So an accepted quote with paint charged on top changes its total at its next save when a product's price has changed since.

**Show it first (TS_):** a TS_ quote, paint charged on top, a product with a price; accept it; note `paint_total` and `total`. Raise that product's price in the TS_ Library. Save the accepted quote with nothing changed (the editor's own PUT) → `paint_total` and `total` are higher, and nothing refused it.

**The rule:**
1. **While a quote is Accepted, a save never re-costs its paint money.** `paint_total` and `paint_line` stay exactly as stored, and the totals are worked from them — `subtotal`, `tax_amount`, `total` do not move.
2. **The paint list still refreshes** — `paint_summary` (products, colours, litres, tins) is today's, so ordering and the job's paint still follow the quote as they do now.
3. **The editor shows the accepted figure:** on an Accepted quote, the totals' Paint row and the Paint card's "Charge on top" sentence read the stored `paint_total`, not a fresh costing (`estModel.ts` `calc`, the totals, `PaintCard.tsx`). The Paint card's product rows stay today's tins and costs — they are the ordering list.
4. **Reset to draft** makes it a Draft again: its next save costs the paint as any Draft's.
5. Say in the report every place that writes a quote's totals (the save, the connector's `update_quote`, refresh rates, the acceptance paths, the status route) and what each does for an Accepted quote after this part.

## Part 2 — Back to Accepted needs the same total

**The fault:** `back_to_accepted` compares the money measure, which has no paint cost. A quote being revised whose paint now costs more or less goes back to Accepted at a different total, with no word from the client.

**Show it first (TS_):** the same kind of quote; Reset to draft; raise the product's price; save; Mark as › Accepted → it succeeds, and the total is not the one accepted.

**The rule:** back to Accepted also needs the quote's total to equal the total at its acceptance (`revising.total`) to the cent. When it does not, the existing refusal is given, word for word. Everything else about back to Accepted is as it is.

## Part 3 — On a quote, a size with no price does not win the fit

**The fault:** the fit counts a size with no price as $0, so it always wins. 10 L of a paint sold in 1L (no price), 2L $105, 4L $169, 10L $377, 15L (no price) comes out "1 × 15L", cost 0 — with paint charged on top the quote charges nothing for it. The job's fit was put right on 9 Dec; the quote's was left for this round.

**Show it first (TS_):** a TS_ Draft quote with that product at 10 L, paint charged on top → the Paint card reads 1 × 15L with no price and the Paint row is $0.00.

**The rule** (`services/paint.py` `fit_tins`, and its mirror `estModel.ts` `fitTins`):
1. **When at least one of the product's sizes has a price, only the priced sizes take part in the fit.** When none has a price, all take part as today. Everything else in the fit is unchanged.
2. The server and the editor must give the same tins and the same cost — check them against each other.
3. The job's own filter from 9 Dec then changes nothing more; leave it or remove it, the answers are the same — say which.
4. **Tins set by hand on the quote (`paint_tins`) are untouched.**
5. **A Draft or a sent, not-yet-accepted quote** takes the new fit at its next save. **An Accepted quote's money does not move** (Part 1); its Paint card's list shows the new tins.

## Checks

**In-process, TS_ business:**
- Part 1: the accepted TS_ quote saved after the price rise → `paint_total`, `paint_line`, `subtotal`, `tax_amount`, `total` identical to the cent; `paint_summary` shows the new price; the job's paint still follows a product or colour change made on the accepted quote; a save through the connector's `update_quote` the same; Reset to draft then a save → costed at the new price; a Draft and a sent quote are costed at every save exactly as before this round;
- the invoices of that accepted quote (schedule amounts, still to invoice) are the same before and after the save;
- Part 2: back to Accepted with the paint costing more → refused with the existing sentence; with the price put back → allowed, the earlier acceptance restored; a quote with paint in the rates → as before;
- the reset-to-draft and B-114 tests pass unchanged;
- Part 3: the five-size product at 4, 6, 10 and 12 L on a quote → 1 × 4L; 1 × 4L + 1 × 2L; 1 × 10L; 1 × 10L + 1 × 2L, each priced, server and editor the same; a product with no priced size → as today; a product with every size priced → the same tins as before this round for 1, 4, 6, 10, 12, 20 L; by-hand tins unchanged;
- **an accepted TS_ quote that carries the five-size product, accepted before this round's fit:** saved after Part 3 → its money identical to the cent;
- a job made from a quote, and the 9 Dec job-fit tests → unchanged;
- another business's quote → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- a Draft quote with the five-size product at 10 L, Charge on top: the Paint card reads 1 × 10L with its price and the totals' Paint row matches;
- an Accepted quote after its product's price was raised: open it — the totals and the client view show the accepted figure; change a note and let it save; reload → the same total; the Paint card's rows show today's price;
- Reset to draft on it → the totals show today's cost; Mark as › Accepted → refused with the sentence.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/quote-paint-money-report.md` — the "show it first" result of each part at the top. What's new **Draft** (never publish) — one card in the current draft, title "An accepted quote's paint price stays put": "Once a quote is accepted, its paint charge no longer changes when a product's price changes — the total your client agreed to stays. And on quotes, a tin size with no price is left out when another size has one, so the paint is costed from your priced tins." Save to GitHub and Publish are Josh's clicks.
