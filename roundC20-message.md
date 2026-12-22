Round C20 — Calendar tidy: two leftover words, "Nothing on." only when it is known, the newest month wins, and the times first on the owner's calendar. Save this message as `memory/specs/crew/c20-round-message.md` and the spec below (from "# C20 — Calendar tidy" to the end) as `memory/specs/crew/c20-calendar-tidy-notes.md`. **No file upload comes with this round**; leave `memory/specs/crew/c1-crew-shell.html` as it is.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it.

Rules: touch only the four code files and the one test the spec names, plus this round's saved brief and spec, its report, its picture and its PRD note. Nothing under `app/admin/*`, `components/calendar/*` or `components/settings/*`. No new package, no env change. `pytest` only through `backend/scripts/run_tests.sh` with the named file. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS. No What's new card: C19's card covers it. Report as `memory/reports/roundC20-report.md`, starting **"Round C20 done"**: each check as agent-tested or Unverified at both sizes, the test count, the changed files, spec silences. Then stop; no next action items.

Spec (verbatim from `c20-calendar-tidy-notes.md`):

# C20 — Calendar tidy (spec v1.0, 22 Dec 2026)

Four small things found when Round C19 was checked. No look changes, no new words, no prototype file. Live facts read from `main` at aa477b4.

1. **Two words.** `frontend/app/employee/project/[id].tsx:151` "No files shared for this job." → "No files shared for this project." `frontend/components/project/photos/ProjectPhotos.tsx:60` "… saved to Process — the job is under way." → "the project is under way" when `crew`; the owner's words stay.
2. **"Nothing on." only when it is known.** `frontend/app/employee/(tabs)/calendar.tsx`: until the range on screen has been read, and when its read failed, a day with no rows shows its band and nothing under it. Once read, "Nothing on." as now. Rows already on screen stay while a re-read runs.
3. **The latest range wins.** In the same file, `load` (`:73`) ignores an answer or an error that is not from the newest request (a counter in a ref).
4. **Times first on the owner's calendar.** `backend/routes/calendar_feed.py:220`: the title of a few hours on one day becomes "9am – 11am · {name} · {label}". Nothing else in the entry changes. Update the expectation at `backend/tests/test_c19_crew_calendar.py:182`.

## Verify
(a) `scripts/run_tests.sh tests/test_c19_crew_calendar.py`: all pass, count given. (b) Testing agent, 390 × 844 then 360 × 800, phone user agent with touch, TS_ Alpha through the dry-run server: with the calendar's answer held back, no "Nothing on." shows, then it does; with it refused, "Couldn't load your calendar." and no "Nothing on."; with October's answer delayed past November's, November keeps its own dots; a project with no files and the Photos section say project. (c) As the owner, read-only: `/admin/events` at 1440, month: the times can be read. (d) `tsc` clean. One picture: the owner's month at 1440 with the hours row, `memory/reports/roundC20/owner-month-1440.png`.
