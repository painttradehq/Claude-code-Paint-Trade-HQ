Round C25 — Crew projects open the day before they start and close when done, dates that follow the owner, and a tidy-up. (A) A coming-up project opens for the crew from the day before its start; a done project does not open. (B) The crew's pages re-read when they come back to the app, and the start-date alert is put right. (C) Six small fixes. (D) A note for the admin side with three open items: written down, not built. Save this message as `memory/specs/crew/c25-round-message.md` and the spec below (from the line "# C25 —" to the end) as `memory/specs/crew/c25-project-lock-dates-tidy-notes.md`. No upload with this round.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress or waiting, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only — **back end:** new `services/crew_projects.py`; `routes/projects.py` (the crew's own routes, `_notify_start_change`, `_notify_assigned`, `my_reports`), `routes/project_photos.py` (`_project_for`, the employee branch), `routes/attachments.py` (`open_attachment`, the crew branch), `routes/crew_calendar.py` (the project entries), `routes/daily_reports.py` (`_crew_row`), `services/daily_report_text.py` (one new helper); new `tests/test_c25_project_lock.py` and the fixtures of the test files named in §8. **Front end:** new `hooks/useOnReturn.ts`; in `app/employee/`: `(tabs)/_layout.tsx`, `(tabs)/jobs.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/calendar.tsx`, `(tabs)/me.tsx`, `project/[id].tsx`, `project/[id]/quote.tsx`, `daily-report/[id].tsx`; `components/crew/ClockCard.tsx`, `components/crew/NewEventSheet.tsx` (one type); `components/project/photos/ProjectPhotos.tsx` (one condition, §6.6). Plus this round's message, spec, report and pictures, its PRD note, and the two files of §7. Nothing under `app/admin/*` or `components/calendar/*`. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. No notices, no banners, no pop-ups. The crew app has no AI of any kind. If a line has moved, find it by its text.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and real touch events**, on the `TS_` tenant through the dry-run test server only (`PTHQ_TEST_BASE_URL` set), never the preview backend. Restart the front end before the screen checks.
4. Server tests only through `backend/scripts/run_tests.sh` with the named files of §8. Never a bare `pytest`.
5. `TS_` rows only, deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS. **Do not run `erase_emergency_contacts.py`.**
6. The owner's What's new card (§9) goes in as a **Draft**. Never publish.
7. Report at the end, starting with the words **"Round C25 done"**, as `memory/reports/roundC25-report.md`: each verify item (§8) as tested or Unverified, the screen ones at both sizes; the test counts; the changed files; which fixtures changed and why; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c25-project-lock-dates-tidy-notes.md`):

# C25 — Projects open the day before, close when done; dates that follow; a tidy-up (spec v1.0, 2 Jan 2027)

Josh, 2 Jan: "the coming up jobs and the done jobs should not be opened. the coming up job will be able to open a day before the starting date and the done job profile should not be open for the crew anymore. with the coming up jobs please make sure the dates get updated if the admin changes the dates too". Plus the small tidy round left over from Rounds C23 and C24. Facts read on main `a2bb447`. The front-end parts below were built on a copy of that code and driven with real touch at 390 and 360: they work as written.

## 1. The rule — decided by the server, in the business's own day

| Project | Opens for the crew on it |
|---|---|
| In progress, on hold | yes |
| Coming up (`quoted`) | from the day before its start date; also when the start has passed |
| Coming up, no start date | no |
| Done, invoiced | never |

Put back from done to in progress, it opens again. The owner's screens are not affected in any way.

One new file, `backend/services/crew_projects.py`, used everywhere below:

```python
def can_open(p: dict, today: date) -> bool:
    st = p.get("status") or "quoted"
    if st in ("in_progress", "on_hold"):
        return True
    if st != "quoted":
        return False
    try:
        return date.fromisoformat(str(p.get("start_date") or "")[:10]) <= today + timedelta(days=1)
    except ValueError:
        return False
