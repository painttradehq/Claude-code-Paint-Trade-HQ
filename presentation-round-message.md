# Presentation makeover round — SENT 28 Dec 23:26 UTC on Josh's "take the video out completely and send it to emergent"

Josh, 28 Dec: "this is good just remove the video section… we also need a prototype that is in the app to create and edit this presentation" → "take the video out completely and send it to emergent". Mock-ups: `presentation-makeover.html` (client view online + PDF, editor) and `presentation-in-app.html` (the editor in Quote setup and in Quote details). Checked at GitHub `main` `0cbe028`. Josh uploads the two mock-ups to Emergent as the look to match.

---

## The message for Emergent

# Presentation makeover — templates built from blocks, changed per quote, with Claude

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word ("take the video out completely and send it to emergent"). Josh approved two mock-ups; he is adding them to this chat as **`presentation-makeover.html`** (what the client sees, online and PDF) and **`presentation-in-app.html`** (the editor inside Quote setup and Quote details). They are the look to match. Their people, reviews, photos, colours and Claude answers are stand-ins. **This brief is complete without them.** If they aren't here yet, build from the brief and compare when they arrive.

**Checked at GitHub `main` `0cbe028`** (your `19f442bd`).

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No stored row is rewritten (no backfill).** Today's templates and quote copies must read, show and print as they do now, through the new code.
- **The app is used by other businesses too.** Nothing of Josh's goes into code — no names, awards, warranties, insurance amounts, suburbs or photos. Starter layouts carry headings and plain generic words only.
- **No video block.** Josh: "take the video out completely". There is no video block anywhere in this round.
- **Do not run the whole suite.** Only the tests named below. **Never git stash.**
- **Commit after each part**, so a stop midway leaves the finished parts whole.

## The words used below

- **Template:** a row in `estimate_presentation_templates`, made in Quote setup › Presentation.
- **Quote copy:** `est.presentation`, the copy a quote takes when a template is picked (as today, with `template_id`).
- **Panel:** the app's right-hand panel (`components/shared/SetupPanel.tsx`: 680 px, 600 under 1100, full width on a phone).

---

## Part 1 — the server: blocks, look, the quote copy and the data the pages show

`backend/services/presentation_pages.py` and `backend/routes/estimate_presentation.py`.

### 1.1 Block types

Today's seven types stay, with the same stored names and fields. Eleven new types are added. A block is `{id, type, ...fields}`. Every block except `break` may carry **`heading`** (≤ 80) and **`bg`** (`white` default, `tint`, `brand`); `cover` has no `bg`.

