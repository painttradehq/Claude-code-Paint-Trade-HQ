Round C19 — The crew's Calendar: a Calendar tab in the place of Jobs, with their projects, team events, birthdays and their own time off; the owner gets an alert and sees it on their calendar. Projects (was Jobs) moves into Operations, Training into Learn. Save this message as `memory/specs/crew/c19-round-message.md` and the spec below (from the line "# C19 — The crew's Calendar" to the end) as `memory/specs/crew/c19-crew-calendar-notes.md`. The prototype is the `C19-prototype-UPLOAD-THIS.html` Josh uploads (288,905 bytes, md5 c5afda3f39a933c7942f197b80068466): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only what §3, §4 and §5 name, plus this round's own saved brief, spec and prototype under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*`, `components/calendar/*`, `components/settings/*` or `backend/content/legal/*`. No new package, no env change. If something you need is not named, stop and say so in the report rather than widening.
2. The prototype shows the look and the words; where it and the spec differ, the spec wins. No notices, no banners, no pop-ups. The crew app has no AI of any kind. The line numbers are from `main` at 4046ec0; if a line has moved, find it by its text.
3. Every new route reads the crew member and the business from the signed-in token, never from the request. Reply fields are the ones listed, built one by one.
4. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant through the dry-run test server only (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's keys before signing in, except for §6 item 8.
5. `pytest` only through `backend/scripts/run_tests.sh` with the files §5 names; never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov).
6. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS sent.
7. The What's new card (§7) goes in as a **Draft**. Never publish.
8. The pictures go under `memory/reports/roundC19/` and are committed (§6 item 10).
9. Report at the end, starting with the words **"Round C19 done"**, as `memory/reports/roundC19-report.md`: each verify item (§6) as agent-tested or Unverified at both sizes; the test files and their counts; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c19-crew-calendar-notes.md`):

# C19 — The crew's Calendar (spec v1.1, 22 Dec 2026)

Josh, 21–22 Dec: a calendar "as what we have in the admin app for mobile" in the place of Jobs, "they should not have all the functionalities"; "day off or other … with date and time as sometimes the blockage is only a few hours"; no approval, "admin would get a notification and it also shows in the admin calendar"; "change the job to projects".
Prototype `c1-crew-shell.html` (288,905 bytes, md5 c5afda3f39a933c7942f197b80068466) at 390 × 844, then 360 × 800: `?screen=calendar&day=2025-10-16` (also `&view=week|day`, `&event=e1`, `&dayoff=d1`, `&sheet=new`, `&leave=1`), `?screen=app&tab=ops|learn|me|jobs`, `?screen=going`, `?screen=app&tab=today&demo=1`. Live facts read from `main` at 4046ec0 and checked by a second reader.

## 1. What this round builds

1. **Bottom bar:** Dashboard · **Calendar** · Operations · Learn · Me. The Jobs page, now **Projects**, sits under Operations; **Training** under Learn; **Team events** leaves Me for the Calendar.
2. **Calendar:** Month, Week, Day, in the look of the owner's phone calendar without the owner's tools.
3. **New event:** a crew member's own time away, Day off or Other, all day or from a time to a time. No approval; the owner gets an alert and sees it on their calendar.
4. **Words:** project, not job; "How I'm going" becomes "My performance"; a new What's new in the app.
5. **One privacy fix** on the crew's own Profile save.

## 2. Live facts (main at 4046ec0)

- **Tabs:** `frontend/app/employee/(tabs)/_layout.tsx` — `TABS` (`:233–239`), `CrewTabBar` (`:241`; the Inbox lights Dashboard, `:253`), `Tabs.Screen` list (`:280–287`; the Inbox has `href: null`). `inbox.tsx:31–35` has the "‹ Dashboard" link (`TabHeader above`).
- **Links:** `notifRoute` (`_layout.tsx:42–56`): `event` and `birthday*` → `/employee/team-events`. The same rule for the phone's push: `backend/services/crew_push.py:61–62`. The "New Event" row is written at `backend/server.py:590–593` with `related_id` = the event and `link: "/employee/team-events"`.
- **Switches:** `frontend/app/employee/_layout.tsx:11` `HIDDEN` — `events` hides `/employee/team-events`; `learn` hides Learn, Training, Coaching and the ratings.
- **Events for crew:** `GET /events/mine` (`server.py:732`) — upcoming only, one occurrence of a repeating row; helpers `_crew_can_see_event`, `_crew_event_times`, `_NOT_DELETED`, `_CREW_HIDDEN_CATEGORIES` (`:660–691`). `POST /events/{id}/rsvp` (`:763`). `GET /employees/team-birthdays` (`routes/employees.py:368`) — first name, day, month, `me`.
- **Projects for crew:** `GET /projects/mine` (`routes/projects.py:991`) — `start_date`, `target_end_date`, `completed_date`; no per-day roster exists.
- **Leave exists, for the owner only:** `employees.leave[]` = `{id, type: annual|sick|other, from, to, note, created_at}`; admin routes `routes/employees.py:820`, `:833` (no screen calls them); on the owner's calendar as `kind: "leave"` (`routes/calendar_feed.py:361–367`), drawn as a hatched bar with the server's `title`; counted as away on the owner's Dashboard (`services/dashboard_home.py:324`).
- **Owner alerts:** `services/admin_alerts.py` — `EVENTS` (`:19–34`), `fire(...)` (`:102`); web push only, to each admin with alerts on. The owner's calendar opens at a day with `/admin/events?date=YYYY-MM-DD`.
- **Sign-in reminder:** `services/pay.py:160–167` goes to every crew member with a project today, leave or not.
- **Crew's own record:** `GET /employees/{id}` cuts the owner's private fields for a crew member (`routes/employees.py:421–425`); `PUT /employees/{id}`, which the crew's Profile saves with, returns the whole record (`:540–545`): the owner's notes, pay rates, unshared coaching notes.
- **Demo:** `components/crew/AppDemo.tsx` — `PAGES` holds one page (the time clock); key `pthq_crew_demo_v1:{id}`.

## 3. The change — server

**`services/crew_calendar.py` (new).** Move the four event helpers there from `server.py` (which imports them back under the same names) and add (never importing `server` or `routes` there):

- `occurrences(event, a, b)` → the (first day, last day) pairs overlapping a–b: a single row its own span; a repeating row one-day occurrences, stepped as `calendar_feed.py:99–118`.
- `whole_day(row, day)` → the row covers `day`, and it is not an `all_day: False` row's first or last day.
- `time_off_title(row)` → by the crew: `title` for Other, "Day off" when all day, "Time off" when not; by the owner: "Annual leave", "Sick leave", else "Leave".

**`routes/crew_calendar.py` (new, registered with the crew routes; `get_current_employee` on all three; always the caller's own record and business):**

`GET /employees/me/calendar?from=&to=` (at most 62 days, else 400) → `{from, to, today, entries}`, `today` in the business's zone. Entries are built field by field, never a spread; dates cut to 10 characters:

| `kind` | From | Fields besides `kind, id, title, start, end` (dates) |
|---|---|---|
| `project` | projects this person is assigned to, not archived, with a start date; `title` = the name `/projects/mine` sends (never `job_title()`, which adds the client); end = `completed_date` when done or invoiced and there is one, else `target_end_date`, else the start; never before the start | none |
| `event` | events they can see (the C6b rule), past ones too, each occurrence in the range | `all_day, start_time, end_time, starts_at, ends_at, location, note, invited, my_rsvp, going_count, rsvp_open` (false once it has ended) |
| `birthday` | the team-birthdays rule; `title` = first name; `id` = `bday-{date}-{n}`, never an employee's id | `me` |
| `time_off` | their own `leave[]` only; `title` = `time_off_title` | `all_day, start_time, end_time, note, mine` (true when they added it), `can_remove` |

With the business's `events` switch off, no `event` and no `birthday` entries. No client name, no money, nobody else's time off.

`POST /employees/me/time-off` `{kind: "off"|"other", title?, from, to, all_day, start_time?, end_time?, note?}` → the new entry in the shape above. Every field is optional in the model, so these words answer and not a 422. 400: "Say what it is." (Other without a title) · "Choose the day." · "Choose today or a later day." · "Choose the start and end time." · "The end is before the start." 409 "You already have this time off." when a Day off overlaps, by day and time, a Day off they already have or leave the owner added. `title` ≤ 60, `note` ≤ 80, trimmed. Stored in the same list: `$push employees.leave` `{id, type: "other", from, to, note, created_at, by: "crew", kind, title, all_day, start_time, end_time}`.

`DELETE /employees/me/time-off/{id}` → only a row with `by: "crew"` whose last day is today or later; anything else 404.

**The owner's alert:** a new key in `EVENTS`: `"time_off": ("crew", "Time off", True, "calendar")` (the page it opens needs `calendar` access). After the save: `title` = "{name} put in time off"; `body` = "Fri 31 Oct · Day off", "3–5 Nov · Day off", "Fri 24 Oct, 9:00 am – 11:00 am · Dentist" or "Thu 30 Oct 3:00 pm – Mon 3 Nov 10:00 am · Time off", then " · {note}" when there is one; `url` = `/admin/events?date={from}`; `related_id` = the row's id, so one alert never replaces another. One per save; none on a removal.

**The owner's calendar** (`calendar_feed.py:361–367`) — crew-added rows only; an owner-added row is exactly as today:
- **Whole days, or hours running over more than one day:** `kind: "leave"` as now, `title` "{name} · Day off", or "{name} · Time off, Thu 30 Oct 3pm – Mon 3 Nov 10am".
- **A few hours on one day:** `kind: "time_off"`, `cat: "project"`, `all_day: false`, `time: ""`, `start_date` = `end_date` = the day, `title` "{name} · 9am – 11am · Dentist", `description` = the note. The owner's calendar then draws an ordinary row or chip on the day with the times in it. (As `leave` it would say "All day" on the owner's phone and strike the person off their project for the day.)
- Both also carry `employee_id`, `employee_name`, `by: "crew"`, `label` (= `time_off_title`), `start_time`, `end_time`, for the admin chat, who will place the hours at their time.

**Two readers follow the hours:** `dashboard_home.py:324` counts a person as away when `whole_day(row, today)`; `pay.py` sends no sign-in reminder to someone for whom that is true today (add `"leave": 1` to its crew read, `:159`).

**Links and words to crew:** `crew_push.py:61–62` and the row at `server.py:593`: an `event` → `/employee/calendar?event={related_id}`; without one, and for a birthday, `/employee/calendar`. "Sign in on the {name} job when…" → "project" (`pay.py:166`); "Open the job for the details." → "Open the project for the details." and "your job" → "your project" (`projects.py:2053`, `:2057`, `:2068`, `:2074`); "This job has no quote." (`projects.py:1220`, compared word for word by `quote.tsx:68`: change both); "buzzed for new jobs" (`routes/crew_push.py:64`).

**The privacy fix:** `PUT /employees/{id}` from a crew member answers with the same cut as the `GET` (`routes/employees.py:421–425`); an admin's answer is unchanged.

## 4. The change — crew app

**Tabs and moves**
- `(tabs)/_layout.tsx`: `TABS.calendar = { label: 'Calendar', icon: 'calendar-outline', id: 'calendar' }` in the place of `jobs`; `Tabs.Screen` calendar after dashboard, jobs with `href: null`; Projects lights Operations as the Inbox lights Dashboard, and tapping the lit tab from either goes to it (today `:255` ignores the tap). `notifRoute`: as the push rule above; the old `/employee/team-events` link still gives the calendar icon.
- `(tabs)/jobs.tsx`: title Projects, "‹ Operations" above it (the Inbox's pattern, test id `crew-jobs-back`); otherwise unchanged. The route stays `/employee/jobs`.
- `(tabs)/operations.tsx`: Projects (`crew-ops-jobs`, home icon; second line "1 on the go · 1 coming up" from `useCrewJobs`, or "Now, coming up and done"), My hours, My equipment.
- `(tabs)/learn.tsx`: Training (`crew-learn-training`, same words), Coaching, My performance ("Ratings from your employer"). `training/index.tsx:73`: Back says Learn and goes there.
- `(tabs)/me.tsx`: the Team section goes. `team-events.tsx` becomes a redirect to `/employee/calendar` (its `whenLine` moves out first; the event sheet uses it). `employee/_layout.tsx:11`: drop the `events` entry (the calendar leaves events out by itself).

**`(tabs)/calendar.tsx` (new)** — as the prototype, its numbers in points: the title with the purple **+ New event** button; the month's name; Today, ←, →; Month · Week · Day; the grid (Monday first; squares 62 tall, numbers 17, today a filled purple circle with a white number, the chosen day shaded, up to one 7-point dot per kind); under it the chosen day's list. Colours: projects `#2E9E5B`, events `#3E86C7`, birthdays `#C4699A`, time off `t.colors.warning`; a whole day off shades its square `t.colors.warningBg`, a few hours only show the dot.
- Rows, all-day first, then by time: "All day" or the start time; the title; the second line: "Project · 6–17 Oct", "Team event · The yard" (its days instead when it runs over several), "3–5 Nov · note", "Until 11am · note", "Thu 30 Oct 3pm – Mon 3 Nov 10am". Birthdays read "Tom's birthday" or "Your birthday". An empty day: "Nothing on."
- Week = seven day lists, Day = one; the arrows move by what is showing; a month arrow lands on the 1st.
- A project opens `/employee/project/{id}?from=calendar`, whose Back then says Calendar (else Projects). Coming back keeps the day and the view.
- A team event opens a sheet: name, when, place, note, "5 going" and the I'm going button (`rsvp_open` false → no button). A row of theirs opens a sheet with its days or times, the note, **Remove** (only when `can_remove`) and Close. A birthday and leave the owner added open nothing.
- `?event={id}`: find it in `GET /events/mine`, go to its day, open it once and take the parameter off the address (as `EdgeClock.tsx:39–42`); not there, or the `events` switch off → just the calendar. List keys are kind + id + start (a repeating event shares its id).
- It reads the weeks the month shows, on focus and after a save or a removal. A failed read: "Couldn't load your calendar." and Try again.

