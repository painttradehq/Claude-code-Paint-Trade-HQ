# The work, ticked off — the owner's side — SENT to Emergent 29 Nov 09:10 UTC on Josh's word ("send it"), watch-only as the prototype he saw

Josh, 29 Nov, with the crew chat's second note `admin-note-tickoff-owner-side.md`: "also the other note."

## What was read

- The crew chat's note. The crew side is its Round C13, on GitHub and accepted (`main` 96da567, code `361ed03`): each quoted line on a job has one tick for the whole crew, with who and when; the job document holds `scope_done` and `scope_log`. **No admin screen reads the ticks today.**
- App repo `0cac9cb`: the admin job page (`app/admin/project/[id].tsx`) has cards for site, crew, money, variations, expenses, labour, paint, communication — none for the quoted work. The job list (`app/admin/projects.tsx`) has a board (cards) and a list (rows), fed by one batched read (`_list_pre`). Owner alerts are the `EVENTS` table in `services/admin_alerts.py`, fired with `admin_alerts.fire(owner, key, title=, body=, url=, related_id=)`; the crew group holds "Daily report filed", "Equipment request" and the rest.
- The crew's counts come from `_crew_scope` and `_scope_ticks` (`routes/projects.py`); the crew chat asks that they be called, not changed, so the owner's numbers match the crew's.

## Prototype

`job-work-progress.html` (checks `tools/test_work_progress.js` — 51 of 51 at 1440 and 1024, and inside a locked-down viewer). One file, seven views from the black bar: the job page with some, none and all ticked, an older-format quote, no quote; the job list; the alert.

## Josh's call, written as "watch only"

The crew chat left open whether the owner can tick or untick from the admin app. The prototype and the message have the owner **only watching**: the ticks are the crew's record of who did what and when. Say so and a tick for the owner is added before this is sent.

---

## The message as sent (a paragraph added on top: two files are expected — `estimate-builder-terms.html` for Part 4 of the round before, `job-work-progress.html` for this one; build whichever has its file, one at a time; not an answer to the audit and review questions)

# The work, ticked off — the owner's side

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. The other half of the crew chat's Round C13: the owner seeing what the crew have ticked. Josh uploads `job-work-progress.html` with this message — save it as `memory/specs/projects/job-work-progress.html`. Build it as the prototype shows: same words, same order, same states. **If the file is not with you yet, wait for it — do not start from the words alone.**

**Not to be touched:** `app/employee/*`, `components/crew/*`, the crew routes under `/projects/mine/…` (apart from the one line in Part 3), and `_crew_scope` / `_scope_ticks` themselves — call them, do not change them; `tests/test_e_crew_scope.py` and `tests/test_c13_scope_ticks.py` stay green.

**The owner only watches.** Nothing in the admin app ticks or unticks a line.

Three parts, one commit each.

## Part 1 — the job page: a card "The work"

1. **A route of its own:** `GET /projects/{id}/scope-progress` (the owner's sign-in, the job's own business). Built on `_crew_scope` and `_scope_ticks`, so which lines count and how many are done is the crew's own answer. It returns: whether the quote can be ticked; `progress {done, of}`; each area with its name, its done count and its lines; each line with its name and, when ticked, the first name and the time; and the job's changes from `scope_log`, newest first, each with the line's name and area as the quote has them today (a change on a line the quote no longer has keeps its row, named "A line no longer on the quote"). No money in it.
2. **The card**, on `app/admin/project/[id].tsx` directly under the Crew card: title **The work**, under it "Ticked off by your crew in the crew app"; on the right **History**, "{n} of {total} done" and the bar. Then each area — its name and "{k} of {m}" — and its lines: a filled green tick and "{first name} · {when}" on a ticked line, an empty ring on the others. `{when}` in the business's time zone: "today 2:14 pm" for today, otherwise "Tue 25 Nov".
3. **The note under the list:** "Ticks come from the crew on this job. Added work is not ticked." With none ticked: "Nothing ticked yet. The crew tick each line on the job in the crew app. Added work is not ticked."
4. **All done:** the count and the bar turn green; each area's count too.
5. **History** opens a **panel on the right**: "Ticks on this job · Newest first · {n} changes", one row per change — "**Tom** ticked Walls — prep and two coats" or "**Mia** took the tick off Skirting and architraves", with the area and the time under it. No History link while there are no changes.
6. **A quote in the older format:** the card says "This job's quote is in an older format, so the crew can't tick its lines." **No quote:** "This job has no quote, so there are no lines to tick." No count, no bar.

## Part 2 — the job list: the count on each job under way

On `app/admin/projects.tsx`, on the board's card and on the list's row: a small bar and "{n} of {total} done", green when all are done. Shown for a job that is in progress, on hold, done or invoiced and whose quote can be ticked — "0 of 14 done" included. A job not started, a job with no quote and an older-format quote show nothing.

The totals come from the server with the list — added to the list's one batched read (`_list_pre`), not one read per job, and inside the list's read budget. The same rule for which lines count as Part 1.

## Part 3 — an alert when a job is fully ticked

1. `services/admin_alerts.py` `EVENTS`: a new key in the crew group — title **All work ticked off**, on by default, the jobs access key. Settings › Alerts shows it with the others, with the line "When the crew tick the last line of a job's quote."
2. In the crew's `crew_tick_scope_line`, one added call and nothing else changed: when this tick changed the line to done and the job's count is now complete, `admin_alerts.fire(…)` — title "All work ticked off", body "{job name} · {n} of {n} done · last tick by {first name}", the link to that job's page, `related_id` the job. Not on a tick taken off, not on a repeat of a tick already there.

## Checks

Pure / in-process:
1. `scope-progress` agrees with the crew's own scope route on every count for the same job; another business's owner gets 404; an office admin without the jobs access is refused as on the job page.
2. The list's counts equal `scope-progress` for each job; the list's read budget test holds.
3. The alert fires once when the last line is ticked; not on an untick; not when the same last tick is sent again; a business with the switch off gets none.

On screen with the testing agent, a TS_ owner and a TS_ crew member on a TS_ job, **1440 then 1024**:
4. None ticked → the card with "0 of {total} done", the empty rings, the "Nothing ticked yet" note, no History.
5. The crew member ticks two lines (through the crew route) → reload → those lines show the first name and "today {time}", the areas' counts and the bar follow; History lists both, newest first.
6. A tick taken off → the line is an empty ring again; History has "took the tick off".
7. The last line ticked → the count and bar green; the alert arrives at the dry-run push log with the title and body above.
8. The job list: the card and the row show the same count as the job page; a not-started job shows none.
9. A TS_ job with an older-format quote and one with no quote → their two sentences; nothing on the list.
10. The History panel opens on the right and closes with ✕, Escape and a click outside; nothing runs off sideways at either width; nothing on the card can be clicked to tick.

## Rules

These three parts only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/tickoff-owner-side-report.md`. What's new: the crew round's Draft card "Tick off the work" stays as drafted and unpublished — add one line to it: "On the job page you see what is done, who ticked it and when." Save to GitHub and Publish are Josh's clicks.
