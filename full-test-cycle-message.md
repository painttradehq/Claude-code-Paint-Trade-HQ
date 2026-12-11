# Full test cycle on a new account — SENT 11 Dec 08:52 UTC (Josh: "send"); additions SENT 08:56 UTC (Josh: "again make sure all scenarios are considered")

Josh, 11 Dec (his morning): "we need to run a proper test cycle again; we have done this multiple times before but we still come across so many bugs. Today at 6pm we need to create a new account and run a full test. This test needs to include using all the elements and functionalities in the app, even the most small ones."

## How this round differs from the earlier test rounds

- **It is measured against the code, not against a hand-written list.** The app's screens carry 3,801 tagged controls in 269 files (`full-test-cycle-controls.md`, built from `ab6dcd0`). The tester rebuilds that list from the code it is testing and reports, per file, how many it used — so "everything, even the smallest" has a number, and what was not reached is named.
- **Not tested is never passed.**
- **It tests and lists. It fixes nothing.** Fixes come afterwards, in rounds, on Josh's word.
- **A brand-new business made through the real sign-up screen** — so sign-up and first-run are tested too — on the dry-run server, so no email or SMS leaves.

## What only Josh can prove, by hand on a real account

A real email and a real SMS arriving (quote, invoice, variation, completion report, crew invite, password reset); a real card payment; Google sign-in, Google Drive and Google Calendar; Outlook / OneDrive; Xero and MYOB; the app installed on a real phone, with its camera and push notifications.

---

## The message for Emergent

# Full test cycle on a brand-new account — test everything, list every fault, fix nothing

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. Josh: "We have done this multiple times before but we still come across so many bugs. We need to create a new account and run a full test. This test needs to include using all the elements and functionalities in the app, even the most small ones."

**This round changes no app code.** No fix, however small. Only test scripts, pictures and the report are committed. It is not an answer to any open point of yours or to your "next action items".

## The method — four rules

1. **The list comes from the code.** Before testing, build the control list: every `data-testid` / `testID` in `frontend/app` and `frontend/components`, per file (roughly 4,000 in about 280 files; your own count, from the code you are testing, is the one that stands). Save it as `memory/reports/full-test-cycle/controls.json`. This is what "everything" means.
2. **A control is tested when it has been used at least once on screen and did what it should.** Record each one as **worked**, **fault** (with its bug number) or **not tested** (with the reason). A control that was only seen, or only covered by an in-process test, is **not tested**. **Never write "passed" for something that was not driven.**
3. **A brand-new business, made through the real sign-up screen** on the dry-run server: "TS_ Full Test" with a made-up owner on a reserved test address. Everything in this round is made inside it by using the app's own screens, the way a painter would — not seeded behind the screens — except where a step below says otherwise. A second new business, "TS_ Other", is made the same way for the isolation checks.
4. **Every fault is written the way Josh writes them**, numbered from **B-136**:
   `B-136 – one line saying what is wrong` · **Where** · **Did** · **Got** · **Expect** · a picture · and "seen at 1440 / 1024 / phone". One fault, one number. A fault on a crew screen (`app/employee/*`, `components/crew/*`) goes in its own list, numbered C-1, C-2…, for the crew chat. Things that work but read badly, look crowded or confuse go in a third list, "Worth a look", without numbers.

**Sizes:** the admin's screens at 1440 × 900, then the whole pass again in short at 1024 × 720 for layout only. The client's pages and the crew app at 390 × 664 with touch, and the client's pages also at 1440.

**Three passes, in this order. If you run out of room, stop at the end of a pass, say which pass you reached, and report what is done — the rest is "not tested".**

## Pass 1 — from sign-up to an accepted quote

