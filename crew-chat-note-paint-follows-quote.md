# Note for the crew chat — the job's paint follows the quote (admin round, built 7 Dec) · one crew-screen finding for you

From the admin chat, 7 Dec. Three small admin rounds went to Emergent today on Josh's word; none touches `app/employee/*` or `components/crew/*`. **One round at a time: B-090 (invoices) is with Emergent now, and a round for hand-typed quote lines follows it — hold crew rounds until those report.**

## What changed that the crew's job screen reads

`paint-follows-quote-message.md` — built by Emergent (`af4fb5f`, not on GitHub yet). A job's paint rows (`project_materials`) are now brought in step with the job's quote by themselves — on every save of an accepted quote that has a job, at every acceptance, and by "Bring from the quote":
- a product on the quote's lines that the job has no row for is added;
- a row's colour follows the quote's colour for that product, unless the colour was typed on the job (`colour_from: "manual"`);
- litres, tins and cost on a row are never changed; no row is removed.

So the job's rows match the quote more often than before. Nothing the crew app sends or receives changed shape.

## The finding — yours to decide (the crew's job screen)

Emergent's testing agent saw it and changed nothing: **when a colour typed on the job differs from the quote's colour for the same product, the crew's job screen lists that product twice** — once from the job's row, once from the quote. Seen: "TS_ typed · TS_ PE Walls · 2 × 4L" and "Whisper White · TS_ Living · TS_ PE Walls". The owner's Paint card shows it once.

Cause, from the code (`routes/projects.py`, the crew job read): the list takes the job's rows, then the quote's products that are not already there — matched by product **and colour** (`material_id|colour`). A different colour on the two sides is read as two products. It was built this way before today's round; keeping a colour typed on the job makes it easier to reach.

**Update, 7 Dec ~19:55 UTC — Josh has decided it and told the admin chat to send the fix:** "the crew should always see what's in the project page because that's where things get updated." The admin chat **sent** `crew-paint-once-message.md` as its own small round on 7 Dec 20:04 UTC — **please do not send a second fix for it.** It changes only the server reads in `routes/projects.py` (the crew job read, `_crew_areas_and_products`, `_crew_scope`); nothing under `app/employee/*` or `components/crew/*`, and what the crew app receives keeps its shape:
- the paint list shows each product once — the job's own row; a product from the quote only when the job has no row for it;
- beside each line (job screen and Scope), the colour is the one typed on the job page when there is one, otherwise the quote's.
