import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
spec = open(R + 'c21-notice-gate-notes.md', encoding='utf-8').read()
header = '''Round C21 — The crew-notice gate, and one heading on the project page. (A) When the Crew notice's version changes, a crew member who agreed to an older one sees one screen the next time they open the app — read, tick, Continue — and their record takes the new version. (B) On the crew's project page "Open the quote" moves above Added work. Save this message as `memory/specs/crew/c21-round-message.md` and the spec below (from the line "# C21 — The crew-notice gate" to the end) as `memory/specs/crew/c21-notice-gate-notes.md`. **No file upload comes with this round**: the gate's look is in the prototype Round C19 saved; leave `memory/specs/crew/c1-crew-shell.html` as it is.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round, or crew Round C20, is in progress or waiting, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: new `backend/routes/crew_notice.py`; `backend/server.py` (the import line and the `include_router` line); `backend/services/crew_public.py` (one name added to `PRIVATE`); `backend/tests/seed.py` (the one line at `:95`); new `backend/tests/test_c21_notice_gate.py`; new `frontend/hooks/useNoticeGate.ts`; new `frontend/app/employee/notice-update.tsx`; `frontend/app/employee/_layout.tsx` (the check, the new condition, the `edge` exclusion); `frontend/components/crew/ScopeBody.tsx` and `frontend/app/employee/project/[id].tsx` (§5 only); plus this round's own saved brief and spec under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*` or `components/settings/*`; the notice's own text (`backend/content/legal/*`) is not changed. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. Every new string is in §4, exact. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins. If a line number has moved, find it by its text.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend: §7 items 1–11.
4. Tests only through `backend/scripts/run_tests.sh` with the files named in §7 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
5. `TS_` rows only, deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS.
6. Create the What's new entry as a **Draft** card in the current draft (text in §8). Never publish.
7. Report at the end, starting with the words **"Round C21 done"**, as `memory/reports/roundC21-report.md`: each verify item (§7) as agent-tested or Unverified at both sizes; the changed files; the test counts; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c21-notice-gate-notes.md`):

'''
out = header + spec
open(R + 'roundC21-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest())