```

`async def ensure_open(p)`: `today = await tenant_tz.today_for(p["owner_admin_id"])`; when closed, raise `HTTPException(403, detail={"code": "project_closed", "seg": "done" if status is done or invoiced else "up", "message": "This project is not open."})`.

**What tells the phone.** `_crew_list_row` (`GET /projects/mine`) and the project entries of `GET /employees/me/calendar` each get `can_open: true | false`. Nothing else in those answers changes.

**What refuses.** After the existing "is this person on it" check, for an employee only:
- `GET /projects/mine/{id}` and, through `_crew_project_or_404`, its scope, tick and quote routes;
- `project_photos.py` `_project_for`, the employee branch (list, upload, edit a note);
- `attachments.py` `GET /attachments/{id}/open`, the crew branch.

A stranger still gets 404 first. `GET /projects/mine/{id}/weather` stays as it is (the Dashboard shows the weather of a coming-up project). Signing in and the daily report keep their own lists and rules: unchanged.

## 2. Projects (Operations › Projects, `(tabs)/jobs.tsx`)

- A row that opens: a button, with the arrow (`chevron-forward`, 18, muted) at the right, in the middle.
- A row that does not: the same card with name, client, dates and pill; **not a button** (no role, no focus, no pressed colour), no arrow. Nothing explains it and nothing pops up.
- Now, Coming up and Done stay as they are, with everything in them.
- Which of the three is showing moves from the page's own state into `useCrewJobs` (`seg`, `'now'` at the start, reset with the store), so that §4 can choose it. Do not pass it in the address: `setParams` leaves `?seg=` behind in the browser.

## 3. Dashboard, Calendar, time clock

- **Dashboard card** (`(tabs)/dashboard.tsx`) for a project that does not open yet: name, client and address, pill, weather, "3 on the crew", and Directions alone. No "Open project", no access note; the card is not a button. `GET /projects/mine/{id}` is not asked for. When `can_open` turns true the card fills in by itself (the effect depends on it too).
- **Calendar** (`(tabs)/calendar.tsx`): the line stays. In the day's list, a project row opens only with `can_open`; otherwise it is a plain row, like a birthday. `CalEntry` gets `can_open?: boolean`.
- **Time clock** (`components/crew/ClockCard.tsx`): the project's row opens, and has its arrow, only when that project is in the crew member's list with `can_open`.

## 4. An old link, an alert, a page already open

Alerts and pushes go on pointing at `/employee/project/{id}`. When the project page or its quote page gets the 403 `project_closed`: set `useCrewJobs` `seg` to the answer's `seg` and `router.dismissTo('/employee/jobs')`. No message page. One small helper beside `bucketOf` in `(tabs)/_layout.tsx` reads the answer (`closedSeg(e)` → `'up' | 'done' | null`). The same happens when the owner marks the project done while it is open on the phone (§5). A 404 keeps its words of today.

## 5. Dates that follow the owner

The phone already reads the same start and finish dates the owner's project page and calendar save. Two things are missing.

**A. A page that is already open does not read again.** New `frontend/hooks/useOnReturn.ts`:

```ts
export function useOnReturn(fn: () => void) {
  const latest = useRef(fn); latest.current = fn;
  useFocusEffect(useCallback(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') latest.current(); });
    return () => sub.remove();
  }, []));
}
```

Used on Projects (`loadJobs`), the Dashboard (the three reads its focus effect does), the Calendar (`again`) and the project page (`load`). The chosen list, day and month stay. A project page that is on screen stays when such a re-read fails (no signal): show the error only when nothing has been read yet; a 404 still shows its words.

**B. The alert** (`routes/projects.py`).
- `_notify_start_change` compares the raw text, and the owner's calendar drawer sends `2025-10-20T09:00:00`: an unchanged day sends "now starts Mon 20 Oct". Compare the first ten characters for `start_date`.
- Its second line "Open the project for the details." is no longer true. It becomes what it was: **"It was Mon 20 Oct."** (with the time when there was one, as the title does); nothing before: **"It had no start date."** A start that is taken away: title **"{project}: start to be confirmed"**, second line "It was Mon 20 Oct."
- No start alert for a project that is done or invoiced.
- `_notify_assigned`: its last-resort words, when there is no start date and no address, become **"Start to be confirmed."** for a project that does not open yet; otherwise as today.
- Who gets the alert, the switch in Settings and the link stay.

## 6. The tidy-up

1. **Calendar, the tap after a quick flick is lost** (about half a second). On the web, the month's window gets its own touch listeners: remember the finger at `touchstart` (passive); on `touchmove`, added with `{ passive: false }`, once it has moved more than 8 px across and more across than down, `preventDefault()` when `cancelable`. React's own `onTouchMove` is passive and cannot do it. Up and down still scrolls the page.
2. **Calendar, a tap on Calendar in the bottom bar while the month is still sliding** ends on the next month. In the `tabPress` listener: `tx.stopAnimation()`, `tx.setValue(0)`, `moving.current = false`, then today; and the slide's own callback sets the day only when `finished`.
3. **A report on the project page opens.** Each row under My reports is a button with an arrow, to `/employee/daily-report/{id}?from=project`. There, Back reads **"Project"** and goes back to it (`router.back()` when it can); from anywhere else it stays "Daily reports".
4. **A report typed as plain text shows nothing.** `_crew_row` (`routes/daily_reports.py`) and `my_reports.work_lines` (`routes/projects.py`) read only the form's headings. When `parse_report` answers `structured: False`, What was done = the typed lines that are not empty and not one of `HEADERS`. One helper in `services/daily_report_text.py`; `parse_report` itself does not change (the owner's pages and the PDF use it).
5. **Me:** "(see Today)" → "(see Dashboard)".
6. **A photo opened from the project page** still shows the owner's storage line under it: `ProjectPhotos.tsx`, `viewer-filed-under` gets `!crew &&`. The owner's viewer does not change.

## 7. A note for the admin side — write it, build none of it

Save as `memory/specs/admin/admin-note-crew-three-open-items.md`, and add one entry at the end of `memory/PARKING_LOT.md` in the shape of those there, pointing to it:

> # For the admin chat — three open items from the crew side (Josh, 2 Jan 2027)
> Each was checked in the code on 2 Jan 2027 (main a2bb447). None is built or changed by Round C25.
> 1. **The Privacy Policy still says crew emergency contacts are collected.** `backend/content/legal/privacy.md`, the line on team members and crew. The app stopped asking for, saving and showing them in December; the crew notice no longer mentions them. Take the words out, with a new version and date. Josh approves the wording.
> 2. **The owner's side of crew time off is not built.** The crew put in time off from their Calendar and the owner is alerted, but nothing under `app/admin` or `components/calendar` handles `kind: "time_off"`: the drawer is empty under its title, a few hours show without their time, and Settings › Alerts has no switch for it. Items 1–4 of `admin-note-crew-time-off.md`.
> 3. **Emergency contacts already saved are still in the live database** unless they were erased by hand. `backend/scripts/erase_emergency_contacts.py` is ready. **Do not run it, on any database, until Josh says "erase" himself.**
>
> Also Josh, 2 Jan: crew cannot delete their own account; only the owner can. No app store for now.

## 8. Verify

**Server**, only through `backend/scripts/run_tests.sh` with named files. New `backend/tests/test_c25_project_lock.py`:
1. The rule, each row of §1, with "today" set by hand; start dates as `2025-10-20` and `2025-10-20T09:00:00`; a business in Melbourne and one in Los Angeles at the same moment.
2. `can_open` in the list and in the calendar's project entries, and the two agree.
3. A closed project: 403 `project_closed` with the right `seg` from the project, scope, tick, quote, photos (list, upload, note) and open-file routes, and nothing is written; the day before: 200. Someone not on it: 404. Weather: 200. The owner: every one of their own routes as before.
4. The owner moves a start three days later: the crew's list, calendar and `can_open` all follow on the next read; one alert, "It was …". The same day sent again as `…T09:00:00`: no alert. Start taken away; first start given; a done project: no alert.
5. A plain-text report shows its lines in the opened report and on the project page; a form report is unchanged.

Then the files that read a crew project, where a fixture may now need the project in progress or starting today (**change the fixture, never the rule**): `test_tickoff_owner_side`, `test_archive_anything`, `test_job_paint_faults`, `test_paint_everywhere`, `test_crew_paint_once`, `test_c7_crew_quote`, `test_live_board`, `test_r96_paint_litres`, `test_job_paint_editable`, `test_c2_crew_jobs` (the list row's exact keys), `test_d_crew_distance`, `test_fixF_part2`, `test_c13_scope_ticks`, `test_e_crew_scope`, `test_c4_crew_daily_report`, `test_custom_line_paint`, `test_r46_attachments`, `test_r13_photos`, `test_r14_photos_report`, `test_r19_daily_reports`, `test_c19_crew_calendar`, `test_crew_notifications_matrix`, `test_crew_notifications_v2_fixes`, `test_admin_crew_settings_effect`.

**Screen**, 390 × 844 first, then 360 × 800, iPhone user agent, real touch events, `TS_` crew member with: one project in progress, one starting tomorrow, one in two weeks, one with no date, one done.
6. Projects: which rows are buttons with an arrow; a tap on the others does nothing; a long name at 360 wraps and nothing scrolls sideways.
7. With Coming up on screen, the owner moves a date; send the app to the background and back: the new dates show without a reload, and Coming up is still chosen. The same on the Calendar: the line moves.
8. An alert for a closed project and a cold `/employee/project/{id}` and `…/quote`: Projects, in Coming up or Done, `/employee/jobs` in the address; the bottom bar still works. The owner marks the open project done: back in the app it is Projects, Done.
9. Dashboard with nothing on the go: the card of §3; the day before the start: Open project and the access note.
10. Calendar rows: closed ones open nothing, the one in progress opens. Time clock: arrow only on a project that opens.
11. Calendar: five quick flicks, each followed by a tap on Calendar in the bar after 300–900 ms: today every time. A tap on Calendar 30–150 ms after letting go of a slide: today. Up and down still scrolls.
12. A report from the project page: opens, Back says Project and returns. From Daily reports: Back says Daily reports. A photo opened as crew has no storage line; as the owner it still has it.

## 9. The owner's What's new — Draft (never published)

One card in the current draft, in the shape of the cards already there. Title **Crew can open a project from the day before it starts**. Text: "Until then your crew see its name and dates, and the dates follow when you move them. Once you mark it done it closes for them again." No new page in the crew's own What's new.

## 10. Decisions (reversible)

1. A project whose start date has passed but is still coming up opens: the crew may be on their way.
2. No start date: closed. Setting one opens it at the right time.
3. A closed row says nothing about why; its dates do. No message when an old link lands on the list.
4. Directions stays on the Dashboard for the next project, so the crew can find it before the day.
5. A crew member's own past reports of a done project stay readable under Daily reports.
6. Moving only the finish date changes the dates everywhere and sends no alert, as today.

Test ids: all kept (`crew-job-row`, `crew-today-jobcard`, `crew-cal-row`, `crew-job-report`, `crew-report-back`, `crew-today-job-chevron`); none new.
