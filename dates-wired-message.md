# Quote, job and calendar dates wired both ways — the same for the app, Lucy and the connector (B-173) — NOT SENT, needs Josh's "send"

Josh, 21 Dec: **"need to fix the quote. connector and lucy and the app itself should operate the same way. if the job has no starting date but accepted nothing happens in the calendar but if the quote has date and quote accepted it gets it in the calendar. or if the quote accepted and admin later on set the date and timeframe also calendar gets it. and even the estimate has the date but updated the calendar gets updated too as the estimate and the job details page. so it's all wired."**

**Checked at `1cc531f`:**
- **The calendar shows jobs from the job's own dates.** It reads them live (`calendar_feed._collect_v2`). The crew app does the same (`/projects/mine`, the job's start and target finish, for assigned crew).
- **Quote → job happens only at acceptance.** The job is made with the quote's start (`_start_from_estimate`) and finish = start + duration (`_add_duration`). `take_quote_dates` (B-163) gives a Not started job the quote's date at a later acceptance, unless it was moved by hand.
  - **Nothing passes a quote's date change on to its job after acceptance.** On an accepted quote, `start_date` and `est_duration` are even locked: `quote_guard.content_signature` counts them as "what the client agreed", so a builder, Lucy or connector save is refused with "…is accepted, so it can't be changed as it stands".
