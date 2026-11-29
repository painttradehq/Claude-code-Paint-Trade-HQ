import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
shell = open(R + 'uploads/C13-prototype-UPLOAD-THIS.html', 'rb').read()
SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
spec = open(R + 'c13-tickoff-notes.md', encoding='utf-8').read().replace('{{SIZE}}', SIZE).replace('{{MD5}}', MD5)
header = f'''Round C13 — Scope tick-off: on the job page the crew tick each quoted line as done (one tick per line for the whole crew, with who and when), each area and the job show their counts, and the daily report's "What was done" starts from the lines that person ticked that day. Save this message as `memory/specs/crew/c13-round-message.md` and the spec below (from "# C13 —" to the end) as `memory/specs/crew/c13-tickoff-notes.md`. The prototype is the `C13-prototype-UPLOAD-THIS.html` Josh uploaded ({SIZE} bytes, md5 {MD5}): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

Rules for this round:
1. Touch only: `backend/routes/projects.py` (the scope route's decoration, the new POST, the three list projections), `backend/tests/test_e_crew_scope.py` (the four key sets), new `backend/tests/test_c13_scope_ticks.py`; `frontend/components/crew/ScopeBody.tsx`, `frontend/app/employee/project/[id].tsx`, `frontend/app/employee/daily-report/new.tsx`, `frontend/components/crew/ReportForm.tsx`. Nothing under `app/admin/*` or `components/settings/*`; `_crew_scope` itself, the job-page route, `(tabs)/_layout.tsx` and `components/crew/EdgeClock.tsx` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. Every string is in §3, exact. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{{crew id}}` = `1`) before signing in: §6 items 1–8.
4. Tests only through `backend/scripts/run_tests.sh` with the files named in §4 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** (text in §7). Never publish.
7. Pictures the owner must see go under `memory/reports/roundC13/` and are committed: at 390 wide the job page with ticks, every line ticked, and the daily report filled from ticks.
8. Report at the end, starting with the words **"Round C13 done"**, as `memory/reports/roundC13-report.md`: each verify item (§6) as agent-tested or Unverified at both sizes; the changed files; the test counts before and after; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c13-tickoff-notes.md`):

'''
out = header + spec
open(R + 'roundC13-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
