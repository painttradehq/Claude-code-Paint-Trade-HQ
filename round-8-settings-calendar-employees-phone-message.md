# Round 8 — Settings, Calendar and Employees on a phone: the real pages in place of the old phone screens — SENT 14 Dec 00:09 UTC (Josh: "send round 8")

Josh, 13 Dec: "can you check the other pages that already has been done", then "yes make the prototype". Prototype: `settings-calendar-employees-phone.html` (Settings list → a page → back; Calendar Month / Week / Day with a day's list under the month; Employees; a Today flip with Emergent's round-5 pictures of the old phone screens). Goes after rounds 6 and 7, on Josh's "send".

Checked in the code here at `b35fd49` (read-only; nothing run on his account):

- **Settings** (`app/admin/settings.tsx`): under `DESKTOP_BREAKPOINT` it renders the original app's short screen — account, Change Password, Plans & Billing, Briefing Details, About, Logout. `SettingsDesktop` (Business, Suppliers, Connections, Crew app, Account, Alerts, Billing, Platform) renders only when wide, and already has a `narrow` mode (≤ 1024: the rail becomes a wrapping row; `Row` keeps a 200 px label column). Plans & Billing pushes `?page=billing`, which the phone branch does not read.
  - What the old screen holds is all in the real Settings or elsewhere: password → Account › Security; plan → Billing; Logout → the menu's person row (round 5). Its "Briefing Details" box writes an older setting (`briefing_time` / location); the Today briefing's time is set in Lucy's setup (`/admin/profile/ai`, `briefing_hour` / `briefing_minute`) and the location comes from the business address.
- **Calendar** (`app/admin/events.tsx`): under the breakpoint `MobileEvents` ("Team Events", `/events` only). `DesktopCalendar` loads `/calendar/feed`, which already includes team events (`db.events`) with jobs, meetings, reminders, money due, birthdays and documents.
  - **One thing the old phone screen has that the computer calendar does not:** national public holidays, worked out in `components/Calendar.tsx` (`getAustralianHolidays`). Not carried over in this round — Josh's call.
- **Employees** (`app/admin/employees.tsx`): under the breakpoint, or with `?filter=`, `MobileEmployees` ("Employee Management": names, emails, delete). `DesktopEmployees` already stacks under 1180 px (the "Needs a look" and "This week" cards go under the list) and puts the cards one per row under 900 px. Nothing in the app links to `?filter=` now.
- **AI chat** (`app/admin/ai-chat.tsx`): on a computer it already sends to Lucy (`/admin/dashboard?ai=1`, Round 35); on a phone it still shows the old "AI Assistant" page.

---

## The message for Emergent