**`components/crew/NewEventSheet.tsx` (new)** — Day off | Other; Other asks "What is it?"; All day on or off; first and last day, or start and end with a day and a time each; Note (optional); Cancel, Save. Opens on the chosen day, or today when that day has gone. Day off starts all day, Other starts with times (9:00 am – 12:00 pm); a hand-made choice of All day stays. The end never sits before the start: it moves with it, one hour after. The boxes read "Fri 24 Oct" and "9:00 am" with the browser's own date and time inputs laid over the whole box, see-through, 16 px; a click calls `showPicker()` in a try; an emptied value is ignored. Errors in one line under the fields, the server's words; the sheet stays open and nothing typed is lost.

**My performance:** `my-validations/index.tsx:25` and `[id].tsx:19`.

**`components/crew/AppDemo.tsx`** — three pages in the prototype's words and pictures: "Your calendar is here", "Put in your time off", "Two things have moved". The key becomes `pthq_crew_demo_v2`, so everyone sees it once. Someone whose phone does not hold the v1 key (read before the demo opens) also gets the time-clock page last; the swipe must count the pages shown, not `PAGES`. Titles: one line of room with three pages, two with four.

**Project, not job** — words on screen only; routes, file names, ids and test ids stay. Every string in this list, "job" → "project", "Jobs" → "Projects": `dashboard.tsx:105, 107, 124, 134` · `jobs.tsx:10, 23` · `me.tsx:78` · `daily-report/new.tsx:18, 56` · `login.tsx:94` · `onboarding.tsx:239` · `project/[id].tsx:49, 67, 134, 150, 172` · `project/[id]/quote.tsx:68, 172` · `ClockCard.tsx:60, 67` · `CrewAlerts.tsx:57, 60` · `JobPicker.tsx:19, 36` · `ReportForm.tsx:36, 86, 111` · `ScopeBody.tsx:31` · `(tabs)/_layout.tsx:282` · `public/crew.webmanifest:5` · `components/project/photos/ProjectPhotos.tsx:60, 72, 110` (shared with the owner: only when `crew`) · `frontend/store/clockStore.ts:42–43` (the distance question). **Left saying job:** the crew notice (legal text), "Job details" in the quote (`quote.tsx:108`, the client's document), the coaching topics (`utils/coachingTopics.ts`, shared with the owner's app), and whatever the owner typed.

