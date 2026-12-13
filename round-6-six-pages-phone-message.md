# Round 6 — six office pages laid out for a phone: Invoices, CRM, Daily reports, Timesheets, Equipment, Performance — SENT 13 Dec 09:33 UTC (Josh: "send")

Josh, 13 Dec, after round 5's check: "do the six other pages", then, asked which six: **"Buttons off the edge"** (Invoices, CRM, Daily reports, Timesheets, Equipment, Performance). Prototype first: `six-pages-phone.html` (a page switcher, and a Today / Phone layout flip using Emergent's own round-5 pictures of each page).

Checked in the code here at `b35fd49` (read-only; nothing run on his account):

- **Every one of the six keeps its desktop layout at phone size:** 48 px side padding (`PAGE_CONTENT`, or `t.spacing[12]` in the page's own `div`; Performance `36px`), a 34 px title, the header buttons in a row that does not wrap (`flexShrink: 0` / `display: flex` with no wrap), and a table with fixed columns — Invoices (`TableCard`, 7 columns), CRM clients (8-column grid), Daily reports (7-column grid, `minWidth: 900` when narrow), Timesheets (`WeekGrid`, `minWidth: 1000`), Equipment (`minWidth: 860`), Performance team (7-column grid).
- **Seen in round 5's pictures at 390:** New invoice, New report, Export CSV, Rate someone and the Performance period buttons run past the right edge; the Daily reports title wraps to two lines beside its buttons; Equipment's "By crew" tab wraps; CRM's four tiles are squeezed to three words a line; every table is cut at the right.
- **Already stack on a narrow screen (left as they are):** the CRM inbox (one pane under 760 px) and Timesheets › Live (one column under 1100 px).
- **CRM's Leads board** is five columns (`repeat(5, minmax(0, 1fr))`).

---

## The message for Emergent

# Round 6 — six office pages laid out for a phone

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, after he saw the prototype. Front end only — one commit per page, six in all. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No server change. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**The prototype:** Josh has seen `six-pages-phone.html` in the admin chat. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/six-pages-phone.html` and match it. The words below are complete without it.

**The pages:** Invoices, CRM, Daily reports, Timesheets, Equipment, Performance — the six your round-5 report named for buttons past the edge. **"Phone size" means narrower than the shell's breakpoint (`DESKTOP_BREAKPOINT`), the same test as round 5. At that width and wider nothing changes — not one pixel.** Same data, same words, same requests, same links and pop-ups; only the layout changes.

## The rules for all six pages, at phone size

1. **Page:** 16 px side padding, 18 px at the top, 96 px at the foot (Lucy's bubble never sits on the last row), as the Dashboard in round 5. Nothing runs past the right edge and the page never scrolls sideways.
2. **Head:**
   - The title at 26 px (32 px line) on the left; the page's **filled (main) button** on the same line, at the right, 40 px high: New invoice, New client, New report, Add item, Rate someone. Timesheets has no filled button in its head.
   - The page's sentence under the title, full width, 13 px.
   - **Every other head button** (the setup gear, Convert from estimate, CSV, Export, Export CSV) in one row under the sentence, 40 px high, wrapping to a second row if it must.
3. **Tab rows** (status tabs, Items / By crew / Requests, Team / Ratings / Recognition, Timesheet / Live): one line; a label never wraps; a row that does not fit **scrolls sideways inside itself** (the page does not). Tabs at least 36 px high.
4. **Summary tiles** (Invoices' three, CRM's four): **two across**, 10 px apart, as round 5's Dashboard tiles; an odd last tile spans the full width. Each keeps its label, number (mono, 20 px) and line, its colour, and its tap (it still filters the list).
5. **Filters:** the search box first, full width, 44 px high; the drop-downs **two to a row**, each half the width, 44 px high; the toggle buttons ("Flagged", "With photos", "Needs a check", "Show removed staff") in a row under them that wraps; "Clear filters" where it is today. The count line under the filters wraps.
6. **Lists — every table becomes a list of rows in one card:** no column headings; each row is up to four short lines, as set out per page below; the row's tap and its ⋯ menu do what they do today; the ⋯ button at least 36 × 36. Group headings (month, day, category) stay, full width. "Show more" stays at the foot.
7. **Pop-ups and right-hand panels:** not changed in this round. Report any that does not fit a 360 px screen.

## Page by page

**Invoices** (`app/admin/invoices.tsx`)
- Head: "Invoices" + New invoice; under it the gear and Convert from estimate.
- Tiles: Outstanding and Overdue side by side; Collected · last 30 days full width.
- Tab row: Needs attention, the divider, then All … Archived — one sideways-scrolling row.
- Row: (1) client name, bold, cut with … · **balance** at the right (mono bold; red when overdue; "—" for a draft; muted at $0.00); (2) invoice number (mono) · the "from EST-… / manual invoice" words, cut with …, and "of $total" at the right only when part-paid; (3) the status pill · the due words in their colour (today's `DueCell` first line); (4) the `DueCell` second line (viewed / paid / deposit words), muted. Issued date and the Total column are not shown on a phone (they are in the drawer and on the invoice).

**CRM** (`components/crm/v2/CrmHome.tsx`, `ClientsView.tsx`)
- Head: "CRM" + New client; under it the gear and CSV.
- Clients / Leads / Inbox: full width, three equal parts.
- Tiles: two by two.
- Tab row: Needs attention, the divider, All … Archived — one sideways-scrolling row. Search full width; Sort under it, half width.
- Client row: the colour stripe at the left as today; avatar; (1) name, bold, cut with …, with its relationship pill · **Owed** at the right (red bold when overdue, "—" when nothing); (2) the next action with its icon, words and colour (late / today), or, when there is none, the last touch; (3) the open-item pills (at most four, as today). Contact details and Lifetime are not shown on a phone (they are in the client's quick view and page).
- **Leads:** the list follows rule 6 — (1) the lead's name, bold · its value at the right; (2) the enquiry, cut with …; (3) the stage · the age · the last column's words, muted. **The board:** its five columns stack one under another, each with its heading and count, cards full width.
- **Inbox:** already one pane on a narrow screen — as it is.

**Daily reports** (`app/admin/daily-reports.tsx`, `components/daily-reports/FilterBar.tsx`, `ReportsList.tsx`)
- Head: "Daily reports" + New report; the sentence; under it Export.
- Filters: search; When and Crew side by side; Project; Flagged and With photos. A custom date range puts its two date boxes side by side under the When box.
- Month and day headings as today. Row: (1) time (mono) · avatar · crew name, bold · hours at the right (mono; "—" muted when none); (2) site, then the project (or "Not linked to a project"), cut with …; (3) photo count · the flag pills. Lines 2 and 3 line up under the name. The ⋯ menu as today.

**Timesheets** (`app/admin/timesheets.tsx`, `components/timesheets/WeekGrid.tsx`)
- Head: "Timesheets"; the sentence; under it the gear and Export CSV.
- The week picker full width (← week →, 44 px high); under it This week and the week's status pill; then **Lock week & export full width**. The bars (locked, open sessions, off-site) and the summary line as today, wrapping.
- **The week grid becomes one card per crew member:** (1) avatar, name and role · the status pill at the right; (2) **seven day cells across** (Mon–Sun), each with the day and date ("Mon 7"), the hours (mono, "—" or blank as today) and **the day's marks in words under the hours** (open, on clock, +1.5, off-site, auto, edited — the same colours, 9 px, wrapping inside the cell); today's day name in the accent colour; (3) Total · Regular · Overtime (overtime amber). Tapping the card opens the person's panel, as a row does today. The week total is the last card, the same shape, on the sunken background.
- **Live:** already one column — as it is.

**Equipment** (`app/admin/equipment.tsx`, `components/equipment/ItemsTab.tsx`, `ByCrewTab.tsx`, `RequestsTab.tsx`)
- Head: "Equipment" + Add item; the sentence.
- Tab row: Items, By crew, Requests — "By crew" on one line.
- Filters: search; Category and Where side by side; Condition; Needs a check.
- Category headings as today. Row: (1) item name, bold · the condition pill at the right; (2) tag (mono) · serial; (3) where it is (avatar or icon, the words, "since …" / "available") · the next-check pill at the right. The ⋯ menu as today.
- **By crew and Requests:** rule 6; any fixed width (By crew's 300 px) gives way to the screen's width.

**Performance** (`app/admin/performance.tsx`, `components/performance/TeamTab.tsx`, `RatingsTab.tsx`, `RecognitionTab.tsx`)
- Head: "Performance" + Rate someone; under it the gear.
- Tab row: Team, Ratings, Recognition. **The period buttons move to their own row under the tabs, full width, four equal parts** (Last 90 days, This quarter, This year, All time).
- Summary line wraps. Sort (it takes the room left) and Show removed staff on one row.
- Team row: avatar; (1) name, bold · score "8.1/10" and its word pill at the right, or "Not rated yet"; (2) role and start, muted; (3) ratings count · last rated (amber when stale) · trend in its colour; (4) the coaching line (notices red) · Rate at the right.
- **Ratings and Recognition:** rule 6; Recognition's two columns become one.

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted.** For each of the six pages, at 390 × 844 and 360 × 640:
- nothing past the right edge and no sideways page scroll; no title, button, number or tab label cut; each head button can be tapped; the tab rows scroll inside themselves;
- tiles two across; a tile tap still filters; the search, every drop-down and every toggle still filter;
- a row tap and a ⋯ menu do what they do on a computer;
- every other tab of the page (CRM Leads list and board, Inbox; Timesheets Live; Equipment By crew and Requests; Performance Ratings and Recognition): nothing past the edge;
- Timesheets: a week with an open session, an off-site sign-in and overtime shows those words in the day cells; tapping a card opens the person's panel; Lock week & export full width.
- **768, 1024 and 1440:** each page before and after, side by side — the same.
- Report any pop-up or right-hand panel that does not fit 360.

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add one line to the Draft card "The office on your phone": "Invoices, CRM, Daily reports, Timesheets, Equipment and Performance now fit a phone screen too." Draft only.

## Rules

This round only — nothing from your own suggestion list (the two-bars pages, the menu highlight and the weather pill are not in it). No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/round-6-six-pages-phone-report.md`, with pictures of each page at 390 and 360 (top and scrolled) and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
