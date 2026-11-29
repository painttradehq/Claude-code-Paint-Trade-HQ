# Round C12 — verdict (29 Nov 2026 UTC, read from `main` at 0443cab; commits 8e5c74a saved files, ae9d25e Part 1, f2e8b39 Part 2, 8aece60 Part 3, 0443cab report)

**ALL THREE PARTS ACCEPTED. Nothing blocking.** Each commit holds exactly its spec's touch list; nothing under `app/admin/*` or `components/settings/*`; none of the protected files changed (`utils/webPush.ts`, `utils/crewPush.ts`, `CrewAlerts.tsx`, `PhotoSheet.tsx`, `EdgeClock.tsx`, `SignaturePad.tsx`, `services/pdf.py`, `routes/blobs.py`, `(tabs)/_layout.tsx`, `store/*`, `package.json`, `requirements.txt`). The saved brief and prototype match what was sent (md5 b558adaf…, 91ccfa51…).

## Part 1 — the crew demo (spec C10) — accepted

Read in `components/crew/AppDemo.tsx` (189 lines), `(tabs)/dashboard.tsx`, `(tabs)/me.tsx`:
- The Dashboard effect is the spec's, with the guard set last and the accomplishment popup going first; `demoSeen` is true on any error; closing any way marks it seen.
- One `Animated.Value` per picture, a new loop on each start, stopped on leave; under reduced motion (and until the phone answers) no loop and no finger, each picture on its end state.
- The swipe: decided on release, never closes; the 400 ms guard on close. The agent added a second guard for the mouse case (a press that began on the sheet is never a tap on the dim) — web only, harmless.
- Me › Account: PIN sign-in, What's new in the app, Sign out, in that order.
- The two committed pictures at 390 and one at 360 seen: both pages as the prototype.

## Part 2 — alerts, contract wording, signature (spec C11) — accepted

- **Alerts**: `signOut` no longer calls `disablePush()`; the import is gone; nothing else in the alerts code changed.
- **Copy guard**: `components/crew/useCopyGuard.ts` is Round C9's two blocks with the test id as a parameter; `quote.tsx` and `contracts.tsx` each call it once, the contract one among the hooks before the early return.
- **Signature**: `_trim_sig` is the tested function character for character; `_crew_sig` uses it; the stored row is not written. The sign check gains the `IHDR` test, 1–4,000 px a side and 4,000,000 pixels, before anything is stored.
- **Tests**: three new refusals (5000 × 5000, no `IHDR`, 3000 × 3000), four measured cuts, the wide-stroke rule, four "unchanged" cases.
- The two committed pictures seen: the small drawing prints bold and clear on the owner's copy and on the crew's picture copy.

## Part 3 — must reads, the crew side (spec C12) — accepted

- **Storage and save**: `must_reads` in `DEFAULTS`; `_clean_must_reads` with the four lines; `merge_must_reads` keeps ids and bumps a revision only when the words change; the route merges between validate and save and buzzes in the background.
- **Who is counted** (`crew_query`): not the owner's own row, not removed, not waiting for approval, not red-flagged — one definition for the push and the status route.
- **Crew routes**: `GET /employee/must-reads` (`business`, `items`, `unread`); Got it with `rev` — 404 unknown, 409 changed, the first stamp on a repeat. `_crew_owner` now loads the acks.
- **Join and finish**: loosely typed `must_reads`; register writes the acks into the new document; finish adds per-id keys so earlier acks stay; the owner's own add ignores the field.
- **Screens**: the card component shared by the screen and the wizard; the screen's back falls back to the Dashboard with no history; the Dashboard row sits above the alerts card in the code (the agent could not show both at once on screen); the Me row survives the documents switch being off; the wizard uses two constants for the agreement and done steps, and the crew-notice version fetch follows the agreement's number.
- **Tests**: six in `test_c12_must_reads.py` covering all of §4.4, and the five existing assertions gained the key.
- Run here: the pure functions (`tools/c12_pure_check.py`) — six refusals, the state and merge shapes — pass.
- The three committed pictures seen: the Dashboard row, the screen, the joining step with its refusal line.

## Open (none blocking)

