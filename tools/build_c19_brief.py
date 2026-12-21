import hashlib, shutil
R = '/home/user/Claude-code-Paint-Trade-HQ/'
UP = R + 'uploads/C19-prototype-UPLOAD-THIS.html'
shutil.copyfile(R + 'c1-crew-shell.html', UP)
shell = open(UP, 'rb').read(); SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
spec = open(R + 'c19-crew-calendar-notes.md', encoding='utf-8').read().replace('{{SIZE}}', SIZE).replace('{{MD5}}', MD5)
assert '{{' not in spec.replace("options={{", "") 
header = f'''Round C19 — The crew's Calendar: a Calendar tab in the place of Jobs, with their projects, team events, birthdays and their own time off; the owner gets an alert and sees it on their calendar. Projects (was Jobs) moves into Operations, Training into Learn. Save this message as `memory/specs/crew/c19-round-message.md` and the spec below (from the line "# C19 — The crew's Calendar" to the end) as `memory/specs/crew/c19-crew-calendar-notes.md`. The prototype is the `C19-prototype-UPLOAD-THIS.html` Josh uploads ({SIZE} bytes, md5 {MD5}): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only what §3, §4 and §5 name, plus this round's own saved brief, spec and prototype under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*`, `components/calendar/*`, `components/settings/*` or `backend/content/legal/*`. No new package, no env change. If something you need is not named, stop and say so in the report rather than widening.
2. The prototype shows the look and the words; where it and the spec differ, the spec wins. No notices, no banners, no pop-ups. The crew app has no AI of any kind. The line numbers are from `main` at 4046ec0; if a line has moved, find it by its text.
3. Every new route reads the crew member and the business from the signed-in token, never from the request. Reply fields are the ones listed, built one by one.
4. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant through the dry-run test server only (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's keys before signing in, except for §6 item 8.
5. `pytest` only through `backend/scripts/run_tests.sh` with the files §5 names; never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov).
6. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS sent.
7. The What's new card (§7) goes in as a **Draft**. Never publish.
8. The pictures go under `memory/reports/roundC19/` and are committed (§6 item 10).
9. Report at the end, starting with the words **"Round C19 done"**, as `memory/reports/roundC19-report.md`: each verify item (§6) as agent-tested or Unverified at both sizes; the test files and their counts; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c19-crew-calendar-notes.md`):

'''
out = header + spec
open(R + 'roundC19-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
