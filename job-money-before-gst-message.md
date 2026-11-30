# Job money: profit before GST · an honest budget line — SENT to Emergent 30 Nov 01:01 UTC on Josh's word ("send job money too and I will upload the file"), queued behind the photos-and-documents answer

Josh, 30 Nov, with a screenshot of a job's Job money card and another Claude account's check of it (that account can read the job's records; it logged B-092 and B-093): "Before you do anything I want you to check this yourself first, and if you found it too, fix it."

## What this chat checked, and how

From the code only (app repo `59944df`). Josh's own records were not read — his account is never read from here. The screenshot's figures were put through the code's own formulas and reproduce it to the cent (`tools/test_job_money_gst.js`, "as it is today").

| The other account's finding | This chat's check |
|---|---|
| Revenue for profit counts the GST on the invoices as income | **Confirmed in the code.** `invoiced_total` (`services/crm_stats.py`) adds each invoice's `total`, which includes GST; `compute_margin_snapshot` (`services/job_money.py`) takes that as revenue to date. `routes/variations.py` says it in a comment: "the job's revenue is GST-inclusive". Costs are taken as typed. |
| Overhead so far is taken on amounts that include GST | **Confirmed.** `overhead_to_date = invoiced × overhead %`. |
| Profit so far is about $6,100 too high | **Confirmed.** Before GST: revenue $76,386.60, overhead $15,277.32, cost $43,083.72, profit $33,302.88, 43.6%. Shown: $39,413.81, 47%. Too high by $6,110.93. |
| Quoted and Still to invoice are wrong ($160) | **Not a sum error in today's code.** They follow from the five approved variations, stored as a bare $320 each (made before Fix Round K B-087). The app reads an unstamped variation's price as what the client pays, GST included, and bills it so (`variation_line`: $290.91 + GST). In those terms $104,871.58 and $20,846.32 are right. They are $160 short only if Josh meant $320 **plus** GST. His call. |
| Expected profit 80% and "213% used · $23,637 over" mean nothing | **Confirmed.** The budget's materials come from `estimate.materials` (`services/quote_revise.job_figures`), a field new-style quotes do not have — always $0. Its labour is the quote's hours × the crew cost rate; this quote's lines carry no hours. So the budget is overhead alone. |
| Paint, hire and labour amounts are right | Not checkable from here (they are the job's own records). The code takes them as typed. |

**Also found, same cause, not in this round:** the yearly Performance figures take income as payments received (GST in) less costs (`routes/projects.py`, the performance route), so that profit is too high the same way.

## Prototype

`job-money-before-gst.html` (checks `tools/test_job_money_gst.js` — 72 of 72 at 1440, 1024 and inside the locked-down viewer): the card as it is today, and fixed, on the screenshot's own numbers; a job that has a cost budget; a quote with no GST.

---

## The message as sent

# Job money: profit before GST · an honest budget line

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. A round of its own, queued behind Josh's answer on photos and documents: give your plan for that first and stop there, as told — then build this round once its file is with you. One at a time; the two do not mix. Build on the tree as it stands after the archive round: an archived invoice or quote still counts nowhere here. Josh uploads `job-money-before-gst.html` with this message — save it as `memory/specs/projects/job-money-before-gst.html`. Build the card as the prototype's "Fixed" view shows: same words, same order. The yellow marks, the note above the card and the black bar are the prototype's own. **If the file is not with you yet, wait for it.**

**The fault:** on a job whose quote charges GST, Job money takes revenue with the GST in it (`invoiced_total` adds each invoice's `total`) and costs as typed, and takes overhead on the GST-inclusive figure. The GST a business collects is not its income, so profit and margin show too high. On Josh's example: $39,413.81 and 47% shown; $33,302.88 and 43.6% before GST.

**Not to be touched:** `app/employee/*`, `components/crew/*`. **Nothing stored changes** — every figure here is worked out when read, so every job shows the corrected figures the next time it is opened.

Two parts, one commit each.

## Part 1 — the sums

**The rule.** On a job whose quote charges GST, everything that feeds profit is before GST: the quoted revenue, the budget's overhead, revenue to date, overhead to date, cost to date, profit, margin, projected profit. **What the client is billed keeps GST in it, as today:** invoiced, paid, outstanding, the billable total and still to invoice.

1. **An invoice, before GST** = (`total` − `amount_credited`) × (`total` − `tax_amount`) ÷ `total`, for raised invoices — the invoice's own tax figures, so an invoice with GST switched off counts in full.
2. **The quote, before GST** = its `total` − its `tax_amount`.
3. **An approved variation, before GST** = what its bill line carries: `_ex_gst(variation_amount(v), rate)` on a job whose quote charges GST, however the variation is stamped and when it has no stamp — the same figure `variation_line` bills. On a quote with no GST, the amount.
4. **Overhead:** the budget's = overhead % × the quoted revenue before GST; to date = overhead % × revenue to date before GST.
5. **Costs** — labour, materials, hire, expenses — as today, as typed.
6. **Left as they are:** a job with no quote; `actual_revenue` set by hand; a quote that charges no GST (every figure the same as today).
7. **The snapshot** (`services/job_money.compute_margin_snapshot`, fed by `routes/projects._gather_actuals`): its profit figures move to the before-GST basis; its billing figures keep theirs. Add what the card needs — the quote and the approved variations before GST, the GST in the invoices, and whether GST applies. Where one key feeds both a billing figure and a profit figure today, split it. The board's "active revenue" total and the Dashboard's "on the books" are sales values and stay as today.
8. **Everything that reads the snapshot follows:** the job page, the jobs list and board (the margin chip), Lucy and the connector — their answers say "before GST" when it applies. List each reader in the report.

## Part 2 — the card (`components/project/detail/JobMoneyCard.tsx`)

Only when the job's quote charges GST:
1. The line under the title gains: "Profit is worked out before GST, so enter costs before GST too."
2. "Revenue invoiced so far · before GST"; the column head "Quoted · before GST"; "Invoiced so far · before GST"; the column head "Invoiced · incl. GST".
3. Under "{n} invoices · see Linked records": **GST in these invoices** and the amount.
4. The donut, the margin chip and the percentages are of revenue before GST.

On every job:
5. **No cost budget** — the budget has no labour hours and no materials: Expected profit reads "Not known · no cost budget"; the Cost against budget row and its bar give way to "No cost budget — this job's quote carries no labour hours or material costs, so there is nothing to compare the cost with."; the red for "over budget" on Actual to date and Cost to date is off. Before anything is invoiced, such a job shows no margin chip and no expected-profit share in the donut.
6. A job with a cost budget keeps its Expected profit, its bar and its red, measured against the budget before GST.

## Checks

Pure, on `compute_margin_snapshot` and the helpers:
1. Josh's example — quote total 103,271.58 (GST 10% on top), five approved unstamped variations of 320, invoices 84,025.26 with 72,290.11 paid, labour 11,384.15, materials 1,367.25, hire 15,055, overhead 20%: revenue to date 76,386.60; overhead to date 15,277.32; cost to date 43,083.72; profit 33,302.88; margin 43.6; quoted 95,337.80 (93,883.25 + 1,454.55); budget overhead 19,067.56; GST in the invoices 7,638.66 — and invoiced 84,025.26, outstanding 11,735.15, still to invoice 20,846.32 unchanged.
2. A quote whose prices include GST: the same split, from the quote's and the invoices' own `tax_amount`.
3. A quote with no GST: every figure equal to today's.
4. A job with one invoice carrying GST and one with GST off: each counted by its own tax figures.
5. A credit note on an invoice: revenue falls by the credit's before-GST share.
6. A stamped "+ GST" variation of 320: 320 before GST, 352 in the billable total. An unstamped 320: 290.91 before GST, 320 in the billable total.
7. No cost budget (0 hours, 0 materials) is reported as such; with either one present it is not.

On screen with the testing agent, a TS_ admin, **1440 then 1024**:
8. A TS_ job on a GST quote with a raised invoice: the card as the prototype's "Fixed" view — the words, the GST line, the figures agreeing with check 1's method.
9. A TS_ job on a quote with no GST: no GST words anywhere on the card; figures as before this round.
10. A TS_ job with no cost budget: the two "no cost budget" texts, no bar, no red. One with hours on its quote: the bar and Expected profit.
11. The jobs list's margin chip shows the same margin as the job page.
12. Lucy asked "what's the profit on {TS_ job}?" answers with the before-GST figure and says so.
13. Nothing runs off sideways at either width.

## Rules

These two parts only — nothing from your own suggestion list, nothing from the audit or the review. The yearly Performance figures are not part of this round. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/job-money-before-gst-report.md`, with every reader of the snapshot you changed. What's new **Draft** (never publish) — one card in draft #47: "Job money now works out profit before GST — the GST you collect is no longer counted as income. Invoiced, paid and outstanding still show what the client is billed." Save to GitHub and Publish are Josh's clicks.
