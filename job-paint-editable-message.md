# The job's Paint card: tins and prices can be changed on the row — SENT to Emergent 09 Dec 21:42 UTC on Josh's "send"

Josh, 9 Dec, with a picture of a job's "Paint for this job" card (two rows of Porter's Eggshell Acrylic at 10 L showing "1 × 15L · no price", two rows "added by the tin"): **"make this editable"**. Shown the prototype `job-paint-editable.html`; asked "is this what you meant? If yes … say send": **"send"**.

His "send" is taken for the editable card only. Two other questions put to him in the same message are **not** answered by it and are not in this round: the tin-fitting rule (a size with no price counts as $0) and refusing to send email to made-up test addresses.

## What the code shows (app repo `e605728`, read-only)

- `components/project/detail/JobPaintCard.tsx`: a row's litres (click), the colour boxes and the × are the only things that change. The tins and the cost are worked out by the server; a row "added by the tin" (the older shape: a size, a count, no litres) cannot be changed.
- `routes/projects.py` `PATCH /projects/{id}/materials/{link}` (`ProjectMaterialPatch`) takes `litres`, `quantity`, `colour`, `colour_code`. With `litres` it re-fits (`_fit_material` → `services/paint.py` `fit_tins`) and stores `tins`, `quantity`, `unit_cost`, `line_cost`, `size_label`, `size_liters`. That works on any row, so "set litres" on a by-the-tin row needs no new server code.
- The job's money reads `unit_cost × quantity` per row (`_compute_actuals`, the list's `pm_cost_by_project`); the crew's job read gives each job row's `size_label`, `quantity`, colour (`crew_my_project`). Writing by-hand tins in the same shape keeps all of them right with no change.
- The quote's Paint card (`components/estimate/v2/PaintCard.tsx`) already has "edit tins": a count per size, "set by hand", "Back to auto". The job's card gets the same family.

## Choices made (all shown in the prototype)

1. The editor is a row under the product's row, the table's full width — it fits at 1024.
2. A count **and a price** per size; a price typed there is for this job's row only and never changes the Library.
3. Anything typed in the editor keeps the tins as they stand ("set by hand") — a price must not make the tins jump.
4. Tins set by hand stay when the litres change; "x L short" shows when they hold less than the litres.
5. The product on a row is not swappable (remove and add).
6. The fit rule itself is **not** changed in this round.

---

## The message for Emergent

# The job's Paint card: tins and prices can be changed on the row

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, two commits in this order, one report at the end. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

