Round C14 — The job page breathes: more room between the blocks of the crew's job page, top to bottom. Spacing only — no words change, nothing is added or removed, and every other screen keeps its spacing. Save this message as `memory/specs/crew/c14-round-message.md` and the spec below (from "# C14 —" to the end) as `memory/specs/crew/c14-job-page-spacing-notes.md`. The prototype is the `C14-prototype-UPLOAD-THIS.html` Josh uploads (270,512 bytes, md5 a6bf65cc7b37b281ec4de17926bbeacd): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

Rules for this round:
1. Touch only: `frontend/app/employee/project/[id].tsx`, `frontend/components/crew/ScopeBody.tsx`, and in `frontend/app/employee/(tabs)/_layout.tsx` the one optional `style` prop on `Sect` (§3) — `ui.sectRow` itself is not changed. Nothing under `app/admin/*`; no backend change; no new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The numbers in §3 are the values to set; the prototype shows the look (its own CSS numbers differ slightly). No words change. No notices, no banners, no pop-ups. The crew app has no AI of any kind.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{crew id}` = `1`) before signing in: §4 items 1–7.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. No What's new card this round (§5). Nothing is published.
7. Report at the end, starting with the words **"Round C14 done"**, as `memory/reports/roundC14-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the before and after pictures (committed under `memory/reports/roundC14/`); the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c14-job-page-spacing-notes.md`):

# C14 — The job page breathes (spec v1, 30 Nov 2026)

Josh, 30 Nov, on a real job on his phone: "this section looks very wordy and crowded. create bit of space between element from top to bottom." Prototype `c1-crew-shell.html` (270,512 bytes, md5 a6bf65cc7b37b281ec4de17926bbeacd) at 390 × 844, then 360 × 800: `?screen=job&id=j1&long=1` (a job whose name, client, address and notes all wrap, as his does) and `?screen=job&id=j1`. Live facts read from `main` at 59944df (no crew file has changed since Round C13).

## 1. What this round builds

More room between the blocks of the crew's **job page**, top to bottom: under the job's name, around the two buttons, above every section, inside the cards that hold sentences, and around each line of the work. No words change, nothing moves, nothing is added or removed. **Every other screen keeps its spacing.**

## 2. Live facts (main at 59944df)

- `frontend/app/employee/project/[id].tsx`: the header block :63 (`paddingBottom: 12, gap: 8`); the name :71; the line under it :72 (`fontSize: 15`, `marginTop: 2`, no line height); the buttons' row :74 (`marginTop: 6`); the sections are `<Sect>` at :86 (Dates & crew), :106 (Access & notes), :131, :147, :162, :169; the two cards with sentences :87 and :107 (`paddingVertical: 14, paddingHorizontal: 16`); the row to the quote :119 (`marginTop: 14`).
- `frontend/components/crew/ScopeBody.tsx`: `noteCard` :26 (`paddingVertical: 14, paddingHorizontal: 16`); the work's header `<Sect testID="crew-job-work">` :75; the bar :77 (`paddingBottom: 6`) with its words :79 (`marginTop: 5`); each area's header is a `View` with `ui.sectRow` :91; the area's note :95 and photos :96 (`marginBottom: 8`); the line `Pressable` :112 (`ui.row`, `minHeight: 56, paddingVertical: 12`); the open detail :123 (`paddingBottom: 14, gap: 6`); `<Sect>Added work</Sect>` :140.
- `frontend/app/employee/(tabs)/_layout.tsx`: `Sect` :100 takes `children, right, testID` and draws `<View style={ui.sectRow}>`; `ui.sectRow` (`marginTop: 18, marginBottom: 8`) is shared by every crew screen.

## 3. The change (numbers are the live React Native values)

**`(tabs)/_layout.tsx`** — `Sect` gains one optional prop, `style`, applied after `ui.sectRow` (`<View style={[ui.sectRow, style]}>`). Nothing else in the file; `ui.sectRow` itself is not changed.

**`project/[id].tsx`**
- The header block: `gap: 8 → 10`, `paddingBottom: 12 → 16`.
- The line under the name: `marginTop: 2 → 6`, `lineHeight: 21`.
- The buttons' row: `marginTop: 6 → 12`.
- Every `<Sect>` on this page gets `style={{ marginTop: 28, marginBottom: 10 }}`; the first one (Dates & crew) `marginTop: 14`.
- The two cards with sentences (:87, :107): `paddingVertical: 14 → 16`, `paddingHorizontal: 16 → 18`.
- The row to the quote: `marginTop: 14 → 20`.

**`components/crew/ScopeBody.tsx`**
- The work's header and Added work: the same `style` as the page's sections (28 / 10).
- The bar: `paddingBottom: 6 → 0`; its words `marginTop: 5 → 6`.
- Each area's header: `[ui.sectRow, { marginTop: 24, marginBottom: 10 }]`.
- `noteCard`: `paddingVertical: 16, paddingHorizontal: 18`; the area's note and photos `marginBottom: 8 → 10`.
- The line `Pressable`: `paddingVertical: 12 → 14`; the tick keeps the row's full height.
- The open detail: `paddingBottom: 14 → 16`, `gap: 6 → 8`.

## 4. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only)

Give the TS_ job a long name, a long client name and address, five crew, an area note of three sentences and a line with a note, so the words wrap as on a real job.

1. The header: the line under the name starts 6 px below it with a 21 px line height; the buttons start at least 20 px below that line.
2. The body: the first section label is 14 px down; every other section label is 28 px below the block above it and 10 px above its own card; each area of the work 24 px.
3. The cards with sentences have 16 px above and below and 18 px at the sides; a line of the work has 14 px above and below its words; an open line's detail ends 16 px before the next line.
4. The ticks, the counts, the bar, the lines opening, Directions, Daily report and the row to the quote all work as before; the tick is still at least 44 × 44.
5. The Dashboard, Jobs, Me and the daily report: a section label is still 18 px down and 8 px above its card (nothing moved there).
6. Nothing scrolls sideways at either size. A picture of the job page at 390 wide, before and after, committed under `memory/reports/roundC14/`.
7. Housekeeping: only the three files of §3 in the diff; `app/admin/*` untouched; no backend change and no `pytest` run; TS_ rows deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 5. What's new

No card: nothing an owner needs telling.

## 6. Decisions (taken 30 Nov; reversible)

1. **This page only.** The job page is the one screen full of sentences; the others are short lists and stay as they are. Alternative: the same rhythm on every crew screen.
2. **Spacing only.** No words are cut or hidden.
3. Open for Josh: when a job is named after its address, the line under the name repeats that address after the client's name. Showing the client's name alone there would cut a line or two.

## 7. Test ids

None new. Used: `crew-job`, `crew-job-title`, `crew-job-sub`, `crew-job-directions`, `crew-job-report-btn`, `crew-job-crew`, `crew-job-notes`, `crew-job-work`, `crew-scope-progress`, `crew-scope-area`, `crew-scope-area-note`, `crew-scope-line`, `crew-scope-tick`, `crew-scope-detail`, `crew-job-quote`.
