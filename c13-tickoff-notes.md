# C13 — Scope tick-off (v0: live facts only, 29 Nov 2026; NOT a spec yet)

Josh, 29 Nov: "yes to this" — crew tick off each quoted line, the owner sees progress, the daily report starts from the ticks. Prototype first; after the must-reads round. Facts below are **pass one** (a read-only inventory of `main` at e009140); each is to be re-read before the spec is written.

## Live facts (pass one)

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

## Questions the design must answer (not decided)

1. One shared tick per line for the whole crew on the job (who and when recorded), or each person's own.
2. Can a tick be undone, and by whom.
3. Lines that cannot be keyed (legacy-shape quotes, variation lines): not tickable, or give variations line ids (admin side).
4. A revised quote that removes a ticked line: the tick is kept in the record, not shown.
5. What the owner sees and where (admin chat's half): a bar per job and per area; who ticked what.
6. The daily report: "What was done" starts with the lines this person ticked today on that job, editable.
7. Does ticking every line change the job's status or tell the owner (recommend: tell, never change).
