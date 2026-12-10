# Full test cycle — the plan (for Josh)

Josh, 11 Dec: "Today at 6pm we need to create a new account and run a full test. This test needs to include using all the elements and functionalities in the app, even the most small ones."

**When:** 6pm Melbourne, 11 Dec (07:00 UTC) — on your "send".
**Who:** Emergent's testing agent, on a brand-new business made through the real sign-up screen. Not your account. No email or SMS leaves.
**What comes back:** a numbered bug list in your format from B-134, each with a picture; a separate list for the crew app's faults (for the crew chat); and the numbers below filled in. **Nothing is fixed in this round.**

## Why this one should find more than the earlier ones

The earlier test rounds worked from a hand-written list, so anything the list forgot was never touched. This one is measured against the code: every tagged control on every screen is counted, and the tester has to say, file by file, which ones it actually used. What it could not reach is named as **not tested** — never as passed.

## What "everything" is — counted from the code (`ab6dcd0`)

| Area | Files | Controls |
|---|---|---|
| A — Sign-up, sign-in, the shell | 28 | 198 |
| B — Settings (every page), Quote setup, Invoice setup | 36 | 449 |
| C — Library, tasks, products | 11 | 174 |
| D — CRM: leads, clients, inbox, messages | 10 | 327 |
| E — Quotes: list, builder, photos, review and send | 23 | 546 |
| F — The client's pages: quote, invoice, variation, report | 4 | 53 |
| G — Jobs: board, job page, variations, photos, files | 17 | 328 |
| H — Calendar | 9 | 114 |
| I — Invoices and credit notes | 7 | 211 |
| J — Crew, from the office: employees, contracts, training, performance, equipment, timesheets, daily reports | 49 | 581 |
| K — Dashboard, Lucy, Archive, the owner-only Platform pages | 23 | 314 |
| L — The crew app | 52 | 506 |
| **All** | **269** | **3,801** |

The full list, control by control, is `full-test-cycle-controls.md`. Behind the screens there are also 573 server routes, 16 jobs that run by themselves and about 80 things Lucy can do; the test reaches them through the screens.

## How it runs — three passes, twenty journeys (in `full-test-cycle-message.md`)

1. **Sign-up to an accepted quote:** sign-up and first run; the menu; every Settings page; Library and products; CRM; a quote using every kind of line and every control in the builder; Review & Send and the client accepting on a phone; the Estimates list.
2. **The job, the money, the office:** jobs and the board; every card on the job page; variations; calendar; invoices, payments and credit notes; the completion report; employees, contracts, training, performance, equipment, timesheets, daily reports; dashboard, Lucy, Archive.
3. **The crew app and the edges:** the whole crew app on a phone; one business cannot see another; empty, long and odd values, double clicks, Back and Reload; the things that run by themselves.

If it runs out of room it stops at the end of a pass and says so; the rest is "not tested" and goes again.

## Yours by hand, on a real account — the test cannot prove these

- a real email and a real SMS arriving: quote, invoice, variation, completion report, crew invite, password reset;
- a real card payment;
- Google sign-in, Google Drive, Google Calendar; Outlook / OneDrive; Xero; MYOB;
- the app installed on a real phone: camera, push notifications.

## After it

The bug list comes to you. Fixes go in rounds, on your word, as now.

## Not known yet

How long it takes — it is far bigger than any round so far, so several hours is likely, and it may stop after the first or second pass.