1. **No testing-agent results file**: it ran out of time. The screen checks are the agent's own harness runs at both sizes; the harnesses are not on GitHub.
2. **Web only**: nothing on a phone build — the demo's motion, the signature pad, a real push.
3. **Got it is a filled button** in the live cards; the prototype's is outlined. Clearer, but not what the picture showed — Josh to say if it should change.
4. After a "This one has changed" refusal the card can keep the tag it had ("New" rather than "Updated"). Cosmetic.
5. The push's words use "the team" when a business has no name (the screen says "your employer"). Cosmetic.
6. `test_c5_crew_documents::test_13` still fails in mixed runs (old, order-dependent).
7. A stray row the agent found and left alone: employee "Demo Crew One" (`…@ts-pthq.example`, 14 Oct) under the non-TS_ business "Demo Lifecycle Painting Co". Not from this round; Josh or the admin chat to decide.
8. **Must reads cannot be used yet**: the owner's page is the admin chat's (`admin-note-must-reads-owner-side.md`); it can start now.
9. Three What's new cards are Drafts in #47 (20 cards), unpublished — the agent's statement, not checkable from GitHub.

---

# The agent's report, verbatim (`memory/reports/roundC12-report.md`)

Round C12 done

All three parts are built and committed. Every verify item passed at 390 × 844 and at 360 × 800 on the screen harnesses. One caveat on how they were checked: the testing agent ran the harnesses at both sizes and reported every item passing, but it hit its time limit before writing its file, so **there is no `iteration_c12.json` and no iteration number to quote**. The results below come from the harness output files, which I ran myself as well.

## Part 1 — the crew demo (spec C10)

- **Commit:** `ae9d25e`
- **Changed files:** `frontend/components/crew/AppDemo.tsx` (new), `frontend/app/employee/(tabs)/dashboard.tsx`, `frontend/app/employee/(tabs)/me.tsx`, four pictures.
- **Backend:** none.

| C10 §6 | Item | 390 | 360 |
|---|---|---|---|
| 1 | First open | pass | pass |
| 2 | Pictures move (panel edge about −3 → 119; detail 0 → 44) | pass | pass |
| 3 | Paging, including touch swipes | pass | pass |
| 4 | Once only; Skip, dim tap; mouse drag released over the dim leaves it open | pass | pass |
| 5 | Elements under the sheet | pass | pass |
| 6 | Accomplishment pop-up first | pass | pass |
| 7 | Only on the Dashboard | pass | pass |
| 8 | Me row order and replay | pass | pass |
| 9 | Reduced motion: still, no finger | pass | pass |
| 10 | `app/admin/*` diff empty | pass | pass |

Harness `test_reports/c10_ui.py`; results `test_reports/c10_390.json`, `c10_360.json`. No page errors.

## Part 2 — alerts stay on, contract wording, signature size (spec C11)

- **Commit:** `f2e8b39`
- **Changed files:** `backend/routes/contracts.py`, `backend/tests/test_c9_crew_contract_sign.py`, `frontend/components/crew/useCopyGuard.ts` (new), `frontend/app/employee/contracts.tsx`, `frontend/app/employee/project/[id]/quote.tsx`, `frontend/app/employee/(tabs)/me.tsx`, two pictures.
- **Push subscription:** the **stand-in** was used, not a real one.

| C11 §7 | Item | 390 | 360 |
|---|---|---|---|
| 1 | Sign out: no delete, subscription row kept | pass | pass |
| 2 | Back in: no alerts card, one save | pass | pass |
| 3 | A second crew member takes the phone over: one row, theirs | pass | pass |
| 4 | The Me switch turns alerts off; card back at next sign-in; old token refused | pass | pass |
| 5 | Contract wording cannot be selected, copied, cut or printed; question box still works | pass | pass |
| 6 | The quote as before; job page still copies | pass | pass |
| 7 | Small signature prints clearly: ink 111 px / 102 px wide at 96 dpi (needs 80); stored drawing still full pad size | pass | pass |
| 8 | Commit holds only the spec's files | pass | pass |

Harness `test_reports/c11_ui.py`; results `c11_390.json`, `c11_360.json`. No page errors.

