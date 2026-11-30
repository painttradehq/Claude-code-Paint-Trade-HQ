# Round C14 — verdict (30 Nov 2026 UTC, read from `main` at d8ff0f1; the C14 commits are 8809493, 658fc54 and d8ff0f1 "Round C14 done")

**ACCEPTED. Nothing blocking.** The round's diff (a3b2a71 → d8ff0f1) is exactly the brief's rule-1 list: `frontend/app/employee/project/[id].tsx`, `frontend/components/crew/ScopeBody.tsx` and the one optional `style` prop on `Sect` in `frontend/app/employee/(tabs)/_layout.tsx` (two lines; `ui.sectRow` still `marginTop: 18, marginBottom: 8`). Plus the saved brief (8,064 B, md5 10e4afeb… — matches what was sent), the saved prototype (270,512 B, md5 a6bf65cc… — matches), the report and two pictures. Nothing under `app/admin/*`, no backend file, no test file, no PRD change, no What's new card.

Read by me from the diff, against spec §3:

- **`Sect`**: `style?: any`, drawn as `[ui.sectRow, style]`. The only callers that pass a `style` are in the two job-page files (`git grep`), and `ScopeBody` is used by the job page only — so no other screen can have moved.
- **The header**: `gap 8 → 10`, `paddingBottom 12 → 16`; the line under the name `marginTop 2 → 6`, `lineHeight: 21`; the buttons' row `marginTop 6 → 12`.
- **The sections**: all seven `<Sect>` on the page carry a style — Dates & crew `14 / 10`, the other six `28 / 10` (Access & notes, The work when there is no scope, Paints & colours, Files, Photos, My reports).
- **The sentence cards**: `crew-job-crew` and `crew-job-notes` `16 / 18`; the row to the quote `marginTop 14 → 20`.
- **`ScopeBody`**: The work and Added work `28 / 10`; the bar `paddingBottom 6 → 0`, its words `marginTop 5 → 6`; each area's header `[ui.sectRow, { marginTop: 24, marginBottom: 10 }]`; `noteCard` `16 / 18`; the area's note and photos `marginBottom 10`; the line `paddingVertical 14`; the open detail `paddingBottom 16, gap 8`.
- Every number is the spec's; no other line in the three files changed (42 lines in, 25 out, counting the prototype).

Measured by me on the two committed pictures (390 wide, ink to ink, so a few px more than the style numbers):

| Gap | Before | After |
|---|---|---|
| Above a section label | 20 | 30 |
| Label to its card | 10 | 12 |
| Above the second area's label | 20 | 26 |
| Area label to its card | 9 | 11 |
| Job name to the line under it | 4 | 9 |
| That line's own line pitch | 19–20 | 21–22 |
| That line to the buttons | 17 | 26 |
| A sentence card's height (same words) | 140 / 116 | 144 / 120 |
| Above the row to the quote | 14 | 20 |
| The page, top to the last card | 1,832 | 1,961 |

The agent's report says item 2 was read from the labels' margins, not measured between blocks; the table above is that measurement, from its pictures. Side by side: `evidence/c14-round-before-after-from-github.png`.

## Open (none blocking)

1. **Three places look the same as before, by the spec's own numbers**: (a) the gap from the buttons to "Dates & crew" (12 + 18 before, 16 + 14 now — both 30); (b) the gap from "0 of 3 done" to the first area (6 + 18 before, 0 + 24 now — both 24); (c) a one-line row of the work — its 56 px minimum height already gave the words 17 px above and below, so `paddingVertical 14` only shows on two-line rows. If Josh still finds those tight on his phone, each is one number.
2. **Added work rows** keep `paddingVertical: 12` (the spec named only the lines of the work).
3. **Web only**: the preview at 390 and 360, not a phone build.
4. **No testing-agent file on GitHub** (`test_reports/` is not tracked); the pictures and the diff are what could be read.
5. **The daily report** was not measured by the agent; nothing it uses is in the diff (it draws its own labels, and `ui.sectRow` is unchanged).
6. **Open for Josh, not built** (spec §6.3): drop the repeated address in the line under the job's name when the job is named after its address.
7. Also on `main` since 59944df, not this chat's to judge: the admin chat's "Archive anything" and "Job money: profit before GST" rounds. They touched no crew file.

---

# The agent's report, verbatim (`memory/reports/roundC14-report.md`)

Round C14 done — the crew's job page has more room between its blocks; spacing only, no words changed, nothing published.

Prototype received as `C14-prototype-UPLOAD-THIS (2).html`: 270,512 bytes, md5 a6bf65cc7b37b281ec4de17926bbeacd — both match; saved over `memory/specs/crew/c1-crew-shell.html`.

## Verify items (§4)

Tested by my harness (`test_reports/c14_ui.py`) and by the testing agent (`test_reports/iteration_c14.json`), iPhone user agent with touch, TS_ Alpha through the dry-run test server, the demo's key set first.

| Item | 390 × 844 | 360 × 800 |
|---|---|---|
| 1. Header: line under the name 6 px down, 21 px line height; buttons 22 px below it | agent-tested | agent-tested |
| 2. Body: first label 14 px; other labels 28 px above / 10 px below; each area 24 px / 10 px | agent-tested | agent-tested |
| 3. Sentence cards 16 px top and bottom, 18 px sides; a line 14 px top and bottom; open detail ends 16 px before the next line | agent-tested | agent-tested |
| 4. Ticks (54 × 68), counts, bar, lines opening, Directions, Daily report, row to the quote | agent-tested | agent-tested |
| 5. Dashboard and Me: labels still 18 px / 8 px | agent-tested | agent-tested |
| 5. Jobs: has no section labels, so nothing to measure | agent-tested (by source) | agent-tested (by source) |
| 5. Daily report: labels not measured in pixels | Unverified by measurement; its files are not in the diff | same |
| 6. Nothing scrolls sideways (job page, Dashboard, Jobs, Me) | agent-tested | agent-tested |
| 6. Sideways scroll on the daily report | Unverified | Unverified |
| 7. Housekeeping | agent-tested | agent-tested |

Item 2 was read from the labels' own margins, not as measured gaps between blocks.

## Pictures

- `memory/reports/roundC14/job-390-before.png`
- `memory/reports/roundC14/job-390-after.png`

## Changed files

- `frontend/app/employee/project/[id].tsx`
- `frontend/components/crew/ScopeBody.tsx`
- `frontend/app/employee/(tabs)/_layout.tsx` — `Sect` takes an optional `style`; `ui.sectRow` unchanged.

Nothing under `app/admin/*`, no backend change, no new package. Env changes: none. No `pytest` run. No What's new card. TS_ rows: 0 left.

## Spec silences

1. The summary card at the top of the work (`crew-scope-summary`) uses the same `noteCard` style, so it also went to 16 / 18.
2. The Added work rows keep `paddingVertical: 12`; the spec changes only the lines of the work.
3. The line under the name has no line height on the Jobs list, where the same text appears; only the job page's copy was changed.
4. The daily report draws its section labels itself rather than through `Sect`, so the "18 px / 8 px" check in §4.5 does not describe it.
5. §6.3 (the address repeated under a job named after its address) is left open, as written.
