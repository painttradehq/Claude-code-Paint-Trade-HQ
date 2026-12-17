# Calendar bookings show the client's name and suburb, not the quote number (B-165) — SENT 17 Dec on Josh's word

Josh, 17 Dec ~00:30 UTC: **"also mention to emergent that calender booking in the calender it needs to show the cleant name and the name of the area insted of the estimate number."**

**What the calendar shows today, checked in the code at `285fca8`:**
- A job's bar on the calendar (month, week, phone list, drawer heading, crew "booked on" list) shows the **job's name** (`routes/calendar_feed.py` ~350, `"title": p.get("name")`). A job made from a quote is named job tag → street + suburb → **"Estimate EST-00xx"** when the quote has neither (`routes/projects.py` ~591). So jobs from quotes with no job tag and no address show the quote number.
- The phone list's second line already repeats the client (`calModel.ts` `subLine` for a job = client · dates).
- Events Lucy or the connector adds take whatever title she writes. The 18–23 Dec event she made is titled "Bryan Kenneally – interior painting (EST-0062)". Nothing tells her how to title an event for a job.
- The phone calendar subscription (`routes/calendar_settings.py` `feed.ics`) writes a job as "Job: {job name} — {client}".
- A suburb helper already exists: `services/dashboard_home.py` `_suburb_of(p)` (Today's weather uses it) — reused, not copied.

Decision on the words: "the name of the area" = the **suburb** (e.g. Middle Park). The job's own name stays everywhere else (job page, job lists, stored rows). No backfill — the existing EST-0062 event keeps its title; Josh can rename it with Edit on the calendar. Queued after B-164.

---

## The message for Emergent

# Calendar bookings show the client's name and suburb — B-165

**Start this after B-164 (re-issued invoice line ids) is finished and reported.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. **One commit.** It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*` (the crew calendar stays as it is). No stored row is rewritten — no backfill; a job's stored name is not changed. Do not run the whole suite.**

Josh: a booking on the calendar must show **the client's name and the suburb**, not the quote number. Today a job's bar shows the job's name, which is "Estimate EST-00xx" when the quote had no job tag and no address.

1. **Job bars** — in `routes/calendar_feed.py` (the job entry, ~line 350) the job's `title` becomes **"Client name · Suburb"**, e.g. **"Bryan Kenneally · Middle Park"**.
   - Client: `client_snapshot.name`, else the job's `client_name`.
   - Suburb: `_suburb_of(p)` from `services/dashboard_home.py` — import it, don't copy it.
   - No suburb → the client's name alone. No client → the suburb alone. Neither → the job's name, as today.
   - This one title feeds the month and week bars, the phone list, the drawer heading, the move pop-up and the crew "booked on" list — no other change is needed for those.
2. **Second line** — `components/calendar/calModel.ts` `subLine` for a job drops the client (it's in the title now): it shows **the dates only**.
3. **Phone calendar subscription** — `routes/calendar_settings.py` `feed.ics` writes a job as **"Job: Client name · Suburb"** (the new title), with no " — client" added after it.
4. **Events Lucy and the connector add** — the `create_event` and `update_event` descriptions in `services/connector_tools.py` say: for a job or a quote, the title is the client's name and the suburb, e.g. "Bryan Kenneally · Middle Park" — never the quote number. If Lucy's own instructions say anything else about event titles, line them up with this. No title is rewritten by the server.
5. Nothing else changes — invoices, follow-ups, reminders, leave and Google entries keep their words; the job page and job lists keep the job's name.

Phone layout inside the components; no CSS keyed on data-testid, no `!important`, no `:has()`. At 1440 nothing moves — only the words on job bars change.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.**

**In-process, through the dry-run server, TS_ only:** three TS_ jobs with start dates — (a) client "TS_Bryan Test", site address with suburb Middle Park → feed title "TS_Bryan Test · Middle Park"; (b) client "TS_Ann Test", no address → "TS_Ann Test"; (c) no client, no address, named "Estimate EST-9999" → that name. The stored job names are unchanged after. `feed.ics` for the TS_ business shows "Job: TS_Bryan Test · Middle Park" once, no repeat. A small pure test for the title rule. If an existing calendar test checks that a job's title equals its name, update that one check and say so. `test_r9_calendar.py` and `test_r95_event_end_date.py` still pass.

**On screen, TS_ business only:** calendar month and week at 1440, phone list at 390 — job (a) reads "TS_Bryan Test · Middle Park"; its second line on the phone shows the dates only; the drawer heading matches. "Before" pictures from a separate checkout (git worktree), never git stash. At 1440 only the words on the bars differ.

## What's new

Draft line (do not publish): **"Calendar: jobs now show the client's name and suburb instead of the quote number."**

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/calendar-names-report.md`. Save to GitHub and Publish are Josh's clicks.
