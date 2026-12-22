# For the admin chat — crew time off on the owner's calendar (crew Round C19 is live on main, 759dfa9)

Josh, 22 Dec: crew put in their own time off, no approval; "admin would get a notification and it also shows in the admin calendar".

**What the crew round (C19) does, server side.** Nothing under `app/admin/*`, `components/calendar/*` or `components/settings/*` is touched.
- A crew member's day off, or a few hours, is saved in `employees.leave[]` with `by: "crew"`, `kind` (`off` | `other`), `title`, `all_day`, `start_time`, `end_time`.
- The calendar feed sends whole days (and hours running over more than one day) as `kind: "leave"`, title "Mia · Day off"; a few hours on one day as a new `kind: "time_off"`, title "Mia · 9am – 11am · Dentist" (Round C20, if sent, puts the times first: "9am – 11am · Mia · Dentist"), `time` empty on purpose so that every view draws it today. Both carry `employee_id`, `employee_name`, `by: "crew"`, `label`, `start_time`, `end_time`.
- A new alert key `time_off` (group crew, on by default, access `calendar`): "Mia put in time off", opening `/admin/events?date=…`.
- The Dashboard's "on leave" count ignores a few hours.

So the owner sees it and is alerted as soon as C19 is live. **What is left for the owner's screens:**
1. **A few hours sits on the day as an untimed row or chip.** For `kind: "time_off"` use `start_time` / `end_time`: the time on the month chip and in the phone's list, a block on the week and day grid (`CalViews.tsx:127` lets only events and synced calendars onto it) that cannot be dragged.
2. **Its drawer is empty under the title** (no branch for the kind in `CalDrawer.tsx`): when, who, the note, Open employee. In the crew row show the hours beside the name; the person stays on their project.
3. **Words:** "Other leave" on the second line, in the drawer and in the tooltips (`calModel.ts:59`, `CalDrawer.tsx:103`, `CalViews.tsx:116`) → use `label` when it is there. `CalDrawer.tsx:140` says crew see a shared event "in Team events" → "in their Calendar".
4. **Settings › Alerts** (`alertsModel.ts`): add the `time_off` row, so it can be switched off. Sample: "Mia put in time off · Fri 31 Oct".
5. **Optional:** remove a crew member's time off from the drawer (`DELETE /employees/{id}/leave/{leave_id}` exists), and add leave from a screen (no screen calls `POST /employees/{id}/leave` today).
6. **Crew notice** (`backend/content/legal/crew-notice.md`, "What is collected"): crew can now type what an appointment is, which can say something about their health. The notice does not mention time off. Worth a line when the notice is next reviewed.
