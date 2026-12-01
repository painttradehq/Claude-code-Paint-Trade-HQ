# C15 — A sign-in or sign-out reminder opens the time clock (spec v1.1, 1 Dec 2026)

Josh, 1 Dec: "when receiving notification to sign in and out by clicking on it it opens into the 'my hours' inside the operation, it needs to open into dashboard because the sign in and out is inside the dashboard." Prototype `c1-crew-shell.html` ({{SIZE}} bytes, md5 {{MD5}}) at 390 × 844, then 360 × 800: `?screen=app&tab=today&remind=in` (tap the first unread row), `?screen=app&tab=inbox&remind=out&state=in` (tap the first row), `?screen=app&tab=ops&clock=1` (the phone's alert was tapped). Live facts read from `main` at a2e99d2 and checked by a second reader.

## 1. What this round builds

A tap on **"Time to sign in"** or **"Don't forget to sign out"** — on the phone's alert, in the Inbox, or in the Dashboard's unread list — opens the **Dashboard with the time clock already slid open**, Sign in or Sign out ready. Today all three open **My hours**, a page with no sign-in or sign-out on it. Nothing else changes: My hours stays where it is under Operations, the reminders' words, times and switches stay, every other alert opens what it opens today.

## 2. Live facts (main at a2e99d2)

- **The wrong address, in two mirrored places:** `frontend/app/employee/(tabs)/_layout.tsx:49` — `notifRoute` sends `signin_reminder` and `signout_reminder` to `/employee/time-clock` (used by the Inbox row, `(tabs)/inbox.tsx:24`, and the Dashboard's unread row, `(tabs)/dashboard.tsx:69`); `backend/services/crew_push.py:65–66` — `_route` does the same for the phone's alert (`push_for_notification` → `_route(doc)` → the alert's `url`).
- `frontend/app/employee/time-clock.tsx` is **My hours** (its own comment, line 11: "No sign-in or sign-out here"); it is reached from `(tabs)/operations.tsx:28`.
- **Where sign-in lives since Round C7:** `frontend/components/crew/EdgeClock.tsx` — the panel on the left edge, mounted once in `frontend/app/employee/_layout.tsx:47` (`{edge && <EdgeClock />}`, outside the `<Stack>`), opened by `useClockStore().openPanel()` (`frontend/store/clockStore.ts`). Its first effect (`EdgeClock.tsx:36`) runs `reset()` — which sets `panelOpen: false` — whenever the signed-in user changes, including on mount.
- **The phone's alert:** `frontend/public/sw.js:51–59` — a tap focuses an open window of the app and navigates it to the alert's `url` (where the browser supports `navigate`), or opens a new one at that `url`. Web push only: nothing native handles a tap. Unchanged by this round.
- **The reminders themselves:** `backend/services/pay.py` `_write` stores the row with `notification_type` and no `link`, so rows already in an Inbox follow `notifRoute` as soon as it changes.
- **Signed out at the tap:** the guard in `employee/_layout.tsx:33` sends to `/employee/login` with `next: pathname` — the path only, no query.
- **The one test that pins the address:** `backend/tests/test_crew_push_alerts.py:128` (`test_05_route_mapping_mirrors_the_app`).

## 3. The change

**The address** — the same string in both places: `/employee/dashboard?clock=1`.
- `(tabs)/_layout.tsx:49`: `return '/employee/dashboard?clock=1';`
- `services/crew_push.py:66`: `return "/employee/dashboard?clock=1"`

**`components/crew/EdgeClock.tsx`** — the panel opens itself when the address carries `clock=1`, once:
- Read the parameter with `useGlobalSearchParams<{ clock?: string }>()` (the panel sits outside the `<Stack>`, so a local read would not see it).
- A new effect, **declared after the `reset()` effect at line 36** (on a fresh load both run in the same pass; in this order the reset comes first and the panel stays open), with deps `[clock, userId]`: when `clock === '1'` and there is a signed-in user, call `openPanel()` and then take the parameter off the address **one tick later**:
  `openPanel(); const id = setTimeout(() => router.setParams({ clock: undefined } as any), 0); return () => clearTimeout(id);`
  The wait matters: on a fresh load this effect runs before the navigators have registered, and an immediate `setParams` lands on the root route and leaves `?clock=1` in the address (the panel would then reopen on a reload and a later reminder tap would not open it). Do **not** use `router.replace` here (from this effect it replaces the root and remounts the panel), and do not add a "done once" ref — removing the parameter is what makes it once.
- With the parameter gone, a refresh, Back, or coming back to the Dashboard does not open the panel again, and the next reminder tap opens it again.
- Nothing else in the file: the handle, the swipes, the sheet and `ClockCard` are untouched. The Dashboard does not read the parameter (an effect there would run before the panel's `reset()` and lose).

**`backend/tests/test_crew_push_alerts.py`** — line 128 expects the new address; add the same line for `signout_reminder`.

Not touched: `public/sw.js`, `(tabs)/dashboard.tsx`, `(tabs)/inbox.tsx`, `time-clock.tsx`, `(tabs)/operations.tsx`, `store/clockStore.ts`, `components/crew/ClockCard.tsx`, `services/pay.py`, `employee/_layout.tsx`, anything under `app/admin/*`.

## 4. Behaviour, case by case

1. **Dashboard, unread list, a reminder row tapped:** the row is marked read (as today), the time clock slides open over the Dashboard.
2. **Inbox, a reminder row tapped:** the Dashboard comes to the front with the time clock open.
3. **The phone's alert tapped, signed in:** the app opens on the Dashboard with the time clock open (app already open or not).
4. **The panel shows the state as it is:** signed out → "Sign in"; already on the clock → "Sign out". An old reminder tapped later still opens it.
5. **After it has opened once** the address is `/employee/dashboard` with no `clock`; closing the panel, a refresh, Back, or another tab and back do not reopen it.
6. **Signed out at the tap** (or a session that has ended): the crew sign-in (PIN pad or password; on a phone with no PIN yet, the set-a-PIN screen after it), then the Dashboard — the panel is not opened for them (the guard carries the path only). See decision 2.
7. **Alerts already delivered** before this round keep their old address; only new ones change.
8. **My hours** opens from Operations exactly as today.
9. **Things that already sit above the panel still do** if they happen to show on arrival: the accomplishment pop-up, the crew demo (once per phone) and the What's new pop-up. Closing them leaves the panel open underneath. Nothing is changed for them.

## 5. Tests and verify

**Backend:** `backend/tests/test_crew_push_alerts.py` only, through `backend/scripts/run_tests.sh` with that file named. Counts before and after from the runner's own summary line.

**Testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only.** Seed one unread `signin_reminder` row and one unread `signout_reminder` row for the TS_ crew member (the words as `services/pay.py` writes them), with the owner's Inbox switch on and no unread accomplishment. The Dashboard's list shows the three newest unread, so make the reminder the newest. `crew-notif-row` is used on both screens: look for it inside `crew-today-notifs` on the Dashboard and inside `crew-pane-inbox` in the Inbox.

1. Dashboard: tap "Time to sign in" in the unread list → `crew-edge-panel` is visible over the Dashboard (`crew-pane-dashboard`), `crew-hours` is not on screen, the row is read, and the address has no `clock`.
2. Inbox: tap "Don't forget to sign out" → the Dashboard with `crew-edge-panel` visible.
3. A fresh load of `/employee/dashboard?clock=1` while signed in → the Dashboard with the panel open; the address ends without `clock`; a reload does not open the panel again.
4. Close the panel (×, the dim, a swipe left): it stays shut; go to Jobs and back to Dashboard: still shut; browser Back goes where it went before and never reopens the panel. Then tap a second reminder row: the panel opens again.
5. The panel shows "Sign in" when signed out and "Sign out" when on the clock; a real sign-in from it works as before (dry-run server).
6. Signed out, load `/employee/dashboard?clock=1` → the crew sign-in; after signing in → the Dashboard (panel shut is accepted).
7. The alert's address: the two `_route` assertions in `test_crew_push_alerts.py` pass — `_route` is what gives the phone's alert its `url` (`push_for_notification`). A row seeded straight into the database sends no alert, so nothing more is asked here; if you also check a real alert, do it the way `test_c12_must_reads.py` reads `push_log` (`payload.url`).
8. Operations › My hours still opens My hours. A contract alert, a job alert and a daily-report reply still open what they opened before.
9. Nothing scrolls sideways at either size. A picture of case 1 after the tap at 390 wide, committed under `memory/reports/roundC15/`.
10. Housekeeping: only the files of §3 in the diff; `app/admin/*` untouched; TS_ rows deleted, 0 left; no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 6. What's new — Draft (never published)

One card added to the current draft (#47 at a2e99d2), in the same shape as the cards already in it. Card title **Reminders open the time clock**. Text: "When a crew member taps a sign-in or sign-out reminder, their app now opens on the Dashboard with the time clock ready. Before, it opened My hours."

## 7. Decisions (taken 1 Dec; reversible)

1. **The time clock opens by itself after the tap.** Josh asked for the Dashboard; the sign-in and sign-out sit in the panel on the Dashboard's left edge, so the tap finishes there. Alternative: the Dashboard only (the address without `?clock=1`, and no change to `EdgeClock.tsx`).
2. **Signed out at the tap: sign-in, then the Dashboard, panel shut.** Alternative: carry the parameter through the sign-in (one more line in `employee/_layout.tsx`).
3. **The reminder row keeps its bell icon and its words.**
4. **No check of whether the reminder is still current** — the panel always shows the real state.

## 8. Test ids

None new. Used: `crew-pane-dashboard`, `crew-notif-row`, `crew-today-notifs`, `crew-pane-inbox`, `crew-edge-panel`, `crew-edge-sheet`, `crew-edge-close`, `crew-edge-scrim`, `crew-edge-handle`, `crew-today-clock-btn`, `crew-hours`, `crew-ops-hours`.