**1. Sign-up and first run.** The welcome page and every link on it; sign up as a new business; every field, every refusal (empty, bad email, short password, the same email twice); Terms and Privacy pages; sign out, sign in, wrong password, forgot password, reset password; the first-run helper and its bubble; What's new; the Help page and the support form; the feedback drawer; the install banner.
**2. The shell.** Every item of the side menu opens its page; the menu collapsed and open; the page titles; sign out from every place it is offered; a second admin invited (Team admins), signs in, and what that role may and may not do.
**3. Settings — every page, every control.** Account; Security (password, sessions, two-step if offered); Business (name, ABN, logo, address — the address finder —, colours); Operating hours; Alerts (every switch, every event row); Team admins; Suppliers (add, edit, the crew's preview, delete); Crew app (every switch, must-reads: add, order, remove); Connections (each row's state and what its button says — do not connect a real outside account); the email domain card; Data export; Billing (each plan card, the change-plan flow up to the payment step — no real payment). **Quote setup:** Pricing, PDF, Presentation (every block), Terms. **Invoice setup:** Numbering, PDF. Save each, reload, and see it kept.
**4. Library and products.** Add a Library item in three categories (one priced per m², one per lineal metre, one per hour) with every coat rate, prep rate and minutes; edit, duplicate if offered, delete; add a repair task and a hazard task; Products: add a brand and a product with every tin size and price, a product with one size unpriced, coverage, colours; search (a name with an apostrophe too), filters, the setup panel; delete one in use and one not.
**5. CRM.** A lead by hand with every field; move it through every stage; notes, a logged call, a reminder; convert to a client; a client by hand; contacts (add, edit, primary, remove); the client page's every tab and card; the inbox and the composer (email and SMS — dry run), templates, the Messages setup page's every control; filters, search, sorting on Leads and Clients; archive and restore a client.
**6. A quote, start to finish — the builder's every control.** New quote from the chooser (each type), from a lead, from a client, from a template. Areas: add, rename, the three sizes and the m² box, note, move up and down, duplicate, delete with undo. Lines: a Library line with 1, 2 and 3 coats, primer, prep and prep steps; a repair line; a hazard line in each of its three modes; a Custom line of each kind — Labour, Material (with a product chip), Equipment, Trade; quantity auto and by hand and Reset; the rate box on every kind; Edit details — every field in the panel; optional; a line note shown on the quote; duplicate; move to another area; delete with undo. The Paint card: products, colours, litres by hand, tins by hand, In my rates / Charge on top. Photos: add to the quote, to an area, to a line; the photo editor — every tool, the name, Before / After, save. Quote details: client, job address (the finder), dates, discount as a percentage and as dollars, GST on top / inside / off, the payment plan (stages, defaults), crew notes, the presentation switch. Terms card. The readiness list — make each red and amber line appear and clear it with its Fix. The ⋯ menu's every item (duplicate, refresh rates, on hold, archive, save as template…). Preview; the PDF.
**7. Review & Send, and the client.** Send by email, by SMS, both; the To and cc boxes; the message and subject edited; Send again. Then as the client, on the public link at phone size and at 1440: every part of the page, tick an optional extra, the terms, type a name, sign, accept; a second quote declined with a reason; a third left viewed only. Back in the admin: the status, the viewed count, the acceptance details, the deposit draft, follow-ups (add, complete, edit).
**8. The Estimates list.** Every filter, the search, the sorting, the drawer and each of its buttons, Mark as › each status, Reset to draft and back to Accepted, on hold, archive, the totals at the top.

## Pass 2 — the job, the money, the office

