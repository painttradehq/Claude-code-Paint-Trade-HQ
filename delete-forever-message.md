# Delete forever — a paid invoice, or an accepted quote with its job and invoices — DRAFT, NOT SENT (waits for Josh's "send")

Josh, 29 Nov: "We need to establish a way to be able to delete records such as the estimates and invoices that have a paid mark. Currently it's not possible unless we delete all records in the account. I have some test records that are marked paid and now we can't delete them, and it's affecting the revenue calculation and all."

## What the code shows (app repo `7548efa`)

Four locks, each built on purpose in an earlier round, add up to "never":

1. **A paid or part-paid invoice can't be archived** (`PATCH /invoices/{id}/status` → "Invoices with payments recorded can't be archived."), and only an archived invoice can be deleted (`DELETE /invoices/{id}` — archived, unpaid, no live job). Nothing takes a recorded payment back off: `POST /invoices/{id}/payments` only adds, and no route writes `voided`.
2. **An accepted quote can't be archived at all**; a quote with a job or a raised invoice can't change status (`services/quote_guard.status_change_block`); only an archived quote with no invoice and no job can be deleted (`DELETE /estimates/{id}`).
3. **A job can be deleted** (`DELETE /projects/{id}`) — its invoices stay and lose the link.
4. **A client with a quote, an invoice or a job can't be deleted.**

So a test job that went all the way to "paid" keeps its invoice for good, the invoice keeps the quote, and the quote keeps the client. The only way out today is Start fresh (platform admin, the whole business).

**What the figures count:** the Dashboard's "collected" adds the payments on every invoice that is not archived or credited (`services/dashboard_home.py`); accepted quotes and jobs feed the accepted and live-projects cards, the client's totals and Performance. All are worked out when read, so a deleted record leaves them at once.

**Also read:** Lucy has `delete_quote` and `delete_invoice` (her L3 cards) on the two old routes — they keep today's rules and are not widened. The newest invoice's number is what the next number is counted from (`last_used_invoice_seq`), so deleting the newest invoice frees its number — the same as today's Delete forever; not changed here.

## The design

One new door, for the owner only, where today there is a wall. Every existing rule stays as it is.

- **Delete forever** — the words the Archive already uses — as a tile in the invoice's drawer and the quote's drawer, shown only where Archive is refused today: an invoice with money recorded on it; a quote that is accepted or has a job or an invoice.
- It opens a **panel on the right** that lists **what goes** and **what stays**, says how much recorded payment leaves the figures, and asks for the record's number to be typed.
- On an invoice it removes that invoice with its payments and credit notes. On a quote it removes the quote, its job and every invoice raised from them, in one step.
- Refused when a payment came by card online (a real payment is behind it).
- Not for office admins, not for Lucy, not for the connector.

**Prototype:** `delete-forever.html` (checks `tools/test_delete_forever.js` — 120 of 120 at 1440, 1024 and inside the locked-down viewer).

**Josh's calls, written as the prototype shows:** the owner only; card payments refused; the Archive page not touched.

---

## The message for Emergent

# Delete forever — a paid invoice, or an accepted quote with its job and invoices

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. A round of its own — if Part 4 (Terms on the quote) is under way, finish it first. It is not an answer to your audit and review questions; change nothing for them. Josh uploads `delete-forever.html` with this message — save it as `memory/specs/records/delete-forever.html`. Build it as the prototype shows: same words, same order, same states. **If the file is not with you yet, wait for it.**

Josh: "We need a way to delete records such as the estimates and invoices that have a paid mark. I have some test records that are marked paid and now we can't delete them, and it's affecting the revenue calculation."

**Not to be touched:** `app/employee/*`, `components/crew/*`. **Not changed:** `DELETE /invoices/{id}`, `DELETE /estimates/{id}`, `DELETE /projects/{id}`, the two status routes, `services/quote_guard.py`, the Archive page, Lucy's tools (`delete_quote`, `delete_invoice` keep today's rules) and the connector. This round adds one new door beside them.

Two parts, one commit each.

## Part 1 — the server: what goes, and the delete

Two routes, **the owner only** — a team admin is refused whatever their switches, the way `/team/*` is. The record must belong to the caller's own business; another business's id is a 404.

- `GET /api/delete-forever/{kind}/{id}` — `kind` is `invoice` or `estimate`. Deletes nothing. Returns what the panel shows: the record's number; `goes` (the rows, in the order below); `stays` (the sentences); `paid_total` (the recorded payments in the set); `also_in` (see 5); or `blocked` with its sentence.
- `POST /api/delete-forever/{kind}/{id}` with `{confirm}` — `confirm` must equal the record's number, trimmed, in any letter case; otherwise 400. It works the set out again, and deletes it. It returns what was deleted.

1. **The set for an invoice:** the invoice — any status, with its payments — and the credit notes raised on it or applied to it.
2. **The set for a quote:** the quote; every job whose `estimate_id` is the quote; every invoice whose `estimate_id` is the quote or whose `project_id` is one of those jobs — any status, archived ones included; those invoices' credit notes.
3. **How each goes:** the quote as `delete_estimate` removes it today (the row and its photo files); a job as `delete_project` removes it today; an invoice and a credit note by their rows. Check everything first, then delete — credit notes, invoices, jobs, the quote. If anything is refused, nothing is deleted.
4. **Refused, with the sentence in `blocked`:**
   - A payment in the set has source `stripe`: "{number} can't be deleted. {amount} was paid by card online, so there is a real payment behind it." — for a quote: "{quote} can't be deleted. Its invoice {invoice} has {amount} paid by card online, so there is a real payment behind it."
   - A credit note links an invoice in the set to an invoice outside it: "{number} can't be deleted. Credit note {credit note} ties {invoice} to {other invoice}, which is not part of this delete."
