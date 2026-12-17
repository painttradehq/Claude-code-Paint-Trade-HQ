# One job per quote, Lucy archives / deletes a job, event crew saves, a job takes its quote's date (B-159 – B-161, B-163) — SENT 17 Dec on Josh's "send ll the fixes"

**17 Dec ~00:17 UTC — Josh: "send ll the fixes"** — sent with a fourth part (B-163, the job takes its quote's date at every acceptance — the fix proposed for his 16 Dec calendar question; his answer on which quote is still open), queued behind B-162.

Josh, 16–17 Dec, pasted two feedback reports (from the live app, "Live Projects · /admin/projects", Chrome 1504 wide): **"two more bugs, check first"**. Checked from the code at `285fca8` (GitHub `main`); his account not read. Next free number was B-159.

**Report 1 — "Lucy has no tool to archive or delete a job"; EST-0062 (Bryan Kenneally, 37 Erskine Street, Middle Park) made two identical jobs; the duplicates share draft INV-0036.**
- **Lucy can't archive or delete a job — confirmed (B-161).** Lucy's list and the connector's carry `update_job`, `set_job_crew`, `start_job`, `complete_job`, hires, paint, expenses, notes — no archive, restore or delete. The app has all three (`routes/projects.py` 1571 archive, 1582 restore, 1594 delete — only an archived job can be deleted, its invoices are unhooked). Lucy's own "delete" tools already go through approval cards (`_del` in `services/lucy_tools.py`).
- **Two jobs from one quote — the code lets it happen (B-159).** A job is made from a quote in three places — the client's Accept (`routes/estimate_send.py` ~610), Mark as › Accepted (`routes/estimates.py` ~499) and Create job (`routes/projects.py` 507) — and each one *reads* "is there a job for this quote?" and then makes one. Nothing makes that one step: there is no lock and no one-job-per-quote rule in the database (no index on `projects.estimate_id`), and the client's Accept checks "already accepted" from a read and then writes the status unconditionally. Two requests at the same moment — a double tap on Accept, a slow phone retrying, or the client accepting while the quote is marked accepted in the app (by hand, by Lucy or by the connector) — each find no job and each make one. **Which of these happened on EST-0062 can't be told without reading his account.**
- **"Share INV-0036":** a job lists its invoices by its own id **or by its quote** (`routes/projects.py` ~233), so both jobs from one quote show the same invoices. The job Josh kept still shows INV-0036 after the other was archived.

**Report 2 — the event "Bryan Kenneally – interior painting (EST-0062)", all day, Fri 18 – Wed 23 Dec, not seen on the calendar; five crew saved with `update_event` read back as none.**
- **The crew didn't save — confirmed (B-160).** The connector's / Lucy's `update_event` offers `selected_employees`, but the app's event update (`server.py` `EventUpdate`) has no crew field, so the crew is dropped without a word. `create_event` does take crew.
- **Not seeing it on 18 Dec — no fault found in the current code.** The feed spreads a multi-day event over each day (`routes/calendar_feed.py` `_collect_entries`), the calendar draws it as one bar in month, week and day (`calModel.ts` `isSpan` / `layoutSpans`), and a "project" event sits under the **"Jobs & crew"** tick of the calendar's Show menu. "Show to crew" and "blocks availability" don't change the office calendar. To check with Josh: is "Jobs & crew" ticked; which app he looked at (rounds 1–10 are not published, so the live calendar is an older build); was it the Calendar page, the Dashboard or a phone.
- **Linked to Josh's question of 16 Dec** ("the accepted quote that has date on it doesn't come up in calendar") — the event looks like a stand-in for a job with no start date. That part waits on his answer (which quote; what its job's Start shows).

---

## The message for Emergent

# One job per quote, Lucy archives / deletes a job, event crew saves, a job takes its quote's date — B-159 to B-161 and B-163

**Start this after B-162 (moving a job's start) is finished and reported.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, from two feedback reports on the live app and his question about accepted quotes missing from the calendar. **Server only (plus the tool lists), one commit per part, four parts.** It is not an answer to any other open point of yours or to your "next action items". **No screen changes. Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill: jobs already duplicated stay as they are. Do not run the whole suite.**

## Part 1 — B-159: one job per quote, however it is accepted

Today a job is made from a quote in three places — the client's Accept (`routes/estimate_send.py`, `accept_public_estimate` → `_spawn_project_from_estimate`), Mark as › Accepted (`routes/estimates.py` → `_auto_create_project_from_estimate`) and Create job (`routes/projects.py` `create_project_from_estimate`) — and each reads "is there a job for this quote?" then makes one. Nothing ties the two steps together, so two requests at the same moment (a double tap on Accept, a phone retrying, the client accepting while the quote is marked accepted in the app, by Lucy or by the connector) make two jobs. Seen on the live app: two identical jobs from one quote.
1. **Accepting is one step:** the client's Accept and Mark as › Accepted change the quote to Accepted only if it is not already accepted, in the same write (`find_one_and_update` with the status in the filter, or the same effect). **Only the request that made the change goes on** to the deposit draft, the job, the PDF and the rest; the other gets today's "already accepted" answer and does nothing more.
2. **Making the job is one step too:** `_spawn_project_from_estimate` claims the quote first — a single conditional write that only one caller can win (for example a `job_id` / "job being made" mark set on the quote only when it has none) — and only the winner inserts the job; a loser returns the job the winner made. All three paths go through it; Create job keeps its "a job already exists" answer.
3. An archived job of the quote still counts as its job, as today (re-acceptance reuses it as it does now).
4. **No backfill:** quotes that already have two jobs are not touched; the claim mark is written only when a job is made from now on — for a quote that already has a job, the existing "is there a job?" check still finds it.
5. A one-job-per-quote rule in the database is **not** added in this round (existing duplicates on the live database would stop it being built).

## Part 2 — B-160: `update_event` saves the crew

Today the connector's and Lucy's `update_event` offer `selected_employees`, but the app's event update (`server.py` `EventUpdate`) has no crew field, so the crew is dropped with no warning; `create_event` takes it.
1. `EventUpdate` takes `selected_employees`, and `update_event` saves it exactly as `create_event` does (the same checks on the ids — this business's crew only).
2. The calendar's event drawer and the feed show the crew as they already do for an event made with crew.
3. Any key `update_event` or `create_event` does not use comes back under `extra.warnings` through the connector and Lucy (as `update_quote` does), instead of being dropped.

## Part 3 — B-161: Lucy and the connector can archive, restore and delete a job

Today neither has a tool for it; the app has `POST /projects/{id}/archive`, `POST /projects/{id}/restore` and `DELETE /projects/{id}` (only an archived job; its invoices are unhooked).
1. **`archive_job`** (job id or exact name) — the job page's Archive; **its own approval card**: "Archive the job '37 Erskine Street, Middle Park'? It moves to the Archive with everything on it; you can restore it." 
2. **`restore_job`** — the Archive's Restore; approval card.
3. **`delete_job`** — delete forever, **only an archived job** (the app's own rule and sentence when it isn't); **its own approval card**, worded as final: "Delete the job '…' forever? This can't be undone. Its invoices stay on the quote."
4. When two jobs have the same name, the tool asks for the id and lists both (name, created, crew count, status) instead of guessing.
5. Lucy's list and the connector's both get the three; the connector marks them as writes like the others; Lucy's "can change" setup covers them under Jobs.

## Part 4 — B-163: a job takes its quote's date at every acceptance

Today the job takes the quote's start date (a picked date, or "On acceptance" → the acceptance date) and its duration → target finish **only when the job is first made** (`routes/projects.py` `_spawn_project_from_estimate` → `_start_from_estimate`, `_add_duration`). When the job already exists — re-acceptance after Reset to draft, or a job made before the quote was accepted — the job keeps its own dates (`services/quote_revise.on_reaccept` doesn't touch them). The calendar shows jobs, not quotes, so an accepted quote's date never reaches the calendar. Josh's words: "the accepted quote that has date on it doesn't come up in calendar". The connector's `update_quote` also takes any words as `start_date` (e.g. "12/01/2027"), which gives the job no date at all.
1. **At every acceptance** (the client's Accept and Mark as › Accepted — the request that wins in Part 1), when the quote's start is a real date or "On acceptance", the job takes it, and its target finish from the quote's duration as `_add_duration` does — **when the job has no start date, or when the job's dates haven't been changed since it last took the quote's.** Keep a small stamp on the job (the quote start it took); a move on the job page or the calendar that also moves the quote's start updates the stamp. A job whose dates were set by hand while the quote's date didn't follow keeps its dates.
2. When the quote has no duration but the job had a target finish, the finish moves by the same number of days as the start (the job keeps its length, as B-162 does on the job page).
3. **The connector's `start_date`** on `update_quote`: `YYYY-MM-DD` or "On acceptance" as today; `DD/MM/YYYY` and "12 Jan 2027"-style dates are turned into `YYYY-MM-DD`; anything else is not saved and comes back under `extra.warnings` ("start_date: 'next week' — not a date; send YYYY-MM-DD or 'On acceptance'").
4. **No backfill:** jobs missing dates today stay as they are until their quote is accepted again or their Start is set.

## Checks

**In-process, through the dry-run server, TS_ only:**
- B-159: a sent TS_ quote; **two client Accepts sent at the same moment** (two threads / `asyncio.gather`) → one accepted, **one job**, one deposit draft; the client's Accept and Mark as › Accepted at the same moment → one job; Create job after either → "a job already exists"; Reset to draft and accept again → the same job reused.
- B-160: an event made with no crew; `update_event` with two TS_ crew ids → they read back; an id from another business → refused / dropped as `create_event` does; an unknown key → a warning.
- B-161: a TS_ job → `archive_job` (approval card shown, then archived), `restore_job` (back to its status), `delete_job` on a live job → refused with the app's sentence; archived → deleted, its invoices unhooked; two jobs of one name → the tool asks which.
- B-163: a TS_ quote starting 18 Dec, 5 days, accepted → job 18–23 Dec; Reset to draft, start changed to 18 Jan, accepted again → job 18–23 Jan, and the calendar feed shows it there; a job whose Start was set by hand while its quote's date didn't follow → re-acceptance keeps the job's dates; a job made by Create job before acceptance with no dates → takes the quote's at acceptance; connector `start_date: "12/01/2027"` → saved as `2027-01-12`; `"next week"` → warning, not saved.
- The existing connector, Lucy and accept tests that touch these routes still pass.

**On screen:** none needed — no screen changes. The harness worker runs no job.

## What's new

Add one Draft card, "Lucy can archive a job, and one quote makes one job": "Ask Lucy to archive, restore or delete a job — each asks you first. A quote now makes exactly one job, even if it's accepted twice at once; an accepted quote's start date reaches its job and the calendar every time it's accepted; and a calendar event's crew saves when Lucy changes it." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/jobs-events-fix-report.md`. Save to GitHub and Publish are Josh's clicks.
