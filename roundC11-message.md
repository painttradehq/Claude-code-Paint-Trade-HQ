Round C11 — Phone alerts stay on after Sign out: today the Sign out button turns this phone's alerts off, so the crew are asked to turn them on again every time. One line in one frontend file. Save this message as `memory/specs/crew/c11-round-message.md` and the spec below (from "# C11 —" to the end) as `memory/specs/crew/c11-alerts-stay-on-notes.md`. No prototype upload this round: no screen changes.

Rules for this round:
1. Touch only `app/employee/(tabs)/me.tsx` (§3). Nothing under `app/admin/*`; `utils/webPush.ts`, `utils/crewPush.ts`, `components/crew/CrewAlerts.tsx` and the backend untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. No new words, no notices, no banners, no pop-up. The crew app has no AI of any kind.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend: §4 items 1–6. `TS_` rows only, deleted at the end; the owner's real tenant read-only; no `pytest` run; no `rm -rf` outside `memory/tmp` and `/tmp`.
4. Create the What's new entry as a **Draft** (text in §5). Never publish.
5. Report at the end, starting with the words **"Round C11 done"**, as `memory/reports/roundC11-alerts-stay-on-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; whether a real push subscription or the stand-in was used; backend changes (none), env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c11-alerts-stay-on-notes.md`):

# C11 — Phone alerts stay on after Sign out (spec v1, 29 Nov 2026)

No screen changes, so no prototype change: the prototype's Sign out already leaves the alerts as they were. Live facts read from `main` at e009140; Round C10 edits `(tabs)/me.tsx` (a row, a state, a mount), so re-read the file before building and find the lines by their content.

## 1. What is wrong (Josh, 29 Nov)

"The crew app asks to get the notification every time after signing out. The notification should stay on all the time unless the user deletes the app or deletes the account."

## 2. Live facts

- `frontend/app/employee/(tabs)/me.tsx:35`: `const signOut = async () => { try { await disablePush(); await forgetPinDevice(); await logout(); } finally { router.replace('/employee/login'); } };` — the import is :12 (`import { disablePush } from '../../../utils/crewPush';`), used nowhere else in the file.
- `utils/webPush.ts:71–78` `disablePush`: deletes this phone's row on the server (`DELETE /employee/push/subscriptions`) **and** calls `sub.unsubscribe()` in the browser. So every Sign out turns this phone's alerts off; at the next sign-in the Dashboard shows "Get buzzed for new jobs" again. A crew member who once closed that card with the × gets no card — their alerts are off and nothing says so.
- The other ways a session ends (`utils/api.ts:151`, an expired token) do not touch the alerts; only the Sign out button does.
- `components/crew/CrewAlerts.tsx:21`: on mount `useCrewPush` reads this phone's subscription, then `syncPush()` saves it again under whoever is signed in. The Dashboard (the card) and Me (the switch) both mount it; both are unmounted by Sign out (`router.replace('/employee/login')`, a sibling of `(tabs)` in the Stack) and mounted again by the next sign-in.
- Backend, unchanged by this round: `POST /employee/push/subscriptions` (`routes/crew_push.py:39–52`) first deletes that endpoint's rows for anyone else — "a phone belongs to one crew member"; `push_for_notification` (`services/crew_push.py:125–137`) sends nothing to a removed crew member (`deleted`); a dead endpoint (404/410 — the app was removed from the phone) is deleted on the next send (:105–107).
- The Me switch (`crew-me-alerts-switch`) calls the hook's `turnOff`, which keeps using `disablePush`.

## 3. The change (frontend, one file)

`app/employee/(tabs)/me.tsx`: `signOut` no longer calls `disablePush()` — `try { await forgetPinDevice(); await logout(); } finally { router.replace('/employee/login'); }` — and the unused import goes. Nothing else: no string, no style, no test id, no backend change, `utils/webPush.ts`, `utils/crewPush.ts` and `components/crew/CrewAlerts.tsx` untouched.

What follows from it, with no further code:
- Alerts on this phone stay on through Sign out and sign-in. No card, no tap.
- While signed out, the phone still receives that crew member's alerts.
- If someone else signs in on the phone, the alerts become theirs at once (the sync on the Dashboard's mount) and the first person's stop on this phone.
- Alerts end only by: the Me switch; removing the app from the phone or blocking it in the phone's settings; the owner removing the crew member.

## 4. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the owner's tenant read-only)

A test browser cannot always make a real push subscription. Where it cannot, stand one in before the app loads (an init script): `Notification.permission` → `'granted'`, and `navigator.serviceWorker.getRegistration` → an object whose `pushManager.getSubscription()` resolves to `{ endpoint: 'https://ts-c11.invalid/push/<random>', toJSON() → { endpoint, keys: { p256dh: 'ts', auth: 'ts' } }, unsubscribe: <a counter> }`. Say in the report which was used.

1. **Sign out leaves the alerts**: TS_ crew A signed in, alerts on (the Dashboard has no `crew-alerts-card`; the Me switch is on) → Me › Sign out → the login screen. During it: no `DELETE /api/employee/push/subscriptions` request; `unsubscribe` not called; the TS_ row for that endpoint is still in `push_subscriptions` under A.
2. **Back in, nothing to do**: A signs in again → the Dashboard has no `crew-alerts-card`; the Me switch is on; one `POST /api/employee/push/subscriptions` went out (the sync).
3. **The next person takes over**: A signs out, TS_ crew B (same business; a second TS_ crew member made for the check) signs in on the same browser → a `POST /api/employee/push/subscriptions` with B's token; the endpoint now has exactly one row, B's.
4. **The switch still turns them off**: B turns the Me switch off → a `DELETE /api/employee/push/subscriptions`, `unsubscribe` called once, no row left for the endpoint; the Dashboard shows the card again (unless dismissed on this phone).
5. **PIN and session as before**: after Sign out the PIN device is forgotten and the old token is refused (`POST /employees/logout` went out), as today.
6. **Housekeeping**: only `app/employee/(tabs)/me.tsx` in the diff; `app/admin/*` and the backend untouched; no `pytest` run; TS_ rows (the two crew members' subscriptions and the second crew member) deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 5. What's new — Draft (never published)

Card title **Alerts stay on**. Text: "Phone alerts now stay on when a crew member signs out and back in. They turn off only from Me › Phone alerts, or when the app is removed from the phone."

## 6. Decisions (taken 29 Nov on Josh's message; reversible)

1. **The phone keeps buzzing while signed out** — "stay on all the time". Alternative: quiet while signed out and back on by itself at the next sign-in.
2. **The Me switch stays** as the one way to turn alerts off inside the app; without it a crew member's only way is to block the app in the phone's settings, which the app cannot undo.
3. **A phone belongs to whoever signed in last** (already the server's rule).
4. **No clean-up of a removed crew member's rows**: nothing is sent to them already. Admin chat's file if wanted.

## 7. Test ids

None new. Used: `crew-alerts-card`, `crew-me-alerts`, `crew-me-alerts-switch`, `crew-me-signout`.
