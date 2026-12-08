# A Done job moves to Invoiced when its last invoice is sent — Josh 8 Dec: "send". Goes as Part 2 of `live-projects-board-message.md`

Josh, 8 Dec, with two pictures of Live Projects: "the Emma job has been invoiced and sent but the job itself hasn't moved to the Invoiced section yet? … the 'Done' is also manual as the finishing date of the job often moves around. And the 'Invoiced' section is when the final invoice has been released, which the project page automatically moves into the 'Invoiced' section." On Past: "keep it the 30 days rule."

## What the code shows (app repo `8bba307`, read-only)

- The board's columns are the job's stored `status` (`app/admin/projects.tsx`: quoted / in_progress / on_hold / done / invoiced).
- **A job reaches `invoiced` only by hand** — Mark as › Invoiced on the job page (`app/admin/project/[id].tsx` `setStatus`) or in the drawer (`ProjectDrawer.tsx`), both `PUT /projects/{id}`.
- **No invoice step writes a job's status**: `routes/invoices.py` (`send_invoice_email`, `patch_invoice_status`) never updates a job. The board's "Invoice →" on a Done card only opens Invoices (`?convert=`).
- **The server already has the figure**: `_compute_actuals` (`routes/projects.py`) works out "still to invoice" = quote + approved variations − raised invoices (`services/crm_stats.py` `still_to_invoice`; Draft, cancelled, credited and archived invoices never count).
- Done and Invoiced are treated alike everywhere else (the crew app `CREW_DONE`, the calendar, pay, the completion report, the 30-day rule `FINISHED_JOB`), so the move changes nothing but the column.
- An Invoiced job with money owed carries the board's existing "$… still owed" flag and counts in Needs attention; a Done job does not.

## Choices made in this draft

1. **"The final invoice has been released" = nothing is left to invoice**: the quote plus approved variations are all on sent invoices.
2. **Done stays by hand.** A job that is fully invoiced while still In progress waits there; when Josh marks it Done it goes on to Invoiced.
3. **Forward only.** If something later reopens the invoicing (an invoice set back to Draft, a credit, a new approved variation), the job stays in Invoiced; Mark as moves it by hand.
4. **Marking an Invoiced job back to Done by hand sticks** — the app does not push it forward again at that moment.
5. **No backfill.** Emma's and Liz Vagg's jobs are moved by hand (Mark as › Invoiced).
6. **Past is not touched** — Josh: keep the 30-day rule. The automatic start on the start date is **not** in this round (his 12 Nov pick stands until he says otherwise).

---

## The message for Emergent

# A Done job moves to Invoiced when its last invoice is sent

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

From the admin chat, on Josh's word. One round, one commit for the code, one report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "The job has been invoiced and sent but the job itself hasn't moved to the Invoiced section. Done is manual, as the finishing date often moves around. Invoiced is when the final invoice has been released — the job moves into Invoiced automatically."

**Today** a job reaches Invoiced only through Mark as › Invoiced; no invoice step writes a job's status. **This round:** a Done job with nothing left to invoice moves to Invoiced by itself.

**Nothing under `app/employee/*` or `components/crew/*`. Past (the 30-day rule), the automatic start, Mark as, the board's buttons and Lucy's and the connector's words are not touched. No stored row is rewritten beyond the one status this rule sets. No backfill.**

## The rule

**A job moves from Done to Invoiced when all of these hold:**
- its status is `done`;
- it has a quote, and at least one raised invoice (not Draft, cancelled, credited or archived);
- **nothing is left to invoice** — the same figure the job page already shows as still to invoice (`services/crm_stats.py` `still_to_invoice`: quote + approved variations − raised invoices), at or under one cent. Use that function; do not write a second sum.

**It is checked at two moments only:**
1. **When an invoice of the job (or of its quote) leaves Draft** — the first email send (`send_invoice_email`), the status route (`patch_invoice_status`), and any other place you find where a Draft invoice becomes raised (a payment recorded on a Draft, Lucy's or the connector's status tool if it writes the status itself). Name each place in the report.
2. **When a job becomes Done from Not started, In progress or On hold** — `update_project` (`PUT /projects/{id}`, with its `complete` alias) and the completion report's own Done (`send_completion_report`). The job is saved as Done exactly as today (the completed date stamped), then the rule runs and may take it on to Invoiced.

**And never otherwise:**
- A job that is Not started, In progress or On hold is not moved by an invoice — it waits for Josh's Done.
- **Forward only:** once Invoiced, nothing moves it back by itself — not an invoice set back to Draft, not a credit, not a new approved variation.
- **Invoiced → Done by hand sticks:** that save does not run the rule.
- A job with no quote, an archived job, another business's job: untouched.

**When it moves:** `status: "invoiced"`, `updated_at`, and one line in the job's activity as the other status changes write — "Invoiced — nothing left to invoice". The completed date is not changed. **The move never fails the step that caused it** — an invoice still sends, a job still saves as Done, if the check errors; log it.

**Where:** `services/job_status.py` (the rule's home), `routes/invoices.py`, `routes/projects.py`, `routes/project_photos.py`; check only: `routes/invoice_payments.py`, `services/connector_tools.py`, the crew job reads.

## Checks

**In-process, TS_ business:**
- a Done TS_ job, one invoice for the whole quote in Draft → Mark as › Sent → the job is Invoiced, the activity has the line, the completed date is unchanged; the same through the email send (dry-run);
- a Done job with the deposit sent and the balance in Draft → stays Done; the balance sent → Invoiced;
- a Done job with an approved variation on no sent invoice → stays Done until that is invoiced;
- an In progress job, fully invoiced → stays In progress; marked Done → ends Invoiced with the completed date stamped; the same through the completion report's send;
- an Invoiced job marked Done by hand → stays Done;
- an Invoiced job whose invoice is set back to Draft, or credited, or that gains an approved variation → stays Invoiced;
- a job with no quote → not moved; an archived job → not moved; another business's invoice → its job not read;
- the check made to raise → the invoice still sends and the job still saves;
- the crew's job read for a job before and after the move → the same answer.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- Live Projects: a Done card; send its last invoice from Invoices; back on the board the job is under Invoiced, with the existing "still owed" flag; the job page's status reads Invoiced and its activity shows the line;
- a Done card with money still to invoice stays under Done with its "Invoice →" button;
- Mark as on the job page and in the drawer works as before, both ways;
- the Past tab and its sentence are unchanged.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill: jobs already Done and fully invoiced stay where they are; Josh moves them by hand. No key, password or admin id in any reply. Report: `memory/reports/job-moves-to-invoiced-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Jobs move to Invoiced by themselves": "When a Done job's last invoice is sent and nothing is left to invoice, the job moves to Invoiced on its own. You can still move any job by hand with Mark as." Save to GitHub and Publish are Josh's clicks.
