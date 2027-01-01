Round C24 — The crew's calendar as lines, and no page names. (A) The page names go from the top of every page of the crew app. (B) The Calendar loses Today, the arrows and Month · Week · Day; the month is bigger and slides. (C) Projects, events, birthdays and time off are coloured lines across their days instead of dots. (D) Two new What's new pages for the crew. Save this message as `memory/specs/crew/c24-round-message.md` and the spec below (from the line "# C24 —" to the end) as `memory/specs/crew/c24-crew-calendar-lines-notes.md`.

**Josh uploads one file with this round:** `C24-v2-prototype-UPLOAD-THIS.html` (577,355 bytes, md5 4f7fc10f3b41aa3edcce95754b4313e1). Save it over `memory/specs/crew/c1-crew-shell.html`. An older `C24-prototype-UPLOAD-THIS.html` may be there too: do not use it. If the v2 file is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress or waiting, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: `frontend/app/employee/(tabs)/_layout.tsx`, `calendar.tsx`, `operations.tsx`, `learn.tsx`, `me.tsx`, `jobs.tsx`, `inbox.tsx` (all in that folder); in `frontend/app/employee/`, the header only: `daily-report/index.tsx`, `daily-report/new.tsx`, `contracts.tsx`, `time-clock.tsx`, `profile.tsx`, `training/index.tsx`, `strike-system.tsx`, `must-reads.tsx`, `my-validations/index.tsx`, `request-equipment/index.tsx`, `feedback.tsx`, `project/[id]/quote.tsx`; `frontend/components/crew/EdgeClock.tsx`; `frontend/components/crew/AppDemo.tsx`; plus this round's saved message, spec and prototype under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `backend/*`, `app/admin/*` or `components/calendar/*` (the owner's calendar). No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The prototype shows the look and the words; where it and the spec differ, the spec wins. No notices, no banners, no pop-ups. The crew app has no AI of any kind. If a line has moved, find it by its text.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and real touch events**, on the `TS_` tenant through the dry-run test server only (`PTHQ_TEST_BASE_URL` set), never the preview backend: §7 items 1–14. Restart the front end before the screen checks.
4. No server change, so no backend tests: never a bare `pytest`.
5. `TS_` rows only, deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS.
6. The owner's What's new card (§8) goes in as a **Draft**. Never publish.
7. Report at the end, starting with the words **"Round C24 done"**, as `memory/reports/roundC24-report.md`: each verify item (§7) as agent-tested or Unverified at both sizes; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c24-crew-calendar-lines-notes.md`):

# C24 — The crew's calendar as lines, and no page names (spec v1.1, 2 Jan 2027)

Josh, 1 Jan: take the page name off the top of every page (2 Jan: the daily report and document pages too). On the Calendar also take away Today, Month · Week · Day and the two arrows: "the function of the two arrows needs to be done by sliding". Make the calendar longer and wider with taller days, see-through lines between the days and the weeks, and lines instead of the dots, "like what we have in the admin calendar or google calendar … the project is 7 days so the line continues for the 7 days". Then a What's new for it. Look and words: the prototype, `?screen=calendar`, `?screen=calendar&busy=1&day=2025-10-16`, `?screen=app&tab=ops` (also `learn`, `me`, `jobs`, `inbox`) `?screen=reports` (also `report-new`, `docs`, `hours`, `profile`, `training`, `coaching`, `must`, `going`, `equip`, `feedback`, `quote`) and `?screen=app&tab=today&demo=1` (`demo=new` for a new crew member), at 390 × 844, then 360 × 800. Live facts read from `main` at dabad1c.

## 1. What this round builds

**A.** The page names go from every page of the crew app. **B.** The Calendar is one month that slides. **C.** What is on is a coloured line across its days. **D.** The crew's What's new has two new pages. Front end only: `GET /employees/me/calendar` and every other route stay as they are.

## 2. Page names

**The tab pages (`app/employee/(tabs)/`).** `TabHeader`'s `title` becomes optional; without it no title row is drawn.

1. **Operations, Learn, Me:** no name. What is left of the header is the space at the top: `Math.max(16, insets.top)`, nothing below it, and the 8 px spacer that opens each page's `Body` goes. It stays outside the scroller, so the page never runs under the phone's clock.
2. **Projects:** only "‹ Operations". **Inbox:** "‹ Dashboard" at the left and, when something is unread, "Mark all read" at the right of the same line. Both 44 tall.
3. **Calendar:** §3.
4. **Dashboard** keeps the date, the weather and the greeting: a greeting is not a page name.

**The pages opened from a row.** The name goes; Back stays where it is, 44 tall, and the page starts right under it. A line that says something stays under Back, in its size and colour.

| Page | File (`app/employee/`) | Under Back |
|---|---|---|
| Daily reports | `daily-report/index.tsx` | nothing |
| Today's report, Edit report | `daily-report/new.tsx` | the date line (`crew-report-form-date`) |
| My documents | `contracts.tsx`, the list | "1 to sign" / "Nothing waiting for your signature" |
| My hours | `time-clock.tsx` | nothing |
| Profile | `profile.tsx` | nothing |
| Training | `training/index.tsx` | nothing; All · Saved moves up to the right of Back, on the same line |
| Coaching | `strike-system.tsx` | its line |
| Must reads | `must-reads.tsx` | its line |
| My performance | `my-validations/index.tsx` | nothing |
| My equipment | `request-equipment/index.tsx` | "3 items with you" |
| My feedback | `feedback.tsx` | its line |
| Quote | `project/[id]/quote.tsx` | "{number} · without the prices" |

`StackHdr` (in `training/index.tsx`) gets the same change as `TabHeader`: `title` optional, and without it `right` sits on Back's line.

**These keep the title, because it is the name of the thing that was opened, not of the page:** a project, one report (the project's name), one document (its name), a video, one rating, one piece of equipment. Their pages are not touched. Sheets ("New event", "Report a problem" …) and the pages before sign-in (sign in, PIN, reset, joining, the crew notice) stay as they are.

**For a screen reader** every page that loses its name keeps it: `role="region"` and `aria-label` (the old name; the report form: "Today's report" or "Edit report") on the page's outer view. Nothing on screen.

## 3. The Calendar page (`app/employee/(tabs)/calendar.tsx`)

**Gone:** the title, Today, both arrows, Month · Week · Day with the week and day views, the dots, the shaded square of a day off, and every line of code only they used.

**Top line:** the month and year ("January 2027", display face, 25 / 32, the page's heading) at the left, 16 in; "+ New event" at the right, 12 in, now 44 tall. One line at 360, also for "September 2027".

**The month:** a white card, 6 from each side of the phone (it was 16), hairline border, radius 14.
- Weekday letters as today, 34 tall, a line under them.
- **Lines** between days and between weeks: 1 px, `rgba(30,28,26,.09)`.
- **Height:** the month takes all the room except the chosen day's first entry: `H = clamp(456, pageScrollerHeight − 34 − 2 − 10 − 104, 640)`, from `onLayout` of the page's scroller (the calendar needs its own `ScrollView`, 6 at the sides, no top padding, 20 at the bottom). The weeks share H equally, whether four, five or six, so the card never changes height while sliding. At 390 × 844 a day is about 112 tall; at 360 × 800 about 103 (it was 62).
- **A day:** the number at the top, 15.5 px in a 27 px circle; today's circle is filled as now; the chosen day's square is `accentBg`; days of the next or last month have a muted number. The whole square is the button; a tap chooses the day. A tap on a greyed day goes to that month, as now.

**The day's list** under the month stays exactly as it is: it is where a project, an event or time off is opened. 10 above it.

**Sliding.** The month follows the finger left and right, with last month and next month drawn on either side.
- Let go past a quarter of the width, or flick (more than 24 px at more than 0.3 px/ms): it finishes the move in 240 ms. Less: it springs back.
- This month then opens on today, any other on its first day.
- Up and down still scrolls the page, also when the finger starts on the month: `PanResponder` claims only a move that is more across than down (over 8 px), and the month's view has `touchAction: 'pan-y'` on the web.
- A slide is never a tap: no day is chosen by one (the `swipedAt` guard `AppDemo.tsx` uses).
- A move that starts in the 24 px at the left edge belongs to the time clock, as on every page (`useEdgeOpenPan` catches it first; the calendar ignores it).
- With reduced motion the month changes without the movement.

**Back to today:** a tap on **Calendar** in the bottom bar chooses today, from another tab or while already there. `CrewTabBar` already emits `tabPress` in both cases: listen for it on the calendar screen. Coming back from a project, or from an alert (`?event=`), keeps the day it does now.

**Reading the months.** The route answers at most 62 days, so each month is its own request for its own visible weeks (at most 42 days), kept by month while the page is open. Read the month on screen first, then the two beside it. A month not read yet slides in with its numbers and fills in when the answer comes: no spinner. "Nothing on." still waits for that month's answer. The newest answer per month counts. After New event, Remove or I'm going, and each time the page comes into focus, the kept months are read again. The error card and Try again are for the month on screen.

## 4. The lines

Every entry of the week is a line over its days. Same order and packing as the owner's calendar (`layoutSpans` in `components/calendar/calModel.ts`): runs of days first, by start, then the longest; then one-day entries without a time; then by the clock. Each takes the first level that is free on all its days. Write it in the crew's file; do not import from `components/calendar/`.

- **Size:** 18 tall, radius 5, the first level 34 below the top of the square, one every 20; 2 in from the day's sides. Text 11.5 semibold, 5 in, one line, cut at the edge without "…".
- **Over a week's end:** the line runs to the edge with a square end, and goes on from the edge in the next week, with the name again.
- **Full line, white words:** anything that lasts whole days or runs over more than one day. Project `#2E9E5B`, team event `#3E86C7`, birthday `#C4699A`, own time off `C.warning`.
- **Pale line, coloured words:** a few hours on one day. Event `#E9F1FA` / `#2B5F8F`; time off `C.warningBg` / `#8A4A08`. No clock time on the line; the list has it.
- **Words:** the titles the list uses ("Your birthday", "Tom's birthday", "Day off", "Time off", or the name typed for Other).
- **More than fits:** levels = `floor((H / weeks − 34) / 20)`. When a week needs more, the last level is kept for **"+N"** (11.5, secondary) on each day that has hidden ones. A tap on the day lists them all.
- Lines do not take taps; the square under them does. Hide them from a screen reader: the square already says "Thu 16 Oct, 4 on".

