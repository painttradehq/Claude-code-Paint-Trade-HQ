# Josh's list, 30 Nov — checked against the code

Josh, 30 Nov: a list of seventeen notes from using the app, ending "check these out and note that we might have already done some of these." A photo he mentions ("look at the photo") did not come through with the message.

Checked from the code on GitHub (`a2e99d2`), read-only. Nothing was sent to Emergent. Josh's own records were not read.

**Also read on the way:** the four jobs sent earlier on 30 Nov are all built and on GitHub — crew documents (`9f8c8ca`), the jobs list (`049e26e`), the Google account chooser (`6b67fd4`), Lucy's window (`5833a70`).

## Already built

| # | Josh's note | What the code shows |
|---|---|---|
| 5 | Document expiry date editable by the admin | **Built.** Employee page › Documents: click a document's row and an Expiry date box opens (`components/employees/detail/FileCard.tsx`, `setExpiry`). It shows only once a file is uploaded, and only after the row is clicked — easy to miss. |
| 9 | A shift is editable — times, location — and deletable by the admin | **Built.** Timesheets › a person: a session's date, in, out and job can be changed with a reason (`SessionModal.tsx`, `PUT /timeclock/records/{id}`), and a session deleted with a reason (`PersonDrawer.tsx`, `DELETE …`). "Location" is the job on the session. |
| 16c | An option to be reminded of a calendar event, like Google Calendar | **Built for events.** The event form has "Remind me": no reminder, at start, 5, 10, 30 minutes, 1 or 2 hours, 1 day before (`CalDrawer.tsx`); it arrives as the "Reminder due" alert. **Not for jobs** on the calendar — see 16a. |

## Faults found (small, admin side)

| # | Josh's note | What the code shows |
|---|---|---|
| 7 | The sidebar's slide arrow overlaps the business name | **Confirmed.** The arrow is placed over the brand block's right edge (`components/design-system/Sidebar.tsx`, `SidebarToggle`: `position: absolute; right: -6`), and the name beside it has no room kept for it, so a long business name runs under the arrow. |
| 6 | The Save button should show or colour only when something changed | **Confirmed.** "Edit details" Save and the pay-rates Save are always live (`app/admin/employee-detail.tsx`, `FileCard.tsx`). The edit window also sends every field on Save, changed or not. |
| 11 | The profile-changes section is overwhelming | **Confirmed.** The section lists the crew member's own changes that no admin has pressed "Reviewed" on (an admin's edits are stored as reviewed and not listed). Every save writes a history row listing every field **sent** as "changed" (`routes/employees.py`, `update_employee`), and the crew's profile form sends six fields each time — so one changed phone number reads as six lines. Every row is listed, with no limit, each with its own "Reviewed". *(Corrected 1 Dec: an earlier version of this row said the admin's Save causes it.)* |
| 3 | A right ID and password says the credentials aren't valid (crew sign-in) | **One real cause found on the admin side; the screen itself is the crew chat's.** Crew sign-in is by **email**, not an ID, and it lower-cases what is typed (`POST /employees/login`). When an admin edits a crew member's email, it is saved exactly as typed — capitals or a space included — and nothing checks it against another record (`update_employee`). An email saved with a capital letter can never sign in. Other possibilities that need the crew chat: the owner's own crew record uses the owner's email; a join waiting for approval and a red flag each give their own message, not this one. "Forgot password?" on the sign-in screen sets a new password by email. |
| 16a | No alert for a job starting; today's briefing should show it | **Confirmed.** There is no owner alert for a job's start (`services/admin_alerts.py`, `EVENTS`). The brief speaks only of a job whose start date has **passed** — "was due to start N days ago — start this job?" (`services/dashboard_home.py`); nothing says "starts today" or "tomorrow". Jobs do not start by themselves. |
| 16b | Changing a job's date in the calendar should change the project and the quote, with a pop-up naming the three places | **Half.** The calendar changes the project's dates and logs it (`CalDrawer.tsx`, `reschedule`); the quote's start date is not touched, and there is no pop-up. *(Added 1 Dec: an accepted quote's start date is locked today — Round 101 §2, `services/quote_guard.py` — so making it follow the job is an exception to that lock.)* |

