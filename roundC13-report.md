# Round C13 — verdict (29 Nov 2026 UTC, read from `main` at 96da567; the C13 commits are d07e9c2, 361ed03 and 96da567 "Round C13 done")

**ACCEPTED. Nothing blocking.** The diff against eb42e58 is exactly the brief's rule-1 list: `backend/routes/projects.py`, the four key sets in `tests/test_e_crew_scope.py`, new `tests/test_c13_scope_ticks.py`; `components/crew/ScopeBody.tsx`, `app/employee/project/[id].tsx`, `app/employee/daily-report/new.tsx`, `components/crew/ReportForm.tsx`. Nothing under `app/admin/*` or `components/settings/*`; `_crew_scope`, the job-page route, `(tabs)/_layout.tsx` and `EdgeClock.tsx` untouched; no package or env change. The saved prototype matches what was sent (md5 164bb551…).

Read by me from the diff:

- **The payload** (`_scope_ticks`, called from the scope route only): `tickable`, `progress: {done, of}` (no key named `total`), each area `ticked`, each tickable line `done: {by_name, by_me, at, day, today} | null`. The employee id is never sent. `day` and `today` are worked out in the business's time zone. A quote that cannot be keyed, or no quote: `tickable: false`, `progress: null`, no per-line or per-area keys.
- **Which lines can be ticked**: the quote can be keyed, the id is a string matching `[A-Za-z0-9_-]{1,64}`, and it is the first line with that id. Others show without a tick and are not counted.
- **The POST**: the same authorisation as every `mine` route; 409 for a quote that cannot be keyed; 404 for a line that is not tickable today; one `find_one_and_update` guarded by `$exists`, so the first tick stands and a repeat writes neither a tick nor a log row; the log capped at 200 with `$each` / `$slice`; the first name read from the employee record; `updated_at` not touched.
- **The lists**: `scope_log` left out of the two admin list routes and the crew list; the admin's single job keeps both fields.
- **The job page** (`ScopeBody`): the page owns the scope and the component changes it through `onScope`; the tick and the line are sibling pressables in one row (54 px of real width for the tick, `role="checkbox"` with `aria-checked`); a tap shows at once, further taps wait for the answer, a 404 or 409 loads the scope again, any other failure puts the tick back with "No connection. Try again." under the row. A quote that cannot be keyed renders as before.
- **The daily report** (`new.tsx`): filled only for a new report, only while the lines are blank or still the last fill, only for the job it was fetched for; the one line of words shows only while the lines are a fill; the edit path is not touched.
- **Tests**: ten in `test_c13_scope_ticks.py` covering every case in §4 (second person, repeat, unknown and unchosen lines, a strange id, isolation, an admin token refused, the old format, a line removed from the quote, the capped log, the lists, no money key); the four key sets extended.
- **Pictures** (committed, seen): the job with ticks and counts, every line ticked in green with added work unticked, the daily report filled from ticks — as the prototype.

## Open (none blocking)

1. **Web only**: not run on a phone build.
2. **"The page did not jump"** was measured from the top of the page only.
3. **A quote with no `lines` at all** was not put on screen (the code treats it as not keyed).
4. **Someone who has not finished joining** can tick through the route if the owner put them on the job (they cannot reach the screen until they finish).
5. `scope_log` still rides in memory in two internal reads (`projects.py:640`, `:1314` — the dashboard figures and a scheduled job); nothing is sent to anyone.
6. **The owner sees nothing yet**: progress on the job, who ticked what and the "all ticked" alert are the admin chat's (handover item 28).
7. The What's new card "Tick off the work" (draft #47, now 21 cards, unpublished) and "TS_ rows left: 0" are the agent's statements.

---

# The agent's report, verbatim (`memory/reports/roundC13-report.md`)

Round C13 done

Scope tick-off is built: the crew tick each quoted line on the job page, each area and the job show their counts, and a new daily report starts from the lines that person ticked that day. Every verify item passed at 390 × 844 and then 360 × 800 with the testing agent (`test_reports/iteration_c13.json`).

## Verify (§6)

