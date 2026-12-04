import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
shell = open(R + 'uploads/C16-prototype-UPLOAD-THIS.html', 'rb').read()
SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
assert MD5 == '1561b67770a87e7cfa9ab0292cdaf139', MD5   # the prototype as shown to Josh on 4 Dec — it must not change
spec = open(R + 'c16-small-fixes-notes.md', encoding='utf-8').read().replace('{{SIZE}}', SIZE).replace('{{MD5}}', MD5)
assert '{{SIZE}}' not in spec and '{{MD5}}' not in spec
TOUCH = "`frontend/components/crew/MustReads.tsx` (the Got it button's look), `frontend/app/employee/(tabs)/_layout.tsx` (`jobSub` only), `frontend/app/employee/project/[id].tsx` (one number), `frontend/components/crew/ScopeBody.tsx` (three numbers), `frontend/app/employee/profile.tsx` (the Emergency contact box goes), `frontend/app/employee/daily-report/new.tsx` (one line: the job row uses `jobSub`); plus this round's own saved brief, spec and prototype under `memory/specs/crew/`, its report, its pictures and its PRD note"
UNTOUCHED = "the backend, `strike-system.tsx`, `onboarding.tsx`, `must-reads.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/jobs.tsx`, `components/crew/JobPicker.tsx`, `components/crew/ReportForm.tsx`, `components/crew/AppDemo.tsx` and `backend/content/legal/*`"
header = f'''Round C16 — Four small fixes on the crew app: Got it on Must reads becomes an outline button; the line under a job's name stops repeating the address; the job page gets more room in three places; the crew's Profile loses its Emergency contact box. Save this message as `memory/specs/crew/c16-round-message.md` and the spec below (from "# C16 —" to the end) as `memory/specs/crew/c16-small-fixes-notes.md`. The prototype is the `C16-prototype-UPLOAD-THIS.html` Josh uploads ({SIZE} bytes, md5 {MD5}): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: {TOUCH}. Nothing under `app/admin/*` or `components/settings/*`; {UNTOUCHED} untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The numbers and the rule in §3 are what to build; the prototype shows the look (its own CSS numbers differ slightly). No words change apart from the one box going. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{{crew id}}` = `1`) before signing in: §4 items 1–8.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** card in the current draft (text in §5). Never publish.
7. The pictures the owner must see go under `memory/reports/roundC16/` and are committed (§4 item 7).
8. Report at the end, starting with the words **"Round C16 done"**, as `memory/reports/roundC16-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c16-small-fixes-notes.md`):

'''
out = header + spec
open(R + 'roundC16-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
