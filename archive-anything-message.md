# Archive anything · archived counts nowhere · Delete forever only in the Archive — SENT to Emergent 29 Nov 23:46 UTC on Josh's word ("send it"), after Part 4 (Terms) was on GitHub (`59944df`) and Emergent was stopped

Josh, 29 Nov, first: "We need to establish a way to be able to delete records such as the estimates and invoices that have a paid mark. Currently it's not possible unless we delete all records in the account. I have some test records that are marked paid and now we can't delete them, and it's affecting the revenue calculation and all."

A first proposal (a Delete forever tile on the record, owner only) was shown to him. **His decision, 29 Nov:** "I reckon it needs to go this way: all documents such as estimates, invoices, projects — regardless of whether they have payment records — are archivable, and if so the numbers like paid invoices and all are taken off the dashboard revenue and all, and only come back if the action is undone. And the Archive is the only place that has the Delete forever option."

## What the code shows (app repo `7548efa`)

- **A paid or part-paid invoice can't be archived** (`PATCH /invoices/{id}/status`: "Invoices with payments recorded can't be archived."); only an archived, unpaid invoice with no live job can be deleted (`DELETE /invoices/{id}`).
- **An accepted quote can't be archived**, and no quote with a job or a raised invoice can (`services/quote_guard.status_change_block`). Leaving Accepted wipes the acceptance (`services/quote_unaccept.acceptance_unset`) — so archiving must not count as leaving Accepted, or Restore could not bring it back.
- **Jobs have no archive.** The job page has "Delete project" (`DELETE /projects/{id}`, no check); the Archive page has no project type. Job status is one of quoted, in progress, on hold, done, invoiced.
- **Restore today:** a quote always comes back as Draft; an invoice comes back by a worked-out rule (paid / partial / sent / draft). Nothing remembers the status a record had.
- **Figures:** the Dashboard's collected already leaves out archived invoices (`services/dashboard_home.py`); the shared rule `NOT_INVOICED` in `services/crm_stats.py` includes `archived`. Because a paid invoice could never be archived before, sums of payments elsewhere may not filter — they need a sweep. Jobs are read in about twenty places (lists, board, performance, calendar, crew reads, pay, Lucy, connector).
- **Delete forever today** is on the Archive page, on the archived invoice's and quote's drawers, on the job page (Delete project), and Lucy has `delete_quote`, `delete_invoice`, `delete_job` cards.
- The next invoice number is counted from the newest invoice (`last_used_invoice_seq`), so deleting the newest one frees its number — true today; not changed.

## What it becomes

1. **Archive works on every quote, invoice and project**, whatever is on it — paid, accepted, with a job, with invoices. Each is archived on its own.
2. **An archived record counts nowhere** — Dashboard, client's totals, Performance, Live projects, calendar, crew app, Lucy. **Restore puts it back exactly as it was** and the figures with it.
3. **Delete forever is on the Archive page only.** It leaves the drawers; "Delete project" becomes "Archive project"; Lucy no longer deletes these three.
4. In the Archive an invoice and a project can always be deleted forever; a quote is held while anything made from it still exists, and its row says so.

**Prototype:** `archive-anything.html` (checks `tools/test_archive_anything.js` — 183 of 183 at 1440, 1024 and inside the locked-down viewer). The second line of its black bar shows three Dashboard figures moving — that line is the prototype's, not the app's.

**Josh's calls, written as the prototype shows:** who can do it stays as today (the owner and office admins who can archive and delete now); Lucy loses her three delete cards; clients keep their own Delete on an archived client.

---

## The message as sent

# Archive anything · archived counts nowhere · Delete forever only in the Archive

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on `main` 59944df. A round of its own — Part 4 (Terms on the quote) is done and read. It is not an answer to your audit and review questions; change nothing for them. Josh uploads `archive-anything.html` with this message — save it as `memory/specs/records/archive-anything.html`. Build it as the prototype shows: same words, same order, same states. The second line of the prototype's black bar ("What your Dashboard counts…") is the prototype's own — do not build it. **If the file is not with you yet, wait for it.**

Josh: "All documents such as estimates, invoices, projects — regardless of whether they have payment records — are archivable, and if so the numbers like paid invoices and all are taken off the dashboard revenue and all, and only come back if the action is undone. And the Archive is the only place that has the Delete forever option."

**Not to be touched:** `app/employee/*`, `components/crew/*`. On the server the crew's reads under `/projects/mine…` gain only the "leave out an archived project" filter of Part 2.

**Earlier rounds this changes on purpose:** Round 40 ("Accepted estimates can't be archived"), Fix Round J B-044 (nothing with a job or a raised invoice can be archived) and the paid-invoice archive check. Tests that assert those refusals are rewritten to the new rule and named in the report — not worked around.

Three parts, one commit each.

## Part 1 — Archive works on anything, and Restore puts it back exactly

**The rule for all three:** archiving keeps every field as it is, stamps who and when, and remembers the status the record had (`archived_from`). Restore writes that status back and clears the archive stamps — **and does nothing else**: no email, no alert, no push to Xero or MYOB, no new payment, no new record.

