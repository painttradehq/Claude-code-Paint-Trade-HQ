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

Emergent's own suggestion (not taken, not sent by this chat): list each product once, using the job's own row when it has one.
