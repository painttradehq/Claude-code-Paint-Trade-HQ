Round C18 — The task list comes off the crew's job page: no areas with tasks, no ticks, no "n of N done" bar; the daily report no longer starts from ticks; the crew demo loses the page that describes the list. Front end only, five files, nothing added. Save this message as `memory/specs/crew/c18-round-message.md` and the spec below (from "# C18 —" to the end) as `memory/specs/crew/c18-task-list-off-notes.md`. **No file upload comes with this round** — do not wait for one, and leave `memory/specs/crew/c1-crew-shell.html` as it is.

This is a crew round on Josh's word ("take away the 6 the each area with the ticks" … "ok good send it"). It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it. The admin chat's own round took the task process off the owner's screens; this round is the crew's side only and touches none of that round's files.

Rules for this round:
1. Touch only: `frontend/components/crew/ScopeBody.tsx` (the areas, tasks, ticks, bar and photo viewer go), `frontend/app/employee/project/[id].tsx` (the call, and one margin), `frontend/app/employee/daily-report/new.tsx` (the fill from ticks goes), `frontend/components/crew/ReportForm.tsx` (the `doneHint` prop and its one line go), `frontend/components/crew/AppDemo.tsx` (the demo's second page goes); plus this round's own saved brief and spec under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*`, `components/project/*` or `components/settings/*`; the backend (the tick route and the tick fields stay as they are), `app/employee/project/[id]/quote.tsx`, `components/crew/Lightbox.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/me.tsx`, every other crew screen and `backend/content/legal/*` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. §3 is what to build: it only removes, and changes one margin. No new words. Nothing is added to the page in place of the list. No notices, no banners, no pop-ups. The crew app has no AI of any kind. The line numbers are from `main` at b5c09ff; if a line has moved, find it by its text.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{crew id}` = `1`) before signing in: §4 items 1–10.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. What's new: §5 — take Round C13's unpublished card out if it is still in the draft, and add this round's card as a **Draft**. Never publish.
7. The pictures the owner must see go under `memory/reports/roundC18/` and are committed (§4 item 9).
8. Report at the end, starting with the words **"Round C18 done"**, as `memory/reports/roundC18-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c18-task-list-off-notes.md`):

# C18 — The task list comes off the crew's job page (spec v1.1, 21 Dec 2026)

Josh, 21 Dec, looking at the crew's job page with its parts numbered: "take away the 6 the each area with the ticks" (part 6 = each area with its tasks and ticks). After seeing the page without it and the quote view: "ok good send it". The same day, to the admin chat: "I no longer want to have the task process — take it away, as I have taken it away from the crew app." No prototype file comes with this round: it only takes things away, and §3 says exactly what goes. The shell saved at `memory/specs/crew/c1-crew-shell.html` is Round C16's and still shows the task list; leave it as it is (the next crew round that sends a shell carries this change). Live facts read from `main` at b5c09ff and checked by a second reader.

## 1. What this round builds

1. **The job page's "The work" block loses its task list.** No area headings, no area notes, no area photos, no task rows, no ticks, no "Done by …" lines, no opened task detail (note, paint, photos), no photo viewer, and no "n of N done" bar.
2. **What stays in "The work":** the label ("The work · N areas · M lines", with "· about X planned" when the owner's planned-hours switch is on), the "What was quoted" card, the "No work listed for this job yet." card, and Added work. Under them the "Open the quote" row, as now. The quote view is where the crew read the areas and tasks; it is not changed.
3. **The quote row sits straight under the label** when nothing is drawn between them.
4. **The daily report no longer starts from ticks.** On a new report "What was done" starts with one empty line, and the sentence "From the lines you ticked today. Change them if you need to." goes.
5. **The crew demo loses its second page** ("The whole job, line by line" — it tells the crew to tap a line for its note, paint and photos). The demo is then one page, the time clock.

Front end only. No backend change. No new words; the two pieces of text above go. Nothing is added.

## 2. Live facts (main at b5c09ff)

- `frontend/components/crew/ScopeBody.tsx` (161 lines) — `ScopeBody({ scope, photosOn, projectId, onScope })`. It draws, in order: the label `crew-job-work` (`:75`); the bar `crew-scope-progress` (`:76–81`); the "No work listed for this job yet." card (`:82`); the "What was quoted" card `crew-scope-summary` (`:83–88`); **each area** `crew-scope-area` (`:89–138`: heading with the `crew-scope-area-done` count, `crew-scope-area-note`, `crew-scope-area-photos`, then a row per task with the tick `crew-scope-tick`, the line `crew-scope-line`, `crew-scope-done`, `crew-scope-tick-error` and the opened `crew-scope-detail` holding `crew-scope-note`, `crew-scope-product`, `crew-scope-photos`); Added work, `crew-scope-added` (`:139–157`); the photo viewer `crew-scope-lightbox` (`:158`).
- Used only by the areas, the ticks, the bar or the viewer: `PhotoGrid` (`:30–39`), `withTick` (`:41–45`), `photoCaption` (`:28`, exported, no other user anywhere in `frontend/`), everything declared at `:48–69`, the props `photosOn`, `projectId`, `onScope`, and the imports `useRef`, `useState`, `Pressable`, `Image`, `Ionicons`, `api`, `Lightbox`.
- Still used by what stays: `qtyLabel` (`:23`, added work's lines), `plural`, `body`, `noteCard`, `withHours` (`:70`), `nLines` (`:71`), `hoursTxt`, `List`, `Pill`, `Sect`, `fmtShort`, `ui`, `t`, `View`, `Text`.
- `frontend/app/employee/project/[id].tsx` — the only caller: `:11` the import (`ScopeBody, Scope`); `:37` the `scope` state; `:46` the read of `GET /projects/mine/{id}/scope`; `:117` `<ScopeBody scope={scope} photosOn={photosOn} projectId={job.id} onScope={setScope} />`, or a bare `<Sect testID="crew-job-work">The work</Sect>` when the scope did not load; `:118–129` the quote row `crew-job-quote` inside `<View style={{ marginTop: 20 }}>`, drawn when `job.has_quote`. `photosOn` is also used at `:161` (the job's own Photos section).
- `frontend/app/employee/daily-report/new.tsx` — `:44–56` Round C13's fill: the comment, `lastFill`, `sameLines`, `fillFromTicks` (it reads `GET /projects/mine/{pid}/scope` and copies the lines this person ticked today into `done`); called at `:85` (the form opening) and `:97` (`onPick`, a job chosen in the picker); and `:130`, the `<ReportForm …>` call, passes `doneHint={!edit && sameLines(f.done, lastFill.current) ? 'From the lines you ticked today. Change them if you need to.' : undefined}`. `useRef` is still needed at `:35–36`.
- `frontend/components/crew/ReportForm.tsx` — the optional prop `doneHint` (in `Props`, `:47`; taken at `:49`) and, at the end of the "What was done" block (`:102`), `{doneHint ? <Text style={s.hint} testID="crew-report-done-from">{doneHint}</Text> : null}`. `new.tsx` is its only caller that passes it. `s.hint` is used by other lines and stays.
- `frontend/components/crew/AppDemo.tsx` (189 lines) — the crew demo, opened once per crew member on the Dashboard (`(tabs)/dashboard.tsx:164`) and from Me, "What's new in the app" (`(tabs)/me.tsx:88`, `crew-me-demo`). `PAGES` (`:15–18`) holds two pages; the second is `{ title: 'The whole job, line by line', body: 'Open a job to see every area and every line of the work. Tap a line for its note, its paint and the marked photos.' }`, with its moving picture `WorkPic` (`:95–120`, `crew-demo-pic-work`) and the helper `Line` (`:88–93`). `:173` picks the picture by page; the dots (`crew-demo-dots`) draw one per page; the button reads "Got it" on the last page and "Next" before it; Back shows from the second page.
- `frontend/components/crew/Lightbox.tsx` is also used by `daily-report/[id].tsx:4` and `my-validations/[id].tsx:4`. It stays.
- Nothing else under `frontend/app/employee/*`, `frontend/components/crew/*` or `frontend/store/*` reads `done`, `tickable`, `progress` or `/scope/lines/`.
- Server, for the record (not touched): `GET /projects/mine/{project_id}/scope` (`backend/routes/projects.py:1160`) still sends `tickable`, `progress` and each line's `done`; `POST /projects/mine/{project_id}/scope/lines/{line_id}/done` (`:1172`) still exists.

## 3. The change

**`frontend/components/crew/ScopeBody.tsx`** — the component becomes the label, the two cards and Added work, with one prop:

```tsx
export function ScopeBody({ scope }: { scope: Scope }) {
  const withHours = scope.planned_hours && scope.hours != null;
  const nLines = scope.areas.reduce((n, a) => n + a.lines.length, 0);
  return (
    <>
      {/* :75   the label `crew-job-work`, exactly as now */}
      {/* :82   the "No work listed for this job yet." card, exactly as now */}
      {/* :83–88   the "What was quoted" card `crew-scope-summary`, exactly as now */}
      {/* :139–157   Added work `crew-scope-added`, exactly as now */}
    </>
  );
}
```

Removed: the bar (`:76–81`), the whole `scope.areas.map(...)` block (`:89–138`), the `<Lightbox>` (`:158`), and everything §2 lists as used only by them (including the export `photoCaption`). The two comments at `:10–11` become one line saying what the block now is; the comment at `:27` goes with `photoCaption`. The types stay as they are (`Scope` stays exported; the server still sends the tick fields and the page ignores them). No style number changes in what stays.

**`frontend/app/employee/project/[id].tsx`**

- `:117` — `<ScopeBody scope={scope} />`. The bare label for a scope that did not load stays as it is. `setScope` stays (`:46`); `photosOn` stays (`:161`).
- `:119` — the quote row's wrapper: `marginTop` is **20** when a card or a list sits above it, and **0** when the label is the thing above it (so the row sits the label's own 10 px under it, like every other list on the page, instead of 30):

```tsx
const underLabel = !scope || (scope.areas.length > 0 && !scope.summary && scope.added_work.length === 0);
…
<View style={{ marginTop: underLabel ? 0 : 20 }}><List>…
```

(`const underLabel` sits in the component body, before the `return`; `scope` is state and may be null.)

| What "The work" holds | Between the label and the quote row | Quote row `marginTop` |
|---|---|---|
| a summary, or added work, or both | the card and/or the list | 20 |
| areas, no summary, no added work | nothing | 0 |
| the scope did not load | nothing | 0 |
| no areas, no summary, no added work | the "No work listed…" card | 20 |

**`frontend/app/employee/daily-report/new.tsx`**

- Remove `:44–56` (the comment, `lastFill`, `sameLines`, `fillFromTicks`).
- `:85` — `loadCrew(pick?.id || null);`
- `:97` — `const onPick = (j: CrewJob | null) => { setPickerOpen(false); set(jobFields(j)); loadCrew(j?.id || null); };`
- `:130` — the `doneHint={…}` prop is removed from the `<ReportForm …>` call (it reads `sameLines` and `lastFill`, which are gone).

**`frontend/components/crew/ReportForm.tsx`** — `doneHint` goes: from `Props` (`:47`), from the parameters (`:49`), and the `{doneHint ? <Text … testID="crew-report-done-from">…</Text> : null}` at `:102`. Nothing else in that file changes.

A new report's "What was done" then starts as `emptyForm` gives it (one empty line), and choosing another job never changes what was typed there. Editing a report is unchanged.

**`frontend/components/crew/AppDemo.tsx`** — the second page goes:

- `PAGES` (`:15–18`) keeps its first entry only.
- `WorkPic` (`:95–120`) is removed, and with it `Line` (`:88–93`), which only it uses.
- `:173` — `<ClockPic moving={moving} />`.
- The dots row (`crew-demo-dots`) is drawn only when `PAGES.length > 1`.
- The file's opening comment says one picture. Nothing else changes: with one page the button already reads "Got it" and closes, Back never shows, a swipe does nothing. The demo's key (`pthq_crew_demo_v1`) is unchanged, so a crew member who has seen the demo is not shown it again.

Not touched: the backend (the tick route, the tick fields, what was ticked, `scope_progress`, the "All work ticked off" alert, the completion report — the owner's side is the admin chat's); `app/admin/*`; `components/project/*` (the job's Photos section); the quote view; `Lightbox.tsx`; `(tabs)/dashboard.tsx`; `(tabs)/me.tsx`; every other crew screen.

## 4. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only)

Seed: **job A**, in progress, with a quote that can be ticked (stored as `lines`): a scope summary, an area with an area note, a task with its own note and a reference photo, lines that carry hours, and one approved variation (that is what "Added work" shows). **Job B**, in progress or upcoming (so the picker lists it), with a quote that has no summary, and no added work. Both assigned to the TS_ crew member. Then, through the API as that crew member, tick two of job A's lines today (`POST /projects/mine/{id}/scope/lines/{line_id}/done`, which still exists) so there is something the old screens would have shown.

1. Job A's page, "The work": the label reads "The work · N areas · M lines", N and M being the areas and lines in the `GET /projects/mine/{id}/scope` reply; then the "What was quoted" card; then Added work; then "Open the quote". In the page: 0 of every `crew-scope-*` id other than `crew-scope-summary` and `crew-scope-added`; the words "Done by" and "of M done" are not on the page; the task's own note is not on the page.
2. Network on job A's page: `GET /projects/mine/{id}/scope` is read as before; no request to `/scope/lines/` is made whatever is tapped in "The work" (tap the summary card and an added-work row: nothing opens, nothing is sent).
3. Spacing, read from the layout: on job A the quote row's top is 20 px under the added-work list; on job B the quote row's top is 10 px under the label's bottom (not 30). Every other gap on the page is as before.
4. "Open the quote" on job A opens the quote view, with its areas and lines as before (that screen is unchanged).
5. Daily report, new, opened from job A: "What was done" is one empty line (the two ticks made in the seed do not appear); 0 of `crew-report-done-from` and no "ticked" on the form; the form makes no request ending in `/scope`. Type a line, change the job to B in the picker: the typed line is still there. Open an existing report to edit: its lines are as sent.
6. With the owner's planned-hours switch on, job A's label ends "· about X planned"; nothing else about hours shows in "The work".
7. The crew demo, opened from Me → "What's new in the app" (`crew-me-demo`): one page, "The time clock moved to the left edge", with its picture; the button reads "Got it" and closes it; no dots, no Back, no "Next"; a swipe left changes nothing; "The whole job, line by line" is nowhere.
8. Nothing scrolls sideways at either size. `tsc` passes, and the lint output shows no unused import or variable in the five files (`tsc` alone does not catch those here).
9. Pictures at 390 wide, committed under `memory/reports/roundC18/`: job A from the "The work" label down to "Paints & colours"; job B the same; a new daily report's "What was done"; the demo.
10. Housekeeping: only the five files of §3 in the code diff; `app/admin/*` untouched; no backend change and no `pytest` run; TS_ rows deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 5. What's new — Draft (never published)

- If Round C13's card **Tick off the work** is still in the current, unpublished draft, take it out. If it is not there (already taken out, or published), change nothing and say which in the report.
- One card added to the current draft, in the shape of the cards already in it. Title **A simpler job page for your crew**. Text: "The crew's job page no longer lists every task with a tick. It shows the job's summary and any added work, and the quote opens from there, without the prices. The daily report's "What was done" starts empty again."

## 6. Decisions (taken 21 Dec; reversible)

1. **Ticking goes from the crew app altogether** (Josh to the admin chat, 21 Dec). The server keeps the tick route and everything already ticked; nothing in the crew app calls or shows it.
2. **The "n of N done" bar and the daily report's fill go with it** — both only read ticks. Nothing a crew member typed is ever replaced.
3. **The label keeps its counts** ("N areas · M lines") and, behind the owner's switch, the total planned hours.
4. **No longer shown to the crew anywhere:** the owner's notes on an area and on a task that are not set to show on the quote, each task's own paint, and the planned hours per area and per task. The quote view shows what the client's copy shows (areas, their client-facing notes, tasks, quantities, products) and is not changed here. Josh is told this in the hand-over; putting any of it in the quote view would be its own round.
5. **The quote's reference photos stay with the crew** in the job page's Photos section (with their area, marks and the note from the office); they are only no longer grouped under each task.
6. **The quote row moves up 20 px** only where it would otherwise sit 30 px under a bare label.
7. **Areas and added work but no summary:** the "The work" label is followed directly by the "Added work" label, with "Open the quote" under the added-work list. Left in the order Josh saw; moving the quote row above Added work would be a later change.
8. **The demo's second page is removed, not reworded** (this round adds no words). The crew find the areas and tasks under "Open the quote".

## 7. Test ids

None new. Gone: every `crew-scope-*` id except `crew-scope-summary` and `crew-scope-added`; `crew-report-done-from`; `crew-demo-pic-work`, `crew-demo-pic-detail`. Used: `crew-job`, `crew-job-work`, `crew-scope-summary`, `crew-scope-added`, `crew-job-quote`, `crew-quote`, `crew-quote-area`, `crew-quote-line`, `crew-report-form`, `crew-report-job`, `crew-report-done`, `crew-clock-pick`, `crew-me-demo`, `crew-demo`, `crew-demo-title`, `crew-demo-next`, `crew-demo-dots`, `crew-demo-back`.