## 5. The time clock's line on the Calendar (`components/crew/EdgeClock.tsx`)

The month is now wide enough to lie under the time clock's 28 px touch strip, so a tap on a Monday would open the clock. On `/employee/calendar` only: the line stays, without its small arrow, and its touch strip is 10 wide. Swiping in from the edge works as everywhere. All other pages: unchanged.

## 6. What's new for the crew (`components/crew/AppDemo.tsx`)

Shown once per crew member per phone on the Dashboard, and again from Me, as now, under a new key `pthq_crew_demo_v3`. The pages:

1. **"Your projects are lines now"** — "A green line runs from your project's first day to its last. Events are blue, birthdays pink and your time off amber. Tap a day to see what is on." Picture: the green line draws itself over two weeks, the other lines appear, a day is tapped and its list comes up.
2. **"Slide to change the month"** — "Slide the calendar left for next month, or right for last month. To come back to today, tap Calendar at the bottom." Picture: a finger slides October to November, then taps Calendar and October comes back. The month's two names never show over each other.
3. Only on a phone that never held the v2 key: **"Put in your time off"**, its words as they are; its small calendar drawn with lines, the new day off as an amber line.
4. Only on a phone that never held the v1 key: the time clock page, last, as now.

Closing it marks v1, v2 and v3. Pages and pictures no longer used ("Your calendar is here", "Two things have moved") are deleted. Reduced motion: still pictures, as now. Two dots, Next, then Back and Got it; Skip; the sheet does not jump between pages.