- **Job → quote** (`update_project` → `_quote_that_follows`): moving the job's start updates the quote's start **only when the quote already had a real date**. A quote with no date or "On acceptance" never gets the job's date. The duration is never updated.
- **"A new start moves the finish too" (B-162) is in the screens only** (job page and calendar drawer). Through Lucy or the connector (`update_job` → `update_project`), a start sent alone doesn't move the finish. A start after the old finish is refused (B-018).
- **Lucy and the connector go through the same server paths as the app:** `update_quote` → `estimates.update_estimate`, `update_job` → `projects.update_project`. So rules put in those two places apply to all three.
- **An event made for a job (like Lucy's 18–23 Dec "Bryan Kenneally – interior painting (EST-0062)") is separate from the job.** Nothing moves it when the job's dates change, which is why the calendar kept the old dates.

**Choices taken in this draft (to confirm with Josh):**
1. On an accepted quote, the start date and duration can be changed without Reset to draft. The quote and job then change together.
2. Clearing the quote's start date clears the job's dates, so the job leaves the calendar.
3. A job that has already started isn't moved by a quote date change.
4. Lucy and the connector stop making calendar events for a job's working days.

Standing rule: the app is for other businesses too, so nothing here is specific to any one business.

---

## The message for Emergent

# Quote, job and calendar dates wired both ways — B-173

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items". **Server first; one commit per part. Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill: jobs and quotes whose dates differ today stay as they are until one side is next changed. Do not run the whole suite.**

**Josh:** the quote, its job and the calendar must always show the same dates. That holds however a date is set — in the app, by Lucy or through the connector — because all three use the same two server paths (`estimates.update_estimate` and `projects.update_project`). Put every rule below in those paths, or in one shared function they both call. The rules:
- A quote accepted with no start date puts nothing on the calendar.
- A quote accepted with a date puts its job on the calendar.
- A date set later, on the job or on the quote, reaches the calendar, the job page and the quote.

## Part 1 — quote → job (`update_estimate`, and at acceptance as today)

1. **When a quote's `start_date` or `est_duration` changes and the quote has a job that hasn't started (status `quoted`):**
   - The job's start becomes the quote's start: a real date, or "On acceptance" = the acceptance day.
   - Its target finish becomes start + duration (`_add_duration`).
   - With no duration, the job keeps its length. With no length either, there's no finish and the calendar shows a one-day bar.
2. **The quote's start cleared** (or words, not a date): the job's start and finish are cleared too, so it leaves the calendar.
3. **A job that has started** (In progress, On hold, Done, Invoiced) **isn't moved.** The quote still saves, and the result says: "The job has started — its dates were not changed."
4. Each move adds a line to the job's activity, "Dates taken from quote EST-…: Mon 11 Jan – Sat 16 Jan", and tells the crew as a move on the job page does (`_notify_start_change`, the `job_start` reminder).
5. **At acceptance, as today:** a quote with a date gives its job those dates, and one without leaves the job without dates. `take_quote_dates`'s stamp (`quote_start_taken`) is no longer needed, because the job and quote now stay equal. Keep it harmless or remove it, and say which in the report.

## Part 2 — job → quote (`update_project`)

1. **When a job's start or target finish changes** (job page, calendar drawer, Lucy, connector) and it has a quote that isn't archived:
   - The quote's `start_date` becomes the job's start (YYYY-MM-DD).
   - Its `est_duration` becomes "N days", where N = finish − start in days, the same count `_add_duration` adds.
   - This happens whatever the quote had before: no date, "On acceptance" or another date. Drop the ISO-only condition in `_quote_that_follows`.
2. **This is a schedule change, not a change to what the client agreed:** no lock refusal, no "Revised" stamp, no re-acceptance. The accepted PDF already filed in Quotes and invoices stays as it was.
3. The job page's and the calendar drawer's "Move …?" pop-up already lists the quote as a place that changes (`quote_start_follows`). It now shows whenever the job has a quote.

## Part 3 — an accepted quote's dates can be changed

On an **accepted** quote, a save that changes **only** `start_date` and / or `est_duration` (alongside office-side fields) is no longer refused by the acceptance lock (`quote_guard.money_change_block` / `content_signature`). It saves and follows Part 1. Everything else the client agreed stays locked as today. A sent, unaccepted quote keeps today's "Revised" behaviour when its dates change.

## Part 4 — a new start moves the finish, on the server

When a job update sends `start_date` without `target_end_date`, and the job has both, the finish moves by the same number of days (B-162's rule, now in `update_project`). So Lucy and the connector move a job exactly as the job page does, with no B-018 refusal. The screens already send both, so nothing changes for them.

## Part 5 — Lucy and the connector don't make events for a job's days

The `create_event` / `update_event` descriptions, and Lucy's instructions, add: **"Don't add a calendar event for a job's working days. A job shows on the calendar from its own dates; to change them, change the job's or its quote's dates. Events are for site visits, meetings and other appointments."** Events already made stay as they are.

## Checks

**In-process, through the dry-run server, TS_ only.** Each check runs three ways where it applies: the app's routes, the connector's tools (`update_quote` / `update_job`), and Lucy in-process with the model faked. Results must be identical.
1. A quote with no start date, accepted: the job has no dates and isn't in the calendar feed.
2. A quote with 11 Jan 2027 and "5 days", accepted: the job is 11 → 16 Jan, in the feed.
3. A quote accepted with no date, then the job given 11 → 16 Jan: the feed shows it, and the quote reads 11 Jan / "5 days".
4. An accepted quote's start changed to 18 Jan (builder save): the job is 18 → 23 Jan and the feed follows. No refusal, no "Revised", the activity line is there and the crew notice is sent.
5. The same on a job that is In progress: the job stays put and the message says so.
6. The quote's start cleared: the job's dates cleared, gone from the feed.
7. "On acceptance": the job starts on the acceptance day.
8. `update_job` with only a new start: the finish moves by the same days, the quote follows, and nothing is refused.
9. The crew's `/projects/mine` shows the new dates for assigned crew.
10. `test_r9_calendar.py`, the B-159 / B-163 tests, `test_reset_to_draft.py` and the quote-lock tests pass, with any changed expectation named in the report.

**On screen, TS_ business only:** the calendar at 1440 and 390 after cases 2, 3 and 4. The job page's dates and the quote's Job details card agree. No other screen changes.

## What's new

Draft line (do not publish): **"Dates: a job, its quote and the calendar now always show the same dates — change them in one place and the rest follow."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/dates-wired-report.md`. Save to GitHub and Publish are Josh's clicks.
