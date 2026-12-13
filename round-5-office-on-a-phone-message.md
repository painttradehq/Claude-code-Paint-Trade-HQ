# Round 5 — the office on a phone: a burger menu on every page, and the Dashboard at phone size — SENT 13 Dec 06:06 UTC (Josh: "build tiles, and burger menu on every page")

Josh, 13 Dec: "create a dashboard of pthq dashbaord for phone screen size", "protype", "Also include a Burger Menu"; then, after seeing `dashboard-phone.html`: **"first send the round 4 and build tiles, and burger menu on every page"**. Round 4 was already sent (12 Dec 02:49 UTC) and built (`b1c9db3`), so this is the next one.

Checked in the code here at `c48ffb0` (read-only; nothing run on his account):

- **No menu on a phone today.** `components/AdminShell.tsx`: `if (!forceShell && width < DESKTOP_BREAKPOINT) return <>{children}</>;` — under 768 px on the web the page is shown alone, with no sidebar. `forceShell` is passed by nothing.
- **The Dashboard is not laid out for a phone.** `app/admin/dashboard.tsx`: 48 px side padding (`t.spacing[12]`), a 34 px greeting, the cards one under another at full size (`minmax(228px, 1fr)`), Recent Activity before the Today briefing when narrow, `JobMap` 440 px high; a pin click goes straight to the job, its name shows on hover only.
- **The menu's content** (`components/design-system/Sidebar.tsx`): the brand row, Dashboard · Pipeline (4) · Operations (4) · HR (4), Settings and Help, the person's row with its Account / Sign out menu; plan pills, the badge on Settings, and a team member's own access all live in that one component.
- **Four pages already have their own phone layout** (they read `DESKTOP_BREAKPOINT` themselves): Settings, Calendar, Employees, AI chat.