1. **Invoices** (`PATCH /invoices/{id}/status`): `archived` is accepted from every status — the check "Invoices with payments recorded can't be archived." goes. Its payments and credits stay on it.
   The drawer's **Archive invoice** link asks with the app's own confirm (the one the job page uses), not the browser's: title "Archive {number}?"; with money recorded — "It moves to the Archive. **{amount} recorded as paid** leaves your figures until you restore it."; with none — "It moves to the Archive and leaves your lists and figures. Restore brings it back as it was." Buttons **Keep it** and **Archive**. Toast as today.
2. **Quotes** (`PATCH /estimates/{id}/status`, `services/quote_guard.status_change_block`): `archived` is accepted from every status, Accepted included, with or without a project or invoices — both archive refusals go.
   - Archiving is not leaving Accepted: `acceptance_unset` and `drafts_to_archive` do not run for a move to `archived`. The acceptance stamp, the signature, the frozen schedule and the deposit draft stay.
   - A restore to Accepted runs none of the accept steps — no schedule freeze, no deposit draft, no project, no lead sync, no PDF filing. A restore to Sent stamps no new `sent_at`.
   - Mark as › Archived asks first when the quote is accepted, or has a project or an invoice that is not archived: "Archive {number}?" — "It moves to the Archive and leaves your figures. Restore brings it back as it was." and then, naming what is still in use, "Its project and 2 invoices stay where they are — archive them too if they should leave your figures as well." (one thing: "Its project stays where it is — archive it too if it should leave your figures as well."). Any other quote archives with no question, as today.
   - Moving an accepted quote back to another status keeps its rules. One sentence changes, because the project page no longer deletes: "…if the acceptance itself was a mistake, delete the job first." becomes "…archive the project and delete it from the Archive first."
3. **Projects** — new: `POST /projects/{id}/archive` and `POST /projects/{id}/restore`, behind the access the delete has today. Stored the way quotes and invoices are (status `archived`, `archived_at`, `archived_by`, `archived_from`), so a read that goes by status leaves it out. `PATCH /projects/{id}/status` neither sets `archived` nor moves a project out of it ("Restore it from the Archive first.").
   - The project page's **Delete project** link becomes **Archive project**: "Archive this project?" — "“{name}” moves to the Archive. It leaves Live projects, the calendar, the crew app and your figures. Its quote and invoices stay where they are, and hours already clocked stay on the timesheets. Restore brings it back as it was." Buttons **Keep it** and **Archive project**. Then Live projects, toast "Project archived."
   - Restore brings back its status, dates, crew, variations, expenses and the crew's ticks, untouched.
   - A crew member clocked in on it stays clocked in and clocks out as usual. Nobody is notified of an archive or a restore.
   - An archived project still opens from its Archive row: its status reads Archived, and the page has no Archive link and no status change.

## Part 2 — an archived record counts nowhere

**The rule:** an archived invoice, quote or project is in no list, count, figure, picker, calendar, report, crew screen, Lucy answer or connector read. It is on the Archive page, and it opens by its own address. Restore brings it back everywhere. A read by id keeps working, so a timesheet or a daily report still shows the name of an archived project, and a project whose quote is archived still reads that quote.

Sweep the server for every read below and for any I missed, and list each one you changed in the report.

- **Invoices** — everywhere payments, `amount_paid`, totals or balances are added up over invoices. A paid invoice could never be archived before, so these may not filter: `services/crm_stats.py` (the client's invoiced, paid and outstanding, and the timeline), `services/dashboard_home.py`, `routes/projects.py` and `services/job_money.py` (a project's invoiced, paid, still to invoice, and when it moves to Past), `services/invoice_lines.py` (the payment schedule's next stage), `routes/customers.py` (the client page's invoices), `services/automations.py` (reminders), `services/connector_tools.py` and Lucy's reads, `services/lucy_report.py` and `routes/project_photos.py` (the completion report), `services/xero.py` and `services/myob.py` (nothing is pushed or pulled for an archived invoice).
- **Credits** — a credit raised on an archived invoice and not yet used is not offered or counted while that invoice is archived.
- **Projects** — `routes/projects.py`: the list, the board, the yearly performance figures, the crew's `/projects/mine…` reads, the morning start trigger; `services/dashboard_home.py`; `routes/calendar_feed.py`; `services/pay.py`; `services/crm_stats.py` (the client's job counts); `services/connector_tools.py`, `services/lucy_report.py`, `services/merge_tags.py`; the job pickers for clocking in, daily reports, equipment and new invoices.
- **Quotes** — already left out by status. Check the accepted card, the win rate and the client's totals with an archived accepted quote.

## Part 3 — Delete forever is on the Archive page only

