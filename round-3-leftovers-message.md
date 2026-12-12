# Round 3 from the full test — six small leftovers — DRAFT, not sent (waits for Josh's "send")

Josh, 12 Dec: "send the next one" — but no next message was written. This is the next one this chat would choose: the small faults that rounds 1, 2 and 2b flagged and left alone. Each was checked in the code first (`2e09504`, read-only; nothing run on his account). Numbered B-144 to B-148; next bug number B-149.

| | Fault | Where it was seen |
|---|---|---|
| B-144 | A credit note on an invoice with no GST says "GST included $4.55" | the full test, "Worth a look" 2 |
| B-145 | On a job with no quote the job page shows an "Estimate" row that leads nowhere; an invoice row there reads "paid" for a $0.00 draft and ignores credit notes | round 1's report, point 5 |
| B-146 | On a quote that is on hold or archived the client can still tick optional extras and the total moves | round 1's report, point 1 |
| B-147 | Timesheets › Live with no crew says "Everyone is on the clock." | round 1's report, point 2 |
| B-148 | An empty box in the template editor shows "String should have at least 1 character" | round 1's report, point 3 |
| — | Two wordings from round 1: "Create one instead?", and a browser alert box when making the invoice fails from Job money | this chat's read of round 1 |

**Not in it:** anything from the parking lot (the variations block in the accepted quote, Job money, the Paint card, B-133, B-135); the crew chat's C-1 and C-2; a quote reset to Draft still being acceptable from its old link; the stage invoice's wording "40% of quote" when the amount includes variations (a wording choice for Josh).

---

## The message for Emergent

# Round 3 from the full test — six small leftovers

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, six small parts, one commit each, one report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those. **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill. Do not run the whole suite.** After changing a front-end file, restart the preview's front end before any on-screen check.

## Part 1 — B-144: a credit note carries the same GST as the invoice it credits

**The fault:** `_create_credit_note` (`routes/invoices.py`) works the credit's GST out as one-eleventh of the amount whenever the invoice's tax block is on. An invoice whose lines carry no GST (a GST-free job) has $0.00 GST, yet its credit note stores and prints "GST included $4.55" on a $50.00 credit.

**Show it first (TS_):** a GST-off job's invoice, a $50.00 amount credit → the credit note's PDF.

**The rule:**
1. **An amount credit** carries GST in the same share as the invoice does: credit × (the invoice's GST ÷ the invoice's total). No GST on the invoice → no GST on the credit.
2. **A line credit** carries the GST of the lines credited — none for a line with no GST.
3. **The credit note's PDF and email:** with no GST, the box reads "Credit" (not "Credit incl. GST") and the "GST included" box is left out. With GST, exactly as today.
4. What goes to Xero and MYOB for a credit note follows the same figure. A credit note already made is not rewritten.

## Part 2 — B-145: the job page's Linked records tell the truth

**The fault** (`app/admin/project/[id].tsx`, the Linked records card): the Estimate row always shows — on a job with no quote it reads "Estimate · … $0.00" and opens a quote that does not exist. An invoice row reads `paid` when paid ≥ total, so a $0.00 draft reads "paid"; it never says "draft"; and it leaves credit notes out of "owed".

**The rule:**
1. **No quote → no Estimate row.**
2. **An invoice row** reads from the invoice's own status and balance: a draft reads "draft"; otherwise "paid" when nothing is owed, "{balance} owed" when part is paid or credited, "unpaid" when nothing is. The balance is the invoice's own — payments and credit notes taken off. The server's job answer carries what the row needs.
3. Nothing else on the card changes.

## Part 3 — B-146: optional extras cannot be ticked on a quote that is on hold or archived

**The fault:** `app/quote/[token].tsx` passes `selectable={!locked}` to the document; on hold and archived are not "locked", so the ticks work and the bar's total moves.

**The rule:** on hold or archived, the extras show as they stand and cannot be ticked — as on an accepted or declined quote. Sent and viewed: as today.

## Part 4 — B-147: Timesheets › Live with no crew says so

**The fault:** with nobody in the business, the "not signed in" card reads "Everyone is on the clock." beside "Nobody is on the clock right now."

**The rule:** "Everyone is on the clock." shows only when at least one person is on the clock and nobody is left. With no crew at all that card reads "No crew yet." Everything else as today.

## Part 5 — B-148: an empty template box says what to add

**The fault:** the template editor prints the server's own sentence under an empty box — "String should have at least 1 character".

**The rule:** an empty Name reads "Add a name."; an empty Subject, "Add a subject."; an empty Body, "Add a message." Any other refusal from the server shows as it does today. The server's rule stays.

## Part 6 — Two wordings from round 1

1. The confirm on a job with no quote reads "No invoice exists for this job yet. Create one now?" (it reads "Create one instead?").
2. When making the invoice fails from the Job money card's button, the message shows as the job page's own message, not a browser alert box.

## Checks

**In-process, TS_ business, dry-run server:** a $50.00 amount credit on a GST-off invoice stores GST 0.00, on a GST-on-top invoice 4.55, on a GST-inside invoice the invoice's own share; a line credit of a no-GST line stores 0.00; the job answer's invoice rows carry status and balance (a $378.80 invoice with $100.00 paid and a $50.00 credit → 228.80); the existing invoice, credit-note, Xero, MYOB and quote tests pass.

**On screen,** testing agent, 1440 then 1024, after the front end is restarted; the client's quote page also at 390 × 664:
- Part 1: the credit note's PDF for a GST-off and a GST-on-top invoice;
- Part 2: a job with no quote (no Estimate row; its draft invoice reads "draft"), and a job with a part-paid, credited invoice;
- Part 3: the extras on an on-hold and an archived TS_ quote; a sent one still ticks;
- Part 4: Live with no crew, with crew and nobody on, with everyone on;
- Part 5: each empty box in the email template editor; an SMS template's empty body;
- Part 6: the confirm's words.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/round-3-leftovers-report.md`. **What's new: one Draft card, "More fixes from the full test"** — two or three plain sentences. Draft only — never publish. Save to GitHub and Publish are Josh's clicks.
