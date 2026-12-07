# The job's paint follows the quote — SENT to Emergent 7 Dec 11:27 UTC on Josh's "fix" (after the invoice-logo round reported)

Josh, 7 Dec: "I don't think the paints and the colours that are chosen in the library or manual in the estimates are coming into the live project. Please check and fix."

## What the code shows (app repo `3bb3f49`, read-only; Josh's account not looked at; the live app cannot be reached from here)

**Where a paint and a colour can be chosen on a quote**
- **A Library line** — the line's panel has the product picker (the tenant's Products, with "+ New product" typed by hand) and "Colour / shade" (`components/estimate/v2/LinePanel.tsx`). The colour box shows only once a product is picked.
- **A hand-typed line** ("Custom line" in Add work — labour, material, equipment or trade) — description, quantity, unit, rate, note. **No product picker and no colour box.** A paint written there is words.
- **A repair line** — no product.

**How they reach the job**
- A job's "Paint for this job" rows (`project_materials`) are **copied from the quote once, when the job is made** (`routes/projects.py`, `_spawn_project_from_estimate` → `write_quote_paint`). All three ways a job is made go through it: the client accepts, an admin marks Accepted, an admin converts by hand.
- Since the round of 3 Dec (`paint-everywhere-message.md`) the copy takes **every** product picked on a live Library line with its colour — with litres or without. Before it, only products whose line gave litres were copied.
- After the job exists, three things bring more: the button "Bring from the quote" on the job's Paint card and a second acceptance of a quote that was reset to draft — both **add missing products only**; nothing else.