1. **Where it leaves:** the Delete forever tile in the invoice's drawer and in the quote's drawer; Delete project (Part 1). `DELETE /projects/{id}` now needs the project archived — "Only archived projects can be deleted. Archive it first."
2. **Lucy:** `delete_quote`, `delete_invoice` and `delete_job` come off her list. Asked to delete one, she says in her usual words that deleting forever is done on the Archive page. Her other delete cards and the connector are not changed.
3. **The Archive page** (`app/admin/archive.tsx`, `GET /archive`):
   - A **Projects** tab after Invoices; the line under the title counts projects after invoices.
   - **A project's row:** the Project pill; its name; under it "{address} · was {status}"; the client; archived when and by whom; the quoted amount; Restore; Delete forever. It opens the project page.
   - **A quote's row** adds "· was {status}". It is held while anything made from it still exists, archived or not, and says what: "Has a project and 2 invoices — delete them first" ("Has an invoice — delete it first", "Has a project — delete it first"). These replace "…can't be deleted".
   - **An invoice's row** with money says "Paid {amount}", then "· {balance} never collected" when part paid, then "· from {quote}"; with none, as today. **An invoice is never held:** the two refusals in `DELETE /invoices/{id}` go ("Invoices with payments recorded can't be deleted." and "This invoice has a linked live project and can't be deleted."). It must still be archived.
   - **Restore** sends the status the record had (records archived before this round have none: as today). Toasts: "Invoice {number} restored as {status}.", "Estimate {number} restored as {status}.", "{project name} restored to Live projects."
   - **Delete forever confirms:** an invoice with money adds " **{amount} recorded as paid** goes with it."; a project — "Delete {name} forever?" / "The project goes for good, with its variations, expenses, equipment and paint list. Hours already clocked stay on the timesheets. This can't be undone." Toast "{name} deleted forever."
4. **What goes with an invoice:** its payments (they are on it); the credit notes applied to it; the credit notes raised on it that were not used on another invoice. A credit note raised on it and used on another invoice stays with that invoice. A project goes as `delete_project` removes it today.
5. Nothing is sent to Xero or MYOB by an archive, a restore or a delete. A push still queued for a deleted invoice is taken off the queue.
6. Clients, equipment, daily reports and ratings in the Archive are not changed.

**Who:** as today — whoever can archive and delete quotes, invoices and projects now.

## Checks

Pure / in-process, TS_ business:
1. A paid, a part-paid and a credited invoice each archive; each restores to exactly the status, payments, `paid_at` and credits it had; no payment is added and nothing is queued or sent.
2. An accepted quote with a project and a paid invoice archives: its `accepted_at`, signature and frozen schedule are untouched, its deposit draft is not archived, the project and invoices are not touched. It restores as Accepted, and no second project, no draft and no email appear.
3. A project in progress with crew, a variation, an expense and two ticks archives and restores with every one of them as it was. `PATCH …/status` on it while archived is refused.
4. With the TS_ paid invoice archived: the Dashboard's collected for the month, the client's paid total, the project's invoiced and paid, and Lucy's answer to "what has {client} paid?" all fall by that amount — and all return on restore.
5. With the TS_ project archived: it is in no list, no board column, no performance figure, no calendar day, no crew read (`/projects/mine`, the clock-in picker) and no Lucy or connector answer; its hours still show on the timesheets with its name. All return on restore.
6. With the TS_ accepted quote archived: the accepted card and the win rate no longer count it; its project still shows its scope and quoted figures.
7. `DELETE /invoices/{id}` on an archived paid invoice removes it, with the credit notes of rule 4 and not the one used elsewhere; on one that is not archived it is refused as today. `DELETE /projects/{id}` on a project that is not archived is refused; archived, it removes it. `DELETE /estimates/{id}` is refused while a project or an invoice made from it exists, archived or not, and works once they are gone.
8. Lucy's list has no `delete_quote`, `delete_invoice`, `delete_job`; the connector's list is the same before and after.
9. Another business's owner can archive, restore or delete none of it.

On screen with the testing agent, a TS_ owner, **1440 then 1024** — every state in the prototype:
10. A paid invoice: Archive invoice → the confirm with the amount → archived; the row has left Invoices; the Dashboard's collected is lower.
11. An accepted quote with a project and invoices: Mark as › Archived → the confirm naming what stays → archived; the project is still on Live projects. A draft quote archives with no question.
12. The project page has Archive project and no Delete project → the confirm → Live projects without it; the TS_ crew member's job list no longer has it.
13. The Archive: the Projects tab and its count; the three kinds of row with their words; the held quote's line and its Delete forever off.
14. Restore each: the toasts; each is back where it was with the status it had; the Dashboard's figures are back.
15. Archive the three again → delete the invoices and the project forever (the invoice's confirm names the money) → the quote is no longer held → delete it. The Dashboard's figures do not move at any delete.
16. No Delete forever on the archived invoice's drawer or anywhere outside the Archive page. Nothing runs off sideways at either width; the confirms close with their button, Escape and a click outside.

## Rules

These three parts only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No backfill, and **no record of any real business is archived or deleted by you** — Josh clears his own test records himself once this is published. No key, password or admin id in any reply. Report: `memory/reports/archive-anything-report.md`, with the list of reads changed in Part 2 and the tests rewritten. What's new **Draft** (never publish) — one card in draft #47: "Archive anything — a paid invoice, an accepted quote or a project can now be archived. It leaves your figures and comes back with Restore. Delete forever is on the Archive page only." Save to GitHub and Publish are Josh's clicks.
