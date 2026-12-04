# C17 — The crew-notice gate: crew see a changed notice once and tick again (spec v1, 4 Dec 2026)

Josh, 4 Dec: "the term gate (yes please fix it)". Crew agree to the **Crew notice** when they join (not the Terms — changed 2 Nov), so the gate is for the Crew notice. Prototype `c1-crew-shell.html` (272,152 bytes, md5 1561b67770a87e7cfa9ab0292cdaf139 — the file Round C16 saved; no new upload) at 390 × 844, then 360 × 800: `?screen=notice-update`. Live facts read from `main` at 3ffc723 by a separate reader.

## 1. What this round builds

When the Crew notice's version changes, a crew member who agreed to an older one (or has none on record) sees **one screen** the next time they open the app signed in: a title, one line with the notice's date, the same "I've read and agree to the Crew notice." tick row as the joining wizard, **Continue**, and a small **Sign out**. Nothing else in the app opens until they tick and continue. Their record then holds the new version, the time and the IP. The stamp from the day they joined is left as it was.

## 2. Live facts (main at 3ffc723)

- **What is stored today:** `_terms_record` (`backend/routes/employees.py:93–98`) writes `notice_version` (the server's current version), `notice_version_shown`, `terms_accepted_at`, `terms_accepted_ip`, `agreed_to_terms` when a crew member registers (`:244`) or finishes the wizard (`:182`). Nothing reads `notice_version` afterwards, on either side.
- **The notice:** `backend/content/legal/crew-notice.md`, header line `**For crew members · Version 1.0-draft · 25 October 2026**`; `load_doc("crew-notice")` (`backend/routes/legal.py:20–28`) re-reads the file on every call and returns `version`, `updated` (free text, "25 October 2026"), `draft`, `markdown`. `GET /api/public/legal/crew-notice` returns it whole. The admin pair `/api/legal/status` and `/api/legal/accept` use the admins collection — not usable for crew.
- **Crew routes:** `get_current_employee` (`backend/auth.py:133–140`) gives `{id, role, username, actor_name, jti, owner_admin_id}`. Crew-own routes live under `/api/employee/…` (`routes/crew_app_settings.py`, `routes/crew_push.py`); a new router file needs its import and its `include_router` line in `backend/server.py`. No test enumerates routes.
- **Records with no `notice_version`:** crew the owner added who have not finished (`onboarding_complete: False`); older rows; the owner's own bridge row (`admin_id` set); the seeded test crew (`backend/tests/seed.py`).
- **The login payload** is the whole record minus `PRIVATE` (`backend/services/crew_public.py:3–12`); `terms_accepted_ip` is in `PRIVATE`.
- **The crew layout:** `frontend/app/employee/_layout.tsx` — `guarded`, `unfinished`, `hiddenHit` (`:22–26`), `edge` (`:29`), the redirect chain (`:32–36`). The stored `user` is a snapshot from the last sign-in, so it cannot decide the gate; only a call to the server can.
- **The wizard's agreement row:** `frontend/app/employee/onboarding.tsx:245–249`, styles `agree` `:339`, `box` `:340`, `agreeTxt` `:341`, `link` `:314`, `err` `:324`, `btn` `:310`, `btnTxt` `:312`; the notice opens at `:151–152` (web: a `Modal` with `LegalPage doc="crew-notice" businessName=…`, rendered at `:275`; phone build: `openWebPage('/crew-notice?bn=' + …)`). `Btn` there is not exported.
- **Sign out** as the Me tab does it (`(tabs)/me.tsx:40`): `forgetPinDevice()`, `logout()`, then `router.replace('/employee/login')`.

## 3. Backend

**New file `backend/routes/crew_notice.py`** — router prefix `/api/employee/notice`, both routes `Depends(get_current_employee)`; registered in `backend/server.py` beside the other crew routers (an import line and an `include_router` line, nothing else).

- `GET /api/employee/notice/status` → exactly `{"current_version", "updated", "accepted_version", "needs_ack", "business"}`.
  - `current_version`, `updated` from `load_doc("crew-notice")`; `accepted_version` is the record's `notice_version` or `null`; `business` is the business's name, the same value the must-reads route returns as `business`.
  - `needs_ack` is true when **all** hold: the record's `onboarding_complete` is not `False`; it has no `admin_id`; its `notice_version` is not the current version (a missing one counts).
- `POST /api/employee/notice/accept`, body `{"version_shown": string | null}` → `{"notice_version", "accepted_at"}`.
  - When the record's `notice_version` already is the current version: nothing is written; the stored values are returned.
  - Otherwise `$set` on the caller's own record: `notice_version` = the current version, `notice_version_shown` = the body's value (trimmed, at most 40 characters, else `null`), `notice_accepted_at` = now (UTC, ISO), `notice_accepted_ip` = `client_ip(request)`.
  - **Not touched:** `terms_accepted_at`, `terms_accepted_ip`, `agreed_to_terms`, `terms_version` — the stamp from the day they joined stays. `_terms_record` is not reused and not changed.
  - No flag check beyond `get_current_employee` (a yellow-flag crew member must be able to continue).

**`backend/services/crew_public.py`** — add `notice_accepted_ip` to `PRIVATE`.

**`backend/tests/seed.py`** — the seeded TS_ crew who have finished joining (`crew_a`, `crew_b`) are created with `notice_version` set to the current notice version, so a browser check that signs in as them does not land on the gate. `crew_a_new` is left as it is.

**New `backend/tests/test_c17_notice_gate.py`** (the shape of `test_c12_must_reads.py`: a module fixture that snapshots the rows it changes and restores them in `finally`; an older version is simulated by writing the TS_ row directly):
1. `crew_a` as seeded → `needs_ack` false; the status keys are exactly the five.
2. `crew_a` with `notice_version: "0.9-old"` → `needs_ack` true, `accepted_version` "0.9-old". Accept with the current version → 200; the row holds the current `notice_version`, `notice_version_shown`, `notice_accepted_at`, `notice_accepted_ip`; `terms_accepted_at`, `terms_accepted_ip` and `agreed_to_terms` are unchanged; status → false. Accept again → 200 and `notice_accepted_at` has not moved.
3. `notice_version` removed from the row → `needs_ack` true.
4. `crew_a_new` (not finished) → false. `crew_a`'s row with an `admin_id` set and an old version → false.
5. Isolation and access: `crew_b`'s accept leaves `crew_a`'s row alone; an admin token gets 403 on both routes; no token is refused.
6. A fresh crew login after an accept carries no `notice_accepted_ip`.

## 4. Frontend

**New `frontend/hooks/useNoticeGate.ts`** — a small store: `{ userId, due, info, check(userId), clear() }`. `check` calls `GET /employee/notice/status` and stores `due = needs_ack` and `info = { current_version, updated, business }` for that user id. **If the call fails, `due` is false** — the app opens as it does today. `clear()` sets `due` false. `due` only counts while `userId` is the signed-in user's id.

**`frontend/app/employee/_layout.tsx`**
- When there is a signed-in crew member whose `onboarding_complete` is not `false`, call `check(user.id)` once each time `user.id` becomes set (app start, sign-in). No call for an unfinished crew member, an admin, or signed out.
- A new condition in the redirect chain, **after `unfinished` and before `hiddenHit`**: signed-in crew, onboarding not `false`, `due` for this user, a crew path that is not in `OPEN`, not `/employee/set-pin`, and not the gate itself → `router.replace({ pathname: '/employee/notice-update', params: { next: pathname } })` (the path only, as the sign-in guard does).
- `edge` (`:29`) also excludes `/employee/notice-update`, so the time clock's line does not show on the gate.
- The app is **not** held back while the answer is on its way: the Dashboard may show for a moment before the gate takes over.

**New `frontend/app/employee/notice-update.tsx`** — a plain stack screen in the crew column: no tab bar, no back.
- Title **"We've updated the crew notice"**. Under it **"The crew notice changed on {updated}. Have a read, then tick to keep using the app."** — when `updated` is empty: **"The crew notice has changed. Have a read, then tick to keep using the app."**
- The agreement row, with the wizard's own styles copied (§2): the box, **"I've read and agree to the Crew notice."**, the words "Crew notice" a link that opens the notice exactly as the wizard does (web: the `Modal` with `LegalPage`, `businessName` = `info.business`; phone build: `openWebPage`). A tap on the link opens the notice and **does not tick the box**; closing the notice comes back with the tick as it was.
- **Continue** (the wizard's button look). Without the tick: the row's border turns red and **"Tick the agreement to continue."** shows under it. With the tick: `POST /employee/notice/accept` with `{ version_shown: info.current_version }`; on 200 call `clear()` **first**, then `router.replace` to `next` when it starts with `/employee/` and is not the gate, else `/employee/dashboard`. While the call runs the button is dimmed and cannot be tapped twice. If the call fails: **"No connection. Try again."** under the button, and the screen stays.
- **Sign out**, a small underlined link under the button: the Me tab's three steps.
- Opened when nothing is due (typed by hand, or left over as a `next` after signing out): it runs `check` if the store has no answer for this user, and when `due` is false it replaces to `next` or the Dashboard without showing the tick row.

Not touched: `routes/employees.py`, `routes/legal.py`, `backend/content/legal/*`, `onboarding.tsx`, `store/authStore.ts`, `components/legal/LegalPage.tsx`, `components/whatsnew/*`, `app/admin/*`, `components/settings/*`.

## 5. Behaviour, case by case

1. **Due, app opened or signed in:** the gate. Every crew address leads to it until the tick (a job, the Inbox, the Dashboard with `?clock=1` — the parameter is dropped, as after a sign-in).
2. **A phone with no PIN yet:** the set-a-PIN screen comes first and is not interrupted; the gate follows.
3. **Not finished joining:** the wizard, as today; it stamps the current version, so no gate after it.
4. **Already on the current version; the owner's own bridge record; an admin signed in:** never.
5. **After the tick:** the screen they were heading for, else the Dashboard; a reload or a new sign-in shows no gate until the notice changes again.
6. **Sign out on the gate:** the crew sign-in; signing in again shows the gate again.
7. **The server cannot be reached for the check:** the app opens as today; the gate shows at the next app open that reaches it.
8. **What already sits above every screen still does** (the What's new pop-up on web, if one is waiting). Nothing is changed for it.
9. **The gate is a screen, not a lock on the server:** crew routes answer as before. It records an agreement; it does not guard data.

## 6. Tests and verify

**Backend**, through `backend/scripts/run_tests.sh` with these files named: `tests/test_c17_notice_gate.py` (new), `tests/test_c5_crew_documents.py`, `tests/test_crew_signup_audit.py`, `tests/test_c12_must_reads.py`. Counts before and after from the runner's own summary line.

**Testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only.** Give the TS_ crew member an older `notice_version` on their TS_ row.

1. Sign in → `crew-notice-gate`: the title, the line with the notice's date, the row, Continue, Sign out; no tab bar, no back, no `crew-edge-handle`.
2. Continue without the tick → the red border and `crew-notice-gate-err`. The link opens the notice with the TS_ business's name in it; the box is still empty after closing it.
3. Tick, Continue → the Dashboard; the row in the database holds the current version and `notice_accepted_at`; a reload shows no gate; `crew-edge-handle` is back.
4. With the older version again: open `/employee/jobs` → the gate → tick → Jobs. Open `/employee/dashboard?clock=1` → the gate → tick → the Dashboard (panel shut is accepted).
5. Sign out on the gate → the crew sign-in; sign in → the gate again.
6. On the current version: no gate anywhere; `/employee/notice-update` typed by hand goes to the Dashboard.
7. A crew member who has not finished joining → the wizard, no gate. After finishing it → no gate.
8. The status call blocked in the browser → the app opens on the Dashboard as today.
9. Nothing scrolls sideways at either size. A picture of the gate at 390 wide, committed under `memory/reports/roundC17/`.
10. Housekeeping: only the files of §3 and §4 in the code diff; `app/admin/*` untouched; TS_ rows deleted or restored, 0 left; no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 7. What's new — Draft (never published)

One card added to the current draft, in the shape of the cards already in it. Title **Crew see a changed notice**. Text: "When the crew notice changes, each crew member sees it once the next time they open their app and ticks to carry on. Their record keeps the version and the time."

## 8. Decisions (taken 4 Dec; reversible)

1. **It is the Crew notice, not the Terms.** Crew have agreed to the notice alone since 2 Nov.
2. **No version on record counts as needing the tick** — except crew who have not finished joining and the owner's own record.
3. **The app does not wait for the check.** A crew member who needs the tick may see the Dashboard for a moment first. Alternative: hold the app blank until the answer arrives (slower every time it opens).
4. **If the check cannot reach the server, the app opens.** The gate is a record of agreement, not a lock.
5. **The day-they-joined stamp is kept**; the new agreement is stored beside it.
6. **Any change to the version line triggers it**, including a move from `1.0-draft` to `1.0`.

## 9. Test ids

New: `crew-notice-gate`, `crew-notice-gate-title`, `crew-notice-gate-line`, `crew-notice-gate-agree`, `crew-notice-gate-link`, `crew-notice-gate-err`, `crew-notice-gate-continue`, `crew-notice-gate-signout`, `crew-notice-gate-neterr`. Used: `crew-edge-handle`, `crew-pane-dashboard`, `crew-notice` (the notice page), `crew-notice-back`.
