import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
spec = open(R + 'c11-alerts-stay-on-notes.md', encoding='utf-8').read()
header = '''Round C11 — Phone alerts stay on after Sign out: today the Sign out button turns this phone's alerts off, so the crew are asked to turn them on again every time. One line in one frontend file. Save this message as `memory/specs/crew/c11-round-message.md` and the spec below (from "# C11 —" to the end) as `memory/specs/crew/c11-alerts-stay-on-notes.md`. No prototype upload this round: no screen changes.

Rules for this round:
1. Touch only `app/employee/(tabs)/me.tsx` (§3). Nothing under `app/admin/*`; `utils/webPush.ts`, `utils/crewPush.ts`, `components/crew/CrewAlerts.tsx` and the backend untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. No new words, no notices, no banners, no pop-up. The crew app has no AI of any kind.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend: §4 items 1–6. `TS_` rows only, deleted at the end; the owner's real tenant read-only; no `pytest` run; no `rm -rf` outside `memory/tmp` and `/tmp`.
4. Create the What's new entry as a **Draft** (text in §5). Never publish.
5. Report at the end, starting with the words **"Round C11 done"**, as `memory/reports/roundC11-alerts-stay-on-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; whether a real push subscription or the stand-in was used; backend changes (none), env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c11-alerts-stay-on-notes.md`):

'''
out = header + spec
open(R + 'roundC11-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print(len(b), 'bytes', hashlib.md5(b).hexdigest())