## 5. Tests (server)

New `backend/tests/test_c19_crew_calendar.py`, run only through `scripts/run_tests.sh` with named files: the entry keys of each kind exactly; a past event, a repeating event twice in a range, a hidden category absent; another crew member's time off and another business's data absent; an admin token refused; the `events` switch; save for all day, several days, hours, Other; each 400 and the 409; remove mine, not the owner's, not a past one, not someone else's; the owner's feed for a whole day and for hours; the Dashboard's away count (hours do not count); the alert's title, body and address, and none when its switch is off; no sign-in reminder on a day off; a crew member's Profile save answers without the owner's private fields. Update the old expectations: `/employee/team-events` in `test_c6b_crew_feedback_events.py:116`, `test_crew_notifications_matrix.py:250`, `test_crew_push_alerts.py:130`; "This job has no quote." in `test_c7_crew_quote.py:130`. Run with them: `test_r81_pay_hours.py`, `test_r92_admin_alerts.py`, `test_calendar_names_b165.py`, `test_c5_crew_documents.py`.

## 6. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the owner's tenant read-only)

Seed: a crew member on a project running today, one coming up, one done last month and one with no start date; a shared event with a time, a run of days, a weekly one; two birthdays this month; annual leave the owner added.

1. The five tabs; Projects under Operations (Operations lit, ‹ Operations goes back); the project with no date is in Projects; Training in Learn, its Back to Learn; no Team events in Me; My performance on the row, the page and a rating's Back.
2. Calendar, month: the right dots on each project's first and last day and none outside; today, a chosen day, "Nothing on."; Week across a month's end; Day; Today; the arrows. No search, filter, settings or money.
3. A project opens and Back says Calendar and returns to the same day; from Projects it says Projects. An event opens; I'm going on and off; the run of days has its row on each day.
4. New event: a day off; three days with a note; hours (All day off); Other with a name; each error line; Remove. The owner's leave shows and opens nothing.
5. As the owner, read-only screens: `/admin/events` shows the whole day and the hours, with the times in the title, on a phone and at 1440; the alert is in `push_log` with its words and address.
6. The `events` switch off: no events or birthdays in the calendar, time off and projects still there.
7. Old links: `/employee/team-events`, `/employee/jobs`, an event alert → the calendar on its day with the event open; a removed event → just the calendar.
8. What's new: once, three pages (four on a phone without the v1 key), again from Me.
9. No crew screen says "job" but the places named in §4. Nothing scrolls sideways; tap targets 44 or more (New event 40, as the owner's).
10. `tsc` clean, no unused import in the touched files. Pictures at 390 wide under `memory/reports/roundC19/`: the month with a day off, the week, New event with hours, an event open, Operations, What's new page 2, and the owner's calendar at 390 and 1440 with both rows.

## 7. What's new for the owner — Draft (never published)

One card in the current draft, in the shape of the cards in it. Title **A calendar for your crew**. Text: "Your crew have a calendar in their app: their projects, your team events and birthdays. They can put in a day off, or just a few hours, and you get an alert and see it on your calendar. In the crew app, jobs are now called projects."

## 8. Decisions (taken 22 Dec; reversible)

1. **No approval** (Josh). The owner is told and sees it. No alert when a crew member takes time off back.
2. **Own time off only.** The crew never see each other's.
3. **No editing:** remove and add again.
4. **A project shows from its first to its last day, weekends too,** as on the owner's calendar. One with no date, or past its finish, is in Projects.
5. **Switches:** Learn off hides Training with it; Team events off empties events and birthdays. Time off has none.
6. **On the owner's calendar a few hours is a row on the day with the times in its title** until the admin chat places it at its time. The owner has no switch for the new alert until the admin chat adds the row to Settings › Alerts; it is on by default.
