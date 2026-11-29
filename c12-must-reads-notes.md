# C12 — Must reads (spec v1 draft, 29 Nov 2026 — prototype built; not yet reviewed by a second reader; no brief yet)

Josh, 29 Nov: "yes to this" ("Must read" welcome sections with a Got it per section) and "who's setting the must read section contents?" → **the business owner**, in Settings › Crew app. Prototype `c1-crew-shell.html` at 390 × 844, then 360 × 800: `?screen=app&tab=today&must=2` (the Dashboard row), `?screen=must&must=2` (the screen), `?screen=app&tab=me&must=2` (the Me row), `?screen=onboarding&must=2&step=4` (the joining wizard), `&must=all` (everything read), no flag (a business with none). Live facts read from `main` at e009140.

## 1. What this round builds

A business owner writes a short list of **must reads** — a title and a few lines each (start and finish times, the rules in a client's home, safety). Every crew member reads each one and taps **Got it**; the app records who and when; the owner can see who has not.

- **Joining**: the wizard gains a step, Must reads, before the agreement. Continue needs a Got it on each.
- **Already on the crew**: when the owner adds one or changes its words, a row appears at the top of the Dashboard ("2 things to read · From Sano Painting") and stays until each is tapped; the phone is buzzed once. Not a gate: the app stays usable.
- **Any time**: Me › Must reads shows them all, with the date each was read.
- **The owner's side** (admin chat's half, not this round): the page where the must reads are written and the "read by 4 of 6" view. This round builds the storage, the checks and the routes that page will call. **Until that page exists a business has no must reads and the crew see nothing new.**

## 2. Live facts (main at e009140)