**Where it still does not come through**
1. **The live app, as far as the notes show, does not have the 3 Dec round** — it was built and saved to GitHub but Publish has not been reported since about 1–2 Dec. On the live app the old rule would still apply: a product on a line priced per lineal metre, each or the hour, or one with no coverage figure, is not copied to the job.
2. **Jobs made before that round** have only what the old rule copied (no backfill, by Josh's rule). "Bring from the quote" on each job adds the rest — once published.
3. **A product picked on the quote after the job exists** (the editor allows it on an accepted quote — the product is not part of what is locked) stays on the quote until the button is pressed.
4. **A colour changed later never reaches the job's row.** On an accepted quote a colour change is refused (the colour is part of the words the client agreed to — `services/quote_guard.py`, `content_signature`); through Reset to draft → change → Accepted again, the re-acceptance adds missing products but **does not touch the colour of a row already on the job**.
5. **A hand-typed line** carries no product, so nothing of it can reach the Paint card — or the quote's own Paint section, or the client's "Products and colours".
6. Also seen: the crew's job screen lists the job's rows and then the quote's products not matched by product **and colour** (`routes/projects.py`, the crew job read) — so a product whose colour differs between the job row and the quote shows twice there. Not changed by this chat (crew screen); with colours in step it stops happening.

## Choices made in this draft

1. **The job follows by itself** — no button needed — whenever an accepted quote with a job is saved, and at every acceptance.
2. **Colours follow too,** unless the colour was typed on the job itself.
3. **Adds and colours only.** Litres, tins and costs on the job are never changed and no row is removed: a product swapped on the quote leaves its old row on the job for the admin to remove.
4. **Not while a quote is back in Draft** — the job waits until it is accepted again.
5. **No backfill.** Jobs that exist change the next time their quote is saved or "Bring from the quote" is pressed.
6. **No prototype:** nothing new is drawn — rows and colours that the card already shows arrive by themselves.

## Not in this draft — waits for Josh's answer

- **Hand-typed lines.** Giving a hand-typed labour line the same "Product and colour" block as a Library line is new on the screen and needs a prototype first.
- **Changing a colour on an accepted quote without Reset to draft.** Locked since Round 101 as part of what the client agreed to.

---

## The message for Emergent

# The job's paint follows the quote: products picked later and colours changed later reach the job by themselves

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. One round, one commit, one report at the end. No file is coming with it. It is not an answer to any open point of yours or to your "next action items" (the logo width in the top bar included); change nothing for those.

Josh: "I don't think the paints and the colours that are chosen in the estimates are coming into the live project. Please check and fix."

**Today** a job's "Paint for this job" rows are copied from the quote once, when the job is made. After that only "Bring from the quote" and a second acceptance add missing products, and a colour changed on the quote never reaches a row already on the job. **This round:** the job's paint is brought in step with its quote by itself.

**Nothing under `app/employee/*` or `components/crew/*`. Lucy's and the connector's tools and words are not touched. The quote, its Paint section, its money and the client's document are not touched. No screen changes.**

## The change

**Where:** `routes/projects.py` (`write_quote_paint`, `add_missing_quote_paint`, the `from-quote` route), `routes/estimates.py` (`update_estimate`), `services/quote_revise.py` (`on_reaccept`).

1. **One function brings a job's paint in step with its quote.** It does two things and nothing else:
   - **adds** a row for every product on the quote's live lines that the job has no row for — exactly as `add_missing_quote_paint` does today;
   - **colours:** for a row whose product is on the quote's live lines and whose colour was **not typed on the job** (`colour_from` is not `"manual"`): the row's colour becomes the quote's colour for that product — joined the way `write_quote_paint` joins them — with `colour_from: "estimate"`; when the quote now has no colour for it, the row's colour is cleared.
   - A row's litres, tins, quantity, cost and colour code are never changed. No row is removed. A row whose product is no longer on the quote is left as it is.
2. **When it runs:**
   - on a second acceptance (`on_reaccept`, both ways it is reached) — in place of the add-only call there today;
   - **new:** after every successful save of an **accepted** quote that has a job (`update_estimate`) — a product picked on an accepted quote reaches the job with that save;
   - the button "Bring from the quote" (`POST /projects/{id}/materials/from-quote`) calls the same function.
   - **Not** while the quote is in Draft being revised — the job waits for the acceptance.
3. **It never blocks the save or the acceptance** — a failure is logged, as `on_reaccept` does today.
4. **The button's message** counts both: "{n} product added from {number}" / "{n} products added from {number}"; "{k} colour updated from {number}" / "{k} colours updated from {number}"; both joined with " · " when both happened; neither → "Nothing to add — every product on {number} is already here", as today.
5. **Job money does not move by this:** a row without litres costs nothing and does not switch off the fall-back to the job's older materials list, as since the round of 3 Dec; a row added with litres is fitted and costed exactly as when a job is made.
6. **No backfill.** Nothing runs over jobs that exist.

## Checks

**In-process, TS_ business** — an accepted TS_ quote with a job, Library lines with products:
- pick a product on a line that had none and save the accepted quote → the job has a row for it, with the line's colour if it has one; save again → nothing added twice;
- reset the quote to draft, change a line's colour, set it Accepted again → the job's row for that product carries the new colour, `colour_from: "estimate"`; its litres, tins and cost are the same as before;
- while that quote is in Draft, a save adds nothing to the job;
- a row whose colour was typed on the job (`colour_from: "manual"`) keeps its colour through all of the above;
- a row whose litres were typed on the job keeps litres, tins and cost;
- a product swapped for another on a line → the new one is added, the old row is still there;
- a product only on an optional line the client did not choose → not added;
- a quote with no job → the save works and nothing else happens; a save the accepted guard refuses (409) → the job is untouched;
- `from-quote` on a job whose row has an older colour → the colour is updated and the message says so; again → "Nothing to add…";
- Job money for the TS_ job is the same before and after a no-litres row arrives;
- another business's quote or job → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024 — check only, no screen is changed:
- the quote editor: pick a product on a line of an accepted TS_ quote and save; open its job → the product is on "Paint for this job" without pressing anything;
- Reset to draft, change the colour, Accepted again → the job's row shows the new colour;
- type a colour on the job's row, repeat the colour change on the quote → the job's typed colour stays;
- "Bring from the quote" still works and words its result as above;
- a TS_ crew member at phone width, check only: the job screen lists that product once, with the quote's colour — if not, stop and report; do not change the crew app.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/paint-follows-quote-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "The job's paint follows the quote": "Pick a product on an accepted quote and it reaches the job's Paint card by itself — no button. A colour changed on the quote through Reset to draft reaches the job too. A colour you typed on the job itself is kept." Save to GitHub and Publish are Josh's clicks.
