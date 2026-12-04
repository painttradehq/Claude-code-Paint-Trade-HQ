import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
shell = open(R + 'uploads/C16-prototype-UPLOAD-THIS.html', 'rb').read()
SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
assert MD5 == '1561b67770a87e7cfa9ab0292cdaf139', MD5   # the prototype Round C16 saved — this round uploads nothing
spec = open(R + 'c17-notice-gate-notes.md', encoding='utf-8').read()
assert SIZE in spec and MD5 in spec and '{{' not in spec
TOUCH = ("new `backend/routes/crew_notice.py`; `backend/server.py` (the import line and the `include_router` line); `backend/services/crew_public.py` (one name added to `PRIVATE`); `backend/tests/seed.py` (the one line at `:95`); new `backend/tests/test_c17_notice_gate.py`; "
         "new `frontend/hooks/useNoticeGate.ts`; new `frontend/app/employee/notice-update.tsx`; `frontend/app/employee/_layout.tsx` (the check, the new condition, the `edge` exclusion); plus this round's own saved brief and spec under `memory/specs/crew/`, its report, its picture and its PRD note")
UNTOUCHED = "`routes/employees.py`, `routes/legal.py`, `backend/content/legal/*`, `onboarding.tsx`, `store/authStore.ts`, `components/legal/LegalPage.tsx`, `components/whatsnew/*` and `components/crew/EdgeClock.tsx`"
header = f'''Round C17 — The crew-notice gate: when the Crew notice's version changes, a crew member who agreed to an older one sees one screen the next time they open the app — read, tick, Continue — and their record takes the new version. Save this message as `memory/specs/crew/c17-round-message.md` and the spec below (from "# C17 —" to the end) as `memory/specs/crew/c17-notice-gate-notes.md`. **No file is coming with this message:** the prototype is the one Round C16 saved, `memory/specs/crew/c1-crew-shell.html` ({SIZE} bytes, md5 {MD5}). If that file's size or md5 differ, save this message and the spec, say so, and wait.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round.

Rules for this round:
1. Touch only: {TOUCH}. Nothing under `app/admin/*` or `components/settings/*`; {UNTOUCHED} untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. Every string is in §4, exact. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{{crew id}}` = `1`) before signing in: §6 items 1–10.
4. Tests only through `backend/scripts/run_tests.sh` with the files named in §6 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
5. `TS_` rows only, deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** card in the current draft (text in §7). Never publish.
7. The picture the owner must see goes under `memory/reports/roundC17/` and is committed: the gate at 390 wide.
8. Report at the end, starting with the words **"Round C17 done"**, as `memory/reports/roundC17-report.md`: each verify item (§6) as agent-tested or Unverified at both sizes; the changed files; the test counts before and after; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c17-notice-gate-notes.md`):

'''
out = header + spec
open(R + 'roundC17-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