# Round 8 — Settings, Calendar and Employees on a phone: the real pages in place of the old phone screens

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, after he saw the prototype. Front end only — one commit per part, four parts. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No server change. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**The prototype:** Josh has seen `settings-calendar-employees-phone.html` in the admin chat. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/settings-calendar-employees-phone.html` and match it. The words below are complete without it.

**What is wrong today:** under `DESKTOP_BREAKPOINT` these pages show the original app's old phone screens, not the pages a computer shows — Settings shows a short screen with none of the real settings, Calendar shows "Team Events" only, Employees shows names and emails only, and the old "AI Assistant" page is still there. **At phone size each of them now shows the same page a computer shows, laid out for a phone with round 6's rules** (16 px sides, 18 top, 96 foot; title 26 px with the filled button on its line, other head buttons in a wrapping row under the sentence; tab and segment rows one line, scrolling sideways inside themselves; search full width; nothing past the right edge, no sideways page scroll). **At the breakpoint and wider nothing changes — not one pixel.** Same data, words, requests, links and panels.

## Part 1 — Settings (`app/admin/settings.tsx`, `components/settings/SettingsDesktop.tsx`, `SettingsShell.tsx`, `SettingsSection.tsx`)

1. At phone size `/admin/settings` renders the real Settings, not the old screen.
2. **Without `?page=`: a list of the settings pages**, grouped as the rail groups them today — Your business (Business, Suppliers, Connections, Crew app), You (Account, Alerts), Plan (Billing), Paint Trade HQ (Platform, with its "JOSH ONLY" tag). The same items the rail shows to this person (a team member without Settings access, Billing for the owner only, Platform for the platform admin only). Above the list: "Settings" and today's sentence. Each item a row at least 52 px high: its icon, its name, a chevron.
3. **A tap — or an address with `?page=` — opens that page full width:** a "‹ Settings" link back to the list at the top; the page's name as the title (26 px); the page's sentence as today; then the page.
4. **On the page,** every `Row` puts its label (and hint) above its field, the field full width; two short fields may sit side by side where they already pair (ABN and ACN). Section headings and sentences as today. Buttons at least 40 px high; a page's Save stays reachable at the foot of the screen while there are changes, as it works today.
5. The old phone screen is removed. Its parts all exist elsewhere: password → Account › Security; plan → Billing; Logout → the menu's person row. Its Briefing Details box wrote an older setting — the Today briefing's time is in Lucy's setup. **Report** anything you find that only the old screen did.
6. **Report, do not fix:** any settings panel or pop-up that does not fit 360.

## Part 2 — Calendar (`app/admin/events.tsx`, `components/DesktopCalendar.tsx`, `components/calendar/*`)

1. At phone size `/admin/events` renders the real Calendar (`DesktopCalendar`'s data and controls), not "Team Events".
2. **Head:** "Calendar" + New event; the sentence.
3. **Toolbar, in rows:** the date title (20 px; the week's number tag as today); Today · ← · →; Month / Week / Day full width in three equal parts; search full width; Show, Needs attention and the settings gear in a row. Show and Needs attention open their lists as today, inside the screen.
4. **Month:** a compact month — seven columns, the day's number, and **under it a dot per category that day has (up to three, then "+n"), in the category's colour**; today in the accent colour; the chosen day tinted. **Tapping a day shows that day's list under the month** (it starts on today). A row: the category's colour bar, the time ("All day" or blank where today shows none), the title, and under it the category and the entry's detail; a tap opens the entry's panel as a click does today.
5. **Week and Day:** no hour grid on a phone — **a list**: each day of the week (or the one day) as a heading with its count, its entries under it in the same rows. A day with nothing shows "—".
6. **New event** opens today's panel for a new event on the chosen day. The quick add that opens on a click in a cell is not used on a phone.
7. The old phone screen (`MobileEvents`) is removed. Team events are already in the real calendar's feed. **Not carried over:** the national public holidays the old screen marks (`components/Calendar.tsx`) — the computer calendar has none; Josh decides separately.

## Part 3 — Employees (`app/admin/employees.tsx`, `components/employees/EmployeesWall.tsx`)

1. At phone size `/admin/employees` renders the real Employees page (`DesktopEmployees`), not "Employee Management". An address with `?filter=` stays as it is today.
2. **Head:** "Employees" + Add employee; the sentence; under it Coaching limits and Invite link.
3. **"Needs a look" comes first on a phone, above the search** (today it is under the list when stacked): the same rows — avatar, name, the words in their colour, the action button at the right (at least 34 px high) — and "Show all n".
4. Search full width; the segments (Everyone, On site, Off site, Pending, Removed) one sideways-scrolling row.
5. The groups and the cards as today, one per row, full width; the card's menu as today.
6. Then "This week", then Crew messages, as today.

## Part 4 — the old AI chat page (`app/admin/ai-chat.tsx`)

At phone size it does what it does on a computer: it sends to the Dashboard with Lucy open (`/admin/dashboard?ai=1`). Check that Lucy opens at 390. Report anything that only the old page could reach.

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted,** at 390 × 844 and 360 × 640:
- **Settings:** the list (as owner, and as a team member with limited access); every page opens, scrolls, and has nothing past the edge; a change saves and is there after reload; Back returns to the list; `?page=billing` opens Billing; Change password is on Account.
- **Calendar:** Month — dots show, a tap on a day lists its entries, a tap on an entry opens its panel; Week and Day lists; Today, ← and →; Show turns a category off; Needs attention lists; New event saves an event that then shows.
- **Employees:** Needs a look first; a row's action goes where it goes today; search; the segments; a card opens the person's page.
- **AI chat:** `/admin/ai-chat` at 390 lands on the Dashboard with Lucy open.
- **768, 1024 and 1440:** all three pages before and after, side by side — the same.
- Report any panel or pop-up that does not fit 360.

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add to the Draft card "The office on your phone": "Settings, Calendar and Employees on a phone are now the full pages, the same as on a computer." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/round-8-settings-calendar-employees-phone-report.md`, with pictures at 390 and 360 (Settings list and two pages; Calendar Month with a day chosen, Week; Employees top and scrolled) and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