| type (stored) | Label in the editor | Fields |
|---|---|---|
| `cover` *(new)* | Cover page | `heading` (default "Your {job_type} proposal"), `photo`, `show_number_date` (bool, default true). Logo, business name/phone/email, client name, site address, estimate number and date come from the app. |
| `hero` | Big photo | as today: `photo`, `caption` |
| `grid` | Photo grid | new: **`cols`** (2, 3 or 4) and `photos` / `captions` holding 1–8 photos. A grid without `cols` is read as today: `layout` `2x2` = 2 across and 4 photos, `3wide` = 3 across and 3 photos. |
| `before_after` *(new)* | Before and after | `before`, `after` (photo URLs) |
| `about` | Photo and words | as today `text`; new optional `photo` and `side` (`left` / `right`, default `right`) |
| `message` | Personal note | as today `text` (fill-ins allowed) |
| `process` *(new)* | Our process | `items: [{title, text}]`, ≤ 8 |
| `why` *(new)* | Why choose us | `items: [{icon, title, text}]`, ≤ 8 |
| `badges` *(new)* | Guarantees and memberships | `items: [{icon, title, text}]`, ≤ 8 |
| `team` *(new)* | Meet the team | `items: [{name, role, photo}]`, ≤ 8 |
| `testimonials` *(new)* | Testimonials | `items: [{quote, name, suburb}]`, ≤ 6 |
| `reviews` | Review ratings | as today (the business's Reviews & ratings); may now carry `heading` |
| `colours` *(new)* | Colours for this job | no fields; filled from the quote (1.4) |
| `faq` *(new)* | Common questions | `items: [{q, a}]`, ≤ 10 |
| `similar` *(new)* | Similar jobs | `count` (3 or 6) |
| `cta` *(new)* | Accept button | `text`, `button` (≤ 40, default "View and accept your estimate") |
| `break` | New PDF page | none |
| `links` | Links | as today. **Read, shown and printed as today. It cannot be added.** A template or quote copy that has one keeps it; the editor shows it with today's fields and lets the user remove it. |

**Icons** (`why`, `badges`) come from a fixed list, never emoji (the PDF fonts can't draw emoji): `shield, star, clock, broom, award, check, leaf, home, brush, heart`. Each is one small inline SVG, the same online and in the PDF.

**Limits:**
- 30 blocks.
- 30 photos across the presentation. Photos are counted on `cover`, `hero`, `grid`, `before_after`, `about` and `team`.
- Up to 10 `break`s (pages).
- One each of `cover` (and it must be first), `reviews`, `links`, `colours`, `similar`, `cta`.
- `text` ≤ 2,000. Item titles/names ≤ 80, item texts ≤ 400, `q` ≤ 160, `a` ≤ 600.
- Errors stay as today's `BlockError(field, message)` → 400 `{field, message}`, in plain words.

**Fill-ins:**
- `{first_name}` and `{business_name}` mean what the app's merge tags already mean (`services/merge_tags.py`).
- Two new fill-ins, for the presentation only: **`{suburb}`** (the suburb of the quote's site address) and **`{job_type}`** (the quote's type, as its type chip shows it, in lower case).
- Fill-ins are allowed in `heading` and `text`. Any other `{tag}` is refused on save, as merge tags are today.

**`ensure_blocks`, `_norm`, `validate_blocks`, `block_photos`, `split_pages`, `page_count`, `presentation_on`, `describe`, `summary`:** extend them to the new types. Old rows come out exactly as today: `_norm` adds no new key (no `bg`, `cols`, `photo`, `side`) to a block that didn't store it. `presentation_on` counts a block as "something to show" when it has a photo, text, items, or is `reviews`, `links`, `colours`, `similar` or `cta`.

**An empty block is skipped for the client.** A block with no photo, no text and no items is not drawn online or in the PDF, and an empty photo slot is skipped too. `colours` with no colours on the quote and `similar` with no matching jobs are skipped the same way.

### 1.2 Look

Templates and quote copies get **`look: {accent, font}`**:
- **`accent`:** `#RRGGBB`, or null for the business's `pdf_accent_color` (today's colour).
- **`font`:** `classic` (default), `clean` or `bold`. Anything else is refused.

### 1.3 The quote copy

Picking a template copies it as today, now with `look`, plus:
- **`template_id`** (as today).
- **`changed: false`.** The per-quote editor (Part 4) sets `changed: true` on its first edit. A quote copy with no `changed` (every copy made before this round) reads as false. Nothing is written to it until someone edits it.
- **Reset:** "Reset to the template" copies the template again and sets `changed: false`. If the template has been deleted, there is no Reset, and the quote keeps its pages.

### 1.4 What the pages show — resolved on the server

One function, `resolve(est, business, pres)`. It is used by the client's online payload (`estimate_send.py` around line 486, where `out["presentation"]` is built), by the presentation PDF, and by a new preview route. Every read carries the business's own filter.

- **Fill-ins:** replaced with the quote's values. The client never sees a `{tag}`.
- **`colours`:** from the quote's lines and products, the same set `quoteColours` builds in `components/estimate/v2/Photos.tsx` line 12. Each colour comes with its product name and the areas it is on. The app has no colour codes, so there are **no invented swatches**: a colour is a card with its name, product and areas.
- **`similar`:**
  - Up to `count` of the business's **done** jobs with the same `estimate_type` as the quote, each with at least one photo, never the quote's own job.
  - Nearest first when both have a location, else most recent.
  - Each is `{photo, suburb, type, year}` — **never a client name or street address**.
- **`reviews`:** `ratings_of(business)`.
- **`cta`:** the quote's online link.

**New route:** `POST /api/estimate/presentation-templates/preview-data` with `{estimate_id?}` → `{client: {first_name, suburb, job_type}, number, date, colours, similar}` for the editor's preview.
- With no `estimate_id` (template editing), `client`, `number`, `date` and `colours` are empty.
- In that case the preview shows fill-ins as small labelled chips ("First name") and the Colours block as one line, "Filled from each quote's products and colours".
- `similar` uses the template's type: **commercial** means jobs whose type contains commercial, strata or body corporate; **residential** means the rest — the same words `presentation_default` uses (`estimates_v2.py` line 25).

### 1.5 The photo library

`GET /api/estimate/presentation-templates/job-photos` (line 82) returns up to **60** photos instead of 24, as `{url, label, job_type, source}`:
- `source` is `job`, or `upload` for the business's own presentation uploads (blobs of kind `presentation`).
- Archived jobs stay out, as today.
- Upload (line 134) is unchanged.

**Part 1 tests:** a new file `backend/tests/test_presentation_makeover.py`, run against the dry-run server with TS_ rows:
- Every new type saves, and comes back normalised.
- Each limit and each singleton gives its 400.
- A `grid` with `layout` and no `cols` reads exactly as today.
- A stored template of today's shape, and a quote copy, come back byte-for-byte as before through `ensure_blocks` and `with_blocks`.
- Fill-ins are resolved, and unknown tags are refused.
- `similar` only ever returns the TS_ business's own done jobs of the same type: no client name, no street, never the quote's own job.
- `look` is validated.
- Reset copies the template again.

In `test_r74_presentation.py` and `test_presentation_split.py`, update **only** the assertions about the limits and singletons this part changes (12 blocks, 8 photos, one break). List each changed line in the report.

---

## Part 2 — what the client sees: online and the PDF

### 2.1 Online

`components/estimate/v2/PresentationPages.tsx` draws every type. It serves the client page (`app/quote/[token].tsx`), the builder's Client view (`Builder.tsx` line 177) and the editor preview. Match `presentation-makeover.html` › Client view · Online:

- **The frame:** the white `presentation-card` stays (max 860). The blocks run edge to edge inside it, each a section with its `bg`:
  - `white`
  - `tint`: the accent at about 6–8% on white
  - `brand`: the accent, with white text
- **`cover`:** the photo full width, darkened toward the bottom. Logo top left on a white tile, estimate number and date top right (when `show_number_date`), "PREPARED FOR {client}", the heading big, site address, a rule, then business name · phone · email.
- **Photos:** a tap enlarges any photo (lightbox, tap to close).
- **`before_after`:** a drag slider with Before and After labels.
- **`faq`:** questions open and close one by one.
- **`cta`:** the button switches to the **Estimate** page and scrolls to Accept, using the same switch the page already has. In the builder's Client view it switches to Estimate.
- **`similar`:** cards with photo, suburb, type and year.
- **`team`:** round photos.
- **`testimonials`:** quote cards.
- **`process`:** numbered steps.
- **`why` and `badges`:** icon cards.
- **Look:** `look.accent` replaces `pdf_accent_color` here. Fonts:
  - `classic`: Fraunces headings with Inter text, as today.
  - `clean`: Inter SemiBold headings.
  - `bold`: Fraunces headings in capitals with letter spacing 1.
- **Phone (< 768):** one column, photos at phone heights, nothing past the edge at 390.
- **Old rows** (hero, grid by `layout`, message, about, reviews, links) look as today inside the new frame.

### 2.2 The PDF

`backend/services/pdf.py`: `_presentation_showcase` (line 676) and `render_presentation_pdf` (line 797). Match `presentation-makeover.html` › Client view · PDF:

- **With a `cover` block:** page 1 is the cover alone, filling the A4 page — photo, logo, heading, client, address, number and date. No lead line and no "Presentation · page" tag on it.
- **Pages:** the following pages split at each `break`, and grow with their content. Each carries a small footer: "{business name} · page n of N".
- **Without a `cover` block:** as today, with the lead line now reading "with estimate EST-…" (see Part 5).
- **Blocks:**
  - Backgrounds as online.
  - `before_after` side by side.
  - `faq` all open.
  - Icons as the same SVGs.
  - `similar` and `colours` from 1.4.
- **`cta`:** heading, text, and a **QR code** to the quote's online link with the link written under it. Add **`segno`** (pure Python, no dependencies) to `requirements.txt` for the QR code, as an inline SVG.
- **Fonts:**
  - `classic`: Georgia / DejaVu Serif headings with Helvetica text.
  - `clean`: Helvetica bold headings.
  - `bold`: Georgia headings in capitals.

**Part 2 tests:** in `test_presentation_makeover.py`:
- A PDF with every type renders.
- The page count is 1 (cover) + the break groups.
- A template of today's shape prints the same page count and text as before. Compare against the code at `0cbe028` in a git worktree.

**Checks on screen:** the client page and the builder's Client view at **1440 and 390**, with every type: nothing past the edge, lightbox, slider, questions and the Accept button working.

---

## Part 3 — the editor in Quote setup › Presentation

`components/estimates/QsPresentationTab.tsx`, `QsPresBlocks.tsx`, `QsPresPreview.tsx`, `QuoteSetupPanel.tsx` and `components/shared/SetupPanel.tsx`. Match `presentation-in-app.html` › tab 1.

### 3.1 The list (the tab without a template open)

As today, with three changes:
- The cards show the cover photo, name, type pill, and "**N blocks · N PDF pages**".
- The explanation becomes: "The pages your client sees with the estimate, online and in the PDF. Make one for each kind of job; every quote gets a copy it can change on its own."
- The switch "Add presentation pages to every new quote", "+ New template" and Reviews & ratings stay as they are.

### 3.2 + New template

In the panel, **"← Templates"** and **"New template"**, then:
- **Name.**
- **Used for:** Residential quotes | Commercial quotes (today's `type`).
- **Start from:** five cards, each with a small cover picture, a description and "N blocks · N PDF pages". The starter layouts live in the frontend (with no video):
  - **Interior repaint** — "Every block, for a full house job." cover, message, hero, grid, break, about, process, before_after, why, break, colours, team, testimonials, reviews, badges, similar, faq, cta
  - **Exterior** — "Before and after first, weather and prep." cover, before_after, grid, process, why, break, testimonials, reviews, badges, cta
  - **Commercial** — "Straight to the point: process, cover, references." cover, about, grid (3 across), process, badges, break, testimonials, cta
  - **Heritage and restoration** — "The story, the craft and the care." cover, about, before_after, grid, process, badges, break, faq, testimonials, cta
  - **Blank** — "Just the cover and the accept button. Add your own blocks." cover, cta
- **Footer:** Cancel / **Create template**, with "Opens the template so you can make it yours."
- **The preview** shows the chosen start.

**Starter content:**
- Photo slots are filled from the business's photo library (1.5), most recent first; they stay empty when the library runs out.
- Headings are generic: "Your {job_type} proposal", "A note for you", "Our work", "A bit about us", "How we work", "Before and after", "Why choose us", "Colours for your home", "Meet the team", "What our clients say", "Rated by our clients", "Guarantees and memberships", "Jobs like yours", "Common questions", "Ready to go?".
- `process` starts with five plain steps (estimate and colours, prep, painting, clean-up, final walk-through), one line each, no claims.
- `message` starts as "Hi {first_name}, thanks for having us out to {suburb}. Everything for your {job_type} is in the estimate. Any questions, just call."
- `cta` starts as "Look through your estimate, tick any extras you'd like, and accept online."
- `why`, `badges`, `team`, `testimonials` and `faq` start empty (skipped for the client until filled). Their settings say "Add your own, or ✦ write them with Claude."

### 3.3 The editor (a template open)

- **Header:** "← Templates", the template name, and **👁 Hide preview / Preview**.
- **Tabs:** **Blocks · N** | **Look** | **Details**.
- **Blocks:**
  - On the left, the list: icon, label and heading. ↑ ↓ ⧉ × show on the picked row and under the mouse, so the names keep their room. `cover` is fixed at the top. The list ends with "+ Add a block".
  - On the right, the picked block's settings.
  - "+ Add a block" lists the addable types with their one-line descriptions (from the mock-up, no video, no links). The new block goes under the picked one.
- **Block settings,** as the mock-up:
  - Heading, with fill-in chips on cover, note and accept button.
  - Background: White | Light tint | Your colour.
  - Photo picker from the library, with upload. Grid: photos across 2 | 3 | 4. Photo and words: photo on the left | right.
  - Words, with fill-in chips, and "The client sees: …" with the fill-ins resolved.
  - Item lists (+ Add, ×), and the icon picker from the fixed list.
  - Cover: "Estimate number and date".
  - Accept button text.
  - Similar jobs: 3 jobs | 6 jobs.
  - Team: "+ Add from your team", which lists the business's employees with name and profile photo and copies them in.
  - Review ratings: points to Reviews & ratings below.
  - Colours: says they come from each quote.
  - The ✦ Claude buttons are in Part 4.
- **Look:**
  - Colour: six swatches — the business's Quote PDF colour first, then `#2E6B5E`, `#B5532F`, `#1F3A5F`, `#3D3A36`, `#8A5A2B` — plus a hex field. "Starts as your colour from Quote setup › Quote PDF."
  - Fonts: Classic / Clean / Bold, each shown in its own font.
- **Details:**
  - Name.
  - Used for.
  - "Start again from a ready-made layout": each starter with Use → "Replaces your blocks." Replace / Cancel.
  - "Delete this template" → "Quotes that already use it keep their pages." Delete / Cancel.
- **Footer:** Cancel / **Save template** (today's `qs-pres-save`), with "Not saved yet." while dirty and "Quotes already sent keep their pages." otherwise. Today's dirty dot and discard question stay.

### 3.4 The live preview pane

- **`SetupPanel.tsx`:** for the `previewPane` path only, the pane's width becomes **the screen width minus the panel**. When that is under 380, the pane opens *over* the panel instead, with a × to close. `QuotePdfPreview` keeps its 400 / 520.
- **Opening:** while a presentation template is open on a screen wider than 768, the pane **opens by itself**. "Hide preview" closes it.
- **Header:** "Live preview · as the client sees it · click a block to change it", then **Desktop | Phone | PDF** and ×.
- **Desktop:** the page drawn 1,000 px wide and scaled to fit.
- **Phone:** a 390 frame.
- **PDF:** the pages.
- **Clicking a block** in any of the three picks it in the panel (Blocks tab). While editing, a click picks the block; it doesn't enlarge the photo.
- **Phone (< 768):** the panel is full width. Blocks shows the list; a tap opens that block's settings with "← All blocks". Preview opens over the panel, and a block tapped there opens its settings.

**Checks on screen** (TS_ business, dry-run server) at **1440, 1100 and 390**:
- List.
- New template from each starter.
- Open, rename, add, move, copy and remove blocks.
- Every block's settings.
- Look.
- Start again.
- Delete.
- Save, and Save → reopen.
- Preview: the three devices, and click-to-pick.
- Nothing past the edge.
- Then one of today's templates opens, saves untouched, and prints the same.

---

## Part 4 — one quote: Quote details › Presentation pages, and Claude

### 4.1 Quote details

`components/estimate/v2/QuoteDetails.tsx`, the `ed-presentation` section (lines 84–91). Match `presentation-in-app.html` › tab 2.

- **The on/off box** stays as today.
- **The text** becomes: "The pages your client sees with this estimate. Pick a template, then change it for this client if you like — the template stays as it is."
- **Template cards:** the name, then "Residential · N blocks · N PDF pages".
- **Switching template on a changed quote** asks first, inside the section: "Switch to "{name}"? The changes made for this quote go." with Switch / Keep my changes.
- **New card, "This quote's pages":**
  - Cover picture, then 'From "{template}" · N blocks · N PDF pages'.
  - A pill: **Same as the template** or **Changed for this quote**.
  - Buttons: **✎ Edit for this quote** and **✦ Tailor with Claude**.
  - When changed, a quiet "Reset to the template" with an inline confirm.
- **"Preview the pages on this quote"** (`ed-pres-preview`) stays as today.

### 4.2 The editor for one quote

- **Opening:** **✎ Edit for this quote** closes Quote details and opens a **Panel** with the same editor as Part 3. **✦ Tailor with Claude** opens the same panel on its third tab.
- **Header:** "Presentation pages", then "{EST-…} · {client} — for this quote only. The template "{name}" stays as it is."
- **Header controls:** "← Quote details" and the Preview button.
- **Tabs:** **Blocks · N** | **Look** | **✦ Tailor with Claude**.
- **Saving:** it saves through the builder's own save (`update`), as Quote details does, and sets `changed: true`. Footer: "Changes save as you make them, for this quote only." with **Done** back to Quote details.
- **The preview** uses this quote's real data (1.4).
- **The phone layout** is as in 3.4.

### 4.3 Claude

**Route:** `POST /api/estimate/presentation-templates/claude`. It sits under the presentation path, so today's plan gate covers it.
- **Body:** `{task, estimate_id?, template_id?, blocks, block_id?}`.
- **Calls:** `services/ai_provider.complete_json` with a schema per task and `feature="presentation"`. The business's daily allowance and the audit row apply as for Lucy. AI means Claude only.

**Tasks and their answers:**

| task | Where the button is | Answer |
|---|---|---|
| `story` | Photo and words: "Write it with Claude" | `{text}` |
| `note` | Personal note: "Draft a note from this quote with Claude" (also in a template) | `{text}`, fill-ins allowed |
| `process` | Our process: "Suggest steps with Claude" | `{items: [{title, text}]}` 3–6 |
| `why` | Why choose us and Guarantees: "Write these with Claude" | `{items: [{icon, title, text}]}` 3–4, icon from the fixed list |
| `faq` | Common questions: "Suggest questions with Claude" | `{items: [{q, a}]}` 3–6 |
| `photos` | Photo grid: "Pick photos for this job with Claude" | `{pick: [url], why}` from the library's labels and job types |
| `tailor` | The Tailor tab | `{summary: [line], changes: {note_text?, cover_photo?, add_colours?, similar_on?}}` |

**What Claude is given** (owner-filtered):
- The business's name, the about text it already has, and its ratings.
- The template's current words.
- With a quote: the client's first name, suburb, the quote's type, its areas and line names, optional items, products and colours.
- **No prices, no street addresses, nothing from another client.**

**The system prompt says:** Australian English, plain and warm. **Never invent a fact.** No awards, years, warranties, insurance amounts, memberships, numbers or promises that aren't in what it was given; leave out what isn't known.

**In the editor:**
- **The card:** a button opens a small "✦ Claude" card. It reads "Writing from your business details and this quote…" while waiting, then shows the answer with **Use this** / **Try again** / **Dismiss**.
- **Saving:** nothing changes until Use this.
- **Tailor's Use this** applies its changes to the quote copy: the note text, the cover photo, adds a `colours` block before `cta` if there is none, and turns `similar` on.
- **No Claude connected (503):** the card says "Claude isn't available right now." It doesn't break.
- **Never automatic:** Claude runs only on a button press.

**Part 4 tests:**
- `test_presentation_makeover.py` calls the route with `ai_provider` mocked (no real Claude call): each task's schema; owner filter (another business's estimate → 404); the plan gate; 503 without Claude.
- Changed / reset round trip on a TS_ quote.

**Checks on screen** at **1440 and 390:**
- Quote details: Same → Edit → changed → Done → pill reads Changed → Reset → Same.
- Switch template on a changed quote → asked.
- Tailor with Claude (mocked) → Use this → blocks changed.
- Each block's Claude button (mocked).
- The client page shows the quote's own copy.

---

## Part 5 — "estimate", not "quote", in the presentation

Left over from the client view round:
- The presentation PDF's lead line "with quote EST-…" (`pdf.py` line 802) becomes **"with estimate EST-…"**.
- The client page's "‹ Back to the quote" button (`app/quote/[token].tsx` line 70, `back-to-quote`) becomes **"‹ Back to the estimate"**. Its test id stays.

Nothing else is reworded.

---

## Rules for the whole round

- **What's New:** one Draft card in the current draft, word for word. Read the draft back before and after: the count goes up by exactly one and nothing else changes. Report the card's id and the count. **Do not publish.**
  - **Title:** Presentation makeover
  - **Text:** Build your presentation from blocks — a cover page, before and after, your process, team, testimonials, the colours for the job and more. Change it for one quote without touching the template, and let Claude write the words.
- **Tests to run:**
  - Named: `test_presentation_makeover.py` (new), `test_r74_presentation.py`, `test_presentation_split.py`, `test_pdf_layout.py`, `test_r25_quote_setup.py`.
  - Run them directly against the dry-run server (as you did last round), not through `run_tests.sh`.
  - Tests that already failed before this round: show they fail the same way at `0cbe028`.
- **Before you check anything on screen:** restart the front end, and run one dev server. "Before" pictures come from a git worktree at `0cbe028`.
- **Phone layout:** goes inside the components (`usePhone`, breakpoint 768). No CSS keyed on `data-testid`, no `!important`, no `:has()`.
- **Screens:** no notices or banners. Panels open on the right.
- **Nothing from your suggestion list.** Nothing outside this brief. If something here can't be done as written, stop and say which line.
- **No key, password or admin id** in any reply.
- **Report:** `memory/reports/presentation-makeover-report.md`, with pictures in `memory/reports/presentation-makeover/`. List each file changed and each test line changed.
- **Save to GitHub and Publish are Josh's clicks.**
