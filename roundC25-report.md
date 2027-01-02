# Round C25 — verdict (2 Jan 2027): ACCEPTED, nothing blocking

Main `4573e3d` (code in `26b2887`, `07c0d6a`). Not live at the time of writing: painttradehq.co's crew bundle has no `project_closed` and still says "see Today".

**Two passes.** Inventory: 7 server files, 12 front-end files, the new test, its helper and 16 fixtures: all on the round's list except the helper `tests/_crew_open.py` (named and explained in the report; `TS_` businesses only). Nothing under `app/admin` or `components/calendar`. The admin chat's signed-quote PDF line (`routes/pdf.py`, `1dcf043`) is in the same save, not part of this round; the crew's copy of the quote does not print that block. Then every changed line read against the spec: as written. Saved spec = mine. No secrets.

**Checked here.** The real front end built from the saved code and driven with real touch, made-up data (`tools/c25_live_page.js`), at 390 and at 360: lock 41, flick 10, calendar 38, more 31, pages 73 — all passed, 0 failed.

**Not checked here.** The server tests (no database here): its own count is 6 of 6 for the lock, and 203 passed, 1 skipped, 1 failed for the named files. The failure is `test_fixF_part2::test_unit_prep_note_and_prep_show…`, the owner's quote rows; nothing in this round touches that code, and the report says it failed before the round too. Background-and-back was tried in a browser, not on a real phone.

**Small, left over (none blocking):**
1. An alert with a long project name is cut after two lines, so the new date in "… now starts Thu 7 Jan" can be hidden. The second line shows only the old date.
2. Taken off a project while its page is open: on coming back "This project is not on your list." shows, but the page stays under it, access note included, until they leave. (Before this round it did not even say so.)
3. In the report's pictures "projects-now" is the same picture as "projects-coming-up"; Now was seen in my own run.

**For the admin chat:** the failing prep test above; the three open items are saved (`admin-note-crew-three-open-items.md`, PL-2).
