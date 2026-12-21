# Job page on a phone — SENT 21 Dec on Josh's "keep computer order, show the map, send all"

Josh, 21 Dec: **"note we also missed making the project details page of the app mobile friendly so please do so."** The job page (`app/admin/project/[id].tsx`) is the one big office page the phone rounds (5–10) never laid out. At 390 px it still uses the computer layout: 48 px page edges and 20 px card padding leave about 254 px for the cards. Emergent saw "The work" heading print one letter per line (deposit round, 20 Dec). Checked at `067c48f`:
- `CardHead` (`components/project/detail/ui.tsx`) keeps its right-hand content on the same row with no wrap, so a heading with a bar, total or buttons squeezes its title. This hits The work, Variations, Equipment hire, Expenses, Labour and Job site.
- `JobSiteCard`'s columns have `minWidth` 260 / 300 (the map runs off the side).
- Crew tiles are 48% wide.
- `RowItem` keeps the actions on the row.
- `JobPaintCard` is a fixed 5-column table.
- `ProjectPhotos`' filter buttons don't wrap, and its grid is `minmax(200px)`.
- Buttons are 32–36 px tall.

Prototype: `job-page-phone.html` (Today and Proposed; checked in a sandboxed frame at 390, 360 and 1440, with no sideways scroll, no errors and every tap target at least 40 px). **The prototype asks Josh two things:** the card order on a phone (keep it, or move The work and Photos up), and the map (shown at 180 px, or behind "Show map"). This brief is written with **the prototype as drawn** (computer order, map shown). Change Part 1.3 and Part 2.2 if he chooses otherwise.

---

## The message for Emergent

# The job page on a phone

**Start this after the quoting-rules round is finished and reported.** Josh chose: keep the computer's card order; show the map at the card's width. Josh's prototype is the `job-page-phone.html` you already saved to `memory/specs/admin/`.

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items". **Front end only. One commit per part below. Nothing under `app/employee/*` or `components/crew/*`.** `ProjectPhotos` is also the crew's photo card (its `crew` prop): the crew view must not change at all, and this round changes only the office view on a phone. **No stored row is rewritten. Do not run the whole suite.**

Josh: the job page must fit a phone, like the pages done in rounds 5–10. **Nothing is added or taken away:** every card, row and button stays, in the same order. Only the layout under 768 px changes. **At 768 px and wider nothing moves by one pixel** (only time words may differ). Do the phone layout inside the components with `usePhone()` (`components/phone/phoneKit.tsx`) and the `ph` / `PH` helpers, as rounds 6–10 did. No CSS keyed on data-testid, no `!important`, no `:has()`. Every button and tap row is at least 40 px tall, and every box you type into is 44 px. Josh's prototype is `job-page-phone.html`: follow it.

## Part 1 — the page and its top (`app/admin/project/[id].tsx`)

1. **Page edges:** on a phone, the scroll content uses `ph.page` (18 / 16 / 96), as Live Projects does, instead of `PAGE_CONTENT`. Wrap the page in `PhoneFullDialogs.Provider` (round 9), so its pop-ups fill the screen on a phone: the variation, equipment and expense edits, the completion report, and the archive confirm. The **Details** side panel opens full width on a phone.
2. **Top:**
   - "‹ Live Projects" is a 40 px tap. The job name wraps (no `nowrap`) at 24 px, with the status pill under it.
   - The sub line, then "Status: …" as its own 40 px link (it opens Details on the activity tab, as today).
   - **Completion report** and **Details** sit side by side as two even 40 px buttons.
3. **The strip** (Start, Target finish, Schedule, Projected profit) becomes a 2 × 2 grid in its box, with 44 px date boxes. **Start job**, when it shows, goes full width under Schedule. Card order stays the computer's order.
4. **Crew:** one person per row (full width), and the picker rows are 44 px.
5. **Linked records:** each row is at least 48 px. The deposit row ("Deposit invoice not made yet") stacks **Create deposit invoice** (primary) and **No deposit** full width under its text, as the deposit brief said.
6. **The approved-variation nudge:** the text, then **Add to invoice / Open draft invoice** full width.
7. **Variations, Equipment hire, Expenses, Labour:** their headings follow Part 2.1. Each row keeps its title, chip, sub line and amount. Edit, Send and Delete go on a line under the title as 40 px buttons. The add forms put one field per row, and the form buttons are full width.
8. **Archive project:** a 44 px tap.

## Part 2 — the cards (`components/project/detail/*`, `components/project/photos/ProjectPhotos.tsx`, the job page's `AttachmentsCard`)

1. **`CardHead` and `Card` (`ui.tsx`), on a phone:**
   - The card padding is 14.
   - The title (17 px) and its sub line take the full width.
   - Whatever was on the right (totals, counts, bars, links, buttons) goes on its own line under them and wraps, with the total first and the buttons after it.
   - A heading with only a short link (Crew's "Assign") keeps the link on the right.
   - `RowItem`'s `right` actions go under the title on a phone.
2. **`JobSiteCard`:**
   - Phone, email and address are full-width 44 px tap rows.
   - The fact tiles stay two to a row.
   - The geofence row wraps, with a 44 px number box and a 44 px checkbox row.
   - Directions and Text client sit side by side, with Edit location full width under them, all 40 px.
   - **The map goes under them at the card's width, 180 px tall.** No `minWidth` 260 / 300 on a phone.
3. **`JobWorkCard`:**
   - The heading per 2.1: "3 of 12 done", History (40 px) and the bar at full width, on the line under the title.
   - A ticked line's "who · when" goes under the line's name.
4. **`JobMoneyCard`:** only the layout changes (its redesign is parked separately).
   - The donut (120 px) is centred, with its legend full width under it.
   - The three columns stack, as they already do under 1100 px.
   - Create invoice and Chase payment are full width.
5. **`JobPaintCard`:** on a phone, the table becomes one block per product:
   - name and cost on the first line
   - litres and tins with "Change tins" (40 px) on the second
   - the colour and code boxes (44 px) beside a 40 px ✕
   - the tins editor and the product picker open in place, full width.
6. **`ProjectPhotos` (office view only):**
   - The header buttons ⇄ Pair before / after and + Add photo are 40 px.
   - The All / Before / Process / After filters sit in one line that scrolls sideways.
   - Photo tiles show two to a row (`minmax(140px)`).
   - Pairs show one to a row.
7. **`AttachmentsCard`:** the heading per 2.1, Add file 40 px, rows at least 48 px. Other places that use the same attachment pieces must not change.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** Take "before" pictures from a separate checkout (git worktree), never git stash.

**TS_ business only, through the dry-run server.** Seed a TS_ job from an accepted TS_ quote with:
- 2 crew, 2 variations (one approved, one draft), one equipment hire, one expense
- 2 paint rows, photos in Before / Process / After with one pair, one attachment
- the deposit row showing (no invoice yet)

**At 390 and 360:**
- No sideways scroll.
- No heading narrower than its words (check every `CardHead` title's width is at least 120 px).
- Every button and tap row is at least 40 px tall, and every input 44 px.
- The map is inside the card.
- The deposit buttons are stacked.
- The paint table shows as blocks.
- Each pop-up fills the screen.

**At 1440, 1024 and 768:** before and after pictures of the job page, the crew's job page (the crew view of `ProjectPhotos`) and one other page that uses the attachment pieces are pixel-identical apart from time words. Say so for each picture.

## What's new

Draft line (do not publish): **"The job page fits a phone too."** Add it to the draft card "The office on your phone" by the card's id: read the card back before and after, and touch nothing else.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/job-page-phone-report.md`. Save to GitHub and Publish are Josh's clicks.
