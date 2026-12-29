# Presentation round — Part 6 (added on Josh's word, 29 Dec) — SENT ~01:2x UTC 29 Dec (queued behind Parts 1–5)

Josh, 29 Dec (screenshot of the estimates list drawer, EST-0069): "lets remove the create a live project. Attachments … keep this. fix the bug. yes send it with the presentation round. … the button that says public link, please replace that with the "photo link". and remove the "open in editor" … replace it with "add follow up" … note … date and time picker … appear in the "today briefing"." Also: "the archive and the hold is already inside the right panel in the estimate list page." And, of the estimates list preview: "and i want this one" (without the three tiles, line under the title as today). Parking lot 52, 53, B-178. Checked at GitHub `main` `0cbe028`.

---

## The message for Emergent

# Part 6 for this round — builder menu, estimates list, follow-ups on the Today briefing, photo uploads

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word ("yes send it with the presentation round"). **Add this to the presentation round as Part 6.** Finish Parts 1–5 first; then do this and commit it on its own.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backfill.**
- **Never git stash.**
- **Only the tests named here.**

Checked at GitHub `main` `0cbe028`.

## 6.1 The builder's ⋯ menu

`components/estimate/v2/Builder.tsx` line 141, `moreItems`.

**Remove:**
- **"Create live project".** "Open live project" (`more-live-project`) shows only when the quote has `project_id`. A job is made when the quote is accepted: by the client online, or with Estimates list › Mark as › Accepted.
- **"Put on hold" and "Archive".** Both are already in the estimates list drawer's Mark as.

**Change:**
- **"Convert to invoice"** shows only when the quote is accepted.

**Stays as today:** Download PDF, Duplicate estimate, Save as template, Refresh rates from Library (drafts only), and Reset to draft / Back to accepted where they apply. On a phone, the menu's Photos and Quote details also stay.

## 6.2 The estimates list's right-hand drawer

`app/admin/estimates.tsx`, the drawer (around lines 268–300).

### "Copy public link" becomes "Photos link"

