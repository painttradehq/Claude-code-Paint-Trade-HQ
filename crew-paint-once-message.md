# The crew sees the job page's paint — each product once, the job's colour wins — SENT to Emergent 7 Dec 20:04 UTC on Josh's "send" (after B-090 reported)

Josh, 7 Dec, on the finding Emergent left alone (the crew's job screen lists a product twice when the colour typed on the job differs from the quote's): "need to fix this — the crew should always see what's in the project page because that's where things get updated. Or flag it, what you think?"

**This chat's view, given to Josh:** fix it, no flag. The job page is where a colour gets corrected, so it is what the crew should read. A flag would be one more thing to notice and the crew would still see two colours.

## What the code shows (app repo `3bb3f49`, read-only)

- **The crew's paint list** (`routes/projects.py`, the crew job read): the job's rows first (`project_materials`), then the quote's products that are not already there — matched by product **and colour** (`material_id|colour`). A colour typed on the job that differs from the quote's makes one product read as two.
- **Beside each line** on the crew's job screen and on its Scope screen, the paint and colour come straight from the quote's line (`_crew_areas_and_products`, `_crew_scope`). A colour corrected on the job page does not reach them.
- No crew file is involved: both are server reads in `routes/projects.py`. `app/employee/*` and `components/crew/*` are not touched.

## Choices made in this draft

1. **Each product once.** The job's own row is the one shown; a product from the quote is added only when the job has no row for that product at all (so older jobs still show what was only on the quote).
2. **The job's colour wins.** Where the colour of a job's row was typed on the job page, the crew sees that colour for that product everywhere on the job screen — in the paint list and beside each line that uses the product.
3. **A product with two colours on the quote** (walls one colour, a feature wall another) keeps each line's own colour from the quote until someone types a colour on the job's row; then that typed text is what shows.
4. **No screen is redrawn** — the same list and lines, with one answer.

## Added when sent (7 Dec 20:04 UTC)

- **One sentence from B-090**, as the round's Part 2: Emergent's B-090 report pointed out that "Credit and re-issue" only exists for an invoice with a payment (confirmed in `routes/invoices.py`, `credit_reissue`: "Only invoices with a payment can be credited and re-issued"), so this chat's refusal sentence for Lucy and the connector sent the reader somewhere that refuses. It now reads: "{number} has been sent, so it can't be set back to Draft from here. You can do that yourself in Invoices › Mark as › Draft." The rule is not changed.
- The message also tells Emergent the hand-typed-lines brief comes after this round, and to build nothing for it yet. The text below is the brief as drafted; the sent one has those two additions.

---

## The message for Emergent

# The crew sees the job page's paint — each product once, the job's colour wins

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. A small fix of its own, one commit, one report at the end. No file is coming with it. It is not an answer to any other open point of yours or to your "next action items"; change nothing for those.

Josh, on the double listing you found and left alone: "The crew should always see what's in the project page, because that's where things get updated."

**Server reads only — `routes/projects.py`. Nothing under `app/employee/*` or `components/crew/*` is changed; what the crew app receives keeps its shape. Lucy's and the connector's tools are not touched. No stored row is rewritten.**

## The fix

**Where:** `routes/projects.py` — the crew job read (the paint list it builds), `_crew_areas_and_products`, `_crew_scope`.

1. **The paint list — each product once.** The job's rows first, as today. A product from the quote is added only when the job has **no row for that product** — matched by the product alone, not the product and its colour.
2. **Beside each line — the job's colour wins.** Where the job has a row for a line's product and that row's colour was typed on the job (`colour_from: "manual"`), the line's paint shows that colour — on the crew's job screen and on its Scope screen. Otherwise the line shows the quote's colour, as today.
3. **Nothing else moves:** the lines, their order, prep, photos, quantities, tick-off, added work, and the owner's own screens.

## Checks

**In-process, TS_ business** — an accepted TS_ quote with a job, a Library line with a product and a colour:
- the crew job read lists the product once, with the quote's colour, and the line beside it shows the same;
- type a different colour on the job's row → the crew list has **one** row for the product with the typed colour; the line shows the typed colour; the Scope read shows it too;
- the job's row removed → the product is listed from the quote, with the quote's colour;
- a product on two lines with two colours, nothing typed on the job → each line keeps its own colour; the list has one row;
- a job with no quote, and a job whose quote has no products → as today;
- a crew member of another business → 404.

**On screen,** testing agent, a TS_ crew member at phone width, check only — no crew file is changed: the job screen lists that product once with the colour typed on the job page, and the line beside it agrees; the Scope screen agrees; nothing shows "null" or an empty colour dot.

## Rules

This fix only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/crew-paint-once-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "The crew sees the job page's paint": "The crew's job screen now lists each paint once, and a colour you type on the job's Paint card is the colour the crew sees — in the list and beside each line." Save to GitHub and Publish are Josh's clicks.
