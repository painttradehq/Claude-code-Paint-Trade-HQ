# Full test cycle on a new account — DRAFT, not sent (goes at 6pm Melbourne, 11 Dec, on Josh's "send")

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

1. **The list comes from the code.** Before testing, build the control list: every `data-testid` / `testID` in `frontend/app` and `frontend/components`, per file (about 3,800 in about 270 files at `ab6dcd0`). Save it as `memory/reports/full-test-cycle/controls.json`. This is what "everything" means.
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
**11. Variations.** New variation with lines from the Library and by hand, an area, a timeframe; edit; Review & Send; as the client at phone size: approve one with a name, decline one; leave one sent; then see each on the job, in Job money, on the next invoice and in the accepted quote if that screen exists in this build.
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
