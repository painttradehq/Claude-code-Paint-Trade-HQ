Round C13 — Scope tick-off: on the job page the crew tick each quoted line as done (one tick per line for the whole crew, with who and when), each area and the job show their counts, and the daily report's "What was done" starts from the lines that person ticked that day. Save this message as `memory/specs/crew/c13-round-message.md` and the spec below (from "# C13 —" to the end) as `memory/specs/crew/c13-tickoff-notes.md`. The prototype is the `C13-prototype-UPLOAD-THIS.html` Josh uploaded (268,750 bytes, md5 164bb551c3695a38a4d705131fb719cc): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

Rules for this round:
1. Touch only: `backend/routes/projects.py` (the scope route's decoration, the new POST, the three list projections), `backend/tests/test_e_crew_scope.py` (the four key sets), new `backend/tests/test_c13_scope_ticks.py`; `frontend/components/crew/ScopeBody.tsx`, `frontend/app/employee/project/[id].tsx`, `frontend/app/employee/daily-report/new.tsx`, `frontend/components/crew/ReportForm.tsx`. Nothing under `app/admin/*` or `components/settings/*`; `_crew_scope` itself, the job-page route, `(tabs)/_layout.tsx` and `components/crew/EdgeClock.tsx` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. Every string is in §3, exact. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{crew id}` = `1`) before signing in: §6 items 1–8.
4. Tests only through `backend/scripts/run_tests.sh` with the files named in §4 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** (text in §7). Never publish.
7. Pictures the owner must see go under `memory/reports/roundC13/` and are committed: at 390 wide the job page with ticks, every line ticked, and the daily report filled from ticks.
8. Report at the end, starting with the words **"Round C13 done"**, as `memory/reports/roundC13-report.md`: each verify item (§6) as agent-tested or Unverified at both sizes; the changed files; the test counts before and after; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c13-tickoff-notes.md`):

# C13 — Scope tick-off (spec v1.1, 29 Nov 2026)

Josh, 29 Nov: "yes to this"; on the prototype: "give me the file to upload and send". Prototype `c1-crew-shell.html` (268,750 bytes, md5 164bb551c3695a38a4d705131fb719cc) at 390 × 844, then 360 × 800: `?screen=job&id=j1` (one line ticked by someone else), `?screen=job&id=j1&ticks=mine` (two of mine today), `&ticks=all` (every line done), `&ticks=0` (a quote that cannot be keyed: the page as it is today), `?screen=report-new&project=j1&ticks=mine` (the daily report starting from my ticks). Live facts read from `main` at eb42e58 and checked by a second reader.

## 1. What this round builds

- **On the job page** every quoted line gets a tick on its left. **One tick per line for the whole crew on the job**, showing who ticked it and when; a second tap takes it off. Each area shows its count ("2 of 3") and a thin bar under "The work" shows the job's ("3 of 8 done"), green when all are done.
- A tap on the tick never opens the line; a tap on the line still opens its note, paint and photos.
- **The daily report**: "What was done" starts with the lines this person ticked today on that job ("Living room: Ceiling"), editable.
- **Not tickable**: added work (its lines carry no id) and a job whose quote is in the old format (its line ids change on every read). Those pages stay exactly as they are.
- **The owner's side is the admin chat's** (§10). This round stores the ticks on the job.

## 2. Live facts (main at eb42e58)

- `backend/routes/projects.py`: `_crew_scope(est, products, planned_hours)` :882–933 builds the crew's scope and is called by the scope route (:952) and by the job page (:1104, for `scope_detail` only) — **leave it alone**. Line :892 decides the old format: a quote **can be keyed** exactly when `isinstance(est.get("lines"), list) and not est.get("lineItems")` on the raw estimate read at :950. Optional lines the client did not choose are dropped (:902). `_crew_project_or_404` :936–940; `crew_my_project_scope` :943–954. The scope payload: `{summary, planned_hours, areas: [{id, name, dims, note, area_photos, lines: [{id, name, qty, unit, sub, prep, note, product, photos}]}], added_work}` (+ `hours` at each level when planned hours are on).
- Line ids come from the quote builder (`[0-9a-z]+`) or are uuids; nothing validates them, so a line may carry a missing or strange id.
- **`backend/tests/test_e_crew_scope.py` pins the scope payload**: the exact key sets at :87, :93, :96, :121, and a no-money check (:15, :109–110) that refuses any key named `total` (or `price`, `line_total`, …) anywhere in the payload.
- The admin lists return whole job documents: `GET /projects` and `/projects/board` project out only `photos` and `documents` (`projects.py:575, :585`); the crew list reads at :830. `PUT /projects/{id}` sets named fields only, so nothing overwrites a new field on the job.
- The crew token carries no name (`username` is the email). First names are read from the employee: `_crew_name` (`routes/contracts.py:586–588`), the split at `projects.py:1091`.
- Time: stamps are naive UTC (`_utcnow`, `projects.py:31–32`); `tz = await tz_for(aid)` is a `ZoneInfo` (`services/tenant_tz.py:40`); the idiom at `projects.py:1120–1126` turns a stamp into the business's local date. On the phone `fmtShort` (`app/employee/(tabs)/_layout.tsx:176–181`) prints a 10-character date as "Fri 10 Oct" with no time-zone shift.
- A capped log: `$push` with `$each` and `$slice` as `routes/employees_v2.py:198`.
- `frontend/components/crew/ScopeBody.tsx` (115 lines, used only at `app/employee/project/[id].tsx:117`): the line is one `Pressable` (`crew-scope-line`, `ui.row`, :68–75) that opens the detail only when the line has any (`hasDetail` :41); the header is `<Sect testID="crew-job-work">` :48; the area header is `ui.sectRow` :58. **The page owns `scope`** (`[id].tsx:37`) and loads it again on every focus (:46, :51). `ui.row` has no `flex`. The edge clock's handle covers the left 28 px of every crew screen in its middle fifth (`components/crew/EdgeClock.tsx:58–59`).
- The daily report: `FormState` (`components/crew/ReportForm.tsx:17–21`), `emptyForm()` :36 (`done: ['']`), `Props` :47, "What was done" drawn by `lines('done', …)` at :102, the hours hint at :100 (`s.hint` :163). `app/employee/daily-report/new.tsx`: `set` :26 merges a partial; `jobFields` :18 returns only the job's three fields; the job is picked at :63–71 (`loadCrew` beside it); the edit path returns at :61; `onPick` :83 is shared with edit.
- Tests: `tests/test_e_crew_scope.py` writes areas `ts-e-a1/2` and lines `ts-e-l1…l4` (l4 optional) into the seeded TS_ estimate (:19–37, `_write_detail` :69–70) and restores it (:56, :62). Fixtures: `admin_a`, `crew_a`, `crew_a_new` (not onboarded), `crew_b`, `admin_b`, `seed`. Two Alpha crew are assigned with `PUT /projects/{pid}/crew`. Both seeded crew names start "TS_". `test_fixF_part2.py:71–72` clones the seeded job's document.

## 3. Strings (exact)

- The bar: `{n} of {total} done`. An area: `{n} of {total}`.
- Under a ticked line: `Done by {first name} · {when}` — `you` for the person looking; `{when}` is `today`, else `fmtShort(day)` ("Fri 10 Oct").
- A tick that did not save: the tick goes back and one line shows under that row, `No connection. Try again.`
- The daily report, under "What was done" when it was filled from ticks: `From the lines you ticked today. Change them if you need to.` Each line reads `{area}: {line name}`.

## 4. Backend (`routes/projects.py`, tests)

- **Storage, on the job**: `scope_done = {line_id: {by, by_name, at}}` (the employee id, their first name — `(name or "").strip().split(" ")[0] or "Crew"` — and `_utcnow().isoformat()`), and `scope_log`: the last 200 changes `{line_id, done, by, by_name, at}`. A tick does not touch `updated_at`.
- **A line is tickable** when the quote can be keyed and the line's id is a string matching `[A-Za-z0-9_-]{1,64}`. Other lines show without a tick and are not counted.
- `GET /projects/mine/{id}/scope` — decorate the payload in `crew_my_project_scope` after `_crew_scope` returns: top level `tickable: bool` and `progress: {done, of} | null` (**not `total`**: the no-money check refuses that key); each area `ticked: n`; each tickable line `done: {by_name, by_me, at, day, today} | null` (`day` = the business's local date `YYYY-MM-DD`; `today` = that date is today there; the employee id is never sent). Only lines in today's payload count: a tick on a line the quote no longer has stays in the record and is neither counted nor shown. A quote that cannot be keyed, or no quote: `tickable: false`, `progress: null`, no `ticked` and no `done` keys.
- `POST /projects/mine/{project_id}/scope/lines/{line_id}/done` with `{done: bool}`, beside the scope route: `_crew_project_or_404`; 409 when not tickable as a whole; 404 when `line_id` is not a tickable line of today's payload. **One atomic write**: tick = `find_one_and_update` matching `scope_done.{id}` `$exists: false`, `$set` it and `$push` the log row (`$each`, `$slice: -200`); untick = the same matching `$exists: true`, `$unset`. No match means no write and no log row (the first tick stands; a repeat changes nothing). Returns `{done: <the line's object or null>, progress}`. Any job the person is on can be ticked, whatever its status.
- `"scope_log": 0` added to the three list projections (:575, :585, :830). `GET /projects/{id}` (admin) keeps both fields.
- **Tests**: `tests/test_e_crew_scope.py` — the four exact key sets gain the new keys (top level `tickable`, `progress`; area `ticked`; line `done`). New `tests/test_c13_scope_ticks.py` on the same fixture pattern, `$unset`ting `scope_done` and `scope_log` on the seeded job before and after: tick → the line's `done` with `by_me` and `today`, `progress` and the area's `ticked` up; `crew_a_new` on the same job sees it with `by_me: false` and a `done: true` from them changes nothing; their untick clears it; a repeat untick writes no log row; unknown id and the unchosen optional line → 404; a line whose id is `a.b` is not tickable and not counted; a crew member not on the job and `crew_b` → 404; an estimate given a non-empty `lineItems` → `tickable: false` and 409; a ticked line removed from the quote → not counted; 200 log rows seeded then one POST → still 200; the admin list rows carry no `scope_log`; no key in the payload is in the no-money set.

Run only through `backend/scripts/run_tests.sh` with named files (`test_e_crew_scope.py`, `test_c2_crew_jobs.py`, `test_c7_crew_quote.py`, `test_fixF_part2.py`, `test_c4_crew_daily_report.py`, the new file), before and after; never a bare `pytest`; no full-suite run.

## 5. Frontend (`app/employee/*`, `components/crew/*` only)

- `components/crew/ScopeBody.tsx` gains `projectId` and `onScope` (the page passes `job.id` and its `setScope`). When `scope.tickable`: each tickable line's row is a `View` holding two siblings — the tick (`crew-scope-tick`; `role="checkbox"`, `aria-checked`, `accessibilityState={{ checked }}`, a label with the line's name; 54 px of real width and the row's full height; a 26 px ring that fills `success` with a white ✓, clear of the edge handle's 28 px) and the existing line `Pressable` with `flex: 1, minWidth: 0` (`crew-scope-line`, behaviour unchanged); under a ticked line's sub the green line (`crew-scope-done`), its title in `textSecondary`; the area header's count on the right (`crew-scope-area-done`, `success` when complete); under the work header the bar (`crew-scope-progress`, `success` when complete). A tap ticks at once, posts, and applies the answer through `onScope` (functional form); further taps on that line wait for the answer; a 404 or 409 loads the scope again; any other failure puts the tick back with the line of §3 under the row (`crew-scope-tick-error`). Not tickable → the component renders exactly as today.
- `app/employee/project/[id].tsx`: the two props.
- The daily report, **new reports only**: in `new.tsx` a `fillFromTicks(projectId)` called where the job is first picked (:71) and in `onPick` when not editing — `GET /projects/mine/{id}/scope`, the lines with `done.by_me && done.today` as `{area}: {line}`. It fills inside `setF((x) => …)` only when `x.projectId` is still that job and `x.done` is all blank or equals the last fill (kept in a ref); an untouched report moved to a job with no ticks, or to General, goes back to one empty line. `ReportForm` gets one optional prop for the hint, drawn after the done lines with `s.hint` (`crew-report-done-from`), shown only while the lines are a fill.

## 6. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only)

1. A TS_ job with two areas and four lines (one optional, not chosen): a tick on each of the three kept lines, none on added work; "0 of 3 done"; each area's count.
2. Tick one: the ring fills, "Done by you · today", the bar and the area count move, the line did not open, the page did not jump; reload → still ticked. Tap the line: its detail opens, the tick stays. The tick is at least 44 × 44 and can be tapped at the height of the edge handle.
3. A second onboarded TS_ crew member on the job (made for the check, removed after) sees "Done by {first name} · today", takes it off; the first then sees it off.
4. Every line ticked: the bar and the counts are green; the job's status is unchanged.
5. A TS_ quote in the old format: no ticks, no bar, no counts; the lines still open.
6. The daily report from that job: "What was done" holds the lines the signed-in person ticked today (not the other person's) with the one line under it; typing in a line and then changing the job leaves the typing; with no ticks, one empty line and no extra words; an edit of a saved report is unchanged.
7. Nothing scrolls sideways at either size.
8. Housekeeping: `app/admin/*` and `components/settings/*` untouched; TS_ rows deleted, the TS_ estimate and job restored (no `scope_done`, no `scope_log` left); no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 7. What's new — Draft (never published)

Card title **Tick off the work**. Text: "Your crew can tick each quoted line as done, on the job in their app. Everyone on the job sees who ticked what, and their daily report starts from what they ticked that day."

## 8. Decisions (taken 29 Nov; reversible)

1. **One shared tick per line** for the whole crew on the job, with who and when.
2. **Anyone on the job can take a tick off**; the log keeps both changes.
3. **Added work and old-format quotes are not tickable** in this round.
4. **A line the quote no longer has** keeps its tick in the record and drops out of the counts.
5. **Ticking everything changes nothing else**: no status change, no message.
6. **No owner switch**: ticks are on for every job whose quote can be keyed.
7. **The daily report starts from my own ticks today**, never another person's.

## 9. Test ids

New: `crew-scope-tick`, `crew-scope-done`, `crew-scope-area-done`, `crew-scope-progress`, `crew-scope-tick-error`, `crew-report-done-from`. Unchanged: `crew-job-work`, `crew-scope-area`, `crew-scope-line`, `crew-scope-detail`, `crew-scope-added`, `crew-report-done`.

## 10. Handover to the admin chat (its half)

On the job (`GET /projects/{id}` carries `scope_done` and `scope_log`): a bar, each area's count and "who ticked what, when". The job list's "3 of 8" needs the line total from the quote as well as `scope_done`. An alert "Every line is ticked on {job}" (a new key in `services/admin_alerts.py`). Line ids for added work so it can be ticked too.