## Not built — new work, each needs a prototype

| # | Josh's note | What exists to start from |
|---|---|---|
| 4 | Public messaging to the crew: write, schedule, repeat; take the sign-in and sign-out reminders into it | One-to-one office messages (`POST /notifications`) and push to crew phones exist. The two reminders exist as fixed text at the work hours' start and end (Round 81, `services/pay.py`). No message to everyone, no schedule, no repeat. Admin side is this chat's; where the crew sees it is the crew chat's. |
| 14 | Weather on the calendar, an icon per day; a weather alert for rain or storm in the next 7 days, set in the calendar's gear | The Dashboard already reads today's weather for the business's area (Open-Meteo, `services/dashboard_home.py`); the same source gives a 7-day forecast. Nothing on the calendar, no alert. |
| 15 | Google calendar two-way | Parked 26 Nov. Today it is one way by design: the app shows what is in Google. |
| 12 | Wire email in; the Leads section reads the website's contact form | Email connect waits on Josh's Google step (the two return addresses). The old public lead-form route was removed in Round 41 for safety; leads are added by hand, with "website" as a source label. To design it properly a sample of the email the website's form sends is needed. |

## Questions answered

**8 — How the screens refresh.**
- A page loads its figures when it is opened, and again when you come back to it. The project page also reloads when you return to its browser tab.
- Nothing is pushed live between people. Someone else's change shows the next time the page is opened or reloaded.
- A few things tick on a timer while the tab is in view: Timesheets' "who is signed in" every minute; Lucy's unread count every 2 minutes; an invoice's Xero or MYOB line while it is sending.
- Every 15 minutes the app checks for a newer published version and, when there is one, shows a line with a Reload button. It never reloads by itself.
- Timers pause while the tab is hidden.

**13 — Can Lucy replace the Claude account used to run the business?**
- For day-to-day operating, largely yes. Lucy has every ability the connected Claude has, plus sending: quotes, invoices, variations, emails, texts, recording payments, the completion report.
- What the outside Claude still does better: long checks across many records (it did the Job money check), reading a document you upload (Lucy takes photos only), and it has no daily allowance — Lucy's is 300,000 tokens a day on the app's key.
- Lucy cannot change the app itself. Building stays with these chats and Emergent.

**10 — A phone app for the crew while admins use the web app.**
- Possible from the same code: the crew side already has phone-app paths (PIN, camera, file sharing).
- For: dependable notifications on iPhone, location while signing in, a home-screen icon from the store.
- Against: Apple and Google accounts and review, every update waits for store approval instead of going live on Publish, two builds to test, and whether Emergent can produce store builds is not known.
- Worth a proper look as its own item; it is mostly the crew chat's.

## For the crew chat (not this chat's files)

| # | Josh's note | What the code shows |
|---|---|---|
| 1 | The crew side's welcome video is gone | It is shown only in the joining screens (`app/employee/onboarding.tsx`, when the business has a video). A crew member who has already joined has nowhere to watch it. |
| 2 | The sign-in still says "join the crew" | The crew sign-in's footer reads "Joining a crew? Scan the QR code your employer gave you." (`app/employee/login.tsx`). |
| 3 | Credentials not valid | The screen and its messages; see the fault above for the admin-side cause. |
| — | "(Bring back the old theme with a touch of some new ones.)" | No theme choice exists in the app today. Not clear which theme Josh means — asked. |

Note for the crew chat: `crew-chat-note-josh-list-30-nov.md`.

**1 Dec:** the six faults are written up as one round — `six-small-fixes-message.md` (draft, not sent), prototype `six-small-fixes.html`.