The first tile (`drawer-action-copy-link-…`) becomes **Photos link**, with the `folder-open-outline` icon:
- **No link yet:** the tile reads "Add photos link". A tap opens the add field (today's `PhotosLinkRow` editor) just under the tiles.
- **With a link:** the tile reads "Photos link" and a tap opens the link in a new tab. A small pencil on the tile opens the same field, to change or remove it.
- **The "Photos link" row** lower in the drawer goes, so it isn't in two places.
- **Copy public link** stays in the builder's Review & send (`copy-link`).

### "Create live project" goes

- **Only when the quote has `project_id`:** the tile shows, as "Open live project".
- **Accepted quote with no job:** the Live Projects page's "Start a job from an accepted estimate" stays as today.
- **Layout:** with an odd number of tiles, the last one spans the row.

### The footer: "Open in editor" becomes "Add follow-up"

- **"Open in editor"** (`drawer-open-editor`) is replaced by **Add follow-up**, the primary button. **Mark as** stays beside it.
- **Opening a quote:** a click on a row still opens the builder, as today.
- **The form:** Add follow-up opens a small form inside the drawer, above the footer:
  - **Note** (required, ≤ 300).
  - **Date:** the app's `DateBox`, default today.
  - **Time:** 15-minute steps, default 9:00 am.
  - **Buttons:** Cancel and **Save**.
- **Saving:** it goes through today's `POST /estimates/{id}/followups` with `due_at` set to the date and time, in the business's time zone. The drawer's list updates.
- **The Follow-ups section** keeps its list and its done ticks. Its own "+ Add follow-up" link (`estimate-followup-add`) and the inline form go; the footer button replaces them.

## 6.3 Follow-ups on the Today briefing

The dashboard's Today briefing, "Needs you": `components/dashboard/MorningBrief.tsx`, items from `need()` in `services/dashboard_home.py` around line 604.

- **Which follow-ups show:** every one that isn't done, from its due date onward, until it's done. Each is one item:
  - **On time:** "**{client}** · {EST-…} — "{note}" · {time}"
  - **Overdue:** "**{client}** · {EST-…} — "{note}" · overdue N days"
  - **The action:** Open → the estimate.
- **Ticking it** in the briefing marks the follow-up done (`PATCH /estimates/{id}/followups/{fid}` with `{done: true}`), so it doesn't come back tomorrow.
- **Archived quotes:** their follow-ups never show.
- **Every read** carries the business's own filter.
- **Unchanged:** the `scheduled` counts (`followups_week`, `followups_due`, line 354).

## 6.4 Quote details

`components/estimate/v2/QuoteDetails.tsx`.

- **Remove "Preview the pages on this quote"** (`ed-pres-preview`). This replaces "stays as today" in Part 4.1. The builder's Client view and the new editor's preview cover it.
- **Attachments stay exactly as they are.**
- **B-178:** the Deposit & payments percent boxes cut off "23.33" (it shows "23.3…"). Widen the percent column (today 64 px; 60 px on a phone) so "33.33" shows in full at 1440 and 390, with the amounts still fitting.

## 6.5 Photo uploads: no 10-at-once limit

`components/photos/uploadQueue.tsx` (`MAX_PICK = 10`), `components/estimate/v2/Photos.tsx` line 21 and `components/project/photos/ProjectPhotos.tsx` line 53.

- **Every photo picked is sent,** one after another as now.
- **The progress line** counts "n of N".
- **"— the first 10 of … went; add the rest next"** goes.
- **Unchanged:** the size limit per file, and the one-video-at-a-time rule.
- **The crew's photo upload** isn't touched.

## 6.6 Estimates list: the three tiles go

Josh picked this from a preview drawn from the app's own `estimates.tsx` ("and i want this one": without the three tiles, line under the title as today).

`app/admin/estimates.tsx`:
- **Remove** the three tiles (Open pipeline · Awaiting reply · Accepted in {month}): on desktop the `k.stats` block (`estimates-stats`, lines 227–231), and on a phone the `ph.tiles` block (lines 189–193).
- **Remove** the imports that become unused (`StatTile`, `PhoneStat`) — nothing else.
- **Stays exactly as today:** the line under the title ("17 estimates · $… open pipeline across 10"), the gear, Library, New estimate, Needs attention, the status tabs, search and the table. The list just moves up.
- **The `open`, `awaiting` and `accepted_month` views** stay in the code, reachable by link only (nothing in the app links to them).

## Tests and checks for Part 6

**Tests:**
- Update **only** the assertions about the items removed or renamed here: `more-live-project` showing "Create", `drawer-action-create-project-…` without a project, `drawer-open-editor`, `drawer-action-copy-link-…`, `estimate-followup-add`, `ed-pres-preview`, and `MAX_PICK`. List each changed line in the report.
- **New tests** in `test_presentation_makeover.py` (or a new `test_part6_followups.py`), on a TS_ business:
  - A follow-up saved with a time keeps that time.
  - It shows on the briefing on its day and while overdue.
  - Ticking it marks it done, and it's gone.
  - Another business's follow-ups never show.
  - An archived quote's follow-ups never show.

**Checks on screen** at **1440 and 390**:
- **The builder's ⋯ menu:** on a draft and on an accepted quote.
- **The list drawer, Photos link:** add, open, change and remove.
- **The list drawer, other tiles:** no Create live project, and Open live project when a job exists.
- **The list drawer, Add follow-up:** the form, then the Today briefing showing it, then the tick.
- **Quote details:** the percent boxes with 33.33 / 33.33 / 33.34.
- **Photos:** 17 photos picked on a quote and on a job, all 17 land.
- **The estimates list:** no tiles, with the line under the title as before.

Nothing past the edge anywhere.

## What's New

One more Draft card, word for word. Read the draft back before and after: the count goes up by exactly one. **Do not publish.**
- **Title:** Follow-ups on your Today briefing
- **Text:** Add a follow-up from the estimates list with a date and time — it shows in your Today briefing on the day. Plus shorter menus, a cleaner estimates list, and no 10-photo limit on uploads.

## Rules

- **Screens:** no notices or banners.
- **Phone layout:** goes inside the components, as before.
- **Nothing from your suggestion list.**
- **No key, password or admin id** in any reply.
- **Report:** add a "Part 6" section to `memory/reports/presentation-makeover-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**
