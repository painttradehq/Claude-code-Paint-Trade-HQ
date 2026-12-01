# Six small fixes: the sidebar's arrow · Save only when something changed · Profile changes · crew email · a job starting · moving a job — SENT to Emergent 1 Dec 10:24 UTC on Josh's "send it"

Josh, 30 Nov, from his list: "The side bar slide arrow is overlapping the name of the business." · "In the employee page, their detail, the save button should only appear or be coloured if there is any changes happens." · "Employee page, the profile change section can be overwhelming if edit a lot." · "With a right id and pass it says credential isn't valid." · "The app had no alert for job starting. Today briefing should show it." · "Changing the date of the job in the calendar should change the date in the project details page and the estimate starting date (should do a pop up that says these three places will be changed)."

Josh, 1 Dec: "yes write the six faults as one round."

## What the code shows (app repo `a2e99d2`, read-only)

1. **The sidebar's arrow** — `components/design-system/Sidebar.tsx`: the fold arrow (`SidebarToggle`) is placed over the brand block's right edge (`position: absolute; right: -6; top: 2`, 26 × 26), and the text beside the logo keeps no room for it, so a long business name runs under it.
2. **Save** — the "Edit details" window (`app/admin/employee-detail.tsx`, `EditModal`, `edit-save`) and the pay rates (`components/employees/detail/FileCard.tsx`, `rate-save`) have a Save that is always live. The edit window sends all eleven fields on every Save, changed or not.
3. **Profile changes** — the section lists the crew member's **own** changes that no admin has pressed "Reviewed" on (an admin's edits are stored as reviewed and never listed). The server (`routes/employees.py`, `update_employee`) records **every field sent** as changed, and the crew's profile form sends six fields on every save — so one changed phone number reads as six lines. Every row is listed, with no limit, and each needs its own "Reviewed".
4. **Crew email** — sign-in is by email and lower-cases what is typed (`POST /employees/login`). The two ways a crew member is created lower-case the email and check it is not already used. An admin's **edit** does neither: the email is saved with the capitals typed, and nothing checks it against another record. An email saved with a capital letter can never sign in. (This is one confirmed cause of "credentials not valid"; whether it is Josh's own case cannot be known from here — his account is not read.)
5. **A job starting** — there is no owner alert for it (`services/admin_alerts.py`, `EVENTS`). The briefing only has "was due to start N days ago — start this job?" for a start date that has passed (`services/dashboard_home.py`, `brief_v2`).
6. **Moving a job** — the calendar's drawer saves the job's dates straight away, with no question (`components/calendar/CalDrawer.tsx`, `reschedule`). The quote's start date is not touched. **And today an accepted quote's start date is locked** (Round 101 §2, `services/quote_guard.py`: the dates are among the words the client accepted; the quote's editor refuses the change and points to "Revise this quote").

## Prototype

`six-small-fixes.html` — four screens: the sidebar's arrow; the employee page (Save, Profile changes, email); moving a job in the calendar; a job starting. Checks: `tools/test_six_small_fixes.js` — 144 of 144 at 1440, 1024 and inside the locked-down viewer.

## Choices made in this draft — put to Josh on 1 Dec; he answered "send it", so they went as written

1. **The quote's start date follows the job — an exception to the lock on an accepted quote.** Josh asked for it. What it means: the client's copy of the accepted quote shows the new start date without the client accepting again. The quote stays accepted, nothing else on it changes, and the date it had is kept on the job's activity. The other way: the quote keeps the date the client accepted, and the question names two places.
2. **The same question on the project page.** The quote follows the job from wherever the job's start date is changed, so the question is asked on the project page's Start date too, not only in the calendar.
3. **The alert goes at 5 pm the day before** ("starts tomorrow"); the briefing says "starts today" and "starts tomorrow". The other way: an alert on the morning of the day.
4. **Pay rates' Save** is treated the same as the edit window's Save (same page).
5. **"Mark all reviewed"** is added to Profile changes, beside the newest five and "Show all".
6. **The crew sign-in's check on the server is in this round** (no crew screen changes), with a note for the crew chat: `crew-chat-note-six-small-fixes.md`. Without it, a crew member already saved with a capital letter still cannot sign in.

---

## The message for Emergent

# Six small fixes: the sidebar's arrow · Save only when something changed · Profile changes · crew email · a job starting · moving a job

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. One round, five commits in this order; report each part before starting the next. Josh uploads `six-small-fixes.html` with this message — save it as `memory/specs/admin/six-small-fixes.html` and build each screen as it shows. **If the file is not with you yet, wait for it.** This is not an answer to the open points in your last report (the 403 for a team admin without crew access; whether + clears the message box); change nothing for those.

**Nothing under `app/employee/*` or `components/crew/*`.** No stored row is rewritten anywhere in this round.

## Part 1 — The sidebar's arrow no longer covers the business name

**Where:** `components/design-system/Sidebar.tsx` only.

While the sidebar is open and its fold arrow shows, the text beside the logo keeps room for the arrow: "Paint Trade HQ" and the business name under it each stay on one line and end with "…" before the arrow — never under it. The arrow, the folded sidebar and the phone layout are as today.

**Checks,** testing agent, a TS_ admin whose business name is long ("TS_ Sano Painting & Decorating Services"), 1440 then 1024: the name ends with "…" and no letter sits under the arrow; with a short name nothing changes; fold and unfold work.

## Part 2 — The employee page: Save only when something changed · Profile changes

**Where:** `app/admin/employee-detail.tsx` (`EditModal`), `components/employees/detail/FileCard.tsx`, `routes/employees.py` (`update_employee`).

1. **Edit details — Save.** Save is off (the app's disabled button look) until at least one field differs from what the window opened with; putting a value back turns it off again. A space at either end of a text field is not a change. On Save, **only the fields that differ are sent.**
2. **Pay rates — Save.** The same: off until a rate differs from the saved one, off again after saving.
3. **The server records only real changes.** In `update_employee`, a field goes into `changed_fields` / `previous_values` only when the value sent differs from the stored one — text compared with outer spaces trimmed, dates by their day; for `documents` and `document_expiry_dates`, only the keys whose value differs. When nothing differs, no history row is written. This holds for a crew member's own save and an admin's alike. Every other rule of that function stays as it is.
4. **Profile changes — the section.**
   - A row lists only the fields whose old and new value differ, so rows stored before this round read cleanly too. A stored row with none left reads "Saved with no changes".
   - The newest five rows show; under them "Show all {n}", which becomes "Show fewer".
   - **"Mark all reviewed"** at the section's head marks every waiting row for this crew member, through the existing review route. Each row keeps its own "Reviewed".
   - The count on the crew list ("{n} profile changes to review") is unchanged.

**Checks.** In-process, TS_ business: a crew save that sends six fields with one changed → one history row with that one field; a save that changes nothing → no row; a document key re-sent unchanged → not listed; an admin save the same. On screen, a TS_ admin, 1440 then 1024: both Saves off on open, on after a change, off when put back; the network call carries only the changed fields; with seven waiting rows — five show, "Show all 7", "Show fewer"; "Reviewed" takes one row off; "Mark all reviewed" clears them and the crew list's count goes with them; an old-style row (six fields, one different) shows one line.

## Part 3 — A crew member's email: saved clean, never on two people, and sign-in finds it

**Where:** `routes/employees.py` — `update_employee` and `POST /employees/login`; the edit window's Email field. No crew screen.

1. **On an admin's save that carries the email:** trim it and lower-case it (the window does the same before sending). If another crew record that is not removed already has that email — compared without regard to capitals, in any business, as the two create paths check — refuse with 400: **"This email is already in use. Use a different one."** The window shows that line and stays open. The format check stays as it is today.
2. **Sign-in:** look for the exact email as today. Only if none is found, look again ignoring capitals and spaces at either end of the stored email (the password-reset route already matches this way). Exactly one record found → carry on with it as today. None, or more than one → "Invalid credentials", as today. The password check, a join waiting for approval, the flags and **the attempt limit are not changed.**

**Checks.** In-process, TS_ business: an admin saves "  Tom.R@Example.com " → stored "tom.r@example.com"; saving an email another TS_ crew member has, in any capitals → 400 with the line, nothing stored; a TS_ crew row seeded with "TS_Tom@Example.com" signs in with "ts_tom@example.com" and the right password, and is refused with the wrong one; two TS_ rows differing only by capitals → "Invalid credentials"; a row stored in lower case signs in exactly as before. No password, token or admin id in the reply.

## Part 4 — A job starting: the briefing says so, and a new alert

**Where:** `services/dashboard_home.py` (`brief_v2`), `services/admin_alerts.py`, `worker.py`, `components/settings/pages/alertsModel.ts`.

1. **The briefing — two new lines** under Needs you, beside the existing one, for jobs not yet started (`quoted`), by the business's own date:
   - a job whose start date is **today**: "**{job}** starts today" — button "Start job", to the job;
   - a job whose start date is **tomorrow**: "**{job}** starts tomorrow" — button "Open job", to the job.
   One line per job. "Starts today" sits above the existing "was due to start {n} days ago — start this job?", which stays exactly as it is.
2. **A new alert — "Job starting tomorrow".** In `EVENTS`: key `job_starting`, group You, on by default, for people with access to jobs. On Settings › Alerts it is a row under You: title "Job starting tomorrow", sample "Harper — whole house starts tomorrow · 8 Rose Ave, Kew".
3. **When it goes.** A new hourly job in the worker, in the pattern of `doc_expiry_nudges` (each business's own time zone): when it is 5 pm for the business, each of its jobs that is not started, not archived, and starts tomorrow gets one alert — title "{job} starts tomorrow", under it the client's name and the job's address where there are any, opening the job. **Once per job per start date:** the job row keeps the date it was alerted for; a job later moved to another date is alerted again for that date. Nothing is sent for a job whose date is set after 5 pm for the next day — the next morning's briefing covers it.
4. Jobs still do not start by themselves.

**Checks.** In-process, TS_ business, the job run with a given time (as `nudge_job` allows): a TS_ job starting tomorrow at 5 pm local → one alert to the TS_ owner; run again → none; move the job a day and run at the next day's 5 pm → one; a started job, an archived job, a job starting in two days → none; a team admin without jobs access → none; the switch off → none; at 4 pm → none. The briefing for a TS_ business with one job starting today, one tomorrow and one three days late → the three lines, in that order. On screen, 1440 then 1024: the two briefing lines and their buttons; the Alerts row and its switch.

## Part 5 — Moving a job: a question first, and the quote's start date follows

**Where:** `components/calendar/CalDrawer.tsx`, `app/admin/project/[id].tsx` (the Start date only), `routes/projects.py` (`update_project`).

1. **The quote's start date follows the job — on Josh's word, the one exception to the lock on an accepted quote.** In `update_project`: when the job's start **day** really changes to another day, the job has a quote, that quote is not archived, and the quote's start date is a real date — the quote's `start_date` is set to the job's new day, written directly.
   - **Nothing else on the quote changes:** its status, its acceptance and signature, its revision number, its payment schedule. No revision is stamped. The quote editor's own lock is exactly as today.
   - A quote that says "On acceptance", has other text, or has no start date is left alone. A job whose start date is cleared leaves the quote alone.
   - **The record:** one line on the job's activity — "Quote {number}'s start date moved with the job: {old} → {new}", by the person — and an event of its own kind on the quote's `events` with the two dates.
   - Because the rule is in `update_project`, Lucy's and the connector's job update follow it with no change to their code.
   - The crew's "start changed" notice and the CRM's job-start trigger are as today.
2. **So the screens can ask before saving,** the job's own read says whether the quote would follow (one true/false beside its quote number).
3. **The question — the calendar.** In the drawer's Reschedule, a new Start or Target finish no longer saves at once. The app's own confirm (`ConfirmModal`) opens:
   - title: "Move {job name}?"
   - a new start: "Starts **{new}** instead of {old}. This changes the date in three places:" — The calendar · The project's dates · Quote {number}'s start date. When the quote will not follow: "two places", without the third line.
   - a new finish: "Target finish **{new}** instead of {old}. This changes the date in two places:" — The calendar · The project's dates.
   - buttons: "Keep it" (nothing is saved, the date box goes back) and "Move job" (saves as today, toast "Dates updated").
   - A finish before the start is refused before the question, with today's line.
4. **The question — the project page.** Changing **Start** on the project page asks the same question with the same words. Target finish there saves as today.

**Checks.** In-process, TS_ business: a TS_ job with an accepted TS_ quote dated the 7th — move the job to the 9th → the quote's start date is the 9th, its status, `accepted_at`, revision and signature are byte for byte the same, the job's activity has the line, the quote has the event; the same start day sent again → nothing written to the quote; a quote saying "On acceptance" → untouched; a job with no quote → saves as today; clearing the job's start → the quote untouched; an archived quote → untouched; saving that accepted quote in the editor with a changed start date → still refused with today's sentence. On screen, a TS_ admin, 1440 then 1024: the calendar — new start → the question with three places → "Keep it" leaves all three → again → "Move job" → the calendar, the project page and the quote all show the new date; a new finish → two places; the "On acceptance" job → two places; Escape is "Keep it". The project page — Start asks, Target finish does not. The client's quote link for the TS_ quote shows the new start date and still shows accepted.

## Rules

This round only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/six-small-fixes-report.md`. What's new **Draft** (never publish) — one card in the current draft: "Small fixes. Save on a crew member's page lights up only when something changed, and Profile changes lists only what really changed. The briefing tells you which jobs start today and tomorrow, with a new alert the evening before — Settings › Alerts. Moving a job in the calendar asks first, and the quote's start date moves with it. The sidebar's arrow no longer covers your business name." Save to GitHub and Publish are Josh's clicks.