**The prototype:** Josh has seen `job-paint-editable.html` in the admin chat and said send. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/job-paint-editable.html` and match it. The words below are complete without it.

Josh, with a picture of a job's "Paint for this job" card: **"Make this editable."**

**Today** only a row's litres, its colour boxes and the × can be changed. The tins and the cost are worked out for him and cannot be touched, and a row "added by the tin" cannot be changed at all. **This round:** on every row he can set the tins (how many of each size) and what each costs him, give litres to a row added by the tin, and hand the tins back to the app.

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: the fit rule itself (`fit_tins` — leave it exactly as it is, including how it treats a size with no price), the quote's Paint card, Add paint, Bring from the quote, the litres click, the colour boxes, the ×, Lucy's and the connector's tools and words. The Library's products and prices are never written from this card. No stored row is rewritten. No backfill.**

## Part 1 — The server takes tins and prices for a job's paint row

**Where:** `routes/projects.py` (`ProjectMaterialPatch`, `update_project_material`, `_fit_material`, `_pm_serialize`).

`PATCH /projects/{id}/materials/{link}` also takes:

1. **`tins: [{size_label, count}]` — the tins set by hand.**
   - Every `size_label` is one of the product's own sizes (400 otherwise); counts are whole numbers ≥ 0; zeros are dropped; none left → 400 "Give at least one tin, or remove the row."
   - The row is written in the shape `_fit_material` already writes: `tins` (each with `size_label`, `litres`, `count`, `unit_cost`), `quantity` (the tins counted), `size_label` (the text "1 × 10L + 2 × 4L"), `size_liters` (the litres bought), `line_cost` (null while any tin has no price), `unit_cost` (`line_cost` ÷ `quantity`, 0 when there is none) — plus **`tins_by_hand: true`**.
   - A tin's `unit_cost` is this row's own price for that size (point 2) or, without one, the product's price as the fit reads it (Your price before the list price); null when neither exists.
   - `litres` is left as it is — it stays empty on a row added by the tin.
2. **`prices: {size_label: number | null}` — what a size costs him on this job.** Stored on the row (`prices`), merged with what is there; a number ≥ 0; `null` removes one (back to the product's price); only the product's own sizes (400 otherwise). The card sends `prices` together with `tins`. Sent alone, the row is re-costed as it stands: by hand → the same tins at the new prices; otherwise re-fitted from its litres.
3. **`tins_auto: true` — back to auto.** The row must have litres above 0 (400 "Set the litres first." otherwise). `tins_by_hand` becomes false and the tins are fitted from the litres again.
4. **`litres`, as today, with two additions:** on a row whose tins are set by hand, only the litres are stored — its tins, count and cost stay; on any other row the re-fit uses this row's `prices` over the product's.
5. **Every fit for a row** (points 2, 3 and 4) uses the row's `prices` over the product's prices and is otherwise today's `fit_tins`, unchanged.
6. **`_pm_serialize`:** a row with `tins` returns `tins_text`, its stored `line_cost` (null stays null), `tins`, `tins_by_hand` and `prices` — whether or not it has litres.
7. **Check only, change nothing:** the job's money (`_compute_actuals`, the list's cost by project) and the crew's job read follow the row's `quantity`, `unit_cost`, `size_label` with no change; "Bring from the quote", the save of an accepted quote and the second acceptance add missing products and update colours only — they never touch a row's tins, prices or by-hand flag.

## Part 2 — The card

**Where:** `components/project/detail/JobPaintCard.tsx`, `app/admin/project/[id].tsx` (the card's handlers). The quote's own "edit tins" (`components/estimate/v2/PaintCard.tsx`) is the family to match.

1. **"edit tins"** — a link at the end of the small grey line under every row's tins: "15 L bought · 1 tin · edit tins", "added by the tin · edit tins", "set by hand · 10 L bought · edit tins".
2. **It opens an editor row directly under that product's row, the full width of the table** — not a panel, not a pop-up; one open at a time:
   - a small heading: "Tins for {brand} {name} — how many of each size, and what each costs you";
   - one group per size the product comes in, smallest first, wrapping onto a second line when the card is narrow: `[count] × {size} @ $[price]`;
   - the count starts at what the row has now; the price starts at what this row uses for that size (its own typed price, else the product's); a size with no price shows an empty box with the placeholder "price", tinted in the warning colour;
   - under them, on one line: the running sum ("1 × 10L · 10 L · $377.00"; "a size has no price yet" in place of the money; "no tins" when every count is 0), **Back to auto** (only on a row with litres) and a **Done** button;
   - the line: "A price typed here is for this job only — your Products keep their own prices."
   - The sizes and prices come from the catalogue the card already loads for Add paint — load it when the editor first opens.
3. **While he types, the row above follows:** its tins, its small line, its cost, and the card's total in the subtitle. The cursor stays in the box he is typing in; Done answers on the first click.
4. **Done** saves once — the counts and the prices in one PATCH — if anything was typed, then closes. Nothing typed → it only closes and the row stays as it was. Every count at 0 → the server's sentence shows and the editor stays open.
5. **A row whose tins are set by hand** reads: the tins ("1 × 10L"); the small line "set by hand · 10 L bought", plus " · 2 L short" in the warning colour when the row has litres and its tins hold less; the cost as the sum, or "— / no price" while a tin with a count has no price.
6. **"set price"** — beside "no price" in the Cost cell. It opens the same editor with the cursor in the first empty price of a size that has a count.
7. **"set litres"** — on a row added by the tin, where the Litres cell shows "—" today: the same box the other rows use. The row then has litres and its tins fit themselves.
8. **Back to auto** — the tins are fitted from the litres again and "set by hand" goes.
9. **Changing the litres of a row set by hand** keeps its tins; only the litres and the "short" note change.
10. **The hint under the table** ends: "Click the litres to change them, or edit tins to choose the sizes and prices yourself."
11. The prototype's black bar, its "NEW" tags, its two note cards and its "Tin fitting" switch are the prototype's own — do not build them.

## Checks

**In-process, TS_ business** — a TS_ job with a by-the-litre row of a product with five sizes, two of them unpriced, and a row added by the tin:
- `tins` for one 10 L tin on the by-the-litre row → `tins_by_hand`, `quantity` 1, `size_label` "1 × 10L", `size_liters` 10, `line_cost` and `unit_cost` the 10 L price; `litres` unchanged; the job's materials cost in the money card moves by exactly that;
- `tins` with an unpriced size and no price for it → `line_cost` null, the job's cost counts 0 for the row; the same with `prices` for that size → the cost is count × that price; **the product in the Library is unchanged**;
- `litres` changed on that row → tins, count and cost stay; `tins_auto` → fitted again, `tins_by_hand` false, and the fit is exactly what `fit_tins` gives today for those litres and prices;
- `tins` on the row added by the tin (two tins, a new price) → count 2, cost 2 × the price, `litres` still empty; `tins_auto` on it → 400 "Set the litres first."; `litres` on it → a by-the-litre row, fitted;
- every count 0 → 400 with the sentence; a size the product does not have → 400; a negative count or price → refused;
- "Bring from the quote" and the save of the accepted TS_ quote afterwards → the by-hand row is untouched;
- the crew's job read lists the row with the by-hand tins text and count;
- another business's job → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- edit tins on a by-the-litre row: the editor opens under the row with every size, its count and price; change the tins — the row, its cost and the card's total follow while typing, the cursor stays; Done on the first click; reload → the same, "set by hand";
- tins that hold less than the litres → "x L short"; change the litres → the tins stay;
- Back to auto → fitted again;
- a row with "no price": set price → the cursor is in the empty price; type one → the cost fills; another row of the same product still says "no price"; Library › Products still shows no price for that size;
- a row added by the tin: edit tins changes its count and price; set litres turns it into a by-the-litre row;
- litres click, colour boxes, ×, Add paint and Bring from the quote work as before;
- a TS_ crew member at phone width, check only: the job screen lists the product with the by-hand tins;
- nothing runs off sideways with the editor open.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/job-paint-editable-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Change the tins and prices on a job's paint": "On a job's Paint card, edit tins lets you set how many of each size you are buying and what each costs you — for that job only. Set a price where there is none, give litres to a row added by the tin, or hand the tins back with Back to auto." Save to GitHub and Publish are Josh's clicks.
