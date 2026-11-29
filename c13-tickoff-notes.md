# C13 — Scope tick-off (spec v1 draft, 29 Nov 2026 — prototype built; not yet second-read; no brief yet)

Josh, 29 Nov: "yes to this" — crew tick off each quoted line, the owner sees progress, the daily report starts from the ticks. Prototype `c1-crew-shell.html` at 390 × 844, then 360 × 800: `?screen=job&id=j1` (one line ticked by someone else), `?screen=job&id=j1&ticks=mine` (two of mine today), `&ticks=all` (every line done), `&ticks=0` (a quote whose lines cannot be keyed: the page as it is today), `?screen=report-new&project=j1&ticks=mine` (the daily report starting from my ticks). Facts read from `main` at e009140 (pass one, an inventory) and the crew scope route, the scope component and the report screen re-read at 0443cab.

## 1. What this round builds

- **On the job page**, every quoted line gets a tick on its left. **One tick per line for the whole crew on the job**: it shows who ticked it and when. A second tap takes it off. Each area shows its count ("2 of 3"), and a thin bar under "The work" shows the job's ("3 of 8 done").
- A tap on the tick never opens the line; a tap on the line still opens its note, paint and photos.
- **The daily report**: "What was done" starts with the lines this person ticked today on that job ("Living room: Ceiling"), editable.
- **Not tickable**: added work (its lines carry no id) and a job whose quote is in the old format (its line ids change on every read) — those pages stay exactly as they are.
- **The owner's side is the admin chat's**: progress on the job and the job list, who ticked what, an alert when every line is ticked. This round stores the ticks on the job, where the admin app can read them.

## 2. Live facts

**Ids**
- Every line and area carries an `id` stored on the estimate, minted in the builder (`frontend/components/estimate/v2/estModel.ts:15` `uid()`; new lines :105–106, `AddWorkSheet.tsx:55`; new areas `Builder.tsx:82`). Duplicate gives new ids (`Builder.tsx:184, :199`); "Move to…" keeps the line id and changes `area_id`. `PUT /estimates/{id}` (`routes/estimates.py:227–312`) sets the arrays as sent; the server mints nothing.
- The job holds `estimate_id` only (`projects.py:517`; one job per estimate :432); the crew routes read the **live** estimate on every request (`projects.py:950, :967, :1098`). A revision edits the same estimate document (`services/quote_revise.py:47–74`), so ids survive; lines added or deleted in a revision appear or disappear by id.
- **Exceptions:** (1) lines with no area land in an in-memory area `site-{estimate_id}` (`services/estimate_lines.py:367–383`) — deterministic; (2) **legacy-shape quotes** get fresh random ids on every read (`migrate_estimate`, `estimate_lines.py:247–288`; even two different sets inside one job-page response, `projects.py:1103–1104`) — a tick cannot be keyed to those; (3) **approved variation lines have no id**, and the variation's own id is not sent to the crew (`_crew_added_work` `projects.py:874–879`; `routes/variations.py:132, :141`).

**What the crew get**
- `GET /projects/mine/{id}/scope` (`projects.py:943–954`, `_crew_scope` :882–933): `{summary, planned_hours, areas: [{id, name, dims, note, area_photos, lines: [{id, name, qty, unit, sub, prep, note, product, photos}]}], added_work}`; optional lines the client did not choose are dropped (:902).
- `GET /projects/mine/{id}` (:1061–1139) also returns `areas` with line ids, `crew[{id,name,role}]`, `my_reports[{id,date,hours_worked,work_lines,has_feedback}]`. `tests/test_c2_crew_jobs.py:16` holds an exact key list for this response (`DETAIL_KEYS`).
- Authorisation on every `mine` route: `{"_id": project_id, "owner_admin_id": …, "assigned_employee_ids": current_employee["id"]}` (`_crew_project_or_404` :936–940). Several crew can be on one job; no lead role.
- The quote payload (`/quote`) has no ids.

**Crew screens**
- The job page `app/employee/project/[id].tsx` (189 lines) loads both routes (:45–46) and renders `components/crew/ScopeBody.tsx` (115 lines): areas `crew-scope-area`, lines `crew-scope-line` (a `Pressable` that only expands in place, and only when the line has a note, paint or photos — `hasDetail` :41), detail `crew-scope-detail`; header `crew-job-work` "The work · n areas · n lines"; open state is local. `project/[id]/scope.tsx` is a redirect.

**Nothing like tick-off exists**: no per-line or per-area done/progress in models, routes or screens. Job status is `quoted | in_progress | on_hold | done | invoiced` (`models/project.py:7`); the owner's "Avg. completion" is time-based (`services/dashboard_home.py:293–304`). The crew specs name tick-off "E2" and leave it out (`memory/specs/crew/c2-followup-e-notes.md:30, :82`; `c7-dashboard-ops-quote-notes.md:98`).

