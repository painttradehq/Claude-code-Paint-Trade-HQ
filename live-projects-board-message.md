# Live Projects: a job starts on its date, and moves to Invoiced when its last invoice is sent — SENT to Emergent 8 Dec 01:07 UTC (Josh: "send", start "yes", past dates "a")

One board round made of the two drafts `job-moves-to-invoiced-message.md` (Part 2 here) and `job-starts-on-its-date-message.md` (Part 1 here). Their "what the code shows" and "choices" sections stand.

Josh's words, 8 Dec:
- "The Emma job has been invoiced and sent but the job itself hasn't moved to the Invoiced section yet? … based on the scheduled starting date the project will move to In progress … Done is also manual as the finishing date of the job often moves around … Invoiced is when the final invoice has been released, which the project page automatically moves into the Invoiced section."
- Automatic start back on, knowing a job starts on its date even with no crew: "yes."
- A job whose start date has already passed — only on the day, past dates keep the nudge: "a".
- Past: "keep it the 30 days rule … only the paid in full. So the final invoice should be tagged as paid and then 30 days starts." — what the app already does; nothing built.

---

## The message for Emergent

# Live Projects: a job starts on its date, and moves to Invoiced when its last invoice is sent

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not — as you wrote in that report.

From the admin chat, on Josh's word. One round, two commits in this order, one report at the end. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh, on the Live Projects board: "Based on the scheduled starting date the project moves to In progress. Done is manual, as the finishing date often moves around. Invoiced is when the final invoice has been released — the job moves into Invoiced automatically. Past: keep the 30-day rule, only once paid in full."

**Nothing under `app/employee/*` or `components/crew/*`. Past (the 30-day rule), On hold, Done by hand, Mark as, the Start job button, the "start this job?" nudge, the morning brief's line, the board's buttons and Lucy's and the connector's words are not touched. No stored row is rewritten beyond the one status each rule sets. No backfill.**

## Part 1 — A job starts by itself on its start date

This turns Josh's 12 Nov pick (B-046: nudge only) around, on his word.

1. **A Not started job whose start date is today** (the business's own time zone) **moves to In progress by itself**, from 06:00 that business's time — the existing `start_scheduled_projects`, run hourly again from `worker.py` under the job locks the other scheduled jobs use.
2. **A job whose start date has already passed is not started by the app.** It keeps today's "Start date was … — start this job?" nudge and button. So nothing starts in bulk the first time this runs, and a quote accepted after its date does not start a job.
3. **It starts with or without crew**; the board's existing "No crew assigned" flag shows.
4. Everything the function already does stays: the activity line "Started — scheduled start date", the `job_start` trigger, once only per job. A job with no start date, on hold, done, invoiced or archived is untouched.

**Where:** `worker.py` (the schedule's list — the line that B-046 took out), `routes/projects.py` (`start_scheduled_projects`: the date test for point 2).

## Part 2 — A Done job moves to Invoiced when its last invoice is sent

**Today** a job reaches Invoiced only through Mark as › Invoiced; no invoice step writes a job's status.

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

**In-process, TS_ business. For Part 1 call the function only with the TS_ business's own id** (`owner_admin_id=…`, `force=True` where the clock matters); never without an owner.

Part 1:
- a Not started TS_ job, start date today → In progress, the activity line once; a second run → 0 moved;
- start date tomorrow → untouched; start date yesterday → untouched, and the job page's nudge still reads "Start date was … — start this job?";
- no start date, on hold, done, archived → untouched; before 06:00 business time without `force` → untouched; a job with no crew → started;
- the worker's job list has the job once;
- say in the report what a business with the "Job starts tomorrow" rule switched on gets when a job starts this way — check only, change nothing.

Part 2:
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
- Live Projects: a Not started card dated today; after the run it is under In progress with "Day 1"; a Not started card dated yesterday stays, and its job page shows the nudge and Start job as before; Start job by hand works as before;
- a Done card; send its last invoice from Invoices; back on the board the job is under Invoiced, with the existing "still owed" flag; the job page's status reads Invoiced and its activity shows the line;
- a Done card with money still to invoice stays under Done with its "Invoice →" button;
- Mark as on the job page and in the drawer works as before, both ways;
- the Past tab and its sentence are unchanged.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill: jobs already past their start date, and jobs already Done and fully invoiced, stay where they are; Josh moves them by hand. No key, password or admin id in any reply. Report: `memory/reports/live-projects-board-report.md`. What's new **Draft** (never publish) — two cards in the current draft:
- "Jobs start on their start date": "A job that has not started moves to In progress by itself on its start date, from 6 am. A job whose date has already passed still asks you — press Start job."
- "Jobs move to Invoiced by themselves": "When a Done job's last invoice is sent and nothing is left to invoice, the job moves to Invoiced on its own. You can still move any job by hand with Mark as."

Save to GitHub and Publish are Josh's clicks.
