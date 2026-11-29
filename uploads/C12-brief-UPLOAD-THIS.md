Round C12 — one round for the crew app, in three parts. **It replaces the Round C10 message of 28 Nov** (saved under `memory/specs/crew/`, nothing built): stop waiting for the 260,072-byte prototype; the demo is Part 1 here, with this round's prototype.

- **Part 1 (spec C10): the crew demo** — once after the update, two small moving pictures show where the time clock went and how to see the whole job line by line; replayable from Me.
- **Part 2 (spec C11): three small things** — phone alerts stay on after Sign out; the contract wording on the crew's own screen cannot be copied; a drawn signature prints at full size on the signed contract.
- **Part 3 (spec C12): must reads** — the owner's short rules; every crew member taps Got it on each, when joining and whenever one changes. (The owner's page is the admin chat's; this round builds the storage, the routes and the crew screens.)

Save this file as `memory/specs/crew/c12-round-message.md` and the three specs below as `memory/specs/crew/c10-crew-demo-notes.md` (over the saved one), `c11-alerts-stay-on-notes.md` and `c12-must-reads-notes.md` (each runs from its "# C1x —" line to the next spec's title or the end). The prototype is the `C12-prototype-UPLOAD-THIS.html` uploaded with this brief (264,473 bytes, md5 91ccfa51425fece6181a7abcc5b0a0f8): save it over `memory/specs/crew/c1-crew-shell.html`. If it has not arrived when you read this, or its size or md5 differ, save this brief and the specs and wait for it; do not build from an older shell.

Rules for this round:
1. **Order and commits**: Part 1, then Part 2, then Part 3; at least one commit per part (its code and its tests together), the part named in the commit message. Each part touches only the files its own spec lists (C10: its opening paragraph and §4; C11: §3–§6; C12: §10). Later parts edit files an earlier part edited (`app/employee/(tabs)/me.tsx`, `(tabs)/dashboard.tsx`): find the lines by their content, not by the line numbers in the specs. If something you need is not on a part's list, stop and say so in the report rather than widening.
2. **Never**: anything under `app/admin/*`; a new package; an env change; an image or video file; a notice, banner or pop-up the specs do not name. The crew app has no AI of any kind. Every string is in the specs, exact.
3. **If the round cannot be finished in one go**, finish the part in hand and stop there: never leave a part half-built. The report says which parts are done.
4. **Screen checks**: testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend. The lists: C10 §6 (1–10), C11 §7 (1–8), C12 §6 (1–7). Once Part 1 is built, every other screen check sets the demo's key before signing in (C10 §6.10), or the demo sits over the Dashboard.
5. **Tests** only through `backend/scripts/run_tests.sh` with named files — never a bare `pytest` (a bare `pytest --collect-only` seeds against the preview backend — PRD, 28 Nov) and no full-suite run. Before and after: the five contract files of C11 §6, `tests/test_r79_crew_settings.py`, `tests/test_admin_crew_settings_effect.py`, `tests/test_c5_crew_documents.py`, `tests/test_c8_crew_invites.py`, and the new `tests/test_c12_must_reads.py`. Counts from the runner's own summary line.
6. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; settings you change on the TS_ business put back; no `rm -rf` outside `memory/tmp` and `/tmp`.
7. **What's new**: three **Draft** cards (C10 §7, C11 §8, C12 §7). Never publish.
8. **Pictures the owner must see** go under `memory/reports/roundC12/` and are committed (`test_reports/` is not on GitHub): the demo's two pages, the two signed-contract pictures of C11 §7.7, and at 390 wide the must-reads Dashboard row, screen and joining step.
9. **Report** at the end, starting with the words **"Round C12 done"**, as `memory/reports/roundC12-report.md`: per part — its commits, its changed files, each verify item as agent-tested or Unverified at both sizes with the testing-agent iteration numbers; the test counts before and after; whether a real push subscription or the stand-in was used (C11 §7); the demo key other harnesses must set; env changes (none); then one "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Where a prototype and a spec differ, the spec wins.

=====================================================================
SPEC 1 OF 3 — save as `memory/specs/crew/c10-crew-demo-notes.md`
=====================================================================

# C10 — The crew demo (spec v1.4, 29 Nov 2026) — Part 1 of Round C12

Prototype `c1-crew-shell.html` (264,473 bytes, md5 91ccfa51425fece6181a7abcc5b0a0f8; the demo in it is unchanged since v1.3, the must-reads screens in it are Part 3's) at 390 × 844, then 360 × 800: `?screen=app&tab=today&demo=1` (the demo over the Dashboard), `?screen=app&tab=me` → **What's new in the app** (the replay). Live facts read from `main` at f237013; every file cited is unchanged at e009140 (Round C9 and the admin round after it touched none of them). Re-read the cited lines before building. Frontend only; no backend change. This part's own touch list: new `components/crew/AppDemo.tsx`; `app/employee/(tabs)/dashboard.tsx` (the state, the focus flag, the effect and the mount in §4.2); `app/employee/(tabs)/me.tsx` (the state, the one row and the mount in §4.3); `components/crew/PhotoSheet.tsx` and `components/crew/EdgeClock.tsx` untouched. It opens by itself once per crew member on a phone and never again by itself; never over the accomplishment popup, during onboarding, on the PIN screen or on any screen but the Dashboard; closing it any way marks it seen.

## 1. What this round builds

The time clock left the Dashboard for the left edge in C7, and the job page gained the whole scope. A crew member opening the app after the update needs to be shown both, once.

**The demo**: a sheet over the Dashboard with two small moving pictures, each a drawn mock-up of the phone (plain views, no video, no image files), each with a title and a few lines of words:

1. **The time clock moved to the left edge** — a finger swipes in from the left edge, the clock panel slides out, the finger taps Sign in, the status turns green.
2. **The whole job, line by line** — a job page with "The work · 3 areas · 9 lines"; a finger taps a line and it opens to a note and a marked photo.

The quote has no page in the demo (Josh, 28 Nov: "do just the one and two"); nothing in it says "quote".

**Next**, **Back**, **Skip**, two dots, **Got it** on the last. A sideways swipe turns the page. It opens by itself once per crew member on a phone — the first time the Dashboard is ready and in front — and never again by itself. **Me › Account › What's new in the app** plays it again.

## 2. Live facts (main at f237013, unchanged at e009140)

- `frontend/app/employee/(tabs)/dashboard.tsx`: `const { user } = useAuthStore()` :31; `notifs, …, loaded: notifsLoaded, load, markRead` from `useCrewStore()` :32; `waited` :34–35 (true after 4 s); `const [popup, setPopup]` :37; the focus effect :39; the popup effect :52–55 (deps `[notifs]`: an unread `accomplishment` notification and no popup → `setPopup`); `const ready = waited || (…)` :69 — so `ready` can turn true on the 4 s timer **before** the notifications have answered; the root views :72; `CrewAlertsCard` :83; `<AccomplishmentPopup …>` :143 (a `Modal`; its close marks the notification read, then clears `popup` when the request returns; its close button is `crew-accomplishment-close`). `notifType` is imported :11.
- Tabs stay mounted once visited (no `freezeOnBlur` in `(tabs)/_layout.tsx`), so an effect on the Dashboard keeps running while another tab or a pushed screen is in front. expo-router here exports `useFocusEffect` (used :39), not `useIsFocused`.
- `frontend/app/employee/(tabs)/me.tsx`: `user` :23; `useState` imported :4; the Account section :79–83 — `<Row first icon="keypad-outline" title="PIN sign-in" … testID="crew-me-pin" />` then `<Row icon="log-out-outline" title="Sign out" tone="danger" … testID="crew-me-signout" />`. `Row` (`(tabs)/_layout.tsx:104`) takes `icon, title, sub, onPress, testID, first` (and `count, tone, right, dim, dot`); its sub is one line (`numberOfLines={1}` :112) with about 208 px of room at 360 wide.
- `frontend/components/crew/PhotoSheet.tsx`: `Sheet({ visible, onClose, title?, children, testID })` :9–19 — a `Modal` (slide), a `Pressable` scrim whose press is `onClose` (`{testID}-scrim`), a `Pressable` sheet (`testID`) anchored to the bottom (`sh.sheet` :61: padding 8 top, 28 bottom, 16 sides, max width 430, no max height, no scroll view) with the grab bar; it takes no other props. `SheetButton({ label, onPress, primary, testID, disabled })` :28 — without `primary` it is the outline look (`sh.btnOutline` :69); `sh.btn` :67 is 52 px tall with `marginTop: 8` and takes no style. Two buttons side by side are done as in `components/crew/PasswordSheet.tsx:37–40`: a row with `gap: 10` and each button in a `<View style={{ flex: 1 }}>`.
- On the web a `Modal` is portaled to `document.body` above everything (z-index 9999): the edge clock (`components/crew/EdgeClock.tsx`, handle zIndex 40) and the tab bar are under it, and the column's edge swipe cannot fire inside it. react-native-web fires `onPress` from the DOM `click`: a touch drag makes no click, but a **mouse** drag begun on the sheet and released over the dim clicks the scrim. The sheet `Pressable` takes the responder on touch start, so a pan handler that only asks on move (EdgeClock's capture pattern :51) is never asked inside it.
- A flag kept on the phone with AsyncStorage: `utils/crewPin.ts:1,5–11` (default import from `@react-native-async-storage/async-storage`; on the web it is `localStorage` under the raw key). Sign-out clears only the auth keys and the PIN device; two crew members can use one phone, so the flag is per crew member.
- Animation in the crew app today is `Animated.timing` in `EdgeClock.tsx:44–46`; no loop, no reduced-motion handling. On react-native-web `AccessibilityInfo.isReduceMotionEnabled()` returns a Promise; `aria-hidden` is forwarded to the DOM (`accessibilityElementsHidden` is not); `interpolate` accepts percent strings when every output has the same shape.

## 3. Strings (exact)

Kicker `What's new` · **Skip** · **Back** · **Next** · **Got it**.

1. `The time clock moved to the left edge` — `Tap the line on the left edge of the screen, or swipe in from it, to sign in and out. It is there on every screen, and it turns green while you are on the clock.`
2. `The whole job, line by line` — `Open a job to see every area and every line of the work. Tap a line for its note, its paint and the marked photos.`

Inside the pictures (tiny, part of the drawing): `Signed out`, `Signed in`, `Sign in`, `THE WORK · 3 AREAS · 9 LINES`.

Me row: title `What's new in the app`, sub `A short tour of the changes`.

## 4. Frontend (`app/employee/*`, `components/crew/*` only)

### 4.1 `components/crew/AppDemo.tsx` (new)
- `export const demoKey = (userId: string) => `pthq_crew_demo_v1:${userId}`;` `export async function demoSeen(userId)` — AsyncStorage `getItem(...) === '1'`, and **true on any error** (a phone that cannot store the flag is never nagged); `export async function markDemoSeen(userId)` — `setItem(..., '1')`, errors swallowed.
- `export function AppDemo({ visible, onClose }: { visible: boolean; onClose: () => void })`: the existing `Sheet` with no `title`, `testID="crew-demo"` (so the dim is `crew-demo-scrim`). The live sheet's own padding and width stand; the prototype's sheet chrome does not apply. Inside it one wrapper `View` carrying the pan handlers, and in it, top to bottom:
  - a row 44 px tall: the kicker left (`crew-demo-kicker`, 12.5 px semi-bold, upper case, letter spacing 0.75, `textMuted`), **Skip** right (`crew-demo-skip`, 44 px tall, 14.5 px semi-bold, `accent`);
  - the picture, centred, 2 px above and 14 px below (`crew-demo-stage`, `aria-hidden`); only the current page's picture is mounted;
  - the title (`crew-demo-title`, the display font, 22 px, line height 26, `minHeight: 52`, 6 px below) and the words (`crew-demo-body`, 15 px, line height 22, `textSecondary`, `minHeight: 92`) — the two minimums keep the sheet the same height on both pages (it is anchored to the bottom, so a shorter page would drop the top);
  - the dots, 6 px below (`crew-demo-dots`: two 7 px dots 6 px apart in `borderStrong`, the current one 18 px wide in `accent`);
  - the buttons: a row with `gap: 10` and `marginTop: 4` (the buttons' own 8 makes 12), each `SheetButton` in a `<View style={{ flex: 1 }}>`: **Back** (`crew-demo-back`, no `primary`) only from page 2, and **Next** / **Got it** (`crew-demo-next`, `primary`), full width when it is alone.
- State: `page` 0–1, reset to 0 each time `visible` turns true. Next on the last page, Skip and a tap on the dim all call `onClose`.
- **The swipe**: a `PanResponder` on the wrapper with `onStartShouldSetPanResponder: () => true` and `onMoveShouldSetPanResponder` (a mostly horizontal move), decided in `onPanResponderRelease`: `dx < −50` and not on the last page → next; `dx > 50` → back. A swipe never closes the demo. Keep `swipedAt = useRef(0)`, set on release of a pan; the `onClose` handed to `Sheet` ignores a close within 400 ms of it (the mouse case in §2 — EdgeClock's `tapOk` pattern).
- **The pictures**: each a 176 × 236 view, `borderWidth: 2`, `borderColor: t.colors.borderStrong`, `borderRadius: 22`, `backgroundColor: t.colors.bg`, `overflow: 'hidden'`, `testID` `crew-demo-pic-clock` / `crew-demo-pic-work`; when the window is shorter than 640 px the picture is drawn at 0.75 scale so the sheet still fits. Content is grey bars (7 px tall, radius 4, `borderStrong`; the "title" bars 9 px and dark), small white cards (radius 9, 1 px border) and the tiny words in §3 (the semi-bold body font). The prototype's `/* ---- C10 */` CSS block is the reference for the sizes, colours and positions of the pictures; where CSS has no direct form, use the plain equivalent (the photo tile a flat `#CFC7B6`, its marker a 7 px ring with a 2 px `danger` border). The moving parts carry test ids: the clock panel `crew-demo-pic-panel` (vertically centred in the mock: `top: '50%'` and a `translateY` of −50 %, or a centring wrapper), the line's detail `crew-demo-pic-detail`.
- **Motion**: per picture one `Animated.Value`; on each start `setValue(0)` and a **new** `Animated.loop(Animated.timing(v, { toValue: 1, duration: 5200, easing: Easing.linear, useNativeDriver: false }))` (a stopped loop cannot be restarted); stopped when the page leaves or the sheet closes. Everything is an `interpolate` of it with `easing: Easing.bezier(0.25, 0.1, 0.25, 1)` on each segment (the prototype's CSS default), outputs all of one shape (`'0%'`, never `0`). Fractions of the 5.2 s loop:
  - Picture 1: the panel's `translateX` `'-104%'` until 0.16, `'0%'` from 0.30 to 0.86, back by 0.97; a dim over the mock screen follows the same curve (opacity 0 → 1 → 0); the finger (a 22 px `accent` circle at 0.42 opacity) appears at the left edge at 0.10, travels 80 px right by 0.28, fades by 0.34, reappears on the Sign in button from 0.52 to 0.58, fades by 0.64; from 0.60 to 0.94 the status dot and the edge line are `success` and the label reads "Signed in" (two labels cross-fading).
  - Picture 2: the finger shows on the second line from 0.18 to 0.28; the line's detail (a 30 px photo tile, three bars) grows from 0 to 44 px between 0.28 and 0.40, holds to 0.90, closes by 0.99.
- **Reduced motion**: `AccessibilityInfo.isReduceMotionEnabled()` when the sheet opens. Until it answers, and whenever it is true, no loop runs, no finger is drawn, and each picture stands on its end state (the panel out with the green dot and "Signed in"; the line open). When it answers false the loop starts.

### 4.2 `app/employee/(tabs)/dashboard.tsx`
- `const [demo, setDemo] = useState(false)`; `const [focused, setFocused] = useState(false)` set true in a `useFocusEffect` and false in its cleanup; `const asked = useRef(false)`; `const alive = useRef(true)` cleared on unmount.
- The effect — the guard is set **last**, after every gate has passed:
  ```ts
  useEffect(() => {
    if (asked.current || !ready || !notifsLoaded || !focused || !user?.id || user.role !== 'employee') return;
    if (popup || notifs.some((n) => notifType(n) === 'accomplishment' && !n.read)) return; // the popup goes first
    asked.current = true;
    demoSeen(user.id).then((seen) => { if (alive.current && !seen) setDemo(true); });
  }, [ready, notifsLoaded, focused, user?.id, popup, notifs]);
  ```
  `notifsLoaded` is needed as well as `ready`, which can come from the 4 s timer.
- `<AppDemo visible={demo} onClose={() => { setDemo(false); if (user?.id) markDemoSeen(user.id); }} />` beside the popup at the end of the screen. Nothing else on the Dashboard changes.

### 4.3 `app/employee/(tabs)/me.tsx`
- `const [demo, setDemo] = useState(false)`. In Account, between PIN sign-in and Sign out: `<Row icon="sparkles-outline" title="What's new in the app" sub="A short tour of the changes" onPress={() => setDemo(true)} testID="crew-me-demo" />`, and `<AppDemo visible={demo} onClose={() => { setDemo(false); if (user?.id) markDemoSeen(user.id); }} />`.

## 5. Backend

None. No route, no setting, no test file, and no `pytest` run (a bare `pytest --collect-only` seeds against the preview backend — PRD, 28 Nov).

## 6. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha; the owner's tenant read-only)

1. **First open**: a TS_ crew member with no `pthq_crew_demo_v1:{id}` in `localStorage` signs in with the password (the PIN screen comes first on a phone without one: **Not now**) → the Dashboard's cards appear → the demo opens over them: the kicker, Skip, picture 1, its title and words, two dots, Next full width, no Back; the sheet fits inside the screen with no sideways scroll at both sizes.
2. **The pictures move**: on page 1 `crew-demo-pic-panel`'s right edge is at the mock's left edge at one moment and well inside it about two seconds later; on page 2 `crew-demo-pic-detail`'s height goes from 0 to about 44. Nothing in the demo says "quote".
3. **Paging**: Next → 2 (Back appears, the button reads Got it); the kicker's position does not move between the pages; Back returns; a real touch swipe (touch events with moves, not synthetic pointer events) left turns to page 2 and right turns back; a left swipe on page 2 does nothing; Got it closes it; `localStorage` now holds the key with `1`; the Dashboard is as it was (the alerts card, today's job, the edge handle).
4. **Once**: reload and sign in again → no demo. Remove the key and reload → it opens again; Skip → closed and the key set. Remove the key and reload; a tap on the dim near the top of the screen → closed and the key set. Once with the mouse: a drag begun on the sheet and released over the dim leaves the demo open.
5. **Under it**: with the demo open, the element at the edge handle's position and at a tab's position belongs to the demo's Modal (neither can be used).
6. **The popup first**: with an unread `accomplishment` notification for the TS_ crew member and no key, the accomplishment popup shows first; close it (`crew-accomplishment-close`) and the demo opens after the popup has gone (never both at once).
7. **Only on the Dashboard**: with no key, open a job page straight after sign-in before the Dashboard has shown the demo (or switch to Jobs within the first second) — the demo does not open over another screen; it opens on the return to the Dashboard.
8. **Me**: Account shows PIN sign-in, What's new in the app, Sign out, in that order, the row's sub on one line uncut at 360 wide; the row opens the demo on page 1 whatever the key says.
9. **Reduced motion** (emulated): the pictures stand still on their end states, no finger.
10. **Housekeeping**: `c7_ui.py`, `c8_ui.py` and any later crew screen harness must set the key before signing in, or the demo will sit over the Dashboard — say so in the report. `app/admin/*` diff empty; no backend diff; TS_ torn down (0 rows); no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 7. What's new — Draft (never published)

Card title **A quick tour for your crew**. Text: "The first time each crew member opens the app after this update, two short pictures show where the time clock went and how to see the whole job, line by line. They can watch it again from Me."

## 8. Decisions (taken 28 Nov on Josh's "ask Emergent to build a small demo for the crew"; reversible)

1. **It opens by itself once**, because the Sign in button moved and people will look for it; and it can be replayed from Me. Alternative: the Me row alone.
2. **Once per crew member per phone** (a flag on the phone, keyed by the crew member). A new phone shows it again. Alternative: a flag on the account (a backend change).
3. **Everyone sees it once**, new starters too, after their first sign-in reaches the Dashboard.
4. **Drawn pictures, not a video**: nothing to host, nothing to load, and they follow the app's colours.
5. **Two pages**: the clock and the work. Josh cut the quote page on 28 Nov ("do just the one and two").
6. **The pictures do not follow the owner's switches** (a business with photos off still sees the photo tile in picture 2). Say if they should.

## 9. Test ids

`crew-demo` (the sheet), `crew-demo-scrim`, `crew-demo-kicker`, `crew-demo-skip`, `crew-demo-stage`, `crew-demo-pic-clock`, `crew-demo-pic-panel`, `crew-demo-pic-work`, `crew-demo-pic-detail`, `crew-demo-title`, `crew-demo-body`, `crew-demo-dots`, `crew-demo-back`, `crew-demo-next`, `crew-me-demo`. (In the prototype `crew-demo` sits on the dim; the live `Sheet` puts it on the sheet — the spec wins.)

=====================================================================
SPEC 2 OF 3 — save as `memory/specs/crew/c11-alerts-stay-on-notes.md`
=====================================================================

# C11 — Alerts stay on after Sign out; the contract wording copy-protected; the drawn signature printed at full size (spec v2.1, 29 Nov 2026) — Part 2 of Round C12

No screen changes in this part. Live facts read from `main` at e009140; parts B and C checked by a second reader. Part 1 of this round edits `app/employee/(tabs)/me.tsx` (a row, a state, a mount): find the lines by their content.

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
- `sign_document` :591–600 checks the prefix, strict base64, the PNG magic bytes and 400,000 bytes — not the picture's dimensions. A 400 KB PNG can declare a very large picture, which the PDF renderer would then decode at countersign.
- Pillow is in `requirements.txt` (12.1.0) and already imported in `routes/estimates_v2.py:120` and `routes/library_variants.py:14`.

## 3. A — `app/employee/(tabs)/me.tsx`

`signOut` no longer calls `disablePush()` — `try { await forgetPinDevice(); await logout(); } finally { router.replace('/employee/login'); }` — and the unused import goes. Nothing else; `utils/webPush.ts`, `utils/crewPush.ts`, `components/crew/CrewAlerts.tsx` untouched. What follows, with no further code: alerts stay on through Sign out and sign-in; a signed-out phone still receives that crew member's alerts; if someone else signs in on the phone the alerts become theirs at once and the first person's stop on this phone; alerts end only by the Me switch, removing or blocking the app on the phone, or the owner removing the crew member.

## 4. B — the wording protected (web only; never pass `selectable`)

- New `components/crew/useCopyGuard.ts`: `export function useCopyGuard(testId: string, alsoHideInPrint: string[] = [])` — Round C9's two blocks moved here unchanged in behaviour, with the test id as a parameter: the style element's id is `crew-guard-{testId}`; its CSS is the same rule for `[data-testid="{testId}"]` and everything in it, and under print hides it and each `alsoHideInPrint` id; the listeners are added in a `useFocusEffect` and removed in its cleanup. Nothing on native.
- `quote.tsx`: the inline blocks :63–82 become `useCopyGuard('crew-quote-paper', ['crew-quote-note'])`; of the imports only `useEffect` and `Platform` are no longer needed (`useCallback` and `useFocusEffect` still serve the load). Behaviour on the quote is unchanged. In the hook, build the CSS from the string at :67 as it is (it also carries `-webkit-user-select`, `-webkit-touch-callout` and `!important` on the print rule) and do not make `alsoHideInPrint` an effect dependency (a fresh array every render would re-subscribe the listeners).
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
- `sign_document`, inside the existing PNG check: the decoded bytes must also be at least 24 long with `raw[12:16] == b"IHDR"`, and the declared width and height (`int.from_bytes(raw[16:20], "big")`, `raw[20:24]`) each between 1 and 4,000 and together at most 4,000,000 pixels (the size `_trim_sig` will open); otherwise the same 400 `Signature must be a drawn PNG image.` and nothing is written. (The pads send about 716 × 300 and 1080 × 450.)
- Only documents countersigned from now on print the cut drawing; stored PDFs are not made again (the one exception is as today: a stored copy that cannot be read is rendered again on request, :530–533). `_pdf_bytes`, the box size, the admin routes and `services/pdf.py` are untouched.

## 6. Tests — `tests/test_c9_crew_contract_sign.py` (add; keep its fixture and teardown)

1. `_trim_sig` in process, pictures made with Pillow in the test: a small signature on a clear 716 × 300 pad, the same on a white 1080 × 450 pad, a dot and ink in a corner come out at the measured sizes (±2 px); for a wide stroke the cut is the ink's own box plus the margin each side (the size depends on the stroke); every cut still contains ink; the four "unchanged" cases return the input.
2. Sign refused, 400 with the exact line, the document still `sent`, no `private_files` row: a PNG header declaring 5000 × 5000; PNG magic bytes with no `IHDR`; a header declaring 3000 × 3000. Add them to the existing refusals' parameter list (:89–94) with an id each.
3. The existing drawn sign (the 2 × 2 PNG) still returns 200.

Run only through `backend/scripts/run_tests.sh` with the five contract files (`test_c9_crew_contract_sign.py`, `test_r22_contracts.py`, `test_r78_contracts.py`, `test_r87_fix_h.py`, `test_contract_crew_copy_inproc.py`), before and after; counts from the runner's own summary line. Never a bare `pytest`. No full-suite run this round.

## 7. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the owner's tenant read-only)

A test browser cannot always make a real push subscription. Where it cannot, stand one in before the app loads (an init script): `Notification.permission` → `'granted'`, and `navigator.serviceWorker.getRegistration` → an object whose `pushManager.getSubscription()` resolves to `{ endpoint: 'https://ts-c11.invalid/push/<random>', toJSON() → { endpoint, keys: { p256dh: 'ts', auth: 'ts' } }, unsubscribe: <a counter> }`. Say in the report which was used.

1. **A — Sign out leaves the alerts**: TS_ crew A signed in, alerts on (no `crew-alerts-card` on the Dashboard; the Me switch on) → Me › Sign out → the login screen. During it: no `DELETE /api/employee/push/subscriptions`; `unsubscribe` not called; the endpoint's TS_ row still under A.
2. **A — Back in, nothing to do**: A signs in again → no `crew-alerts-card`; the Me switch on; one `POST /api/employee/push/subscriptions` went out.
3. **A — The next person takes over**: A signs out, TS_ crew B (same business, made for the check) signs in on the same browser → a `POST /api/employee/push/subscriptions` with B's token; the endpoint has exactly one row, B's.
4. **A — The switch still turns them off**: B turns the Me switch off → the `DELETE`, `unsubscribe` once, no row left; the card is back on the Dashboard (unless dismissed on this phone). After Sign out the PIN device is forgotten and the old token refused, as today.
5. **B — The wording**: on a `sent` TS_ document and on a `signed` one: `getComputedStyle` of `crew-contract-text` and of a nested piece of it reads `user-select: none`; `getSelection().selectAllChildren(el)` then `toString()` yields none of its words; `copy`, `cut` and `contextmenu` dispatched on it come back `defaultPrevented`; a select-all of the page then `copy` on `document.body` comes back `defaultPrevented`; under print media it is not visible. On the `sent` one (the only one with a question box) the box takes typing, and a `copy` with the selection inside it is not prevented. On the list, on Me and on the job page a `copy` is not prevented.
6. **B — The quote as before**: Round C9's §6.4 checks again (style, select-all, copy / cut / contextmenu, print, the job page still copies).
7. **C — The print**: a TS_ document signed on the pad with a **small** drawing (a stroke across about a quarter of the pad), countersigned through the API; page 1 of the owner's `GET …/pdf` rendered to a picture: the drawing's ink is at least 80 px wide at 96 px to the inch (it is under 45 today). Save that picture and the crew copy's page 1 as `memory/reports/roundC12/signed-small-owner.png` and `signed-small-crew.png` (committed — `test_reports/` is not on GitHub). The stored `private_files` row still holds the drawing at its full pad size.
8. **Housekeeping**: the diff is `app/employee/(tabs)/me.tsx`, `app/employee/contracts.tsx`, `app/employee/project/[id]/quote.tsx`, new `components/crew/useCopyGuard.ts`, `backend/routes/contracts.py`, `backend/tests/test_c9_crew_contract_sign.py` and nothing else in code; `app/admin/*` untouched; TS_ rows deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 8. What's new — Draft (never published)

Card title **Alerts stay on, contracts stay put**. Text: "Phone alerts now stay on when a crew member signs out and back in. A crew member's contract can no longer be copied from their screen. A drawn signature now prints at full size on the signed copy."

## 9. Decisions (taken 29 Nov on Josh's messages; reversible)

1. **The phone keeps buzzing while signed out** — "stay on all the time". Alternative: quiet while signed out and back on by itself at the next sign-in.
2. **The Me switch stays** as the one way to turn alerts off inside the app.
3. **A phone belongs to whoever signed in last** (already the server's rule).
4. **The wording is protected; the job page stays copyable** (Josh, 29 Nov: "let them") so a crew member can copy an address or a paint name. No watermark, no screenshot blocking (Josh: "no need").
5. **The cut is made at print time on the server**, so the record keeps the full drawing and both pads (web, phone) are covered by one function.
6. **A drawing may be at most 4,000 px a side and 4,000,000 pixels.**

## 10. Test ids

None new. Used: `crew-alerts-card`, `crew-me-alerts`, `crew-me-alerts-switch`, `crew-me-signout`, `crew-contract-text`, `crew-contract-unfilled`, `crew-contract-question-input`, `crew-quote-paper`, `crew-quote-note`.

=====================================================================
SPEC 3 OF 3 — save as `memory/specs/crew/c12-must-reads-notes.md`
=====================================================================

# C12 — Must reads (spec v1.1, 29 Nov 2026) — Part 3 of Round C12

Josh, 29 Nov: "yes to this" ("Must read" sections with a Got it each); on the prototype: "this is good". Who writes them: **the business owner**, in Settings › Crew app (the admin chat's page, not this round). Prototype `c1-crew-shell.html` (264,473 bytes, md5 91ccfa51425fece6181a7abcc5b0a0f8) at 390 × 844, then 360 × 800: `?screen=app&tab=today&must=2` (the Dashboard row), `?screen=must&must=2` (the screen), `?screen=app&tab=me&must=2` (the Me row), `?screen=onboarding&must=2&step=4` (the joining wizard), `&must=all` (everything read), no flag (a business with none). Live facts read from `main` at e009140 and checked by a second reader; Parts 1 and 2 of this round edit `(tabs)/me.tsx` and `(tabs)/dashboard.tsx` first, so find the lines by their content.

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
