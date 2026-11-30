import hashlib
R = '/home/user/Claude-code-Paint-Trade-HQ/'
shell = open(R + 'uploads/C14-prototype-UPLOAD-THIS.html', 'rb').read()
SIZE, MD5 = f'{len(shell):,}', hashlib.md5(shell).hexdigest()
spec = open(R + 'c14-job-page-spacing-notes.md', encoding='utf-8').read().replace('{{SIZE}}', SIZE).replace('{{MD5}}', MD5)
header = f'''Round C14 — The job page breathes: more room between the blocks of the crew's job page, top to bottom. Spacing only — no words change, nothing is added or removed, and every other screen keeps its spacing. Save this message as `memory/specs/crew/c14-round-message.md` and the spec below (from "# C14 —" to the end) as `memory/specs/crew/c14-job-page-spacing-notes.md`. The prototype is the `C14-prototype-UPLOAD-THIS.html` Josh uploads ({SIZE} bytes, md5 {MD5}): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

Rules for this round:
1. Touch only: `frontend/app/employee/project/[id].tsx`, `frontend/components/crew/ScopeBody.tsx`, and in `frontend/app/employee/(tabs)/_layout.tsx` the one optional `style` prop on `Sect` (§3) — `ui.sectRow` itself is not changed. Nothing under `app/admin/*`; no backend change; no new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The numbers in §3 are the values to set; the prototype shows the look (its own CSS numbers differ slightly). No words change. No notices, no banners, no pop-ups. The crew app has no AI of any kind.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{{crew id}}` = `1`) before signing in: §4 items 1–7.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. No What's new card this round (§5). Nothing is published.
7. Report at the end, starting with the words **"Round C14 done"**, as `memory/reports/roundC14-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the before and after pictures (committed under `memory/reports/roundC14/`); the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c14-job-page-spacing-notes.md`):

'''
out = header + spec
open(R + 'roundC14-message.md', 'w', encoding='utf-8').write(out)
b = out.encode('utf-8'); print('brief', len(b), 'bytes', hashlib.md5(b).hexdigest(), '| prototype', SIZE, MD5)
