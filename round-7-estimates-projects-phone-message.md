# Round 7 — Estimates and Live Projects laid out for a phone — SENT 13 Dec 23:29 UTC (Josh: "now you can send out 7 and 8")

Josh, 13 Dec: "do Estimates and Live Projects next" (after I listed where each office page stands on a phone). Prototype: `estimates-projects-phone.html` (both pages; Live Projects' own Board / List switch works; a Today flip with Emergent's round-5 pictures). The same rules as round 6. Goes after round 6 is built, on Josh's "send".

Checked in the code here at `b35fd49` (read-only; nothing run on his account):

- **Estimates** (`app/admin/estimates.tsx`): `PAGE_CONTENT` (48 px sides); head buttons Quote setup (gear) · Library (book) · New estimate in a row; three `StatTile`s stacked under 760 px; status tabs that wrap to four lines; a `TableCard` of six columns (Estimate # 92, Client · job, Type 126, Last activity 228, Amount 96, menu) — cut at the right in round 5's picture.
- **Live Projects** (`app/admin/projects.tsx`): head Board / List switch + From an estimate — past the right edge at 390; three tiles stacked; `YearlyPerformance` (`preserveAspectRatio="none"`, so at phone width its words are squeezed); the board is a sideways `ScrollView` five columns of 192 px; the list is a `TableCard` of nine columns.

---

## The message for Emergent

# Round 7 — Estimates and Live Projects laid out for a phone

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, after he saw the prototype. Front end only — one commit per page. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No server change. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**The prototype:** Josh has seen `estimates-projects-phone.html` in the admin chat. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/estimates-projects-phone.html` and match it. The words below are complete without it.

**One question about round 6 first, answered in this round's report (no change):** round 6's report says the 1440 pictures differ only in the "x minutes ago" words, but your own compare printed differing blocks on Invoices (1440 and 1024, near the right of the tiles) and CRM (1440, 1024 and 768). Say what each one was. Round 6 also changed shared pieces that Estimates and Live Projects use on a computer (`ListKit.tsx` `AttentionTab`, CRM `kit.tsx` `Tile`) and a wording in `TeamTab` ("last rated …", "not rated yet") — say whether each sits behind the phone test. *(Added at sending — a question only.)*

**The same rules as round 6, for two more pages** — use the shared pieces you made for round 6. **"Phone size" means narrower than `DESKTOP_BREAKPOINT`; at that width and wider nothing changes — not one pixel.** Same data, words, requests, links and pop-ups; only the layout changes. In short: 16 px sides, 18 top, 96 foot; title 26 px with the filled button on its line, other head buttons in a wrapping row under the sentence; tab rows one line, scrolling sideways inside themselves; tiles two across, an odd last one full width, each still filtering; search full width; tables become a list of rows in one card; nothing past the right edge, no sideways page scroll.

## Estimates (`app/admin/estimates.tsx`)

- Head: "Estimates" + New estimate; the sentence; under it the Quote setup gear and the Library button, 40 × 40 each.
- Tiles: Open pipeline and Awaiting reply side by side; Accepted in (month) full width.
- Tab row: Needs attention, the divider, All … Archived (Archived still opens the Archive page, as today).
- Row: (1) client name, bold, cut with … · **amount** at the right (mono bold); (2) estimate number (mono) · type (today's short type) · job tag · site address, cut with …; at the right, when an accepted quote has approved variations, today's "+ $x · n variation(s)" in the accent colour; (3) today's last-activity line (icon, words, colour, time); (4) today's flag line when there is one (follow-up overdue red, no reply amber, invoiced / signed by / not opened muted). The estimator's name is not shown on a phone (it is in the quick view). The ⋯ menu as today.
- The variations amount stays as it is today — Josh's parked "one total" change is not in this round.

## Live Projects (`app/admin/projects.tsx`, `components/project/YearlyPerformance.tsx`)

- Head: "Live Projects" + From an estimate; the sentence; under it the Board / List switch.
- Tiles: Active jobs and Needs attention side by side; To invoice & collect full width.
- **Business performance:** full width. **The chart is drawn at the card's width without stretching its words** (today `preserveAspectRatio="none"` squeezes them at phone width): bars, the profit line and the $k guide lines as today; month labels shortened to their first letter only if three letters do not fit; the legend wraps; Income YTD, Profit, Margin and Jobs done two by two under the chart.
- Tab row: Needs attention, the divider, All, Not started … Invoiced, the divider, Past — one sideways-scrolling row. Search full width. The Past note as today.
- **Board, on a phone:** no sideways board — the five columns stack one under another, each with its dot, name, total and count, as the CRM Leads board in round 6. The job cards full width with today's content (name, client · address, the done bar, the date line, quoted and the margin pill, the cost bar and its words, the invoice line, the crew, the next-step button). "No jobs" in an empty column as today. The next-step button (Start job, Mark done, Resume, Invoice) at least 36 px high.
- **List, on a phone:** row: the attention stripe at the left as the board card has it; (1) job name, bold · quoted at the right (mono); (2) client · address, cut with …; the done bar under it when the job has one; (3) the status pill · the date line in its colour · margin % at the right in today's colour; (4) the worst flag, in its colour, when there is one (today's Schedule second line); (5) the invoice line, muted, cut with … · the crew's avatars at the right. The next-step arrow at the right of the row, 36 × 36, as today. Cost · budget is not shown in the list on a phone (it is on the board card and the job page).

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted.** Both pages at 390 × 844 and 360 × 640:
- nothing past the right edge, no sideways page scroll; no title, button, number or tab label cut; the tab rows scroll inside themselves;
- tiles two across; a tile tap and every tab still filter; search still filters;
- Estimates: a row opens the editor; ⋯ opens the quick view; an accepted quote with an approved variation shows its "+ $x" line;
- Live Projects: Board and List both; a card or row opens the job; the next-step button moves the job on; the chart's words are not squeezed;
- **768, 1024 and 1440:** both pages before and after, side by side — the same.

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add to the Draft card "The office on your phone": "Estimates and Live Projects fit a phone screen too." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/round-7-estimates-projects-phone-report.md`, with pictures of both pages (Live Projects in Board and in List) at 390 and 360, top and scrolled, and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
