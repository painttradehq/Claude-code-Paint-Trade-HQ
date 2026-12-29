# List pages round (Estimates, Invoices, Live Projects, CRM) — SENT 29 Dec on Josh's "give me all the files to upload to emergent and send the brief"

Josh, 29 Dec, over a preview drawn from the app's own pages (`list-pages-preview.html`, parking lot 55). Files: `list-pages-round/` (8 app files + `SHA256.txt`). Checked at GitHub `main` `3710150`.

---

## The message for Emergent

# List pages — Estimates, Invoices, Live Projects, CRM: no tiles, more room, phone status dropdown, Business performance, CRM without the side panel

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word ("give me all the files to upload to emergent and send the brief"). Josh went through these four pages with me on a preview drawn from the app's own page code at **GitHub `main` `3710150`** (= your `37101502`). He chose each change on it.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backend change.**
- **No backfill.**
- **Never git stash.**

## Step 0 — the files Josh is adding to this chat

Josh is uploading ten files:
- the eight app files below;
- `SHA256.txt`;
- `list-pages-preview.html` (the look; open it to compare).

**If the eight app files aren't in this chat, stop and say so.** Don't rebuild them from this brief.

## Part 1 — put the eight files in place, exactly

| File uploaded | Goes to | Today's sha256 (must match before you copy) | sha256 after |
|---|---|---|---|
| `estimates.tsx` | `frontend/app/admin/estimates.tsx` | `9af921bea30bec46538931a1aa51534f0b5fb36509dd6afa33b6cd05d6dd8746` | `f1b41d6db66889f6c910e34258644b8c75e02d89848d5dd14dcd49a4d7cb5338` |
| `invoices.tsx` | `frontend/app/admin/invoices.tsx` | `f87de9877642e8b5077b91bce70c11287e30b1bcad6ea71d6b6f79d4ed1392b1` | `41338fa045bffcad8732f4981c266976460caf1625976bf66eb67b8d6f0fb331` |
| `projects.tsx` | `frontend/app/admin/projects.tsx` | `15d7bc5fe5996fc44488ca9c62ebe2e6338365907ad6a27edeec9a2fc8d123fa` | `865adfcc4514b6de115aa310cfb1402accdb12859ebcd8c50aed62d2b5efff15` |
| `ClientsView.tsx` | `frontend/components/crm/v2/ClientsView.tsx` | `cb685990d6d3f2e1462f84ebb74df10cdb74a021ffa99de8400c2529819a5903` | `fe376374524013a9b2dc2d383d3035c166701b5046d16efcff9d8ea81814fa98` |
| `CrmHome.tsx` | `frontend/components/crm/v2/CrmHome.tsx` | `63794f88d4c9ac9e5f1b5ee04fa15845194d2423675e1fb6e8d33beeed0d6ec1` | `f92c36949bf5617083cd78d4f56838d2d277fa5a36fcfe01a278414f75b14d29` |
| `ListKit.tsx` | `frontend/components/lists/ListKit.tsx` | `016d2dee943ea299bee7fe80d89d2c8c05ffa3bbe5eee5cf09dcf3b946ae2e7a` | `85bbad78bee1194c33b9b7f27de40935d037509f0d2ec18c054ee51871882c2d` |
| `StatusSelect.tsx` *(new)* | `frontend/components/lists/StatusSelect.tsx` | — (doesn't exist yet) | `848e95693e425c25d05b8575415c50db298b4588cdf37d35d9da8399669c3ef3` |
| `BusinessPerformance.tsx` *(new)* | `frontend/components/project/BusinessPerformance.tsx` | — (doesn't exist yet) | `be27cb2f764f44ae1f7d1b68859a7f5cf2a026342884a78de6cfe70ecd00b376` |

1. **Check before copying.** Check every "today" sum first. **If any file in `/app` differs, or a "new" file already exists, stop, copy nothing, and tell me which.** It would mean the code moved on from `3710150`.
2. **Copy, then check.** Copy all eight. Check every "after" sum. Run `tsc`; it must be clean.
3. **Leave the rest.** `components/project/YearlyPerformance.tsx` is no longer imported anywhere; leave the file. `ClientDrawer` in `ClientsView.tsx` stays exported but unused; leave it.

## What the files change (so you know what to check)

**Estimates** (`estimates.tsx`):
- **Phone only (< 768):** the sideways status tabs become **Needs attention + one status dropdown** (`StatusSelect`). Picking "Archived" still goes to the Archive page.
- **More room on the phone:** status row, search, list, and rows of 16 px.
- **Desktop:** unchanged.

**Invoices** (`invoices.tsx`):
- **The three numbers go completely,** desktop and phone (Outstanding · Overdue · Collected).
- **Stays as today:** the line under the title ("12 invoices · $… outstanding across 6").
- **Phone:** the status dropdown.
- **More room:** the page top, tabs and search, the table header, and rows of 15 px (16 px on a phone).
- **Tidy:** the page's own `PhoneStat` function and the unused `StatTile` import go.

**Live Projects** (`projects.tsx`):
- **The three tiles go.**
- **`BusinessPerformance` replaces `YearlyPerformance`.** It uses the same `GET /projects/stats/yearly?year=` data, exactly as returned. It shows:
  - four numbers on top: income (best month), profit (after expenses), margin, jobs done;
  - a taller chart (income bars with expenses inside, profit line with dots);
  - a year switch (‹ year ›, next disabled at the current year);
  - a month readout on hover or tap (income, expenses and profit for that month).

  It keeps the test ids `projects-yearly-performance` and `projects-yearly-chart`.
- **Job cards keep:** name, client · address, the date line, the invoicing line, the painters, and the next-step button.
- **Job cards lose:** the quoted amount, the margin pill, and the cost bar and its lines.
- **More room:** toolbar, column heads and cards.
- **Phone:** the status dropdown, with All · Not started · In progress · On hold · Done · Invoiced · Past.
- **Tidy:** the unused `StatTile` and `PhoneStat` imports and `mgBg` go.

**CRM** (`ClientsView.tsx`, `CrmHome.tsx`):
- **The four tiles go** (Clients · Open quotes · Owed · New leads).
- **The right-hand client panel goes.** Edit and Merge are on the client page.
  - **A click on a client opens their page** (`/admin/customer-detail?id=`).
  - **A `?open=` link** opens the page too.
  - **After New client,** the new client's page opens.
- **The row ⋯ menu goes.** It only held "Open client" (the same as the click) and "Quick view" (the panel). On desktop its column stays, empty, so the columns don't move.
- **Phone:** Needs attention + the CRM's own `Select` for the statuses (`clients-status-select`), with each status and its count.
- **More room** on desktop and phone.

**`ListKit.tsx`:**
- **`Row`** takes an optional `style`. It's additive; every other page is unchanged.

## Tests and checks

**Tests:**
- No backend test should change.
- Update **only** the front-end assertions about the items removed or changed here: `invoices-stats`, `projects-stats`, `clients-stats`, `stat-*`, the phone status `tab-*` (now `status-select-*` / `clients-status-select`), `customer-row-menu-*`, and the client panel opened from the CRM list (`drawer-edit` / `drawer-merge` / `drawer-archive` from the list).
- List each changed line in the report.

**Checks on screen** — restart the front end first; one dev server; a TS_ business on the dry-run server; **1440 and 390**:
- **Each page:** nothing past the edge (the phone status rows now fit, so leave them in the edge check).
- **Desktop tabs:** unchanged.
- **Each phone dropdown:** it opens; picking filters the list; Needs attention still works.
- **Estimates:** Archived goes to the Archive page.
- **Invoices:** no numbers; the line under the title as before.
- **Live Projects:**
  - The year switch and month readout work.
  - Cards show only the kept lines.
  - The next-step button still works.
- **CRM:**
  - A click opens the client page; no panel.
  - `?open=` opens the page.
  - New client opens the new client's page.
  - The phone status select filters.

## What's New

One Draft card in the current draft, word for word. Read the draft back before and after: the count goes up by exactly one and nothing else changes. Report the id and count. **Do not publish.**
- **Title:** Cleaner list pages
- **Text:** Estimates, Invoices, Live Projects and CRM lose the big number tiles and get more room. On a phone the statuses are one dropdown. Live Projects has a bigger Business performance chart, and a click on a client in CRM opens their page.

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit** only the eight files, any test lines changed, and the report: `memory/reports/list-pages-report.md`, with pictures in `memory/reports/list-pages/`.
- **Save to GitHub and Publish are Josh's clicks.**
