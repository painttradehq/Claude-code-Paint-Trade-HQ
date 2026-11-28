import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
spec = open(R + 'c11-alerts-stay-on-notes.md', encoding='utf-8').read()
header = '''Round C11 — Three small things for the crew: (A) phone alerts stay on after Sign out — today the Sign out button turns them off, so the crew are asked to turn them on again every time; (B) the contract wording on the crew's own screen cannot be copied, as the quote cannot; (C) a drawn signature prints at full size on the signed contract. Save this message as `memory/specs/crew/c11-round-message.md` and the spec below (from "# C11 —" to the end) as `memory/specs/crew/c11-alerts-stay-on-notes.md`. No prototype upload this round: no screen changes.

Rules for this round:
1. Touch only: `app/employee/(tabs)/me.tsx` (§3); new `components/crew/useCopyGuard.ts`, `app/employee/contracts.tsx`, `app/employee/project/[id]/quote.tsx` (§4); `backend/routes/contracts.py` and `backend/tests/test_c9_crew_contract_sign.py` (§5, §6). Nothing under `app/admin/*`; `utils/webPush.ts`, `utils/crewPush.ts`, `components/crew/CrewAlerts.tsx`, `components/crew/SignaturePad.tsx`, `services/pdf.py` and `routes/blobs.py` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. No new words on any screen, no notices, no banners, no pop-up. The crew app has no AI of any kind.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend: §7 items 1–8. `TS_` rows only, deleted at the end; the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
4. Tests only through `backend/scripts/run_tests.sh` with the five files in §6 — never a bare `pytest` (a bare `pytest --collect-only` seeds against the preview backend — PRD, 28 Nov), no full-suite run.
5. Create the What's new entry as a **Draft** (text in §8). Never publish.
6. Report at the end, starting with the words **"Round C11 done"**, as `memory/reports/roundC11-alerts-contract-report.md`: each verify item (§7) as agent-tested or Unverified at both sizes; whether a real push subscription or the stand-in was used; the two pictures of §7.7 (committed paths); the test counts before and after; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c11-alerts-stay-on-notes.md`):

'''
out = header + spec
open(R + 'roundC11-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print(len(b), 'bytes', hashlib.md5(b).hexdigest())