| # | Item | 390 × 844 | 360 × 800 |
|---|---|---|---|
| 1 | Three ticks on the three kept lines, none on added work; "0 of 3 done"; "0 of 2", "0 of 1" | agent-tested, pass | agent-tested, pass |
| 2 | Tick one: ring fills, "Done by you · today", bar and count move, line did not open; reload keeps it; line tap opens the detail; tick 54 × 82, tappable at the edge handle's height | agent-tested, pass | agent-tested, pass |
| 3 | Second TS_ crew member sees "Done by TS_ · today", takes it off; the first sees it off | agent-tested, pass | agent-tested, pass |
| 4 | All ticked: bar and counts green; job status unchanged | agent-tested, pass | agent-tested, pass |
| 5 | Old-format quote: no ticks, no bar, no counts; lines still open | agent-tested, pass | agent-tested, pass |
| 6 | Daily report: only my ticks of today, with the line under them; typing survives a job change; no ticks → one empty line, no extra words; edit of a saved report unchanged | agent-tested, pass | agent-tested, pass |
| 7 | Nothing scrolls sideways | agent-tested, pass | agent-tested, pass |
| 8 | Housekeeping | agent-tested, pass | agent-tested, pass |

The testing agent ran my harness `test_reports/c13_ui.py` (iPhone user agent, touch, demo key set first, dry-run server only) and read it against the spec. Results: `c13_390.json`, `c13_360.json`. No page errors. The harness also checked the "No connection. Try again." line: the tick went back and the line showed under the row.

## Changed files

- `backend/routes/projects.py` — the scope route's decoration, the new POST, `"scope_log": 0` on the three list projections. `_crew_scope` and the job-page route untouched.
- `backend/tests/test_e_crew_scope.py` — the four key sets.
- `backend/tests/test_c13_scope_ticks.py` — new, 10 tests.
- `frontend/components/crew/ScopeBody.tsx`, `frontend/app/employee/project/[id].tsx`, `frontend/app/employee/daily-report/new.tsx`, `frontend/components/crew/ReportForm.tsx`.
- Nothing under `app/admin/*` or `components/settings/*`. Nothing outside the list was needed.

## Tests

Through `backend/scripts/run_tests.sh`, named files only (`test_e_crew_scope.py`, `test_c2_crew_jobs.py`, `test_c7_crew_quote.py`, `test_fixF_part2.py`, `test_c4_crew_daily_report.py`, and after, `test_c13_scope_ticks.py`).

- Before: `29 passed`
- After: `39 passed`

## Other

- **Env changes:** none. No new package.
- **What's new:** Draft card "Tick off the work" added to draft #47 (now 21 cards). Not published.
- **Pictures (390 wide):** `memory/reports/roundC13/job-ticks.png`, `job-all-ticked.png`, `report-from-ticks.png`.
- **TS_ rows:** the second crew member, the saved report and the ticks removed; the TS_ estimate and job put back exactly (no `scope_done`, no `scope_log`); teardown run, 0 TS_ tenants left. Test server stopped.
- **Saved:** this round's message and spec under `memory/specs/crew/`; the prototype (268,750 bytes, md5 matched) over `c1-crew-shell.html`.

## Spec silences, for the owner

1. **Two lines with the same id:** the first is tickable, the second shows without a tick and is not counted.
2. **Before the server answers,** the row already reads "Done by you · today".
3. **The error line** under a row clears on the next tap of that tick. If a 404 or 409 is followed by a failed reload, the tick goes back with no line.
4. **The bar's colour before everything is done** is the app's purple, as in the prototype; the spec names only the green.
5. **Typing in one filled line then changing the job** keeps every line as it stood (the typed one and the other filled ones), and the line of words under them goes as soon as anything is typed.
6. **"The page did not jump"** was measured with the page at the top (scroll 0 before and after). It was not measured from a scrolled position.
7. **The old-format check** used a TS_ quote given a non-empty `lineItems` beside its lines, as the spec's test says. A quote with no `lines` at all was not put on screen.
8. **A crew member who has not finished joining** can tick through the route if they are on the job (the tests use one as the second person).
9. **Two other reads in `projects.py`** that leave out photos and documents (:640, :1241) were not given `scope_log: 0`; the spec names three.
10. **Web only:** checked in a phone-sized browser with touch, not on a native build.
11. **The screen harness is not in git:** `test_reports/` is ignored.