## 7. Verify — testing agent, 390 × 844 first, then 360 × 800, iPhone user agent, TS_ Alpha through the dry-run test server, the demo's keys set first

**Use real touch events for every slide (for example `Input.dispatchTouchEvent` over CDP), not a mouse.** A mouse hides the faults a phone shows.

TS_ rows for one month: a project of 12 days over a week's end; a second project that runs into the next month; an event of five days; two events with a time and a birthday on a day the first project covers; a day off; a few hours off.

1. Calendar: no name, Today, arrows or Month · Week · Day; the month and New event on one line; the card 6 from each side; a day at least 100 tall at both sizes; the chosen day's first entry visible above the bottom bar; nothing scrolls sideways.
2. The 12-day project is one green line to the end of the first week and goes on in the next, with its name on both; first and last day right. No dots anywhere.
3. Whole days full, a few hours pale; the event of five days one blue line; the crowded day shows "+N" with the right number and its list shows all of them.
4. Slide left: next month, its first day chosen, its lines there. Slide right twice: last month. Back to this month: today chosen. A short slow slide springs back. No slide chooses a day.
5. A finger going up and down on the month scrolls the page and does not change the month.
6. Tap Calendar in the bar two months away: today. From another tab: today. Open a project from the list and go Back: the same day.
7. A month of six weeks and one of four (August 2027 and February 2027): the card keeps its height; no line or "+N" leaves its square.
8. Mondays halfway down the page can be tapped at their left side; the time clock still opens by swiping in from the edge, and the month does not move. On Operations the line and its arrow are as before.
9. New event, a day off of three days over a weekend: one amber line over both weeks at once; Remove: gone, also after sliding away and back. I'm going on an event still works. An event alert opens its month, day and sheet.
10. The calendar request fails (block it): the error card and Try again, no "Nothing on."; then it loads. The Network list: no request longer than 62 days, no 400.
11. Operations, Learn, Me, Projects, Inbox: no name, the first card about 20 below the top; Back links and Mark all read 44 tall and working. Dashboard: date, weather and greeting as before. All twelve pages in the table of §2, opened from their row: no name, the right line under Back, Back 44 tall and going where it went before; the report form both new and edit; Training's All · Saved beside Back, working. A project, a report, a document, a video, a rating and an item still show their own name.
12. What's new: with v1 and v2 set, two pages, both pictures moving; seen once, again from Me. With no keys: four pages in the order of §6. Reduced motion: still.
13. The owner's calendar at 1440 and 390 looks as before (no file of it is touched).
14. Pictures in `memory/reports/roundC24/`, at 390 and 360: the month with the lines, the crowded day, the month halfway through a slide, Operations, Inbox, Daily reports, the report form, My documents, Training, both What's new pages.

