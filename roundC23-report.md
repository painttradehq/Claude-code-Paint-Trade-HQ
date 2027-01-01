# Round C23 — checked 1 Jan 2027 (main 72ed656): ACCEPTED, two small leftovers

**Built as asked.** Uploads and message saved with the right md5. `backend/services/pdf.py` and `backend/routes/projects.py` equal the patch byte for byte. Only the seven files of rule 1 changed in the code. No secrets in the diff. `ScopeBody.tsx` deleted, nothing refers to it.

**Checked here, not taken from the report**
- The real front end built from main and opened with made-up answers at 390 × 844 and 360 × 800 (`tools/c23_live_page.js`): order, client card and sheet, Directions address, quote line with hours on and off, three reports and "Show all 5", switches off, quote pages, copy guard, nothing printed, Back, and the cases Emergent left unverified (contact with no phone, address with no client name, "Could not load the quote."). 64 of 66 pass; the two misses are leftover 1 at each size.
- The PDF code on today's main, two made-up quotes: the crew's copy has no $, AMOUNT, payment terms, client phone or email, and has the variation; the owner's copy reads the same as on 42168e6.

**Leftovers (round C23b, written, not sent)**
1. Crew see "App storage" and the folder path in Content when the quote has a folder. There since Round 100; my spec missed it (Emergent's silence 11).
2. "Add photo or video" has its words at the left; the prototype centres them.

**In the report but not so:** `page-bottom-390.png` is the same file as `page-top-390.png`, so the lower half had no picture. Seen here instead; a new one is asked for in C23b.

**Emergent's word only:** the 46 → 49 backend tests, the What's new draft (#47, 69 cards), the TS_ clean-up.
**Not checked by anyone:** a real phone (pinch to zoom), a real logo, Josh's real quotes.
