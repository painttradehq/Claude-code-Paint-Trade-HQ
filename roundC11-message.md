Round C11 — Three small things for the crew: (A) phone alerts stay on after Sign out — today the Sign out button turns them off, so the crew are asked to turn them on again every time; (B) the contract wording on the crew's own screen cannot be copied, as the quote cannot; (C) a drawn signature prints at full size on the signed contract. Save this message as `memory/specs/crew/c11-round-message.md` and the spec below (from "# C11 —" to the end) as `memory/specs/crew/c11-alerts-stay-on-notes.md`. No prototype upload this round: no screen changes.

Rules for this round:
1. Touch only: `app/employee/(tabs)/me.tsx` (§3); new `components/crew/useCopyGuard.ts`, `app/employee/contracts.tsx`, `app/employee/project/[id]/quote.tsx` (§4); `backend/routes/contracts.py` and `backend/tests/test_c9_crew_contract_sign.py` (§5, §6). Nothing under `app/admin/*`; `utils/webPush.ts`, `utils/crewPush.ts`, `components/crew/CrewAlerts.tsx`, `components/crew/SignaturePad.tsx`, `services/pdf.py` and `routes/blobs.py` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. No new words on any screen, no notices, no banners, no pop-up. The crew app has no AI of any kind.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend: §7 items 1–8. `TS_` rows only, deleted at the end; the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
4. Tests only through `backend/scripts/run_tests.sh` with the five files in §6 — never a bare `pytest` (a bare `pytest --collect-only` seeds against the preview backend — PRD, 28 Nov), no full-suite run.
5. Create the What's new entry as a **Draft** (text in §8). Never publish.
6. Report at the end, starting with the words **"Round C11 done"**, as `memory/reports/roundC11-alerts-contract-report.md`: each verify item (§7) as agent-tested or Unverified at both sizes; whether a real push subscription or the stand-in was used; the two pictures of §7.7 (committed paths); the test counts before and after; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c11-alerts-stay-on-notes.md`):

# C11 — Alerts stay on after Sign out; the contract wording copy-protected; the drawn signature printed at full size (spec v2, 29 Nov 2026)

No screen changes, so no prototype change. Live facts read from `main` at e009140. Round C10 edits `app/employee/(tabs)/me.tsx` (a row, a state, a mount): re-read that file before building and find the lines by their content.

## 1. What this round builds (Josh, 29 Nov)

- **A. Alerts stay on.** "The crew app asks to get the notification every time after signing out. The notification should stay on all the time unless the user deletes the app or deletes the account."
- **B. The contract wording cannot be copied** on the crew's own document screen, the way the quote cannot (Round C9). The crew's PDF copy is already pictures of the pages.
- **C. The drawn signature prints at full size** on the signed contract. Today the whole pad is scaled into the 180 × 60 box, so a signature drawn across a quarter of the pad prints about 10 mm wide.

## 2. Live facts

**A**
- `frontend/app/employee/(tabs)/me.tsx:35`: `const signOut = async () => { try { await disablePush(); await forgetPinDevice(); await logout(); } finally { router.replace('/employee/login'); } };` — the import is :12 (`import { disablePush } from '../../../utils/crewPush';`), used nowhere else in the file.
- `utils/webPush.ts:71–78` `disablePush`: deletes this phone's row on the server (`DELETE /employee/push/subscriptions`) **and** calls `sub.unsubscribe()` in the browser. So every Sign out turns this phone's alerts off; at the next sign-in the Dashboard shows "Get buzzed for new jobs" again. A crew member who once closed that card with the × gets no card — their alerts are off and nothing says so.
- The other ways a session ends (`utils/api.ts:151`, an expired token) do not touch the alerts.
- `components/crew/CrewAlerts.tsx:21`: on mount `useCrewPush` reads this phone's subscription, then `syncPush()` saves it again under whoever is signed in. The Dashboard (the card) and Me (the switch) both mount it; Sign out unmounts them (`router.replace('/employee/login')`, a sibling of `(tabs)` in the Stack) and the next sign-in mounts them again.
- Backend, unchanged for A: `POST /employee/push/subscriptions` (`routes/crew_push.py:39–52`) first deletes that endpoint's rows for anyone else — "a phone belongs to one crew member"; `push_for_notification` (`services/crew_push.py:125–137`) sends nothing to a removed crew member (`deleted`); a dead endpoint (404/410 — the app was removed from the phone) is deleted on the next send (:105–107).
- The Me switch (`crew-me-alerts-switch`) calls the hook's `turnOff`, which keeps using `disablePush`.

**B**
- `frontend/app/employee/contracts.tsx:65`: the wording is `<Text style={s.serif} testID="crew-contract-text">{renderFilled(text)}</Text>` (nested `Text`s; an unfilled field is `crew-contract-unfilled`). The question box (`crew-contract-question-input`, a `TextInput`) and the buttons sit outside it. The open document is state in this one screen, not a route; the screen already has a `useFocusEffect` (:36).
- `frontend/app/employee/project/[id]/quote.tsx:63–82`: Round C9's protection, written inline — a `<style id="crew-quote-guard">` added once (`user-select: none` on `[data-testid="crew-quote-paper"]` and everything in it; under print the paper and `crew-quote-note` hidden), and, while the screen is focused, `document` listeners that refuse `copy`, `cut`, `contextmenu`, `dragstart` and `selectstart` inside the paper (`copy` and `cut` also when the selection touches it), removed on blur.
- react-native-web's `Text` sets no `user-select` unless `selectable` is passed, so the contract wording is selectable today.

**C**
- `backend/routes/contracts.py:367–374` `_crew_sig(doc)` returns `data:image/png;base64,{row['data']}` — the stored drawing as it was sent; `_pdf_bytes` :354 prints it at `max-width:180px;max-height:60px`. The web pad sends a 2× canvas (716 × 300 at 390 wide) with a clear background; the native pad (unverified) may send a white one.
- `sign_document` :591–599 checks the prefix, strict base64, the PNG magic bytes and 400,000 bytes — not the picture's dimensions. A 400 KB PNG can declare a very large picture, which the PDF renderer would then decode at countersign.
- Pillow is in `requirements.txt` (12.1.0) and already imported in `routes/estimates_v2.py:120` and `routes/library_variants.py:14`.

## 3. A — `app/employee/(tabs)/me.tsx`

`signOut` no longer calls `disablePush()` — `try { await forgetPinDevice(); await logout(); } finally { router.replace('/employee/login'); }` — and the unused import goes. Nothing else; `utils/webPush.ts`, `utils/crewPush.ts`, `components/crew/CrewAlerts.tsx` untouched. What follows, with no further code: alerts stay on through Sign out and sign-in; a signed-out phone still receives that crew member's alerts; if someone else signs in on the phone the alerts become theirs at once and the first person's stop on this phone; alerts end only by the Me switch, removing or blocking the app on the phone, or the owner removing the crew member.

## 4. B — the wording protected (web only; never pass `selectable`)

- New `components/crew/useCopyGuard.ts`: `export function useCopyGuard(testId: string, alsoHideInPrint: string[] = [])` — Round C9's two blocks moved here unchanged in behaviour, with the test id as a parameter: the style element's id is `crew-guard-{testId}`; its CSS is the same rule for `[data-testid="{testId}"]` and everything in it, and under print hides it and each `alsoHideInPrint` id; the listeners are added in a `useFocusEffect` and removed in its cleanup. Nothing on native.
- `quote.tsx`: the inline blocks :63–82 become `useCopyGuard('crew-quote-paper', ['crew-quote-note'])`; imports no longer needed go. Behaviour on the quote is unchanged.
- `contracts.tsx`: `useCopyGuard('crew-contract-text')` with the other hooks (before the early returns). The list, the header, the question box, the sign sheet and the buttons stay as they are; typing in the question box, and selecting and copying inside it, still work.
- No visual change, no new words, no new test id.

## 5. C — the drawing cut to its ink for the PDF (`backend/routes/contracts.py`)

- New `_trim_sig(b64: str) -> str`, used only by `_crew_sig` (`return f"data:image/png;base64,{_trim_sig(row['data'])}"`). **The stored file is never changed** — the record keeps the drawing exactly as it was made; only the print is cut. The function, as tested against this repo's `_pdf_bytes`:
  ```python
  def _trim_sig(b64: str) -> str:
      """Round C11 — the drawing cut to its ink for the PDF (the stored file is never changed); never smaller than a third of the pad
      each way, so a dot does not fill the box. Any problem returns the drawing as it is."""
      import io
      from PIL import Image
      try:
          im = Image.open(io.BytesIO(base64.b64decode(b64)))
          w, h = im.size
          if w * h > 4_000_000:
              return b64
          im = im.convert("RGBA")
          flat = Image.new("RGB", im.size, "white")
          flat.paste(im, mask=im.getchannel("A"))
          box = flat.convert("L").point(lambda v: 255 if v < 200 else 0).getbbox()  # ink = clearly darker than white, on a clear or a white pad
          if not box:
              return b64
          left, top, right, bottom = box
          m = max(8, round(min(w, h) * 0.04))
          cw = min(w, max(right - left + 2 * m, w // 3))
          ch = min(h, max(bottom - top + 2 * m, h // 3))
          x0 = int(min(max((left + right) / 2 - cw / 2, 0), w - cw))
          y0 = int(min(max((top + bottom) / 2 - ch / 2, 0), h - ch))
          out = io.BytesIO()
          im.crop((x0, y0, x0 + cw, y0 + ch)).save(out, "PNG")
          return base64.b64encode(out.getvalue()).decode()
      except Exception:  # noqa: BLE001 — the name still prints; the drawing prints uncut
          return b64
  ```
  Measured: a 716 × 300 pad with a small signature → 238 × 100; a wide one → 607 × 148; a white 1080 × 450 pad → 360 × 150; a dot or ink in a corner → 238 × 100; a blank pad, a picture over 4,000,000 pixels, bad base64 or a non-picture → returned unchanged.
- `sign_document`, inside the existing PNG check: the decoded bytes must also be at least 24 long with `raw[12:16] == b"IHDR"`, and the declared width and height (`int.from_bytes(raw[16:20], "big")`, `raw[20:24]`) each between 1 and 4,000; otherwise the same 400 `Signature must be a drawn PNG image.` and nothing is written. (The pads send about 716 × 300 and 1080 × 450.)
- Only documents countersigned from now on print the cut drawing; stored PDFs are not made again. `_pdf_bytes`, the box size, the admin routes and `services/pdf.py` are untouched.

## 6. Tests — `tests/test_c9_crew_contract_sign.py` (add; keep its fixture and teardown)

1. `_trim_sig` in process, pictures made with Pillow in the test: the five measured cases above come out at the measured sizes (±2 px), the cut still contains ink, and the four "unchanged" cases return the input.
2. Sign refused, 400 with the exact line, the document still `sent`, no `private_files` row: a PNG header declaring 5000 × 5000; PNG magic bytes with no `IHDR`. Add them to the existing refusals' parameter list.
3. The existing drawn sign (the 2 × 2 PNG) still returns 200.

Run only through `backend/scripts/run_tests.sh` with the five contract files (`test_c9_crew_contract_sign.py`, `test_r22_contracts.py`, `test_r78_contracts.py`, `test_r87_fix_h.py`, `test_contract_crew_copy_inproc.py`), before and after; counts from the runner's own summary line. Never a bare `pytest`. No full-suite run this round.

## 7. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the owner's tenant read-only)

A test browser cannot always make a real push subscription. Where it cannot, stand one in before the app loads (an init script): `Notification.permission` → `'granted'`, and `navigator.serviceWorker.getRegistration` → an object whose `pushManager.getSubscription()` resolves to `{ endpoint: 'https://ts-c11.invalid/push/<random>', toJSON() → { endpoint, keys: { p256dh: 'ts', auth: 'ts' } }, unsubscribe: <a counter> }`. Say in the report which was used.

1. **A — Sign out leaves the alerts**: TS_ crew A signed in, alerts on (no `crew-alerts-card` on the Dashboard; the Me switch on) → Me › Sign out → the login screen. During it: no `DELETE /api/employee/push/subscriptions`; `unsubscribe` not called; the endpoint's TS_ row still under A.
2. **A — Back in, nothing to do**: A signs in again → no `crew-alerts-card`; the Me switch on; one `POST /api/employee/push/subscriptions` went out.
3. **A — The next person takes over**: A signs out, TS_ crew B (same business, made for the check) signs in on the same browser → a `POST /api/employee/push/subscriptions` with B's token; the endpoint has exactly one row, B's.
4. **A — The switch still turns them off**: B turns the Me switch off → the `DELETE`, `unsubscribe` once, no row left; the card is back on the Dashboard (unless dismissed on this phone). After Sign out the PIN device is forgotten and the old token refused, as today.
5. **B — The wording**: on a `sent` TS_ document and on a `signed` one: `getComputedStyle` of `crew-contract-text` and of a nested piece of it reads `user-select: none`; `getSelection().selectAllChildren(el)` then `toString()` yields none of its words; `copy`, `cut` and `contextmenu` dispatched on it come back `defaultPrevented`; a select-all of the page then `copy` on `document.body` comes back `defaultPrevented`; under print media it is not visible. The question box takes typing, and a `copy` with the selection inside it is not prevented. On the list, on Me and on the job page a `copy` is not prevented.
6. **B — The quote as before**: Round C9's §6.4 checks again (style, select-all, copy / cut / contextmenu, print, the job page still copies).
7. **C — The print**: a TS_ document signed on the pad with a **small** drawing (a stroke across about a quarter of the pad), countersigned through the API; page 1 of the owner's `GET …/pdf` rendered to a picture: the drawing's ink is at least 80 px wide at 96 px to the inch (it is under 45 today). Save that picture and the crew copy's page 1 as `memory/reports/roundC11/signed-small-owner.png` and `signed-small-crew.png` (committed — `test_reports/` is not on GitHub). The stored `private_files` row still holds the drawing at its full pad size.
8. **Housekeeping**: the diff is `app/employee/(tabs)/me.tsx`, `app/employee/contracts.tsx`, `app/employee/project/[id]/quote.tsx`, new `components/crew/useCopyGuard.ts`, `backend/routes/contracts.py`, `backend/tests/test_c9_crew_contract_sign.py` and nothing else in code; `app/admin/*` untouched; TS_ rows deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 8. What's new — Draft (never published)

Card title **Alerts stay on, contracts stay put**. Text: "Phone alerts now stay on when a crew member signs out and back in. A crew member's contract can no longer be copied from their screen. A drawn signature now prints at full size on the signed copy."

## 9. Decisions (taken 29 Nov on Josh's messages; reversible)

1. **The phone keeps buzzing while signed out** — "stay on all the time". Alternative: quiet while signed out and back on by itself at the next sign-in.
2. **The Me switch stays** as the one way to turn alerts off inside the app.
3. **A phone belongs to whoever signed in last** (already the server's rule).
4. **The wording is protected; the job page stays copyable** (Josh, 29 Nov: "let them") so a crew member can copy an address or a paint name. No watermark, no screenshot blocking (Josh: "no need").
5. **The cut is made at print time on the server**, so the record keeps the full drawing and both pads (web, phone) are covered by one function.
6. **A drawing may be at most 4,000 px a side.**

## 10. Test ids

None new. Used: `crew-alerts-card`, `crew-me-alerts`, `crew-me-alerts-switch`, `crew-me-signout`, `crew-contract-text`, `crew-contract-unfilled`, `crew-contract-question-input`, `crew-quote-paper`, `crew-quote-note`.
