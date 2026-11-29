"""Round C12 brief = header + the three specs (C10 demo, C11 alerts/contract/signature, C12 must reads), with the prototype's size and md5 filled in."""
import hashlib, re
R = '/home/user/Claude-code-Paint-Trade-HQ/'
shell = open(R + 'c1-crew-shell.html', 'rb').read()
SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
def spec(name):
    s = open(R + name, encoding='utf-8').read()
    return s.replace('{{SIZE}}', SIZE).replace('{{MD5}}', MD5)
c10, c11, c12 = spec('c10-crew-demo-notes.md'), spec('c11-alerts-stay-on-notes.md'), spec('c12-must-reads-notes.md')
for s in (c10, c11, c12):
    assert '{{SIZE}}' not in s and '{{MD5}}' not in s
header = f'''Round C12 — one round for the crew app, in three parts. **It replaces the Round C10 message of 28 Nov** (saved under `memory/specs/crew/`, nothing built): stop waiting for the 260,072-byte prototype; the demo is Part 1 here, with this round's prototype.

- **Part 1 (spec C10): the crew demo** — once after the update, two small moving pictures show where the time clock went and how to see the whole job line by line; replayable from Me.
- **Part 2 (spec C11): three small things** — phone alerts stay on after Sign out; the contract wording on the crew's own screen cannot be copied; a drawn signature prints at full size on the signed contract.
- **Part 3 (spec C12): must reads** — the owner's short rules; every crew member taps Got it on each, when joining and whenever one changes. (The owner's page is the admin chat's; this round builds the storage, the routes and the crew screens.)

Save this file as `memory/specs/crew/c12-round-message.md` and the three specs below as `memory/specs/crew/c10-crew-demo-notes.md` (over the saved one), `c11-alerts-stay-on-notes.md` and `c12-must-reads-notes.md` (each runs from its "# C1x —" line to the next spec's title or the end). The prototype is the `C12-prototype-UPLOAD-THIS.html` uploaded with this brief ({SIZE} bytes, md5 {MD5}): save it over `memory/specs/crew/c1-crew-shell.html`. If it has not arrived when you read this, or its size or md5 differ, save this brief and the specs and wait for it; do not build from an older shell.

Rules for this round:
1. **Order and commits**: Part 1, then Part 2, then Part 3; at least one commit per part (its code and its tests together), the part named in the commit message. Each part touches only the files its own spec lists (C10: its opening paragraph and §4; C11: §3–§6; C12: §10). Later parts edit files an earlier part edited (`app/employee/(tabs)/me.tsx`, `(tabs)/dashboard.tsx`): find the lines by their content, not by the line numbers in the specs. If something you need is not on a part's list, stop and say so in the report rather than widening.
2. **Never**: anything under `app/admin/*`; a new package; an env change; an image or video file; a notice, banner or pop-up the specs do not name. The crew app has no AI of any kind. Every string is in the specs, exact.
3. **If the round cannot be finished in one go**, finish the part in hand and stop there: never leave a part half-built. The report says which parts are done.
4. **Screen checks**: testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend. The lists: C10 §6 (1–10), C11 §7 (1–8), C12 §6 (1–7). Once Part 1 is built, every other screen check sets the demo's key before signing in (C10 §6.10), or the demo sits over the Dashboard.
5. **Tests** only through `backend/scripts/run_tests.sh` with named files — never a bare `pytest` (a bare `pytest --collect-only` seeds against the preview backend — PRD, 28 Nov) and no full-suite run. Before and after: the five contract files of C11 §6, `tests/test_r79_crew_settings.py`, `tests/test_admin_crew_settings_effect.py`, `tests/test_c5_crew_documents.py`, `tests/test_c8_crew_invites.py`, and the new `tests/test_c12_must_reads.py`. Counts from the runner's own summary line.
6. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; settings you change on the TS_ business put back; no `rm -rf` outside `memory/tmp` and `/tmp`.
7. **What's new**: three **Draft** cards (C10 §7, C11 §8, C12 §7). Never publish.
8. **Pictures the owner must see** go under `memory/reports/roundC12/` and are committed (`test_reports/` is not on GitHub): the demo's two pages, the two signed-contract pictures of C11 §7.7, and at 390 wide the must-reads Dashboard row, screen and joining step.
9. **Report** at the end, starting with the words **"Round C12 done"**, as `memory/reports/roundC12-report.md`: per part — its commits, its changed files, each verify item as agent-tested or Unverified at both sizes with the testing-agent iteration numbers; the test counts before and after; whether a real push subscription or the stand-in was used (C11 §7); the demo key other harnesses must set; env changes (none); then one "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Where a prototype and a spec differ, the spec wins.

=====================================================================
SPEC 1 OF 3 — save as `memory/specs/crew/c10-crew-demo-notes.md`
=====================================================================

'''
mid2 = '''
=====================================================================
SPEC 2 OF 3 — save as `memory/specs/crew/c11-alerts-stay-on-notes.md`
=====================================================================

'''
mid3 = '''
=====================================================================
SPEC 3 OF 3 — save as `memory/specs/crew/c12-must-reads-notes.md`
=====================================================================

'''
out = header + c10.rstrip('\n') + '\n' + mid2 + c11.rstrip('\n') + '\n' + mid3 + c12.rstrip('\n') + '\n'
open(R + 'roundC12-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8')
print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