5. **Xero and MYOB:** nothing is sent to either. When an invoice in the set carries the link the push stores, `also_in` names it and the panel adds, under the money line: "{invoice} is also in Xero. Deleting it here does not remove it there." (or MYOB). A push still queued for a deleted invoice is taken off the queue.
6. **What stays:** the client; hours already clocked on the job; daily reports filed on the job. For an invoice: its quote and job stay, and its total goes back to "still to invoice" on them.
7. **A trace:** one note on the client's timeline, written as the merge note is (`customer_activity`, type `note`, by the owner's name): "{number} was deleted forever." — for a quote: "{quote} was deleted forever, with its job and {n} invoices." — and, when money was recorded, " {amount} of recorded payments went with it." No client on the record, no note.
8. **The figures follow by themselves** — nothing is recalculated or stored by this round.

## Part 2 — the screen: the tile and the panel

1. **The tile.** **Delete forever** (the danger tile the archived drawers already have), for the owner only:
   - `app/admin/invoices.tsx`, the invoice's drawer — when the invoice is not archived and has money on it: a payment recorded, or a credit applied.
   - `app/admin/estimates.tsx`, the quote's drawer — when the quote is accepted, or has a job or an invoice.
   Everywhere else the drawers are as today. A team admin never sees the tile.
2. **The panel** opens on the right, over the drawer, from the `GET`:
   - Header: **Delete forever**, ✕.
   - Title: "Delete {number}" for an invoice; "Delete {number} and everything made from it" for a quote. Under it: "This removes it from the app for good. It can't be restored." — "all of this" in place of "it" when more than one thing goes.
   - **What goes · {n}** — one row each, in this order: the quote, the job, then each invoice followed by its credit notes. A row has the kind (Quote, Job, Invoice, Credit note), the number or the job's name, a line under it, and the amount. An invoice's line carries what it is for and its status, then, when money was recorded, "{amount} recorded as paid" with each payment's method and date. The job's line: "With its variations, expenses, equipment and paint list."
   - **What stays** — the sentences from 6.
   - The money line, when payments were recorded: "**{amount} of recorded payments** leaves your figures — the Dashboard, the client's totals and Performance."
   - Foot: "Type **{number}** to confirm", the box, **Cancel** and **Delete forever**. The button is off until the box holds the number — any letter case, spaces around it ignored. Enter in the box presses it.
   - Refused: the panel shows only the sentence and a **Close** button — no box, no delete button.
3. **Closing:** ✕, Escape and a click outside close the panel and leave the drawer open. Nothing is deleted by closing.
4. **After the delete:** the panel and the drawer close, the list loads again without the record, and the toast says "{number} deleted forever." — for a quote "{number} deleted forever, with its job and {n} invoices." ("1 invoice"; "with its job" alone; "with {n} invoices" alone; nothing after the number when it had neither).

## Checks

Pure / in-process, TS_ business:
1. A paid invoice: the `GET` lists it with its payment and `paid_total`; the `POST` with the right number removes it; the old `DELETE /invoices/{id}` still refuses a paid one, word for word as today.
2. A quote with a job, a paid invoice, a part-paid invoice with a credit note and an archived invoice: the `GET` lists all of them in order; the `POST` removes all of them; the client, the timesheet rows and the daily reports are still there.
3. The wrong number, or none → 400 and nothing deleted.
4. A team admin with every switch on → refused on both routes. Another business's owner → 404.
5. A payment with source `stripe` → `blocked`, and the `POST` deletes nothing. The same when the card-paid invoice sits in a quote's set.
6. A credit note tying an invoice in the set to one outside it → `blocked` with both numbers.
7. The Dashboard's collected figure for the month and the client's paid total fall by exactly the deleted payments; the accepted card and the live-projects card no longer count the deleted quote and job.
8. The client's timeline has the one note, with the amount.
9. Lucy's tool list and the connector's are the same before and after; Lucy asked to delete the paid TS_ invoice is refused as today.

On screen with the testing agent, a TS_ owner, **1440 then 1024**:
10. A paid invoice's drawer has the tile; an unpaid sent one and a draft do not. An accepted quote's drawer has it; a draft quote's does not.
11. The invoice panel: title, the one row with "recorded as paid", what stays, the money line; the button turns on only with the number; delete → toast, the row has left the list.
12. The quote panel: the rows in order, what stays, the money line adding every payment; delete → the quote has left Estimates, its invoices have left Invoices, its job has left Live projects.
13. The card-paid TS_ invoice: the sentence and Close only.
14. A TS_ team admin signed in: no tile on either drawer.
15. The panel opens on the right and closes with ✕, Escape and a click outside, the drawer still open behind it; nothing runs off sideways at either width.

## Rules

These two parts only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No backfill, and **no record of any real business is deleted by you** — Josh deletes his own test records himself once this is published. No key, password or admin id in any reply. Report: `memory/reports/delete-forever-report.md`. What's new **Draft** (never publish) — one card in draft #47: "Delete forever — the owner can now delete a paid invoice, or an accepted quote with its job and invoices, from its drawer. A panel shows everything that goes before anything is removed." Save to GitHub and Publish are Josh's clicks.
