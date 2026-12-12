# Round 2 from the full test — a credit note makes the client pay less (B-137), and the old test sign-up rows removed — SENT 12 Dec 00:31 UTC (Josh: "send")

Sent after fix round 1 had finished at Emergent (23:55 UTC) and on Josh's "send".

Josh, 12 Dec (his morning), answering this chat's three questions:
- B-137 — should a credit note mean the client pays less in total, or only correct a wrong invoice? **"less in total."**
- The 666 old test sign-up records — remove or leave? **"remove."**
- Does his live sign-up leads list show "TS_" entries? "not sure." (Emergent's one-line answer on the database, asked in round 1, settles it.)

## What the check found (app repo `62ad42e`, read-only; nothing run on his account)

- **Why the credit comes back:** `services/crm_stats.py` `invoiced_total` is "each raised invoice's total, less the credit notes applied to it". So a credit lowers "invoiced so far", `still_to_invoice` goes up by the same amount, and the balance invoice bills it again.
- **Run here with the app's own functions on the report's figures** (quote $746.99, variation $200.00, deposit $74.70, stage $378.80, a $50.00 credit on the stage): before the credit — invoiced $453.50, still to invoice $493.49; after it — invoiced $403.50, **still to invoice $543.49**. The three invoices add to $996.99 and the client still owes the full $946.99.
- **Under Josh's rule:** still to invoice stays $493.49, and the client pays $896.99.
- **Nothing on the screens says the amount comes back** — the credit pop-up shows "Balance after credit", which reads as "you pay less".
- **Two other ways to cancel an invoice already exist and are untouched:** Archive (an unpaid invoice), and Credit and re-issue (one with a payment). Both hand the amount back to be invoiced — that is what they are for.
- **A credit note that covers a whole invoice** turns it "Credited" today and its amount goes back to be invoiced. That is how an invoice gets cancelled with a credit note. **Left as it is in this round** — put to Josh.
- **Old jobs:** applying the new rule to credit notes already on the books would change figures on jobs already invoiced (some would read as over-invoiced by the credit). So the rule is carried by a stamp on credit notes made from now on, as the GST stamp on variations was; nothing stored is rewritten.

---

## The message for Emergent

# Round 2 from the full test — a credit note makes the client pay less (B-137); the old test sign-up rows removed

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, two parts, one commit each, one report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those. **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill. Do not run the whole suite.**

## Part 1 — B-137: a credit note takes its amount off what the client pays

**Josh's decision:** a credit note means the client pays less in total. It does not come back on a later invoice.

**The fault:** `services/crm_stats.py` `invoiced_total` takes the credit notes applied to an invoice off "invoiced so far", so `still_to_invoice` rises by the credit and the next invoice bills it again.

**Show it first (TS_):** the report's walk — quote $746.99 (GST off), an approved $200.00 variation, the 10% deposit ($74.70), the 40% stage ($378.80), a $50.00 amount credit on the stage, then the balance invoice → $543.49; the three add to $996.99.

**The rule:**
1. **A credit note made from now on — a line credit or an amount credit — is stamped as "off the job".** Its amount comes off the invoice's balance, as today, and is **not** added back to what is still to invoice. In the walk: still to invoice stays $493.49, the balance invoice is $493.49, and the client pays $896.99 in all.
2. **The same when a credit held for the client** (made on a paid invoice) **is later used on another invoice:** that invoice's balance drops, and nothing comes back to be invoiced.
3. **A credit note already on the books keeps today's behaviour** — it has no stamp, and every figure on every existing job reads exactly as it does today. One test proves it on a TS_ job made with an unstamped credit.
4. **Unchanged:** a credit note that covers the whole invoice still turns it Credited and hands its amount back to be invoiced; Credit and re-issue; Archive; refunds; the credit note's own number, PDF and email; what goes to Xero and MYOB.
5. **One place decides it.** Every figure that reads "invoiced so far" or "still to invoice" goes through it — the payment plan and the balance stage, Job money, the Estimates and Invoices lists, the dashboard, the client's page in the CRM, "paid in full" and the move to Invoiced, the connector's figures. Name each place you checked.
6. **Job money for the walk's job:** say exactly what each figure reads after the credit and after the balance invoice is paid. Change no wording or layout there.

**Checks — in-process, TS_ business, dry-run server:** the walk in all three GST modes (on top, inside, off) — balance invoice = job total − deposit − stage, client pays job total − $50.00, to the cent; a line credit as well as an amount credit; a held credit used on the balance invoice; two credits on one invoice; a credit on the deposit; rule 3's unstamped credit; a full credit still hands the amount back; the job reads paid in full and moves to Invoiced when the last invoice is paid; the existing invoice, credit-note, money and variation tests pass.

**On screen,** testing agent, 1440 then 1024: the walk by hand — the credit pop-up's "Balance after credit", the balance invoice's amount, Job money, the Invoices list's sums; the client's invoice page at 390 × 664.

## Part 2 — The old test sign-up rows are removed, and the suite stops leaving them

**Josh's word: remove them.** 666 rows in `signup_leads` left by earlier suite runs, back to 27 September.

**The rule:**
1. **Before deleting, show:** the count that matches, and five of them by business name and date only. The match is the suite's own: a business name starting "TS_", or an email at one of the suite's reserved test domains. Nothing else.
2. Delete those rows. **Show after:** how many were deleted, how many rows the collection still holds, and that none of those left matches.
3. If any row that matches does not look like a test row, stop before deleting and list it.
4. **The suite's own teardown removes the sign-up lead rows its sign-ups make**, so they stop piling up. Test files only.
5. The one crew row with a test address under a business that is not TS_ ("Demo Crew One", 14 October) is **not** touched.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/credit-note-and-cleanup-report.md`. **What's new: one Draft card, "A credit note now lowers what the client pays"** — one or two plain sentences, with the worked example. Draft only — never publish. Save to GitHub and Publish are Josh's clicks.
