# Note for the crew chat — a paint picked on a line shows everywhere (admin round, SENT to Emergent 3 Dec 10:38 UTC)

From the admin chat, 3 Dec. An admin round went to Emergent on Josh's word (`paint-everywhere-message.md`). **One round at a time: hold crew rounds until this one reports.** Nothing under `app/employee/*` or `components/crew/*` is touched.

## What reaches the crew side

The crew's job screen lists the job's own product rows first (`project_materials`), then the quote's products not already among them (`routes/projects.py`, the crew job read).

After this round a job made from a quote gets a row for **every** product picked on the quote's lines — also the ones whose line gives no litres (a line priced by the lineal metre, each or the hour, or a product with no coverage figure). Such a row has litres 0, no tins and no size, and carries the colour from the quote. The admin can type the litres and change the colour on the job page; "Bring from the quote" adds missing rows to a job that already exists.

On the crew's screen such a row should read as colour, then brand and product, with no size. The round's checks include one look at it with a TS_ crew member at phone width; Emergent is told to stop and report rather than change a crew file if it reads wrongly.

**One thing to know, as today for rows with litres:** a product the crew used to see from the quote, with its "where", is now shown from the job's row, which has no "where".

## Also since the last note

The Six small fixes round is built (app `main` `092a700`): crew sign-in now finds an email saved with a capital letter; a crew member's profile save records only what really changed. Your Round C15 is on GitHub in the same push.
