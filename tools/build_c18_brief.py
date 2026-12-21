import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
spec = open(R + 'c18-task-list-off-notes.md', encoding='utf-8').read()
assert '@@' not in spec
TOUCH = "`frontend/components/crew/ScopeBody.tsx` (the areas, tasks, ticks, bar and photo viewer go), `frontend/app/employee/project/[id].tsx` (the call, and one margin), `frontend/app/employee/daily-report/new.tsx` (the fill from ticks goes), `frontend/components/crew/ReportForm.tsx` (the `doneHint` prop and its one line go), `frontend/components/crew/AppDemo.tsx` (the demo's second page goes); plus this round's own saved brief and spec under `memory/specs/crew/`, its report, its pictures and its PRD note"
UNTOUCHED = "the backend (the tick route and the tick fields stay as they are), `app/employee/project/[id]/quote.tsx`, `components/crew/Lightbox.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/me.tsx`, every other crew screen and `backend/content/legal/*`"
header = f'''Round C18 — The task list comes off the crew's job page: no areas with tasks, no ticks, no "n of N done" bar; the daily report no longer starts from ticks; the crew demo loses the page that describes the list. Front end only, five files, nothing added. Save this message as `memory/specs/crew/c18-round-message.md` and the spec below (from "# C18 —" to the end) as `memory/specs/crew/c18-task-list-off-notes.md`. **No file upload comes with this round** — do not wait for one, and leave `memory/specs/crew/c1-crew-shell.html` as it is.

This is a crew round on Josh's word ("take away the 6 the each area with the ticks" … "ok good send it"). It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it. The admin chat's own round took the task process off the owner's screens; this round is the crew's side only and touches none of that round's files.

Rules for this round:
1. Touch only: {TOUCH}. Nothing under `app/admin/*`, `components/project/*` or `components/settings/*`; {UNTOUCHED} untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. §3 is what to build: it only removes, and changes one margin. No new words. Nothing is added to the page in place of the list. No notices, no banners, no pop-ups. The crew app has no AI of any kind. The line numbers are from `main` at b5c09ff; if a line has moved, find it by its text.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{{crew id}}` = `1`) before signing in: §4 items 1–10.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. What's new: §5 — take Round C13's unpublished card out if it is still in the draft, and add this round's card as a **Draft**. Never publish.
7. The pictures the owner must see go under `memory/reports/roundC18/` and are committed (§4 item 9).
8. Report at the end, starting with the words **"Round C18 done"**, as `memory/reports/roundC18-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c18-task-list-off-notes.md`):

'''
out = header + spec
open(R + 'roundC18-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest())
