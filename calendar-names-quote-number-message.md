# Calendar bookings: quote number · client · suburb (B-165 follow-up) — SENT 17 Dec on Josh's "quick update"

Josh, 17 Dec ~02:20 UTC: **"quick update: make it so the calender for job booking would go like estimate number,cleint name and the subereb that they are in, insted of name and suberb"**

B-165 (built on the pod in `c24d1f90`, not on GitHub yet) made a job's calendar title "Client · Suburb" (`job_title(p)` in `routes/calendar_feed.py`). Josh now wants the quote number first: **"EST-0062 · Bryan Kenneally · Middle Park"**. The job stores the quote's number as `estimate_number` (e.g. "EST-0062"). Small change to the same function, the phone subscription, and Lucy's event-title wording. One commit on top of B-165.

---

## The message for Emergent

# Calendar bookings: quote number first — a small change to B-165

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. **One commit, on top of B-165.** It is not an answer to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill. Do not run the whole suite.**

Josh: a job booking on the calendar reads **quote number · client name · suburb**, e.g. **"EST-0062 · Bryan Kenneally · Middle Park"** — not just client and suburb.

1. `job_title(p)` in `routes/calendar_feed.py`: the job's `estimate_number` goes first, then the client, then the suburb, joined with " · ". Any part that is missing is left out (a job with no quote → "Client · Suburb", as now). None of the three → the job's name, as now.
2. The phone subscription (`feed.ics`) follows: "Job: EST-0062 · Bryan Kenneally · Middle Park", no repeat.
3. The `create_event` / `update_event` descriptions in `services/connector_tools.py` (and Lucy's own line on event titles, if you added one): for a job or a quote, the title is the quote number, the client's name and the suburb, e.g. "EST-0062 · Bryan Kenneally · Middle Park".
4. The phone list's second line stays the dates only. Nothing else changes.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.**

Update `tests/test_calendar_names_b165.py` to the new order (with and without a quote number; the feed.ics line once, no repeat); it passes with `test_r9_calendar.py`. On screen, TS_ business only: the calendar's week at 1440 and the phone list at 390 show the TS_ job as "EST-… · TS_Bryan Test · Middle Park"; at 1440 only the bar words differ from B-165's pictures.

## What's new

In draft #47's "Calendar" card, the line becomes: **"Calendar: jobs now show the quote number, the client's name and the suburb."** Still draft — do not publish.

## Rules

This change only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: a short section at the end of `memory/reports/calendar-names-report.md`. Save to GitHub and Publish are Josh's clicks.