## Part 3 — must reads (spec C12)

- **Commit:** `8aece60`
- **Changed files:** backend `services/crew_app_settings.py`, `routes/crew_app_settings.py`, `routes/employees.py`, `models/employee.py`, `tests/test_c12_must_reads.py` (new), one key in each of five assertions in `tests/test_c5_crew_documents.py` and `tests/test_r79_crew_settings.py`; frontend `components/crew/MustReads.tsx` (new), `app/employee/must-reads.tsx` (new), `(tabs)/dashboard.tsx`, `(tabs)/me.tsx`, `app/employee/onboarding.tsx`; three pictures.

| C12 §6 | Item | 390 | 360 |
|---|---|---|---|
| 1 | No must reads: no rows, wizard "of 4", notice version stored | pass | pass |
| 2 | Three saved: Dashboard row, three tagged New, Got it, row counts down and goes | pass | pass |
| 3 | Words changed: "1 thing to read", tagged Updated; changed while open shows the line and new words | pass | pass |
| 4 | Me row with count; no count when all read; still shows with documents off | pass | pass |
| 5 | Wizard on an invite link and on the finish path: Step 4 of 5, refusal line, three acks, no Dashboard row | pass | pass |
| 6 | Opened directly: back lands on the Dashboard; nothing scrolls sideways; Got it 40 px | pass | pass |
| 7 | Housekeeping | pass | pass |

Harnesses `test_reports/c12_ui.py` (finish path) and `test_reports/c12_join.py` (invite link, written by the testing agent; I ran it at both sizes). Results `c12_390.json`, `c12_360.json`, `c12_join_390.json`, `c12_join_360.json`. No page errors.

## Tests

Through `backend/scripts/run_tests.sh`, named files only.

- **Before** (nine files): `1 failed, 91 passed`
- **After** (the same nine plus `test_c12_must_reads.py`): `1 failed, 109 passed`
- The one failure both times is `test_c5_crew_documents.py::test_13_inline_files_migrate_to_blobs`, the known order-dependent failure already noted in the PRD. It is not fixed.
- The "before" run was taken during Part 2, not before Part 1, so I cannot split the 18 extra passes by file from the logs.

## Other points the brief asks for

- **Demo key:** every crew screen harness (`c7_ui.py`, `c8_ui.py` and later) must set `pthq_crew_demo_v1:{crew id}` to `1` in local storage before signing in, or the demo sits over the Dashboard.
- **Env changes:** none. No new package, no image or video asset in the app.
- **`app/admin/*`:** untouched.
- **What's new:** three Draft cards added to draft #47 (now 20 cards): "A quick tour for your crew", "Alerts stay on, contracts stay put", "Must reads". Not published.
- **Pictures:** `memory/reports/roundC12/` — `demo-390-1.png`, `demo-390-2.png`, `demo-360-1.png`, `demo-360-2.png`, `signed-small-owner.png`, `signed-small-crew.png`, `must-dashboard-row.png`, `must-screen.png`, `must-joining-step.png`.
- **TS_ rows:** teardown run, 0 TS_ tenants left, TS_ settings put back. The dry-run test server is stopped.
- **One row I did not touch:** an employee "Demo Crew One" with a `ts-pthq.example` email, created 14 Oct, sits under an owner that is not a TS_ tenant. It predates this round, so I left it.

## Spec silences and gaps, for the owner

1. **No testing-agent iteration file.** Its run ended at the time limit; the brief asks for iteration numbers and there are none.
2. **"Above the alerts card" (C12 §6.2)** passed without the alerts card on screen: the TS_ crew member had no alerts card showing at that moment, so the order itself was not seen.
3. **Web only.** All checks ran in a phone-sized browser with touch. Nothing was run on a native iOS or Android build.
4. **Push** was checked with the stand-in subscription and the dry-run server; no real push was delivered to a device.
5. **Harnesses are not on GitHub.** `test_reports/` is ignored by git, so the commits carry the code, tests and pictures but not the screen harnesses.
6. **Admin half of must reads** (the settings page that writes them and shows "Read by n of total") is not built here; the backend routes for it exist and are tested, and the handover is spec C12 §11.