**Choices (Josh's):** Tiles for the six numbers; the burger menu on every office page.
**One difference from the prototype, on purpose:** the prototype's menu ends with a Sign out button; the build reuses the office menu's own person row, which opens Account / Sign out — the same as on a computer, one list, no second copy.

---

## The message for Emergent

# Round 5 — the office on a phone: a burger menu on every page, and the Dashboard at phone size

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, after he saw the prototype. Front end only — two parts, one commit each. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No server change. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**The prototype:** Josh has seen `dashboard-phone.html` in the admin chat. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/dashboard-phone.html` and match it, except the foot of the menu (Part 1, rule 3). The words below are complete without it.

**What happens today:** under the shell's breakpoint (`DESKTOP_BREAKPOINT`, 768 px on the web) `AdminShell` shows the page alone, so on a phone the office has no menu at all. The Dashboard keeps its 48 px side padding, a 34 px greeting, six full-size cards one under another and a 440 px map.

**"Phone size" in this round means a window narrower than the shell's own breakpoint. At that width and wider nothing changes — not one pixel.**

## Part 1 — a burger menu on every office page

1. **A top bar on every page the shell wraps, at phone size:** 56 px high, above the page. Left: the app's brand mark (`BrandLogo`, 30 px), "Paint Trade HQ" (display font, 15 px) and under it the business name the sidebar shows (11.5 px, one line, cut with … if long). Right: a burger button, 44 × 44, three lines, labelled "Open menu". The page's own background, a 1 px border under it. It stays in place while the page scrolls, and keeps clear of the phone's top safe area.
2. **The burger opens the menu on the right:** a panel over the page, full height, 86% of the width up to 320 px, the page dimmed behind it with the app's scrim colour. It slides in (220 ms; no movement where the phone asks for reduced motion).
3. **The panel's content is the office menu itself — the same `Sidebar`, in its full form, not a second list:** the brand row; Dashboard; Pipeline; Operations; HR; Settings and Help; the person's row. So the same items in the same order, the same plan pills, the same badge on Settings, the same highlight for the current page, nothing a team member may not open, and the person's row opening the same Account / Sign out menu. No collapse control, and the remembered rail setting is neither read nor changed at phone size. A close button (X, 44 × 44, "Close menu") sits at the right of the brand row. Rows are at least 44 px high.
4. **It closes** by the X, by a tap on the dimmed page, by Esc, and by picking an item (which goes to that page). The page behind does not scroll while it is open. Opening moves focus into the panel; closing returns it to the burger.
5. **Crossing the breakpoint:** every hook in the shell stays above any early return (B-062). Dragging a window across the breakpoint in both directions, with the menu open and with it closed, never blanks the page; the menu closes when the window becomes desktop width.
6. **No bar** on pages the shell does not wrap (sign-in, sign-up, the password pages, the client's pages). Lucy's bubble, the new-version line, and every pop-up and right-hand panel stay as they are; one that covers the screen covers the bar too.
7. **Not in this round:** re-laying any other page for a phone. Settings, Calendar, Employees and AI chat already have their own phone layouts — do not change them. **Report, do not fix:** any page where its own header and the new bar read as two bars stacked, or where the bar hides something.

## Part 2 — the Dashboard at phone size

The same content, the same words, the same links, the same single request. Only the layout changes, and only at phone size.

1. **Page:** 16 px padding left and right, 18 px at the top, 96 px at the foot so Lucy's bubble never sits on the last row.
2. **Head:** the greeting at 26 px (32 px line); the date under it as today. The weather pill moves under the date — full width, 44 px high, its text on one line (cut with … if it must). Its areas list opens under the pill, as wide as the pill, rows 44 px high, the same rows and note as today.
3. **Overview — six tiles, two across, 10 px apart, in today's order** (Estimates outstanding, Live projects, Invoices outstanding, Crew hours this week, Scheduled this week, Estimates accepted). The heading at 17 px. A tile shows three things:
   - the label (12.5 px);
   - the number (mono, bold, 22 px), with "job" / "jobs" after it where the card has a unit;
   - **one line: the card's coloured status line, with today's icon and colour; where the card has no status line at that moment, its helper line in the muted colour.**
   The second sub-line ("1 not started") and the progress bar are not shown at phone size. Text wraps inside the tile — nothing is cut and nothing runs past the edge. The two tiles of a row are the same height. The whole tile is the link, as today.
4. **Under the tiles, in this order: Today briefing, Recent Activity, the job map.** (Today the narrow layout puts Recent Activity first.)
5. **Today briefing:** as today. The tick box is 22 px with a touch area of at least 36 px; the action buttons are at least 32 px high; long rows wrap.
6. **Recent Activity:** as today — six rows, View all, the Unsent tag.
7. **Job map:** 260 px high; the same title, legend (it wraps) and note. **On a phone a tap on a job's pin does not leave the page:** it marks the pin and shows one row under the map — the job's name in bold, under it the client, the suburb and the pin's own sub-line (the three parts of today's tooltip), and an "Open job" button that goes to the job. A tap on the same pin again, or on the office pin, hides the row. At desktop width the pins behave as today.
8. Loading, empty and switched-off states keep today's words.

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted:**
- **390 × 844 and 360 × 640, the Dashboard:** nothing past the right edge and no sideways scroll; no number or label cut; six tiles two across; the order of the sections; tick and untick a "Needs you" row; pick a weather area; View all; tap a pin → the row → Open job.
- **The burger, on every page in the menu (all 15) and on a quote open in the builder, an invoice, a job page and a client page:** the bar is there; the menu opens on the right with the current page highlighted; it closes the four ways; picking an item lands on that page with the bar still there. As a team member with limited access: only their pages are listed.
- **768, 1024 and 1440:** no bar; the sidebar and the Dashboard exactly as before — pictures before and after, side by side.
- **Across the breakpoint both ways,** menu open and closed: the page is never blank; the console is clean.
- **Report** the pages with two bars stacked or anything the bar hides.

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

One Draft card, never published — "The office on your phone": "On a phone, every office page now has a menu button at the top right; it opens the full menu on the right. The Dashboard has a phone layout too: your six numbers as tiles, then the Today briefing, Recent Activity and the job map."

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/round-5-office-on-a-phone-report.md`, with pictures at 390 and 360 (the Dashboard at the top and scrolled, the menu open) and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