**Daily report**
- `routes/daily_reports.py`: create :64–139 (`DailyReportCreate` :36–46 — `tasks_completed` required free text, `project_id`, `hours_worked`, `photos`, `flagged`); no per-job-per-day uniqueness; edit by the author within 24 h (:459–505).
- "What was done" is not a field: it is numbered lines under `TASKS COMPLETED:` inside `tasks_completed`, built by `frontend/components/daily-report/types.ts:70–95` and parsed back by `services/daily_report_text.py:24–51` (`done[]`).
- Crew form `components/crew/ReportForm.tsx`: `done[]` as separate inputs (`crew-report-done`, `crew-report-done-line-{i}`, `crew-report-done-add`, :102, helper :61–67); `app/employee/daily-report/new.tsx` picks the job from `?project=`, else the clock's job, else the first current job (:63–71), and requires one done line (:88).

**Time clock**: a sign-in record carries `project_id` and a UTC `timestamp` (`routes/timeclock.py:146–160`), so "today, on this job" can be derived (`services/tenant_tz.tz_for`).

**Notifications**: to the owner `admin_alerts.fire(owner, key, title=…, body=…, url=…, related_id=…)` with keys in `services/admin_alerts.py:19–32` (a new key must be added there); to crew a `notifications` row (example `projects.py:1639–1641`).

**Tests and seed**: `test_e_crew_scope.py` writes areas `ts-e-a1/2` and lines `ts-e-l1…l4` (l4 optional) straight into the TS_ estimate and restores it (:19–36, :73); the seed's job has one line `ts-l1` and no real area (`tests/seed.py:106–115`); crew are assigned per test with `PUT /projects/{pid}/crew`. Daily report tests: `test_c4_crew_daily_report.py`, `test_r19_daily_reports.py`.

