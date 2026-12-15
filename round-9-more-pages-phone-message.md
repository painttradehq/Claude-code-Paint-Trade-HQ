# Round 9 — nineteen more office pages on a phone — SENT 15 Dec 06:38 UTC (Josh: "send the 19 pages round")

Josh, 13 Dec, listed the pages never seen on a phone plus Contracts and Training videos: "we need to protyp these". Prototype `more-pages-phone.html` (19 pages, each with a "What changes" view). Josh, 15 Dec: **"send the 19 pages round"**. Read from the code at `16a516f` (GitHub `main`, rounds 6–8 and the photo round in).

**The three choices the prototype left open, settled here as the prototype shows them (Josh sent it without changing them):** the crew member's page on a phone puts Needs attention, This week, Coaching, Shifts and Activity before the details (the prototype's order); the AI audit log keeps its own colours (only its small buttons grow — the prototype said colours change only on his word); the Library's front page is not in this round. The "payment done" page's "14-day free trial" words are not changed (not asked).

---

## The message for Emergent

# Round 9 — nineteen more office pages on a phone

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, after he saw the prototype. **Front end only — one commit per part, twelve parts.** It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No server change. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**The prototype:** Josh has seen `more-pages-phone.html` in the admin chat. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/more-pages-phone.html` and match it. The words below are complete without it.

**What "phone size" means and the rules, as rounds 6–8:** narrower than `DESKTOP_BREAKPOINT` (768). 16 px sides, 18 top, 96 foot; the title 26 px with the filled button on its line, other head buttons in a wrapping row under the sentence; tab, segment and chip rows one line, scrolling sideways inside themselves; search full width; tables become rows; nothing past the right edge, no sideways page scroll; buttons at least 40 px high (36 px for row ⋯ and chips); **every pop-up and drawer full screen** with its title, a 44 px ✕, and its buttons at the foot. **At 768 and wider nothing changes — not one pixel.** Same data, words, requests, links and panels.

**How to build it — the lessons of round 8, from the start:** the phone layout goes **inside the components**, under the phone check (`usePhone` / `components/phone/phoneKit.tsx` / `components/phone/phoneRN.tsx`, `useSettingsPhone`, or the component's own `narrow` / `phone` flag). **No CSS that targets `data-testid`, no `!important`, no `:has()`.** "Before" pictures from a **separate checkout** of `16a516f` (`git worktree`), **one dev server at a time** (two at once restarted your pod last round), never a stash.

## Part 1 — New quote: the chooser (`components/estimate/v2/Dialogs.tsx` `ChooserDialog`, `components/estimate/v2/ui.tsx` `Dialog`)

Today a pop-up up to 720 px over an empty page; step 2's three cards sit side by side (about 94 px each at 390); the step line does not wrap; the ✕ is about 25 px.
1. On a phone the chooser fills the screen: its title with a 44 px ✕; under it "Step 1 of 3 · Job type" (then "Scope", "Start from") with three short bars.
2. The cards one per row, full width, at least 76 px high: name, sentence, chevron. Step 2's three the same.
3. Step 3: "Blank estimate" as a dashed card; the saved templates as rows (name, "n areas · n lines · saved template"); Delete → "Delete?" Yes / No at 40 px.
4. Back at the foot from step 2. "Esc to close" not shown on a phone.
5. What it opens (the quote builder) is not in this round.

## Part 2 — New invoice: the invoice page on a phone (`app/admin/invoice/new.tsx`, `components/invoice/v2/InvoiceBuilder.tsx`)

"New invoice" makes the invoice and opens the invoice page at once — so this is the invoice page on a phone. Today the top bar does not wrap (about 550–600 px); Bill to / Job / Invoice details sit three across (about 80 px each); the charge lines are a 6-column grid of 458 px; the add-line form over 420 px; the Job address pop-up is a fixed 480 px.
1. **Top bar on two lines:** ‹, the number and status, "Saved", ⋯; then Builder | Client view (one switch) and Review & send.
2. **Bill to, Job, Invoice details** one under another, each with its Add / Edit button at the right.
3. **Each charge a row:** what it is and the amount on line one; the kind, quantity × rate and GST under it; ⋯ for the rest.
4. **Add a line:** the kind chips in one scrolling row; Description; Qty and Unit side by side; Rate; then Add line and Cancel.
5. Totals, the message and Payments full width. The payments ledger and credit notes become rows the same way (date and amount on line one, method / note under).
6. **Every pop-up full screen** — Choose a client, New client, Invoice details, Line details, Record a payment, the credit pop-ups, and **Job address** (no fixed 480).

## Part 3 — A crew member's page (`app/admin/employee-detail.tsx`, `components/employees/detail/*`)

Today one column under 1100 px but 48 px sides (294 px of room at 390); "This week" puts seven bars in about 90 px; Coaching's four note types sit four across; Shifts is a 560 px table scrolling sideways; links like Edit and change are about 18 px tall; Edit details is a two-column pop-up.
1. 16 px sides. **The person's card:** photo, name, role, status pill, where they are now; **Call / Email / Edit** as three equal buttons.
2. **A jump row** under the card, scrolling sideways: This week, Coaching, Shifts, Activity, Details, Documents.
3. **Order on a phone:** the card, Needs attention (each with its button, 40 px), This week, Coaching, Shifts, Activity, then the details — Contact, Employment, Documents, Pay rates, Profile changes, In other modules, Private notes, Remove from team. (Today's stacked order puts the details first.)
4. **This week:** the seven bars across the full width (day under each), the totals two by two under them.
5. **Coaching:** the four note types two by two; Topic, Training video and the boxes one under another; the two ticks one under another; Cancel / Save note.
6. **Shifts:** the three-week switch as three equal parts; each shift a row — day and job, in–out under, hours at the right, an edit button.
7. Text links (Edit, change, Show all) at least 40 px tall. Documents rows at least 48 px. Pay rates' three boxes may stay across.
8. **Edit details** full screen, one column. Access and Remove pop-ups full screen.

## Part 4 — Library: the price list (Items), Tasks and Products (`components/library/LibraryShell.tsx`, `app/admin/library/items.tsx`, `tasks.tsx`, `products.tsx`, `components/library/*`)

Today 48 px sides; scope tiles 118 px wrap two plus one; the category pills wrap into many rows; the card ⋯ is 28 px. Products: brand tiles wrap, the brand logo badge shows only on hover (touch cannot reach it), size chips about 23 px, Edit / Archive about 25 px, the Verified line about 14 px; the product pop-up keeps a seven-column sizes table.
1. **Items and Tasks:** 16 px sides; the crumb; the title with Add on its line; search full width with "Unpriced only" under it; **Scope / Attaches to as one three-part switch** (name and count in each); **categories / groups in one row that scrolls sideways**; each item a row — photo, name (two lines), unit and coat rates under, price and time at the right, ⋯ 36 px. Hazard flags stay amber; their rows say "Stops work — not priced".
2. **Products:** the title with ⚙ and Add on its line; search; **brand tiles in one row that scrolls sideways**; categories one scrolling row; cards full width; size chips 36 px (a tap shows that size's cost as today); Edit and Archive 40 px; the Verified line a 40 px button.
3. **Brand logos on a phone** are changed in Products setup (⚙), where each brand already has its logo button — that button 44 px. The hover badge stays as it is on a computer.
4. **The product pop-up** full screen; each size a block — Size and Litres side by side, Retail $ and Your price $ side by side, then "You pay $x / L · n% under retail" as a line, and Remove this size.

## Part 5 — Archive (`app/admin/archive.tsx`)

Today under 1100 px the table is 112 + 160 + 84 px plus gaps; on a phone the Item column shrinks to nothing and the table clips the rest — **Restore and Delete forever are cut off**. The head row (276 px) is past the edge at 360; buttons 30 px.
1. The title with ⚙ on its line; the counts sentence under it.
2. Type tabs one scrolling row; search full width; the "removed for good after 30 days" line, then Archive settings.
3. **Each archived thing a row:** the type pill and name; client and amount; when and by whom (days left in amber, "Removed tonight" in red); the link line when linked; then **Restore and Delete forever side by side, 40 px**. A linked one keeps Delete forever off, as today.
4. The confirm and Archive settings full screen.

## Part 6 — Contracts (`app/admin/contracts.tsx`, `components/contracts/*`)

Today the title row does not wrap — "Contracts" is squeezed beside "➤ Issue documents" and the sentence wraps in a narrow column; the template editor's buttons crush the template's name; the Issued status pills (about 410 px) do not wrap; the table leaves about 20 px for names; the drawer's footer about 440 px; the Issue wizard puts fields three across.
1. The title with **Issue documents** on its line; the sentence full width under both.
2. **Templates | Issued** as one two-part switch (with "5 of 6" and the count).
3. **Templates:** rows with the names in full, the Ready / Not set up pill, a chevron; **a tap opens the template on its own page:** "‹ Templates", the name, Wording | Preview, Edit, the notice, the field chips in one scrolling row, the wording.
4. **Issued:** status chips one scrolling row; the two filters side by side; search; each document a row — who and the status pill, the document, "Sent … · signed …", ⋯ 36 px.
5. **The issued drawer, the Issue wizard, Countersign, Record the end and the confirms** full screen: the timeline top to bottom, the two signature boxes one under another, the buttons two to a row, the wizard's fields one under another.

## Part 7 — Training videos (`app/admin/training-videos.tsx`, `components/training/*`)

Today the collections list is fixed at 196 px (`LibraryParts.tsx`): each name gets about 140 px and is cut to one line, and on a phone it sits alone on its row with empty space beside it; the video list has a 320 px minimum (past the edge at 360); under 1240 px the player is a row with a 300 px video and the details squeezed to nothing; a collection's ⋯ is 20 × 18 px; Crew progress puts three tiles in a row and a five-column table.
1. **Library | Crew progress** as one switch.
2. **Collections in one row of chips that scrolls sideways — each chip as wide as its full name, with its count** (All videos, Required for new starters, My saved, then the collections). **Manage** (next to the "Collections" label) opens the collections full screen: each name in full with Rename, ↑, ↓, Delete at 44 px, and New collection at the foot.
3. Search; the sort chips one row; the count; videos as rows — picture, title (two lines), collection and number, watched, Required pill.
4. **A tap on a video opens the player full screen:** the video full width, the buttons wrapping under it, the description, the Required switch, who watched.
5. **Crew progress:** the tiles two by two (the odd one full width); one row per crew member — name and status, "Required n of n · All n of n · Last watched …", what is still to watch under it in amber.
6. Add video / Edit video and Move to collection full screen.

## Part 8 — Messages setup, the CRM gear (`app/admin/crm/setup.tsx`, `components/crm/v2/CommunicationSettings.tsx`, `components/crm/v2/kit.tsx`, `components/settings/EmailDomainCard.tsx`)

Today 32 px sides inside a box that hides what spills (`overflow: clip`); Back to CRM / Open inbox / Save changes in a row that does not wrap; the jump bar about 620 px — its right end cut off; inbox facts four across; IMAP four fields in a row; the provider fields leave about 30–40 px for the first two; automation rows leave the rule's name about 0 px; the rule editor four across; Templates puts the list beside the editor; switches 38 × 22; tag chips about 20 px.
1. 16 px sides. The crumb; the title with Save on its line; Back to CRM and Open inbox under the sentence.
2. **The jump bar sticks under the top bar and scrolls sideways.**
3. Inbox facts two by two; every field full width, one under another (IMAP host and port may pair).
4. SMS: the switches as rows (switch 46 × 28 in a 44 px hit); the reply address wraps in its box with Copy; Send a test SMS — number, then Send test.
5. **Automations:** each rule a row — switch, name, channels and "n sent · 30d" under it; a tap opens the rule full screen (its fields one under another).
6. **Templates:** Email | SMS switch, the list as rows; a tap opens the template full screen; the tag chips 34 px.
7. AI assistant and Links & signature: the boxes one under another.

## Part 9 — Settings › Platform: Feedback and Tester invites (`components/platform/PlatformTabs.tsx`, `FeedbackTab.tsx`, `TesterInvitesTab.tsx`, `InviteModal.tsx`, `components/feedback/FeedbackDrawer.tsx`, `ExportModal.tsx`)

Round 8 put Settings on a phone; these two tabs are still the computer's: the Platform tabs about 730 px in one line; the Feedback table's columns about 33–52 px; the reply hint and Send reply share a row that does not wrap; Tester invites' search fixed 220 px, its columns about 17–24 px, ⋯ 30 px; the invite pop-up puts six fields two across; Copy code / Copy link about 28–30 px.
1. The Platform tabs one scrolling row.
2. **Feedback:** the counts line with Export for Claude; status chips one row; Every type and Every tester side by side; **each piece of feedback a row** — tester and status, two lines of what they said, page · type · when. A tap opens it full screen: the facts two by two, the screenshot, the thread, the reply box, the hint, **Send reply full width**, the four status buttons two by two. Export full screen.
3. **Tester invites:** the counts line with New invite; status chips one row; search full width; **each invite a row** — name and status, business and email, sent and expires, ⋯ 36 px; ⋯ opens its actions full screen as 52 px rows. New invite full screen, one field under another; after creating, Copy code and Copy link 44 px.

## Part 10 — Settings › Billing, the plans (`components/settings/pages/BillingPage.tsx`)

Today the Your plan card keeps a fixed 72 px on the right and a 220 px status block — past the edge on a phone; the plan cards already stack when narrow; the compare table already scrolls (640 px).
1. **Your plan:** the pill, the name, the status lines one under another (no 220 px block, no 72 px); the buttons wrap; Admins, Employees and Next invoice as tiles two by two.
2. The three plans one under another, each button full width.
3. **Compare the plans:** the table scrolls sideways inside its own box with the first column held still.
4. Switch and Cancel full screen.

## Part 11 — Sign in, Sign up, Forgot password, Reset password (`app/admin/login.tsx`, `app/admin/signup.tsx`, `app/admin/forgot-password.tsx`, `app/admin/reset-password.tsx`, `components/auth/AuthShell.tsx`)

These already fit (one card up to 380 px), with four small gaps.
1. **The logo and name above the card** on a phone (today the logo lives only in the picture panel, which is hidden).
2. **"Forgot password?"** 44 px tall.
3. **The picture panel hidden below 768 instead of 620**, so a small tablet gets the single card too (today between 620 and 767 the card has about 183 px).
4. **Sign up:** "Your name" and "Mobile" one under another on a phone (today side by side, about 108 px each at 360).
Nothing else changes on these pages. The "payment done" page (`billing-success.tsx`) already fits — not changed.

## Part 12 — AI audit log (`app/admin/ai-audit-log.tsx`)

Already one column with 16 px sides. Only: the filter chips and the tool chips 36 px tall; the "Filtering: …" clear button a 36 px hit. **Its colours stay as they are.**

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted,** at 390 × 844 and 360 × 640, for every page in Parts 1–12:
- nothing past the right edge, no sideways page scroll, no cut-off titles, buttons or names; tab / chip rows scroll inside themselves;
- each page's main actions work as today — pick a job type through to the builder; add a charge line and see it as a row; Call / Email / Edit and a jump on the crew page; Restore and Delete forever on a TS_ archived row; open a template, an issued document and the Issue wizard; open a video and Manage; save on Messages setup; open a feedback thread and a tester invite's actions; Switch on a plan (Not now); sign in, sign up, forgot and reset reach their next screen;
- **every pop-up and drawer the page opens fits 360** (list any that does not).
- **768, 1024 and 1440:** every page before (the separate checkout) and after — the same; the only allowed differences are time words ("x min ago").

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add to the Draft card "The office on your phone": "New quote, the invoice page, a crew member's page, the Library, Archive, Contracts, Training videos, Messages setup, Feedback, Tester invites, Billing and the sign-in pages now fit a phone too." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/round-9-more-pages-phone-report.md`, with pictures at 390 and 360 of each page (top and scrolled where long), the pop-ups at 360, and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
