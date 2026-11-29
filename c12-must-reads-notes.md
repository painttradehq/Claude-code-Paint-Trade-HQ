# C12 — Must reads (spec v1.1, 29 Nov 2026) — Part 3 of Round C12

Josh, 29 Nov: "yes to this" ("Must read" sections with a Got it each); on the prototype: "this is good". Who writes them: **the business owner**, in Settings › Crew app (the admin chat's page, not this round). Prototype `c1-crew-shell.html` ({{SIZE}} bytes, md5 {{MD5}}) at 390 × 844, then 360 × 800: `?screen=app&tab=today&must=2` (the Dashboard row), `?screen=must&must=2` (the screen), `?screen=app&tab=me&must=2` (the Me row), `?screen=onboarding&must=2&step=4` (the joining wizard), `&must=all` (everything read), no flag (a business with none). Live facts read from `main` at e009140 and checked by a second reader; Parts 1 and 2 of this round edit `(tabs)/me.tsx` and `(tabs)/dashboard.tsx` first, so find the lines by their content.

## 1. What this part builds

A business owner writes a short list of **must reads** — a title and a few lines each (start and finish times, the rules in a client's home, safety). Every crew member reads each one and taps **Got it**; the app records who and when; the owner can see who has not.

- **Joining**: the wizard gains a step, Must reads, before the agreement. Continue needs a Got it on each.
- **Already on the crew**: when the owner adds one or changes its words, a row appears at the top of the Dashboard ("2 things to read · From Sano Painting") and stays until each is tapped; the phone is buzzed once. Not a gate: the app stays usable.
- **Any time**: Me › Must reads shows them all, with the date each was read.
- **The owner's side is not this round**: the page where they are written and the "read by 4 of 6" view are the admin chat's. This part builds the storage, the checks and the routes that page will call. Until that page exists a business has no must reads and the crew see nothing new; the checks here set them through the API as the TS_ owner.

## 2. Live facts (main at e009140)

- **There are no welcome sections today.** `backend/services/crew_app_settings.py:24–31` `DEFAULTS` — `onboarding` (:25) is `{video_*, headline, note}`; `_merge` (:40–45) keeps only keys that are in `DEFAULTS` (a list under a known key survives); `validate_patch` (:60–108) is sync, builds dotted `$set` keys, raises `SettingsError(field, message)` (→ 400 `{field, message}`) and "Nothing to save" when it built nothing (:106–107); `save` (:111–113) writes the map as given; `for_admin` :123–124; `for_crew(s, welcome_seen, hours)` :127–128 sends `onboarding: {headline, note, video: bool}`. Callers: `for_admin` at `routes/crew_app_settings.py:31, :40`; `for_crew` at :100 and `routes/employees.py:115`.
- Routes (`backend/routes/crew_app_settings.py`): `GET`/`PUT /admin/crew-app-settings` :29, :34 (the PUT is `validate_patch` :37 then `save` :40); `GET /employee/app-settings` :95; `POST /employee/onboarding/welcome-seen` :103; `_crew_owner` :87–92 reads only `{owner_admin_id, welcome_seen_at}`. The router-level access check (`server.py:1382`) already covers a new `/api/admin/…` route and lets `/api/employee/…` through. The public invite check `GET /employees/invite` (`routes/employees.py:108–117`) returns `onboarding: for_crew(…)["onboarding"]`.
- **Five existing assertions pin the shape of `onboarding`** and gain the new key: `tests/test_c5_crew_documents.py:51, :171, :211` (`set(…["onboarding"]) == {"headline","note","video"}`) and `tests/test_r79_crew_settings.py:52, :86` (the whole dict).
- The closest pattern is coaching's Got it: `POST /coaching/{note_id}/got-it` (`routes/employees.py:642–654`); the crew screen `app/employee/strike-system.tsx` (`crew-coaching-gotit` in both states).
- Join and finish: `POST /employees/register` (`routes/employees.py:194`, body `EmployeeCreate`, `models/employee.py:41` — the model the owner's `POST /employees` :270 also uses; neither model forbids extra fields and no code dumps the whole model into Mongo) builds its document at :218–245 and inserts at :253; `POST /employees/onboarding/finish` :161–191 (body `FinishIn` :144–158) builds `sets` and updates at :190.
- **Crew of a business**: an owner's own bridge row carries `admin_id` and is left out wherever crew are listed (`routes/employees.py:341–350`); removed is `deleted: True`; waiting for approval is `pending_approval: True`; a red flag (`flag_type == "red"`) cannot sign in (`routes/employees.py:762`). No helper lists active crew.
- `names_for(admin_id) -> (business, owner_first)` (`services/crew_invite_email.py:13–19`); the business falls back to the literal `"the team"`.
- A push without an Inbox row: `services/crew_push.send_to_subscriptions(subs, payload_for(title, body, url, tag))` (:84–116, :80–81), as `services/admin_alerts.py:91–92` does it; background work that never fails the request as `admin_alerts.py:100–105`. The runner sets `PTHQ_PUSH_LOG` for the test server (`scripts/run_tests.sh:23`); `tests/test_r92_admin_alerts.py:238–257` is the pattern (a subscription on `https://push.example.test/…`, `push_log` read by endpoint, a short poll).
- The wizard `frontend/app/employee/onboarding.tsx`: `step` 0 welcome · 1 about · 2 photo · 3 documents · 4 agree · 5 done (:37); `type Onb` :22; `invite.onboarding` from `GET /employees/invite` (:71) or, on the finish path, `GET /employee/app-settings` (:62), with a fallback literal at :74; **the agreement's number is used in several places**: the crew-notice version fetch (:78–81, `if (step !== 4) return`), `go(4)` after documents (:109), `go(5)` after the join or finish (:130), the header (`total = 4` :150, `step <= 4`, Back, the bar and "Step {step} of {total}" :151–155), the render blocks (:197, :212, :233).
- The Dashboard `app/employee/(tabs)/dashboard.tsx`: `<CrewAlertsCard …/>` (:83) is the first thing in the body, which waits for `ready` (:69, :82). Me `(tabs)/me.tsx:54–59`: `{documentsOn && (<><Sect>Mine</Sect><List>…"My documents"…</List></>)}`. `Row` (`(tabs)/_layout.tsx:104`) takes `{ icon, title, sub, onPress, testID, first, count, tone, right, dim, dot }` — one `testID`, on the `Pressable`; `count={0}` shows no badge (:114); it needs a `List` (:103) around it for the card look. `StackHdr({ back, onBack, title, meta, right, backTestID (required), metaTestID, titleTestID })` (`app/employee/training/index.tsx:14`). A screen opened with no history goes back as `team-events.tsx:52` does (`router.canGoBack() ? router.back() : router.replace(…)`). `reader-outline` is an icon the app already uses (`components/design-system/Sidebar.tsx:45`). No shared helper prints "12 Nov" (`dmon` adds the year).

## 3. Strings (exact)

- Dashboard row: title `1 thing to read` / `{n} things to read`; sub `From {business}`.
- Screen: title `Must reads`; under it `{business} asks every crew member to read these.`; tags `New`, `Updated`; button `Got it`; done `✓ Got it` with `Read {d Mon}` on the left (`Read 12 Nov`); no must reads `Nothing to read yet.`; a failed Got it `No connection. Try again.`; one whose words changed while it was open `This one has changed. Read it again.`
- Me row: title `Must reads`, sub `From {business}`, the count when some are unread.
- Wizard step: section `Must reads`; `{business} asks every crew member to read these. Tap Got it on each one.`; `Tap Got it on each one to continue.`
- Push: one → title `New must read`, body `{title} · from {business}`; several in one save → title `{n} new must reads`, body `From {business}`.
- Server (the owner's save), field `must_reads`: `Add up to 12 must reads.` · `Each must read needs a title and some words.` (also for a value that is not a list of objects, and for a repeated id) · `A title is at most 80 characters.` · `The words are at most 1,500 characters.`

`{business}` on the Dashboard, the screen and Me is the `business` the new crew route returns: `names_for(owner)[0]`, with `"the team"` sent as `your employer`. The wizard keeps the business name it already shows.

## 4. Backend

### 4.1 `services/crew_app_settings.py`
- `DEFAULTS["onboarding"]["must_reads"] = []`. A must read is `{id, title, text, rev, updated_at}`; every stamp is `datetime.now(UTC).isoformat()`.
- `validate_patch`: `onboarding.must_reads`, when sent, must be a list of at most 12 objects, each with a title (stripped, 1–80) and text (stripped, 1–1,500); ids, when sent, must not repeat; errors as §3. The cleaned list (`[{id?, title, text}]`) goes into `sets["onboarding.must_reads"]`; the route replaces it with the merged list before saving.
- `async def merge_must_reads(admin_id, cleaned) -> tuple[list, list]`: against the saved list — an item whose `id` is saved keeps the id, and its `rev` goes up by one (and `updated_at` = now) only when the title or the text changed; an item with no id or an unknown one gets a new uuid, `rev: 1`, `updated_at` = now; the order is the order sent; an item left out is gone. Returns the list to save and the items that are new or changed.
- `for_admin`: `onboarding.must_reads` → `[{id, title, text, rev, updated_at}]`. `for_crew`: `onboarding.must_reads` → `[{id, title, text, rev}]` (both wizard paths get them with no new call). The key is always there, `[]` when the business has none.
- `def must_read_state(saved, acks) -> list`: for each saved item `{id, title, text, rev, read_at, updated}` — read when `acks[id].rev == rev` (`read_at` = that ack's `at`); `updated` when there is an older ack only.
- `async def acks_from(admin_id, sent) -> dict`: `sent` is whatever the wizard sent; for each `{id, rev}` pair that matches the saved list today → `{id: {rev, at}}`; anything else (not a list, not an object, a stale `rev`) is dropped without an error.
- `def crew_query(admin_id) -> dict`: `{"owner_admin_id": admin_id, "admin_id": {"$exists": False}, "deleted": {"$ne": True}, "pending_approval": {"$ne": True}, "flag_type": {"$ne": "red"}}` — the one definition for the push and the status route. A person the owner added who has not signed in yet is in it (and shows as not read).

### 4.2 `routes/crew_app_settings.py`
- `PUT /admin/crew-app-settings`: when `onboarding.must_reads` was sent, merge between `validate_patch` and `save`; after the save, in the background and never failing it, when something is new or changed: one `push_subscriptions.find({"employee_id": {"$in": ids of crew_query}})` and one `send_to_subscriptions` with the push in §3, url `/employee/must-reads`, tag `must-reads`.
- `GET /admin/crew-app-settings/must-reads/status` (`get_current_admin`, the page's own tenant): `{crew_total, items: [{id, title, read: n, unread: [{id, name}]}]}` over `crew_query`.
- `_crew_owner`'s projection gains `must_read_acks`.
- `GET /employee/must-reads`: `{business, items: must_read_state(…), unread: n}`.
- `POST /employee/must-reads/{id}/got-it` with `{rev}`: 404 for an id that is not in the saved list; 409 `This one has changed. Read it again.` when `rev` is not the saved one; otherwise sets `employees.must_read_acks.{id} = {rev, at}` unless that revision is already acknowledged, and returns `{read_at}` (the first stamp on a repeat).

### 4.3 Join and finish (`routes/employees.py`, `models/employee.py`)
- `EmployeeCreate` and `FinishIn` gain `must_reads: list | None = None` (loosely typed so a bad value is never a 422). `register_employee` puts `must_read_acks: await acks_from(resolved_owner, employee.must_reads)` in the document it builds (before the insert at :253); `finish_onboarding` adds `must_read_acks.{id}` keys to `sets` (before the update at :190), so earlier acks are not wiped. The owner's `POST /employees` ignores the field. Neither request fails because of it: what was not sent, or no longer matches, shows as unread on the Dashboard after the first sign-in.

### 4.4 Tests
- **Existing, one key each**: the five assertions in §2 gain `must_reads` (`[]`).
- **New `tests/test_c12_must_reads.py`** (TS_ Alpha and Beta; the TS_ settings put back by snapshot as `test_c8_crew_invites.py:133–142, :175`; rows deleted in `finally`; counts asserted as membership and differences, never absolute — TS_ Alpha's crew is not fixed during a run):
  1. The owner's save: the refusals with their lines (thirteen items; no title; a title of 81; words of 1,501; a repeated id; not a list); a save of two → ids and `rev: 1`; the same save again → revisions and `updated_at` unchanged; one text changed → that one `rev: 2`, the other unchanged; one left out → gone; `GET /employees/invite` and `GET /employee/app-settings` carry the list.
  2. Crew read: two unread, `unread: 2`, `business` present; Got it on one with its `rev` → `read_at`, a second call returns the same stamp; an unknown id → 404; a stale `rev` → 409 with the line; after the owner changes that one's text → `updated: true`, unread again.
  3. Isolation: `crew_b` reads only its own business's list; Got it on Alpha's id → 404; `admin_b`'s status names none of Alpha's crew.
  4. The status route: `crew_a` moves from an item's `unread` names to its `read` count after Got it; a removed person, a person waiting for approval and the owner's own bridge row are never named.
  5. Join: a register carrying both `{id, rev}` pairs stores both acks; one stale `rev` is dropped; `must_reads: "x"` still joins. Finish: its own owner-added person (as `test_c5_crew_documents.py:163` makes one), the same through `finish_onboarding`, an earlier ack kept.
  6. The push: a TS_ subscription on `https://push.example.test/…` for `crew_a`; a save with one new item → after a short poll, one `push_log` payload titled `New must read` for that endpoint; a save with no change → none after a short wait.

## 5. Frontend (`app/employee/*`, `components/crew/*` only)

- New `components/crew/MustReads.tsx`: the card (the title in the display font 18 px; the words 15.5 px with line breaks kept; foot: `Read {d Mon}` left, **Got it** 40 px tall or the green `✓ Got it` right; the tag as the accent pill), test ids by prefix (`{pre}-item`, `-title`, `-tag`, `-text`, `-when`, `-gotit`); a small `dMon(iso)` (day and short month, no year); `fetchMustReads()`.
- New `app/employee/must-reads.tsx`: `StackHdr` with back `Me` when `?from=me`, else `Dashboard`; back is `router.canGoBack() ? router.back() : router.replace('/employee/dashboard')` (a tap on the push opens it with no history); the cards in the owner's order; Got it → the POST with the card's `rev`, then the card redrawn in place; a 409 reloads the list and shows its line under that card, any other failure `No connection. Try again.` (`crew-must-err`).
- `(tabs)/dashboard.tsx`: on focus `GET /employee/must-reads`; when `unread > 0`, above `CrewAlertsCard`, a `List` holding one `Row` (`icon="reader-outline"`, the title and sub of §3, `first`, `testID="crew-must-card"`) → `/employee/must-reads`. Nothing when zero or when the call fails. The call does not join the `ready` gate; the row may arrive a moment after the cards.
- `(tabs)/me.tsx`: on focus the same call; when the business has any, `<Row icon="reader-outline" title="Must reads" sub={`From ${business}`} count={unread} … testID="crew-me-must" />` after My documents → `/employee/must-reads?from=me`. The Mine section shows when `documentsOn` or there are must reads, and whichever row is first carries `first`.
- `onboarding.tsx`: `Onb` gains optional `must_reads`. When the list has items the steps are 0 welcome · 1 about · 2 photo · 3 documents · **4 must reads** · 5 agree · 6 done and the header reads "of 5"; with none they are as today. Hold the agreement's and the done step's numbers in two constants and use them in every place §2 lists (the crew-notice version fetch above all — missing it sends `notice_version: null`). Got it is kept in the wizard's state; **Continue** stays `crew-onb-next`; with one missing it shows the line under the first card left (that card outlined in the danger colour) and scrolls to it; the join and the finish requests carry `must_reads: [{id, rev}]` for the ones tapped.

## 6. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the owner's tenant read-only; the demo's key set first)

1. No must reads: no Dashboard row, no Me row, the wizard has its four steps and the agreement still stores the crew-notice version.
2. The TS_ owner saves three (through the API): the Dashboard row "3 things to read · From TS_ Alpha Painting" above the alerts card; the screen (back says Dashboard) shows three tagged New; Got it on one → `✓ Got it` and `Read {today}`; back → "2 things to read"; the last one → the row is gone.
3. The owner changes one's words → the row is back with "1 thing to read"; the screen tags it Updated. With the screen already open when the words change, Got it shows `This one has changed. Read it again.` and the new words.
4. Me: the row with its count (back says Me); all read → no count; with the documents switch off the row still shows, under Mine.
5. The wizard on a TS_ invite link: "Step 4 of 5", the refusal line under the first card, three taps, the agreement as Step 5 of 5, join → the new TS_ crew member has three acks, a stored `notice_version`, and no Dashboard row. The finish path the same.
6. `/employee/must-reads` opened directly (no history): back lands on the Dashboard. Nothing scrolls sideways at either size; Got it is at least 40 px tall.
7. Housekeeping: `app/admin/*` untouched; TS_ rows deleted, settings put back; no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 7. What's new — Draft (never published; held until the owner's page exists)

Card title **Must reads**. Text: "Write the few things every crew member has to know. Each person reads them and taps Got it, when they join and whenever you change one, and you can see who has not."

## 8. Decisions (taken 29 Nov; reversible)

1. **The owner writes them**; Paint Trade HQ ships none. Possible later: three starter examples the owner can edit.
2. **Not a gate for people already on the crew**: a Dashboard row until read, and the owner's list of who has not. Joining does require them.
3. **A change of words asks everyone again** (tag Updated) and buzzes once; the owner's page should say so beside Save.
4. **One buzz, no Inbox row**: the Dashboard row is what stays.
5. **Up to 12, 80 characters a title, 1,500 the words.** Plain text.
6. **Separate from the welcome note and video**, which stay as they are.
7. **Who is counted**: everyone on the crew except removed people, people waiting for approval, red-flagged accounts and the owner's own row.

## 9. Test ids

`crew-must-card`, `crew-must`, `crew-must-back`, `crew-must-intro`, `crew-must-item`, `crew-must-title`, `crew-must-tag`, `crew-must-text`, `crew-must-when`, `crew-must-gotit`, `crew-must-err`, `crew-must-empty`, `crew-me-must`, `crew-onb-must-intro`, `crew-onb-must-item`, `crew-onb-must-title`, `crew-onb-must-text`, `crew-onb-must-gotit`, `crew-onb-must-err`. (The prototype also marks the Dashboard row's title and sub; the live `Row` has one test id — the spec wins.)

## 10. This part's touch list

Backend: `services/crew_app_settings.py`, `routes/crew_app_settings.py`, `routes/employees.py`, `models/employee.py`, new `tests/test_c12_must_reads.py`, one key in each of the five assertions in `tests/test_c5_crew_documents.py` and `tests/test_r79_crew_settings.py`. Frontend: new `components/crew/MustReads.tsx`, new `app/employee/must-reads.tsx`, `app/employee/(tabs)/dashboard.tsx`, `(tabs)/me.tsx`, `app/employee/onboarding.tsx`. `(tabs)/_layout.tsx`, `store/*` and everything under `app/admin/*` and `components/settings/*` untouched.

## 11. Handover to the admin chat (its half)

Settings › Crew app › **Must reads**: a list editor (add, edit, reorder, remove; 12 at most; the counters 80 and 1,500) saving `PUT /admin/crew-app-settings {onboarding: {must_reads: [{id?, title, text}]}}`; beside each "Read by {n} of {total}" with the names of who has not, from `GET /admin/crew-app-settings/must-reads/status`; a line beside Save: "Changing the words asks every crew member to read it again."