No server change, so no backend test run.

## 8. The owner's What's new — Draft (never published)

One card in the current draft, in the shape of the cards already there. Title **Your crew's calendar shows projects as lines**. Text: "Your crew see each project as a line from its first day to its last, next to events, birthdays and their own time off. They slide to change the month."

## 9. Decisions (reversible)

1. The week and day views go with their buttons: the day's list under the month does the same job.
2. The names go from every page, also the ones opened from a row; the row that was tapped and the page itself say what it is. The name of an opened thing stays: without it two documents look the same.
3. Lines are not buttons: 18 px is too small for a thumb. The day is the button, the list opens the thing.
4. The old shaded square for a day off is replaced by its line: one sign for one thing.
5. Someone who cannot slide changes month by tapping a greyed day at the month's edge.

## 10. Test ids

New: `crew-cal-month` (the month on screen), `crew-cal-bar` (`data-cat` project / event / birthday / time_off, `data-from`, `data-to`), `crew-cal-more`, `crew-demo-pic-lines`, `crew-demo-pic-slide`. Kept: `crew-pane-calendar`, `crew-cal-title`, `crew-cal-new`, `crew-cal-grid`, `crew-cal-cell` (only on the month on screen), `crew-cal-list`, `crew-cal-day`, `crew-cal-band`, `crew-cal-row`, `crew-cal-none`, `crew-cal-error`, `crew-cal-retry`, `crew-cal-body`, the sheets' ids, `crew-title-<greeting>` on the Dashboard, `crew-demo*`, `crew-demo-pic-dayoff`, `crew-demo-pic-clock`. Gone: the other `crew-title-*`, `crew-reports-title`, `crew-report-form-title`, `crew-hours-title`, `crew-feedback-title`, `crew-quote-title`, `crew-cal-today`, `crew-cal-prev`, `crew-cal-next`, `crew-cal-views`, `crew-cal-view-*`, `crew-demo-pic-calendar`, `crew-demo-pic-moved`.
