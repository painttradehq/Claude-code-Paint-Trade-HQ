# A job starts by itself on its start date — Josh 8 Dec: "a" (only on the day). Goes as Part 1 of `live-projects-board-message.md`

Josh, 5 Dec (parking lot): "the estimates that are accepted and have a project detail page and starting dates, on the starting date they need to move to the 'start' phase in the live project page." 8 Dec: "based on the scheduled starting date the project will move to 'In progress'." Asked whether he wants the automatic start back on, knowing a job then starts on its date even with no crew assigned: **"yes."**

## What the code shows (app repo `8bba307`, read-only)

- **The code exists and is switched off.** `routes/projects.py` `start_scheduled_projects`: every Not started job whose start date is today **or earlier** (the business's own time zone), once that business's clock is past 06:00 → In progress; writes "Started — scheduled start date" in the job's activity; fires the `job_start` trigger as pressing Start job does. It used to run hourly.
- **`worker.py`: "B-046 — no automatic start: the job page and the morning brief nudge Josh, who presses Start."** Josh's pick of 12 Nov, made in Emergent's chat. Since then a Not started job past its date shows "Start date was … — start this job?" with a Start job button (`app/admin/project/[id].tsx`) and a line in the morning brief (`services/dashboard_home.py`).
- The `job_start` rule that ships with the app ("Job starts tomorrow", an SMS the day before at 4 pm) is **off** unless a business turns it on.
- A started job with no crew carries the board's existing "No crew assigned" flag.

## The one point open with Josh

**A job whose start date has already passed** — because the quote was accepted after its date, or because the date was already past when this goes live:
- **(a) only on the day** — the app starts a job on its start date; a date that has already passed keeps today's "start this job?" nudge and button. Nothing starts in bulk when this goes live. *(This chat's recommendation.)*
- **(b) today or earlier** — the old behaviour: every Not started job with a past date starts at the next hour, in every business, the first time this runs.

The message below is written for **(a)**; for (b), point 2 of the rule is dropped.

---

## The message for Emergent

# A job starts by itself on its start date

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

From the admin chat, on Josh's word. One round, one commit for the code, one report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh, asked whether he wants the automatic start back on: "Yes — based on the scheduled starting date the project moves to In progress." This turns his 12 Nov pick (B-046: nudge only) around.

**Nothing under `app/employee/*` or `components/crew/*`. The Start job button, the "start this job?" nudge, the morning brief's line, Mark as, On hold and Done are not touched. No backfill.**

## The rule

1. **A Not started job whose start date is today** (the business's own time zone) **moves to In progress by itself**, from 06:00 that business's time — the existing `start_scheduled_projects`, run hourly again from `worker.py` under the job locks the other scheduled jobs use.
2. **A job whose start date has already passed is not started by the app.** It keeps today's "Start date was … — start this job?" nudge and button. So nothing starts in bulk the first time this runs, and a quote accepted after its date does not start a job.
3. **It starts with or without crew**; the board's existing "No crew assigned" flag shows.
4. Everything the function already does stays: the activity line "Started — scheduled start date", the `job_start` trigger, once only per job. A job with no start date, on hold, done, invoiced or archived is untouched.

**Where:** `worker.py` (the schedule's list — the line that B-046 took out), `routes/projects.py` (`start_scheduled_projects`: the date test for point 2).

## Checks

**In-process, TS_ business — call the function only with the TS_ business's own id** (`owner_admin_id=…`, `force=True` where the clock matters); never without an owner:
- a Not started TS_ job, start date today → In progress, the activity line once; a second run → 0 moved;
- start date tomorrow → untouched; start date yesterday → untouched, and the job page's nudge still reads "Start date was … — start this job?";
- no start date, on hold, done, archived → untouched;
- before 06:00 business time without `force` → untouched;
- a job with no crew → started;
- the schedule lists the job (the worker's job list has it once);
- say in the report what a business with the "Job starts tomorrow" rule switched on gets when a job starts this way — check only, change nothing.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- Live Projects: a Not started card dated today; after the run it is under In progress with "Day 1";
- a Not started card dated yesterday stays, and its job page shows the nudge and Start job as before;
- Start job by hand works as before.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/job-starts-on-its-date-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Jobs start on their start date": "A job that has not started moves to In progress by itself on its start date, from 6 am. A job whose date has already passed still asks you — press Start job." Save to GitHub and Publish are Josh's clicks.