- **There are no welcome sections today.** `backend/services/crew_app_settings.py:24–31` `DEFAULTS["onboarding"]` is `{video_*, headline, note}`; `_merge` (:40–45) drops any key that is not in `DEFAULTS`; `validate_patch` (:60–108) builds dotted `$set` keys and raises `SettingsError(field, message)` (→ 400 `{field, message}`); `for_admin` :123–124; `for_crew(s, welcome_seen, hours)` :127–128 sends `onboarding: {headline, note, video: bool}`.
- Routes (`backend/routes/crew_app_settings.py`): `GET`/`PUT /admin/crew-app-settings` :29, :34 (`get_current_admin`; the PUT takes a raw dict); `GET /employee/app-settings` :95; `POST /employee/onboarding/welcome-seen` :103 (sets `employees.welcome_seen_at` once); `_crew_owner` :87–92. The public invite check `GET /employees/invite` (`routes/employees.py:108–117`) returns `onboarding: for_crew(…)["onboarding"]`.
- The closest pattern is coaching's Got it: `POST /coaching/{note_id}/got-it` (`routes/employees.py:642–654`) sets `acknowledged_at` once and returns it; the crew screen `app/employee/strike-system.tsx` (`crew-coaching-gotit` in both states).
- Join and finish: `POST /employees/register` (`routes/employees.py:194`, body `EmployeeCreate`, `models/employee.py:41` — the same model the owner's `POST /employees` :271 uses) writes the employee with `_terms_record(...)`; `POST /employees/onboarding/finish` :161–191 (body `FinishIn` :144–158).
- The wizard `frontend/app/employee/onboarding.tsx`: `step` 0 welcome · 1 about · 2 photo · 3 documents · 4 agree · 5 done (:37); `invite.onboarding` comes from `GET /employees/invite` (:71) or, on the finish path, `GET /employee/app-settings` (:62); type `Onb` :22.
- The Dashboard `app/employee/(tabs)/dashboard.tsx:83`: `<CrewAlertsCard …/>` is the first thing in the body. Me `(tabs)/me.tsx:55–57`: section Mine, `<Row first … title="My documents" … count={docs} … testID="crew-me-contracts" />`; `Row` takes `count`. Stack screens use `StackHdr({ back, onBack, title, meta, backTestID, metaTestID, titleTestID })` (`app/employee/training/index.tsx:14`).
- A push without an Inbox row: `services/crew_push.send_to_employee(employee_id, title, body, url, tag)` (:119–122); a `notifications` row would also need `notifRoute` and `notifIcon` in `(tabs)/_layout.tsx` — not used here.
- Crew of a business: `employees` with `owner_admin_id`, not `deleted`; `pending_approval` marks a join waiting for the owner (Round C8).

## 3. Strings (exact)

- Dashboard row: title `1 thing to read` / `{n} things to read`; sub `From {business}`.
- Screen: title `Must reads`; under it `{business} asks every crew member to read these.`; tags `New`, `Updated`; button `Got it`; done `✓ Got it` with `Read {d Mon}` on the left; no must reads `Nothing to read yet.`; a failed Got it `No connection. Try again.`
- Me row: title `Must reads`, sub `From {business}`, the count when some are unread.
- Wizard step: section `Must reads`; `{business} asks every crew member to read these. Tap Got it on each one.`; `Tap Got it on each one to continue.`
- Push: one → title `New must read`, body `{title} · from {business}`; several in one save → title `{n} new must reads`, body `From {business}`.
- Server (owner's save): `Add up to 12 must reads.` · `Each must read needs a title and some words.` · `A title is at most 80 characters.` · `The words are at most 1,500 characters.`

`{business}` is `names_for`'s business name (Round C8's one rule), "your employer" when there is none.

## 4. Backend

### 4.1 `services/crew_app_settings.py`
- `DEFAULTS["onboarding"]["must_reads"] = []`. A must read is `{id, title, text, rev, updated_at}`.
- `validate_patch`: `onboarding.must_reads`, when sent, must be a list of at most 12 objects, each with a title (stripped, 1–80) and text (stripped, 1–1,500); ids, when sent, must not repeat; errors as §3 with field `must_reads`. It returns the cleaned list under a key the route finishes (it cannot know the saved revisions).
- `async def merge_must_reads(admin_id, cleaned) -> tuple[list, list]`: against the saved list — an item whose `id` is saved keeps the id, and its `rev` goes up by one (and `updated_at` = now) only when the title or the text changed; an item with no id or an unknown one gets a new uuid, `rev: 1`; the order is the order sent; an item left out is gone. Returns the list to save and the items that are new or changed.
- `for_admin`: `onboarding.must_reads` → `[{id, title, text, updated_at}]`. `for_crew`: `onboarding.must_reads` → `[{id, title, text, rev}]` (so both wizard paths get them with no new call).
- `def must_read_state(saved, acks) -> list`: for each saved item `{id, title, text, rev, read_at, updated}` — read when `acks[id].rev == rev`; `updated` when there is an older ack.
- `async def acks_from(admin_id, sent) -> dict`: `sent` is `[{id, rev}]` from the wizard; returns `{id: {rev, at}}` for the pairs that match the saved list today, nothing for the rest.

### 4.2 `routes/crew_app_settings.py`
- `PUT /admin/crew-app-settings`: when `onboarding.must_reads` was sent, save the merged list, then — never failing the save — buzz each crew member of the business (not deleted, not pending approval) once with the push in §3, url `/employee/must-reads`, tag `must-reads`.
- `GET /admin/crew-app-settings/must-reads/status` (`get_current_admin`): `{crew_total, items: [{id, title, read: n, unread: [{id, name}]}]}` over the same crew.
- `GET /employee/must-reads`: `{items: must_read_state(...), unread: n}`.
- `POST /employee/must-reads/{id}/got-it`: 404 for an id that is not in the saved list; sets `employees.must_read_acks.{id} = {rev, at}` unless that revision is already acknowledged; returns `{read_at}`.

### 4.3 Join and finish
- `EmployeeCreate` and `FinishIn` gain `must_reads: list[dict] | None = None`. `register_employee` and `finish_onboarding` store `must_read_acks: await acks_from(owner, body.must_reads)`; the owner's own `POST /employees` ignores the field. Neither request fails because of it: what was not sent, or no longer matches, shows as unread on the Dashboard after the first sign-in.

### 4.4 Tests — new `tests/test_c12_must_reads.py` (TS_ Alpha and Beta; settings restored by snapshot; rows deleted in `finally`)
1. The owner's save: the four refusals with their lines; a save of two → ids and `rev: 1`; the same save again → revisions unchanged; one text changed → that one `rev: 2`, the other unchanged; one left out → gone; thirteen → refused.
2. Crew read: two unread, `unread: 2`; Got it on one → `read_at`, a second call returns the same stamp; an unknown id → 404; after the owner changes that one's text → `updated: true`, unread again.
3. Isolation: `crew_b` reads only its own business's list; Got it on Alpha's id → 404; `admin_b`'s status has none of Alpha's crew.
4. The status route: counts and the names of who has not read each.
5. Join: a register carrying both `{id, rev}` pairs stores both acks; one stale `rev` is dropped; `GET /employees/invite` carries the list. Finish: the same through `finish_onboarding`.
6. The push: with `PTHQ_PUSH_LOG` set and a TS_ subscription row, a save with one new item logs one payload titled `New must read`; a save with no change logs none.

Run only through `backend/scripts/run_tests.sh`; never a bare `pytest`.

## 5. Frontend (`app/employee/*`, `components/crew/*` only)

- New `components/crew/MustReads.tsx`: the card (title in the display font 18 px; the words 15.5 px with line breaks kept; foot: `Read {d Mon}` left, **Got it** 40 px tall or the green `✓ Got it` right; the tag as the app's accent pill), test ids by prefix (`{pre}-item`, `-title`, `-tag`, `-text`, `-when`, `-gotit`); and `fetchMustReads()`.
- New `app/employee/must-reads.tsx`: `StackHdr` (back `Dashboard` when `?from=today`, else `Me`; `router.back()`), the cards in the owner's order, Got it → the POST, then the card redrawn in place; errors as one line under the card.
- `(tabs)/dashboard.tsx`: on focus `GET /employee/must-reads`; when `unread > 0` one `Row`-style line above `CrewAlertsCard` (`crew-must-card`) → `/employee/must-reads?from=today`. Nothing when zero or when the call fails.
- `(tabs)/me.tsx`: on focus the same call; when the business has any, `<Row icon="reader-outline" title="Must reads" sub={`From ${business}`} count={unread} … testID="crew-me-must" />` after My documents.
- `onboarding.tsx`: when `invite.onboarding.must_reads` has items, a step between documents and the agreement (the step numbers follow); Got it is kept in the wizard's state; Continue with one missing shows the line under the first one left and scrolls to it; the join and the finish requests carry `must_reads: [{id, rev}]`.

## 6. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the owner's tenant read-only)

1. No must reads: no Dashboard row, no Me row, the wizard has its four steps.
2. The TS_ owner saves three (through the API): the Dashboard row "3 things to read · From TS_ Alpha Painting" above the alerts card; the screen shows three tagged New; Got it on one → `✓ Got it` and `Read {today}`; back → "2 things to read"; the last one → the row is gone.
3. The owner changes one's words → the row is back with "1 thing to read"; the screen tags it Updated.
4. Me: the row with its count; all read → no count.
5. The wizard on a TS_ invite link: the step, the refusal line, three taps, the agreement, join → the new TS_ crew member has three acks and no Dashboard row. The finish path the same.
6. Nothing scrolls sideways at either size; Got it is at least 40 px tall.
7. Housekeeping: `app/admin/*` untouched; TS_ rows deleted, settings restored; no bare `pytest`; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 7. What's new — Draft (never published)

Card title **Must reads**. Text: "Write the few things every crew member has to know. Each person reads them and taps Got it, when they join and whenever you change one, and you can see who has not."  (Held until the admin page exists.)

## 8. Decisions (taken 29 Nov; reversible)

1. **The owner writes them**; Paint Trade HQ ships none. Possible later: three starter examples the owner can edit.
2. **Not a gate for people already on the crew**: a Dashboard row until read, and the owner's list of who has not. Joining does require them.
3. **A change of words asks everyone again** (tag Updated). A typo fix therefore buzzes the crew; the admin page should say so beside Save.
4. **One buzz, no Inbox row**: the Dashboard row is what stays.
5. **Up to 12, 80 characters a title, 1,500 the words.** Plain text.
6. **Separate from the welcome note and video**, which stay as they are.

## 9. Test ids

`crew-must-card`, `crew-must-card-title`, `crew-must-card-sub`, `crew-must`, `crew-must-back`, `crew-must-intro`, `crew-must-item`, `crew-must-title`, `crew-must-tag`, `crew-must-text`, `crew-must-when`, `crew-must-gotit`, `crew-must-empty`, `crew-me-must`, `crew-onb-must-intro`, `crew-onb-must-item`, `crew-onb-must-title`, `crew-onb-must-text`, `crew-onb-must-gotit`, `crew-onb-must-err`.

## 10. Handover to the admin chat (its half)

Settings › Crew app › **Must reads**: a list editor (add, edit, reorder, remove; 12 at most; the counters 80 and 1,500) saving `PUT /admin/crew-app-settings {onboarding: {must_reads: [{id?, title, text}]}}`; beside each "Read by {n} of {total}" with the names of who has not, from `GET /admin/crew-app-settings/must-reads/status`; a line beside Save: "Changing the words asks every crew member to read it again."
