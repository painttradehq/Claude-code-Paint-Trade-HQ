import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
shell = open(R + 'uploads/C15-prototype-UPLOAD-THIS.html', 'rb').read()
SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
assert MD5 == '73536e3974ae714a585c56516309ab7a', MD5   # the file Josh was given on 1 Dec — it must not change
spec = open(R + 'c15-reminder-tap-notes.md', encoding='utf-8').read().replace('{{SIZE}}', SIZE).replace('{{MD5}}', MD5)
assert '{{SIZE}}' not in spec and '{{MD5}}' not in spec
TOUCH = "`frontend/app/employee/(tabs)/_layout.tsx` (the one line in `notifRoute`), `frontend/components/crew/EdgeClock.tsx` (read the parameter, open, clear — §3), `backend/services/crew_push.py` (the one line in `_route`), `backend/tests/test_crew_push_alerts.py` (the address assertions); plus this round's own saved brief, spec and prototype under `memory/specs/crew/`, its report and its picture"
UNTOUCHED = "`frontend/public/sw.js`, `(tabs)/dashboard.tsx`, `(tabs)/inbox.tsx`, `time-clock.tsx`, `store/clockStore.ts`, `components/crew/ClockCard.tsx`, `services/pay.py` and `employee/_layout.tsx`"
header = f'''Round C15 — A sign-in or sign-out reminder opens the time clock: a tap on "Time to sign in" or "Don't forget to sign out" (the phone's alert, the Inbox row, the Dashboard's unread row) opens the Dashboard with the time clock already open, instead of My hours. Save this message as `memory/specs/crew/c15-round-message.md` and the spec below (from "# C15 —" to the end) as `memory/specs/crew/c15-reminder-tap-notes.md`. The prototype is the `C15-prototype-UPLOAD-THIS.html` Josh uploads ({SIZE} bytes, md5 {MD5}): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word, separate from the admin chat's "Six small fixes" round. It is not the word to start that round's Part 2: do not start, continue or change any part of that round here. After the C15 report, that round is exactly where it was, waiting for the admin chat.

Rules for this round:
1. Touch only: {TOUCH}. Nothing under `app/admin/*` or `components/settings/*`; {UNTOUCHED} untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. No words change anywhere. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{{crew id}}` = `1`) before signing in: §5 items 1–10.
4. Tests only through `backend/scripts/run_tests.sh` with the file named in §5 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** card in the current draft (text in §6). Never publish.
7. The picture the owner must see goes under `memory/reports/roundC15/` and is committed: at 390 wide, the Dashboard with the time clock open after a tap on "Time to sign in".
8. Report at the end, starting with the words **"Round C15 done"**, as `memory/reports/roundC15-report.md`: each verify item (§5) as agent-tested or Unverified at both sizes; the changed files; the test counts before and after; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c15-reminder-tap-notes.md`):

'''
out = header + spec
open(R + 'roundC15-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