**9. A job from the quote, and one without a quote.** Live Projects: every column, card, filter and the drawer; drag a card if the board allows; Mark as each status; Past and Archive.
**10. The job page — every card, every control.** Dates, crew, colours and site details (Site card); the Work card and its history; Paint for this job — litres, tins editor, prices, colour boxes, Bring from the quote, Add paint, remove; Job money — every figure checked against the quote, the variations and the invoices by hand; equipment on the job; expenses, hire and materials — add, edit, delete; notes; the comms timeline; attachments — add, move home, remove; the photos card — add a photo and a video, file as Before / Process / After, pair and unpair, the viewer, the editor, delete; the linked records.
**11. Variations.** New variation with lines from the Library and by hand, an area, a timeframe; edit; Review & Send; as the client at phone size: approve one with a name, decline one; leave one sent; then see each on the job, in Job money, on the next invoice and in the accepted quote — the builder, the client's page, its PDF and the Estimates list.
**12. Calendar.** Every view; the rail; the Show menu's every switch; an event made, moved, edited, deleted; a job's dates changed from the calendar; the attention strip; Calendar settings — every control (do not connect a real outside calendar).
**13. Invoices and credit notes.** The deposit draft; the next stage; the balance; an invoice by hand with no quote. In the builder: every field, add / edit / remove lines, GST per line, notes, dates, the numbering; Preview; Send (dry run); Mark as › each status; a part payment, a full payment, a payment removed; a credit note, applied; as the client on the invoice's public page at phone size and 1440; the list — filters, search, sorting, the drawer, the sums at the top; that a stage is never invoiced twice; that the job moves to Invoiced when nothing is left to invoice.
**14. The completion report.** Mark the job Done; the report pop-up — every section switch, every photo tick, the message; Preview; the PDF; Send (dry run); as the client at phone size.
**15. Crew, from the office.** Employees: add with every field, invite, pay rates, documents, the file card, the "happening" feed, messages to the crew, archive and restore. Contracts: a template (the editor's every control), issue, countersign, the issued drawer. Training videos: add, edit, order, assign, progress. Performance: every tab, a rating, recognition, a coaching note. Equipment: items, requests, by crew, pick from the yard. Timesheets: live, the week grid, add and fix a session, lock and unlock a week, my hours, the setup panel. Daily reports: the list, filters, the drawer, export.
**16. Dashboard, Lucy and Archive.** The dashboard's every card, the morning brief, the map, the weather strip. Lucy: open, ask for one thing in each group of her tools — look something up, add a client, make and change a quote, a job, a variation, a reminder — and check on screen that what she said she did is what was done; the send card; her setup panel. The AI audit log. Archive: every tab, restore one of each kind, delete for good one of each kind.

## Pass 3 — the crew app, the edges

**17. The crew app, at phone size, as a crew member the office invited.** First sign-in, set a PIN, onboarding to its end; every tab; clock in and out on a job, the edge clock, breaks; the job — scope, quote view, colours and paint, photos (add), files; a daily report from start to finish with photos; ask the office, report a problem, request equipment; must-reads; contracts — read and sign; training — watch and complete; notifications and the inbox; team events; my validations; the strike system page; profile, password, PIN; sign out. **Test only — a fault here goes on the crew list (C-1…); change nothing.**
**18. One business cannot see another.** As "TS_ Other": the direct address of each kind of record of "TS_ Full Test" (a quote, a job, an invoice, a client, a photo, a file) → refused or not found; Lucy asked for the other business's client → nothing; the crew member of one cannot open the other's job.
**19. Empty, long and odd.** Every list with nothing in it; a 200-character name, an emoji, an apostrophe and an ampersand in a client, an area, a line and a product; a quote with forty lines; quantities of 0, a negative, 0.001 and a million; a date in the past and one five years ahead; the same button pressed twice fast (Send, Save, Accept, Pay); the browser's Back and Reload in the middle of the builder; two tabs open on the same quote.
**20. What runs by itself.** Under the dry run, with the clock moved in the test where needed: a job starting on its start date; the job-starting alert; quote follow-up reminders; due reminders; the timesheet auto sign-out; the document-expiry nudge; the archive purge scan — each does what its setting says, once.

## What to hand back

`memory/reports/full-test-cycle-report.md`, with pictures in `memory/reports/full-test-cycle/`:
1. **Where it stopped**, and how long each pass took.
2. **The numbers:** controls in the code; worked; fault; not tested — in total and per file. Every **not tested** control named, with its reason.
3. **The bug list, B-136 onwards**, worst first, in Josh's format, each with its picture.
4. **The crew list, C-1 onwards.**
5. **Worth a look.**
6. **What could not be tested here at all** (a real email arriving, a real payment, outside accounts, a real phone) — as a list for Josh to do by hand.

**Rules:** no app code changed; no fix; nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Every "TS_" row removed when the round ends, both businesses included, and the count of rows left stated. No What's new card. Save to GitHub is Josh's click; nothing in this round needs a Publish.

---

## The additions for Emergent — sent 11 Dec 08:56 UTC

Josh, right after the "send": "again make sure all senarior are concideret". The brief was read again against the app's own pages, server routes, scheduled jobs and connector tools (`aad7bbf`); what it did not name went as a second message, same round.

### Full test cycle — additions, so that every scenario is considered

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. Josh, after the full-test message: "Again, make sure all scenarios are considered." This adds to that message — same round, same method, same report. **Test and list; fix nothing; no app code changed.**

## Three safety rules — these come before any coverage

A. **A scheduled job is never run whole.** For step 20, run a job only for the two TS_ businesses (its per-business function, with the TS_ filter). If a job cannot be run for one business alone, do not run it: write "not tested — cannot be run for one business". The clock is moved only inside the test's own process, never on the machine.
B. **Sign-up.** The tester code is a TS_ invite row, made the way `tests.seed` makes it. Sign-up also writes a "Tester joined" note to the platform admins and rows in `signup_leads` and `tester_invites`: show from the dry-run log that the note was held and did not leave, and remove those rows with the rest.
C. **Nothing is done as a platform admin.** Platform pages and platform tools are only tested as "refused for a TS_ business".

## Three sweeps that run through every pass

1. **Words that must never be on a screen.** On every screen, every client page, every PDF and every email and SMS (read from the dry-run log), search the text for: `undefined`, `null`, `None`, `NaN`, `Invalid Date`, `[object Object]`, an unfilled `{…}`, and a gap where a name, date or number belongs. Each one found is a fault.
2. **Console errors and failed requests.** Record every browser console error and every 4xx / 5xx answer the test did not mean to cause, by page. Each is a fault or a "Worth a look".
3. **Every pop-up, panel and form.** Each pop-up and panel opened once with the page scrolled to its foot — it stays on the screen; closed by its ✕, by Escape and by a click outside. Each form saved empty, saved twice fast, and left with changes not saved.

## Five more lists built from the code, counted like the controls (used / fault / not tested)

4. **Every email and SMS the app can write** — list them from the code. Cause each one for the TS_ business and read it in the dry-run log: the right person, the subject, the link opens the right page, nothing blank.
5. **Every PDF and export** — quote, invoice, credit note, variation, completion report, contract, timesheets, daily reports, the data export. Open each and read it; its figures equal the screen's.
6. **Every connector tool** (`services/connector_tools.py` — 78, of which 54 change something). Call each once as "TS_ Full Test" and check the result on screen. For every `update_…` tool: send **one** field and compare the stored record before and after — only that field changed. Send new line rates — the total follows. A platform-level tool → refused. Another business's id → refused. Each call shows in the AI audit log. **Then this scenario:** open a TS_ quote in the builder, change a line's paint product and save; with that page still open, save only the crew notes through the connector; reload — is the product still the new one, and are the crew notes kept? Then the same with the quote open in a second tab that holds the older copy, and something changed there.
7. **Every scheduled job in `worker.py`** (16 at this code) — under rule A: each does what its setting says, once, and nothing for a business that has it switched off.
8. **Every server route that takes a record's id** — called as "TS_ Other" with an id of "TS_ Full Test": refused or not found. This sweep may be in-process. Name every route that answers otherwise.

## Scenarios the first message did not name

9. **Every page by its own address:** reloaded directly; opened signed out (it goes to sign-in and comes back to the page); opened with an id that does not exist — a plain "not found", not a blank page or a spinner that never ends.
10. **Every status against every action** — for a lead, a quote, a job, a variation, an invoice: allowed, or refused with a sentence. Among them: an accepted quote taken back to revise, sent again and accepted again (the first acceptance kept in its history); an accepted quote edited; a quote opened by the client after its valid-until date; the client's link opened after the quote was revised, put on hold, archived, deleted; Accept pressed on a quote already accepted, on one declined; a variation approved twice, approved after the job is Done; an invoice past its due date; a payment larger than what is owed; a credit note larger than the invoice; retention on a job, if this build has it.
11. **Delete or archive something that is in use** — a client with quotes; a quote with a job; a job with invoices and timesheets; a crew member who has timesheets and is on a job; a Library item, a product, a supplier, a quote template that a quote uses; an area holding photos. What is refused, what goes to Archive, and what comes back whole on Restore.
12. **The money walk.** One job followed from quote to paid, worked out by hand beside it — once for GST on top, once for GST inside, once for GST off — with a discount, one optional extra taken and one not, paint in the rates and paint charged on top, two variations (one approved, one declined), a deposit, a stage and a balance, a part payment and a credit note. The same figure, to the cent, on the builder, the Estimates list, the client's page, the PDF, Job money, the invoices, the dashboard and the client's page in the CRM.
13. **Plans and locks.** With the TS_ business set behind the screens (TS_ filter) to each plan, to trial ended and to locked: which pages show the locked page, and the server refuses the same thing when asked directly. Then back.
14. **Who may do what.** The owner, each kind of team admin, and a crew member: each page and the server behind it. Each switch on Settings › Crew app, turned off, removes that thing from the crew app.
15. **Pages the first message did not name:** Team events (office and crew); the pricing page; the notification bell — each kind of notice, mark read, and it opens the right record; the crew's join page, its QR code and the crew notice page; the calendar feed address (only this business's events; refused after it is reset); Lucy's ideas; document types; prep steps; the quote templates' own list (rename, delete); the office resetting a crew member's password and PIN, and a wrong PIN tried until it locks; the platform pages (tester invites, the feedback inbox, signup leads) opened as a TS_ business → refused.
16. **Files.** A 15 MB photo, a HEIC, a PDF, a file of the wrong kind, a video, twenty photos at once, and an upload cut off half-way.
17. **Sessions.** A session that ends in the middle of work — what is seen, and is typed work lost; the password changed in another tab; "sign out everywhere"; the crew phone with no signal during a clock-in and a daily report.
18. **The admin on a phone (390 wide).** Each main page opened once: anything that cannot be done at all is a fault; the rest is "Worth a look".
19. **Dates.** A job that runs across the end of a month; due dates and "today" just before and just after midnight Melbourne time; the daylight-saving change.
20. **The whole in-process suite, once, at the start:** how many pass and fail, each failure named. Fix none.
21. **Start fresh — last of all, on "TS_ Full Test" only:** every choice it offers; what is removed and what is kept; and "TS_ Other" is untouched (its row counts before and after).

## Known faults — do not give these a new number

If seen, write "known: B-133" (update_variation: new line rates do not change the variation's price) or "known: B-135" (a paint product change on a quote line came undone after a connector save while the builder was open — item 6's scenario; say which of its two cases did it, if either). B-129 to B-132 are fixed; if one shows again, that is a new fault and says so.

## If there is not room for all of it

The three safety rules always. Sweeps 1 and 2 inside the passes as they run. Then items 6, 10, 11 and 12 before the rest. Whatever is not reached is "not tested", by name.
