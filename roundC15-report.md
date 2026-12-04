# Round C15 — verdict (4 Dec 2026 UTC, read from `main` at 092a700; the C15 commits are 372542e, 4852d89 and f756793 "Round C15 done", 1 Dec)

**ACCEPTED. Nothing blocking.** The round's code diff (b3d0e21 → f756793) is exactly the brief's rule-1 list: `frontend/app/employee/(tabs)/_layout.tsx` (one line), `frontend/components/crew/EdgeClock.tsx` (six lines), `backend/services/crew_push.py` (one line), `backend/tests/test_crew_push_alerts.py` (one line changed, one added). Plus the saved brief (13,745 B, md5 d3194994… — matches what was sent), the spec, the prototype (271,752 B, md5 73536e39… — matches), the report, two pictures and four lines in `memory/PRD.md`. Nothing under `app/admin/*`; `sw.js`, `dashboard.tsx`, `inbox.tsx`, `time-clock.tsx`, `clockStore.ts`, `ClockCard.tsx`, `pay.py` and `employee/_layout.tsx` untouched. The admin chat's later commits (Six small fixes Parts 2–5, 3 Dec) touch none of the C15 files.

Read by me from the diff, against spec v1.1 §3:

- **The address**: `/employee/dashboard?clock=1` for `signin_reminder` and `signout_reminder` in both maps — `notifRoute` (`(tabs)/_layout.tsx:49`) and `_route` (`services/crew_push.py:66`).
- **`EdgeClock.tsx`**: `useGlobalSearchParams<{ clock?: string }>()`; the new effect sits directly after the `reset()` effect, deps `[clock, userId]`: `if (clock !== '1' || !userId) return; openPanel(); const id = setTimeout(() => router.setParams({ clock: undefined } as any), 0); return () => clearTimeout(id);` — word for word the spec. No `router.replace`, no done-once ref, nothing else in the file changed.
- **The test**: `test_05_route_mapping_mirrors_the_app` expects the new address for both reminder types.
- **The picture** (committed, seen — `evidence/c15-round-built-390-from-github.png`): the Dashboard dimmed, the time clock open over it, "Not on the clock", **Sign in** ready. As the prototype.

## Open (none blocking)

1. **A tap on a real phone alert was not tested** — only the address the alert carries. The on-screen taps (Dashboard row, Inbox row) and a fresh load of the address were tested at 390 and 360.
2. **Web only**: the preview, not a phone build.
3. **The live site**: the PRD says the app was deployed to production on 1–2 Dec. Whether that deploy includes this round is not something GitHub shows; real phones get the fix only once a Publish carries it.
4. **Alerts already on a phone** from before the fix keep the old address.
5. Decisions still Josh's to reverse (spec §7): the panel opens by itself; signed out at the tap → sign-in, then the Dashboard with the panel shut.
6. No testing-agent file on GitHub to read (`test_reports/`); the agent's table and the pictures are what could be read.
7. The What's new card ("Reminders open the time clock", draft #47, now 27 cards, unpublished) and "TS_ rows left: 0" are the agent's statements.

---

# The agent's report, verbatim (`memory/reports/roundC15-report.md`)

Round C15 done — a sign-in or sign-out reminder opens the Dashboard with the time clock open.

Spec: `memory/specs/crew/c15-reminder-tap-notes.md`. Message: `memory/specs/crew/c15-round-message.md`. Prototype saved over `memory/specs/crew/c1-crew-shell.html` (271,752 bytes, md5 73536e3974ae714a585c56516309ab7a — matched). Not published.

## Verify items (§5)

Testing agent, iPhone user agent with touch, TS_ Alpha through the dry-run server, the demo's key set first (`test_reports/iteration_c15.json`, harness `test_reports/c15_ui.py`).

| # | Item | 390 × 844 | 360 × 800 |
|---|------|-----------|-----------|
| 1 | Dashboard: tap "Time to sign in" → panel open over the Dashboard, My hours not on screen, row read, no `clock` in the address | agent-tested | agent-tested |
| 2 | Inbox: tap "Don't forget to sign out" → Dashboard with the panel open | agent-tested | agent-tested |
| 3 | Fresh load of `/employee/dashboard?clock=1` signed in → panel open, `clock` gone, a reload does not reopen | agent-tested | agent-tested |
| 4 | Close by ×, the dim, a swipe left → stays shut; Jobs and back → shut; Back never reopens; a second reminder tap opens it again | agent-tested | agent-tested |
| 5 | "Sign in" when signed out, "Sign out" when on the clock; a real sign-in from the panel works | agent-tested | agent-tested |
| 6 | Signed out, load `/employee/dashboard?clock=1` → crew sign-in → Dashboard, panel shut | agent-tested | agent-tested |
| 7 | The alert's address: the two `_route` assertions pass | tested through the runner (not by the agent; no screen size) | same |
| 8 | Operations › My hours still opens My hours; a contract alert, a job alert and a daily-report reply open what they did before, panel shut | agent-tested | agent-tested |
| 9 | Nothing scrolls sideways; picture of case 1 | agent-tested | agent-tested |
| 10 | Housekeeping | checked by me — see below | same |

Unverified: a tap on a real phone alert (item 7 asks only for the address, which is tested; no real alert was sent or tapped).

Item 10: the code diff holds only the four files of §3; nothing under `app/admin/*` or `components/settings/*`; TS_ rows deleted, 0 left (the agent's seeded rows 0, TS_ tenants 0); no bare `pytest`; no `rm -rf`; nothing published.

Picture: `memory/reports/roundC15/dashboard-clock-open-390.png` (also `…-360.png`).

## Changed files

- `frontend/app/employee/(tabs)/_layout.tsx` — the one line in `notifRoute`.
- `frontend/components/crew/EdgeClock.tsx` — reads `clock`, opens the panel, clears the parameter one tick later; the effect sits after the `reset()` effect.
- `backend/services/crew_push.py` — the one line in `_route`.
- `backend/tests/test_crew_push_alerts.py` — the sign-in assertion changed, the sign-out one added.
- This round's own: the message, the spec, the prototype, this report, the pictures, `test_reports/c15_ui.py`, `test_reports/iteration_c15.json`.

## Tests

`backend/scripts/run_tests.sh tests/test_crew_push_alerts.py` (on port 8017 — the preview's nginx holds the runner's default 8011).

- Before: `11 passed`
- After: `11 passed` (the same 11 tests; two assertions differ)

## Other

- Env changes: none. New packages: none.
- What's new: Draft card "Reminders open the time clock" added to draft #47 (now 27 cards), in the shape of the cards already there. Not published.
- The frontend service was restarted once by the testing agent: the running bundle had not picked up the `notifRoute` change.
- The "Six small fixes" round was not touched: Part 1 done, Parts 2–5 waiting for the admin chat's word.

## Spec silences (for the owner)

1. The card's `crew` flag is not stated; it is off, as on the other crew-round cards in this draft ("Must reads", "Tick off the work"). The draft's audience was left as it is.
2. The runner's port is not stated; 8017 was used because 8011 is taken in this pod.
3. The harness and the agent's report under `test_reports/` are not on the rule 1 list; they are kept, as in earlier crew rounds.
4. The picture's file name is not given; a 360-wide picture was saved beside the 390 one.
5. An alert tapped while the app is already open on the Dashboard with the panel shut: `sw.js` navigates to the same address with `clock=1`, so it should open the same way; not tested with a real alert.
6. If the demo, an accomplishment or What's new shows on arrival (§4.9), it sits above the panel; this was not exercised (the demo's key was set, no accomplishment seeded).