**Admin files that show job state** (admin chat's, not to be touched): `app/admin/project/[id].tsx`, `components/project/ProjectDrawer.tsx`, `app/admin/projects.tsx`, `app/admin/dashboard.tsx`.

**Re-read at 0443cab**
- `_crew_scope` (`routes/projects.py:882–933`) decides the old format in one line: `est if (isinstance(est.get("lines"), list) and not est.get("lineItems")) else migrate_estimate(dict(est))` — so a quote **can be keyed** exactly when `isinstance(est.get("lines"), list) and not est.get("lineItems")`.
- `components/crew/ScopeBody.tsx` — the line is one `Pressable` (`crew-scope-line`, `ui.row`, `minHeight: 56`) that toggles the detail only when the line has any; the header is `<Sect testID="crew-job-work">`; the area header is `ui.sectRow` with one `Text`.
- `app/employee/daily-report/new.tsx:63–71` picks the job (the link's `?project=`, else the clock's job, else the first current job), then `set(jobFields(pick))`; `onPick` (:84) changes the job; an edit (`?edit=`) loads the saved report instead. `components/crew/ReportForm.tsx:61–67, :102` draws "What was done" as one input per line (`crew-report-done`).
- `services/tenant_tz.py`: `tz_for(admin_id)` :40, `today_for(admin_id)` :48.

## 3. Strings (exact)

- The bar: `{n} of {total} done`. An area: `{n} of {total}`.
- Under a ticked line: `Done by {first name} · {when}` — `you` for the person looking; `{when}` is `today`, or the weekday, day and month in the business's time zone (`Fri 10 Oct`).
- A tick that did not save: the tick goes back and one line shows under that row, `No connection. Try again.`
- The daily report, under "What was done" when it was filled from ticks: `From the lines you ticked today. Change them if you need to.` Each line reads `{area}: {line name}`.

## 4. Backend

- **Storage, on the job**: `projects.scope_done = {line_id: {by, by_name, at}}` (the employee id, their first name, a UTC stamp) and `projects.scope_log` — the last 200 changes `{line_id, done, by, by_name, at}` (`$push` with `$each` and `$slice: -200`), for the owner's "who ticked what".
- `GET /projects/mine/{id}/scope` gains: top level `tickable` (the quote can be keyed and has at least one line) and `progress: {done, total}`; each line `done: {by_name, by_me, at, today} | null`; each area `done` (a count). Only lines in today's payload count: a tick on a line the quote no longer has stays in the record and is neither counted nor shown. `today` is true when `at`, in the business's time zone, is today's date.
- `POST /projects/mine/{project_id}/scope/lines/{line_id}/done` with `{done: bool}`: the same authorisation as every `mine` route (`_crew_project_or_404`); 409 when the quote cannot be keyed; 404 when `line_id` is not one of the lines in the crew's scope payload (which also keeps a strange id out of a Mongo key); sets or unsets `scope_done.{line_id}` and appends to the log; idempotent; returns `{done, progress}`.
- `GET /projects/mine/{id}` (the job page's own call) is not changed — `tests/test_c2_crew_jobs.py:16` pins its keys. Whether `tests/test_e_crew_scope.py` pins the scope payload's keys is to be checked in the second read.
- Tests (new `tests/test_c13_scope_ticks.py`, the `test_e_crew_scope.py` fixture pattern — areas `ts-e-a1/2`, lines `ts-e-l1…l4` written into the TS_ estimate and restored): tick → `done` with `by_me` and `today`, progress up; the second crew member on the job sees it with `by_me: false`; untick by the other person; an unknown line → 404; the optional line the client did not choose → 404; a crew member not on the job and another business's crew → 404; an old-format estimate → `tickable: false` and 409; a line removed from the quote → its tick not counted; the log capped.

## 5. Frontend (`app/employee/*`, `components/crew/*` only)

- `components/crew/ScopeBody.tsx`: takes `projectId`. When `scope.tickable`: each line row becomes a `View` holding the tick (`crew-scope-tick`, `role="checkbox"`, `aria-checked`, 54 wide and the row's full height, a 26 px ring that fills green with a white ✓) and the existing `Pressable` (`crew-scope-line`, unchanged behaviour); under a ticked line's sub the green line (`crew-scope-done`) and the title in the secondary colour; the area header gains its count on the right (`crew-scope-area-done`); under the header the bar (`crew-scope-progress`). A tap ticks at once, posts, and on failure goes back and shows the one line under the row. When not tickable the component renders exactly as today.
- `app/employee/project/[id].tsx`: passes the job's id.
- `app/employee/daily-report/new.tsx` and `components/crew/ReportForm.tsx`: for a new report, once the job is known, `GET /projects/mine/{id}/scope`; the lines with `done.by_me && done.today` become "What was done" (`{area}: {line}`), with the line of §3 under the card (`crew-report-done-from`); nothing when there are none or the call fails. Changing the job fills it again only while the lines are untouched. An edit of a saved report is never touched.

## 6. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only)

1. A TS_ job with two areas and four lines: a tick on each kept line, none on added work; the bar "0 of {n} done"; each area "0 of {n}".
2. Tick one: the ring fills, "Done by you · today", the bar and the area count move, the line did not open, the page did not jump; reload → it is still ticked. Tap the line: its detail opens, the tick stays.
3. A second TS_ crew member on the same job sees "Done by {first name} · today" and can take it off; the first then sees it off.
4. Every line ticked: the bar and the counts turn green; nothing else changes (the job's status is the same).
5. An old-format TS_ quote: no ticks, no bar, no counts; the page as before.
6. The daily report from that job: "What was done" holds the lines the signed-in person ticked today (not the other person's), with the one line under it; with none, one empty line and no extra words; an edit of a saved report is unchanged.
7. The tick is at least 44 × 44; nothing scrolls sideways at either size.
8. Housekeeping: `app/admin/*` untouched; TS_ rows deleted and the TS_ estimate restored; no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 7. What's new — Draft (never published)

Card title **Tick off the work**. Text: "Your crew can tick each quoted line as done, on the job in their app. Everyone on the job sees who ticked what, and their daily report starts from what they ticked that day."

## 8. Decisions (taken 29 Nov; reversible)

1. **One shared tick per line** for the whole crew on the job, with who and when. Alternative: each person's own.
2. **Anyone on the job can take a tick off** (a mistake is one tap to fix); the log keeps both changes.
3. **Added work and old-format quotes are not tickable** in this round. Giving added-work lines an id is an admin-side change.
4. **A line the quote no longer has** keeps its tick in the record and drops out of the counts.
5. **Ticking everything changes nothing else**: no status change, no message. The owner's alert is the admin chat's.
6. **No owner switch**: ticks are on for every job whose quote can be keyed. Alternative: a switch in Settings › Crew app.
7. **The daily report starts from my own ticks today**, never another person's.

## 9. Test ids

New: `crew-scope-tick`, `crew-scope-done`, `crew-scope-area-done`, `crew-scope-progress`, `crew-report-done-from`. Unchanged: `crew-job-work`, `crew-scope-area`, `crew-scope-line`, `crew-scope-detail`, `crew-scope-added`, `crew-report-done`.

## 10. Handover to the admin chat (its half)

The owner sees progress: on the job page a bar and each area's count with "who ticked what, when" (from `scope_done` and `scope_log` on the job); on the job list a small "3 of 8"; an alert "Every line is ticked on {job}" (a new key in `services/admin_alerts.py`); and line ids for added work so it can be ticked too.
