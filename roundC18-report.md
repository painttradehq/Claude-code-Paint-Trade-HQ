# Round C18 — verdict: ACCEPTED, nothing blocking (21 Dec 2026, check-in 07:38 UTC)

Read from the live GitHub repo, `main` at **1cc531f** (was b5c09ff at send). The job finished the admin chat's job-page-phone round first, then built C18; it reports "Round C18 done" and is waiting for input. The report was already on GitHub.

## Pass 1 — inventory

- C18 commits: `25ae0e6` (code) and `1cc531f` (report, four pictures, PRD note). The brief and spec were saved inside the admin round's commit `0d7b072`.
- Code diff of `25ae0e6` = exactly the five files of rule 1: `components/crew/ScopeBody.tsx` (−110/+8), `app/employee/project/[id].tsx`, `app/employee/daily-report/new.tsx`, `components/crew/ReportForm.tsx`, `components/crew/AppDemo.tsx`. 20 lines in, 169 out.
- Nothing under `backend/`, `app/admin/*`, `components/project/*` or `components/settings/*` in the C18 commits. The admin round's commits (b5c09ff → e018daa) touch no crew file.
- Saved brief `memory/specs/crew/c18-round-message.md`: 19,547 B, md5 2c5f4fba… = what was sent. The prototype `c1-crew-shell.html` is untouched (md5 1561b677…, the C16 shell), as asked.
- No `pytest` run; TS_ rows reported deleted (0 left); nothing published.

## Pass 2 — every changed line against spec v1.1 §3

- **ScopeBody.tsx** — one prop (`scope`); imports are `React`, `View`, `Text`, `t`, `hoursTxt`, `List`, `Pill`, `Sect`, `fmtShort`, `ui`; the bar, the whole areas block, `PhotoGrid`, `withTick`, `photoCaption` (and its comment), every tick/open/photo helper and the `<Lightbox>` are gone; the label, the "No work listed…" card, the "What was quoted" card and Added work are byte-for-byte as before; one comment line says what the block now is. As specified.
- **project/[id].tsx** — `const underLabel = !scope || (scope.areas.length > 0 && !scope.summary && scope.added_work.length === 0);` before the `return`; `<ScopeBody scope={scope} />`; the quote row's wrapper `marginTop: underLabel ? 0 : 20`. As specified.
- **daily-report/new.tsx** — the C13 comment, `lastFill`, `sameLines`, `fillFromTicks` gone; both calls gone; the `doneHint` prop gone from the `<ReportForm>` call. As specified.
- **ReportForm.tsx** — `doneHint` gone from `Props`, from the parameters, and its line under "What was done". Nothing else changed.
- **AppDemo.tsx** — `PAGES` holds the time-clock page only; `Line` and `WorkPic` gone; `<ClockPic moving={moving} />`; dots only when `PAGES.length > 1`; the opening comment says one picture. As specified.
- Leftovers: no reference to `photoCaption`, `fillFromTicks`, `doneHint`, `WorkPic`, `lastFill`, `sameLines`, `/scope/lines/` or the removed test ids anywhere under `app/employee` or `components/crew`.

## Pictures seen (committed under `memory/reports/roundC18/`, 390 wide, TS_ data)

- `job-a-the-work.png` — "THE WORK · 2 AREAS · 3 LINES", the "What was quoted" card, Added work with its approved pill, then "Open the quote". No areas, tasks, ticks or bar. The quote's two reference photos show under Photos with "Quote" tags (one with "1 mark" and its note) — so the reference photos do stay with the crew.
- `job-b-the-work.png` — the label with "Open the quote" straight under it (no 30 px hole).
- `report-what-was-done.png` — a new report: "What was done" is one empty line, no sentence about ticks.
- `demo.png` — the demo from Me: one page, the time clock, "Got it", no dots.
- Kept here: `evidence/c18-real-build-job-a-and-b-390.png` (the tops of the first two, side by side).

## Open notes (none blocking)

1. **Web only.** The testing agent ran in a browser at 390 × 844 and 360 × 800 with a phone user agent. Not seen on a real phone.
2. **Unverified by the agent:** editing a report that already has "what was done" lines (its seeded report had none); "every other gap as before" (only the two quote-row gaps were measured). The diff changes no other style number, so the second is covered by the code read.
3. **What's new, draft #47 (still a draft):** "Tick off the work" was still there and was taken out (it also carried the owner-side sentence, which went with it); "A simpler job page for your crew" added, not marked as a crew card. 58 cards before and after; the agent did not get a card-by-card comparison of the other 57.
4. **Housekeeping slip:** the saved spec file `memory/specs/crew/c18-task-list-off-notes.md` starts mid-sentence (it was cut at the first "# C18 —", which is inside the brief's opening line), so it holds the tail of the brief's header and the rules before the spec. Nothing is missing; the saved brief is exact.
5. **The demo sheet keeps its two-page height**, so there is a little empty room under the text on the one page left.
6. **Look item for Josh:** a job with added work but no summary shows "THE WORK · n areas · m lines" directly above "ADDED WORK" — two labels in a row. Not in the agent's pictures (job A has a summary, job B has neither). The fix would be moving "Open the quote" above Added work.
7. Pre-existing lint notes in two of the files (an unescaped `'` each) — not from this round.
