Round C21 — The crew-notice gate, and one heading on the project page. (A) When the Crew notice's version changes, a crew member who agreed to an older one sees one screen the next time they open the app — read, tick, Continue — and their record takes the new version. (B) On the crew's project page "Open the quote" moves above Added work. Save this message as `memory/specs/crew/c21-round-message.md` and the spec below (from the line "# C21 — The crew-notice gate" to the end) as `memory/specs/crew/c21-notice-gate-notes.md`. **No file upload comes with this round**: the gate's look is in the prototype Round C19 saved; leave `memory/specs/crew/c1-crew-shell.html` as it is.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round, or crew Round C20, is in progress or waiting, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: new `backend/routes/crew_notice.py`; `backend/server.py` (the import line and the `include_router` line); `backend/services/crew_public.py` (one name added to `PRIVATE`); `backend/tests/seed.py` (the one line at `:95`); new `backend/tests/test_c21_notice_gate.py`; new `frontend/hooks/useNoticeGate.ts`; new `frontend/app/employee/notice-update.tsx`; `frontend/app/employee/_layout.tsx` (the check, the new condition, the `edge` exclusion); `frontend/components/crew/ScopeBody.tsx` and `frontend/app/employee/project/[id].tsx` (§5 only); plus this round's own saved brief and spec under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*` or `components/settings/*`; the notice's own text (`backend/content/legal/*`) is not changed. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. Every new string is in §4, exact. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins. If a line number has moved, find it by its text.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend: §7 items 1–11.
4. Tests only through `backend/scripts/run_tests.sh` with the files named in §7 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
5. `TS_` rows only, deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS.
6. Create the What's new entry as a **Draft** card in the current draft (text in §8). Never publish.
7. Report at the end, starting with the words **"Round C21 done"**, as `memory/reports/roundC21-report.md`: each verify item (§7) as agent-tested or Unverified at both sizes; the changed files; the test counts; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c21-notice-gate-notes.md`):

# C21 — The crew-notice gate, and one heading on the project page (spec v1.0, 22 Dec 2026)

Josh, 4 Dec: "the term gate (yes please fix it)"; 22 Dec: "yes send it with the heading fix". Crew agree to the **Crew notice** when they join (not the Terms — changed 2 Nov), so the gate is for the Crew notice. The gate's look is in the prototype Round C19 saved, `memory/specs/crew/c1-crew-shell.html` (288,905 bytes, md5 c5afda3f39a933c7942f197b80068466), `?screen=notice-update`, at 390 × 844, then 360 × 800; the heading fix is described in words (§5). Live facts read from `main` at aa477b4.

## 1. What this round builds

**A. The gate.** When the Crew notice's version changes, a crew member who agreed to an older one (or has none on record) sees **one screen** the next time they open the app signed in: a title, one line with the notice's date, the same "I've read and agree to the Crew notice." tick row as the joining wizard, **Continue**, and a small **Sign out**. Nothing else in the app opens until they tick and continue. Their record then holds the new version with its own time and IP; the time and IP recorded the day they joined stay as they were.

**B. The heading.** On a crew member's project page, "Open the quote" moves above Added work, so "The work" never sits straight on top of "Added work".

## 2. Live facts (main at aa477b4)

- **What is stored today:** `_terms_record` (`backend/routes/employees.py:93–98`) writes `notice_version` (the server's current version), `notice_version_shown`, `terms_accepted_at`, `terms_accepted_ip`, `agreed_to_terms` when a crew member registers (`:243`) or finishes the wizard (`:182`). Nothing reads `notice_version` afterwards, on either side.
- **The notice:** `backend/content/legal/crew-notice.md`, header line `**For crew members · Version 1.0-draft · 25 October 2026**`; `load_doc("crew-notice")` (`backend/routes/legal.py:20–28`) re-reads the file on every call and returns `version` (`"unknown"` when the header cannot be read) and `updated` (free text, "25 October 2026"). The admin pair `/api/legal/status` and `/api/legal/accept` use the admins collection — not usable for crew.
- **Crew routes:** `get_current_employee` (`backend/auth.py:133–140`) gives `{id, role, username, actor_name, jti, owner_admin_id}`. The crew routers are registered at `backend/server.py:1319–1324` (an import line and an `include_router` line each). No test enumerates routes.
- **The business's name** as the must-reads route gives it (`routes/crew_app_settings.py:143–146`): `(await names_for(owner))[0]` from `services/crew_invite_email.py`, with "the team" turned into "your employer".
- **Records with no `notice_version`:** crew the owner added who have not finished (`onboarding_complete: False`); older rows; the owner's own bridge row (`admin_id` set); the seeded test crew (`backend/tests/seed.py:87–96`, one `update_one` at `:95`).
- **The login payload** is the whole record minus `PRIVATE` (`backend/services/crew_public.py:3–12`).
- **The crew layout:** `frontend/app/employee/_layout.tsx` — `guarded`, `unfinished`, `hiddenHit` (`:22–26`), `edge` (`:29`), the redirect chain and its deps (`:32–36`). The stored `user` is a snapshot from the last sign-in, so only a call to the server can decide the gate.
- **The wizard's agreement row:** `frontend/app/employee/onboarding.tsx:245–249`, styles `agree` `:339`, `box` `:340`, `agreeTxt` `:341`, `link` `:314`, `err` `:324`, `btn` `:310`, `btnTxt` `:312` (all file-local; `Btn` is not exported); the notice opens at `:151–152` (web: a `Modal` with `LegalPage doc="crew-notice" businessName=…`, rendered at `:275`; phone build: `openWebPage('/crew-notice?bn=' + …)`).
- **Importable as they are:** `ui` from `(tabs)/_layout.tsx`, `LegalPage`, `openWebPage` (`utils/crewFiles.ts`), `forgetPinDevice` (`utils/crewPin.ts`), `logout` from the auth store.
- **Sign out** as the Me tab does it (`(tabs)/me.tsx:40`): `forgetPinDevice()`, `logout()`, `router.replace('/employee/login')`.

## 3. Backend

**New file `backend/routes/crew_notice.py`** — router prefix `/api/employee/notice`, both routes `Depends(get_current_employee)`; registered in `backend/server.py` beside the other crew routers (the import line and the `include_router` line, nothing else). `client_ip` and `load_doc` come from `routes.legal`, as `_terms_record` imports them. The caller's row is `db.employees.find_one({"_id": current_employee["id"]}, …)`.

- `GET /api/employee/notice/status` → exactly `{"current_version", "updated", "accepted_version", "needs_ack", "business"}`.
  - `current_version`, `updated` from `load_doc("crew-notice")`; `accepted_version` is the record's `notice_version` or `null`; `business` as the must-reads route gives it (§2), from `current_employee["owner_admin_id"]`.
  - `needs_ack` is true when **all** hold: the current version is not `"unknown"`; the record's `onboarding_complete` is not `False`; its `admin_id` is absent or empty; its `notice_version` is not the current version (a missing one counts).
- `POST /api/employee/notice/accept`, body a `dict` → `{"notice_version", "accepted_at"}`.
  - When the current version is `"unknown"`, or the record's `notice_version` already is the current version: nothing is written. `notice_version` is the stored one; `accepted_at` is the stored `notice_accepted_at`, else the stored `terms_accepted_at`, else `null`.
  - Otherwise `$set` on the caller's own record: `notice_version` = the current version; `notice_version_shown` = the body's `version_shown` when it is a string (trimmed, cut to 40 characters), else `null`; `notice_accepted_at` = now (UTC, ISO); `notice_accepted_ip` = `client_ip(request)`.
  - **Not touched:** `terms_accepted_at`, `terms_accepted_ip`, `agreed_to_terms`, `terms_version`. `_terms_record` is not reused and not changed.
  - No flag check beyond `get_current_employee` (a yellow-flag crew member must be able to continue). A `version_shown` that is not the current version is still accepted and recorded as shown.

**`backend/services/crew_public.py`** — add `notice_accepted_ip` to `PRIVATE`.

**`backend/tests/seed.py`** — in `_employee`, the `update_one` that sets `onboarding_complete` (`:95` on `main`), inside its `$set`: `**({"notice_version": requests.get(_api() + "/public/legal/crew-notice", timeout=30).json()["version"]} if onboarded else {})` (the pattern already at `:77` for the Terms), so the seeded crew who have finished joining do not land on the gate in a browser check. `crew_a_new` is left as it is. Tenants kept from an earlier run are not re-stamped by the seed, so the test file below stamps its own rows.

**New `backend/tests/test_c21_notice_gate.py`** (the shape of `test_c12_must_reads.py`: a module fixture that snapshots the TS_ rows it changes, sets `crew_a`'s and `crew_b`'s `notice_version` to the current version first, and restores everything in `finally`; an older version is simulated by writing the TS_ row directly with `from seed import _db`):
1. `crew_a` on the current version → `needs_ack` false; the status keys are exactly the five; `business` is the TS_ business's name.
2. `crew_a` with `notice_version: "0.9-old"` → `needs_ack` true, `accepted_version` "0.9-old". Accept with the current version → 200; the row holds the current `notice_version`, `notice_version_shown`, `notice_accepted_at`, `notice_accepted_ip`; `terms_accepted_at`, `terms_accepted_ip` and `agreed_to_terms` read the same before and after (`.get()` — they may be absent on a seeded row); status → false. Accept again → 200 and `notice_accepted_at` has not moved.
3. `notice_version` removed from the row → `needs_ack` true.
4. `crew_a_new` (not finished) → false. `crew_a`'s row with `admin_id` set to a made-up value (never the tenant's real admin id) and an old version → false; the field is removed again in `finally`.
5. Isolation and access: `crew_b`, given an old version, accepts — `crew_a`'s row is untouched; an admin token gets 403 on both routes; no token is refused.
6. A fresh crew login after an accept (`requests.post(API + "/employees/login", json={"username": …, "password": …, "_fresh": True})`, as `test_crew_signup_audit.py:15–16`) carries no `notice_accepted_ip`.

## 4. Frontend

**New `frontend/hooks/useNoticeGate.ts`** — a small store: `{ userId, due, info, check(userId), clear() }`. `check` calls `GET /employee/notice/status` and stores `userId`, `due = needs_ack` and `info = { current_version, updated, business }`. **If the call fails, `due` is false** — the app opens as it does today. **A reply is dropped unless its user id is still the signed-in one** (someone else may have signed in on the phone meanwhile). `clear()` sets `due` false. `due` only counts while the store's `userId` is the signed-in user's id.

**`frontend/app/employee/_layout.tsx`**
- When there is a signed-in crew member whose `onboarding_complete` is not `false`, call `check(user.id)` in an effect keyed on `user?.id` (app start, sign-in). No call for an unfinished crew member, an admin, or signed out.
- A new condition in the redirect chain, **after `unfinished` and before `hiddenHit`** (and in the effect's deps at `:36`): signed-in crew, onboarding not `false`, `due` for this user, a crew path that is not in `OPEN`, not `/employee/set-pin`, and not the gate itself → `router.replace({ pathname: '/employee/notice-update', params: { next: pathname } } as any)` (the path only, as the sign-in guard does: an event alert's `?event=` or `?clock=1` is not carried over).
- `edge` (`:29`) also excludes `/employee/notice-update`, so the time clock's line does not show on the gate.
- The app is **not** held back while the answer is on its way: the screen they opened may show for a moment before the gate takes over.

**New `frontend/app/employee/notice-update.tsx`** — a plain stack screen in the crew column: no tab bar, no back; its own top safe-area padding.
- Title **"We've updated the crew notice"**. Under it **"The crew notice changed on {updated}. Have a read, then tick to keep using the app."** — when `updated` is empty: **"The crew notice has changed. Have a read, then tick to keep using the app."**
- The agreement row, with the wizard's own styles copied (§2): the box, **"I've read and agree to the Crew notice."**, the words "Crew notice" a link that opens the notice exactly as the wizard does (web: the `Modal` with `LegalPage`, `businessName` = `info.business`; phone build: `openWebPage`). **A tap on the link opens the notice and does not tick the box**; closing the notice comes back with the tick as it was. Build the row as the wizard's (a tap anywhere else on it ticks); if on web a tap on the link also ticks, make the row a plain bordered `View`, the box its own `Pressable` (at least 44 × 44 to the finger, role checkbox) and the link a sibling of it, not something inside the part that ticks.
- **Continue** (the wizard's button look). Without the tick: the row's border turns red and **"Tick the agreement to continue."** shows under it. With the tick: `POST /employee/notice/accept` with `{ version_shown: info.current_version }`; on 200 call `clear()` **first**, then `router.replace` to `next` when it starts with `/employee/` and is not the gate, else `/employee/dashboard`. While the call runs the button is dimmed and cannot be tapped twice. If the call fails: **"No connection. Try again."** under the button, and the screen stays.
- **Sign out**, a small underlined link under the button: the Me tab's three steps.
- Opened when nothing is due (typed by hand, or left over as a `next` after signing out): it runs `check` if the store has no answer for this user, and when `due` is false it replaces to `next` or the Dashboard without showing the tick row.

Not touched by the gate: `routes/employees.py`, `routes/legal.py`, `backend/content/legal/*`, `onboarding.tsx`, `store/authStore.ts`, `components/legal/LegalPage.tsx`, `components/whatsnew/*`, `components/crew/EdgeClock.tsx`, `app/admin/*`, `components/settings/*`.

## 5. The heading (B)

Today (`frontend/app/employee/project/[id].tsx:60`, `:119–131`; `frontend/components/crew/ScopeBody.tsx`): label "The work" → "What was quoted" card → Added work → "Open the quote". With added work and no summary, two labels sit one on the other. New order: **label → "What was quoted" card → "Open the quote" → Added work.**

- `ScopeBody` takes `children` and draws them after the summary card (or the "No work listed…" card) and before Added work. The label is left out when there is no summary, no quote row and there is added work.
- `[id].tsx`: the quote row, unchanged in itself, is passed as `ScopeBody`'s child; when the scope did not load it follows the bare label as now. `underLabel` becomes `!scope || (!scope.summary && (scope.areas.length > 0 || scope.added_work.length > 0))`: `marginTop` 0 under the label, 20 under a card. Added work keeps its own 28 above its label.

## 6. Behaviour, case by case

1. **Due, app opened or signed in:** the gate. Every crew address leads to it until the tick (a job, the Inbox, the Dashboard with `?clock=1` — there the time clock may slide open for a moment first; after the tick it is shut).
2. **A phone with no PIN yet:** the set-a-PIN screen comes first and is not interrupted; the gate follows.
3. **Not finished joining:** the wizard, as today; it stamps the current version, so no gate after it.
4. **Already on the current version; the owner's own bridge record; an admin signed in:** never.
5. **After the tick:** the screen they were heading for, else the Dashboard; a reload or a new sign-in shows no gate until the notice changes again.
6. **Sign out on the gate:** the crew sign-in; signing in again shows the gate again.
7. **The server cannot be reached for the check:** the app opens as today; the gate shows at the next app open that reaches it.
8. **An app left open across a notice change** is not interrupted; the gate shows the next time it is opened or signed in.
9. **The What's new pop-up**, if one is waiting, still sits above every screen, this one included.
10. **The gate is a screen, not a lock:** crew routes answer as before.

## 7. Tests and verify

**Backend**, through `backend/scripts/run_tests.sh` with these files named: `tests/test_c21_notice_gate.py` (new), `tests/test_c5_crew_documents.py`, `tests/test_crew_signup_audit.py`, `tests/test_c12_must_reads.py`. Counts before and after from the runner's own summary line.

**Testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's keys set first (`pthq_crew_demo_v2:` and `pthq_crew_demo_v1:{crew id}` = `1`); the owner's tenant read-only.** To make the TS_ crew member due: write an older `notice_version` on their TS_ row (the id is `crew_a` in the seed's state file); to make them current: write the version `GET /api/public/legal/crew-notice` returns. On a fresh browser the set-a-PIN screen follows a password sign-in — tap "Not now" (`set-pin-skip`).

1. Due, sign in (then "Not now") → `crew-notice-gate`: the title, the line with the notice's date, the row, Continue, Sign out; no tab bar, no back, no `crew-edge-handle`.
2. Continue without the tick → the red border and `crew-notice-gate-err`. The link opens the notice with the TS_ business's name in it; after closing it the box is still empty.
3. Tick, Continue → the Dashboard; the TS_ row holds the current version and a `notice_accepted_at`; a reload shows no gate; `crew-edge-handle` is back.
4. Due again: open `/employee/jobs` → the gate → tick → Projects. Due again: open `/employee/calendar` → the gate → tick → the Calendar. Due again: open `/employee/dashboard?clock=1` → the gate → tick → the Dashboard with the time clock shut.
5. Due again: Sign out on the gate → the crew sign-in; sign in → the gate again.
6. Current: no gate anywhere; `/employee/notice-update` typed by hand goes to the Dashboard.
7. A new TS_ crew member the TS_ owner adds for this check (not `crew_a_new`) → the wizard, no gate; after finishing it → no gate.
8. Due, with the status call blocked (a route abort on `**/api/employee/notice/status`) → the app opens on the Dashboard as today.
9. The project page, four TS_ projects: added work and no summary → "The work", "Open the quote" 10 px under it, then Added work; summary and added work → card, quote row 20 px under it, Added work; neither → label, quote row; no quote but added work → Added work alone, no "The work" label. "Open the quote" opens the quote in each.
10. Nothing scrolls sideways at either size. Pictures at 390 wide under `memory/reports/roundC21/`: the gate; the project with added work and no summary.
11. Housekeeping: only the files of §3, §4 and §5 in the code diff; `app/admin/*` untouched; TS_ rows deleted or restored, 0 left; no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 8. What's new — Draft (never published)

One card added to the current draft, in the shape of the cards already in it. Title **Crew see a changed notice**. Text: "When the crew notice changes, each crew member sees it once the next time they open their app and ticks to carry on. Their record keeps the version and the time."

## 9. Decisions (taken 4 and 22 Dec; reversible)

1. **It is the Crew notice, not the Terms.** Crew have agreed to the notice alone since 2 Nov.
2. **No version on record counts as needing the tick** — except crew who have not finished joining and the owner's own record.
3. **The app does not wait for the check**; the screen they opened may show for a moment first. Alternative: hold the app blank until the answer arrives.
4. **If the check cannot reach the server, the app opens.** The gate is a record of agreement, not a lock.
5. **The time and IP of the day they joined are kept**; the new agreement's time and IP are stored beside them. The version on the record moves to the new one.
6. **Any change to the version line triggers it**, including a move from `1.0-draft` to `1.0`. A header the server cannot read triggers nothing.
7. **Checked when the app opens or someone signs in**, not while it stays open.
8. **A crew member's own record read (`GET /employees/{id}`) still returns their own IP stamps to their own phone**, as today; only the sign-in payload leaves the new one out.

## 10. Test ids

New: `crew-notice-gate`, `crew-notice-gate-title`, `crew-notice-gate-line`, `crew-notice-gate-agree`, `crew-notice-gate-link`, `crew-notice-gate-err`, `crew-notice-gate-continue`, `crew-notice-gate-signout`, `crew-notice-gate-neterr`. Used: `crew-edge-handle`, `crew-pane-dashboard`, `crew-notice` (the notice page), `crew-notice-back`, `set-pin-skip`.
