# Round 10 — the quote builder on a phone — SENT 15 Dec 09:58 UTC (Josh: "dont know send them now")

Josh, 15 Dec: "some of the pages of the app in the phone are still not correct like the estimate builder page when i open existing estimates it shows the pages are not good." Prototype `quote-builder-phone.html` (Today / New, an existing quote, with its pop-ups). Asked the prototype's two questions; Josh: **"dont know send them now"**, so they are settled as the prototype shows them: **Qty and Rate stay as boxes on each line** (as on a computer today), and **Photos and Quote details move into ⋯ on a phone**. Read from the code at `d415d05` (GitHub `main`, round 9 in).

---

## The message for Emergent

# Round 10 — the quote builder on a phone

**This is the written brief for the prototype Josh just uploaded** (your question: build from these words).

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, after he saw the prototype. **Front end only — one commit per part, six parts.** It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No server change. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**The prototype:** `quote-builder-phone.html` — Josh uploaded it to you; save it as `memory/specs/admin/quote-builder-phone.html` and match its "New" view. The words below are complete without it.

**What "phone size" means and the rules, as rounds 6–9:** narrower than `DESKTOP_BREAKPOINT` (768). Nothing past the right edge, no sideways page scroll; buttons and boxes at least 40 px high (44 px for the ones you type into); **every pop-up, sheet and drawer full screen** with its title, a 44 px ✕, and its buttons at the foot. **At 768 and wider nothing changes — not one pixel** (the builder's own steps at 1100 and 1180 stay as they are). Same data, words, requests, autosave, links and panels.

**How to build it — the lessons of round 8, from the start:** the phone layout goes **inside the components**, under the phone check (`usePhone` from `components/phone/phoneKit.tsx`, or the builder's own `width` under 768). **No CSS that targets `data-testid`, no `!important`, no `:has()`.** "Before" pictures from a **separate checkout** of `d415d05` (`git worktree`), **one dev server at a time**, never a stash.

**What is wrong today, at 390:** the builder (`components/estimate/v2/Builder.tsx`) is the computer layout squeezed under the shell's phone bar. The paper keeps 20 px page padding, a 6 px edge and 34 / 40 px padding; every room keeps a 44 px number column; that leaves about 210 px for the lines, but the line grid is fixed at `minmax(0,1fr) 78px 58px 84px 92px 28px` (about 380 px) — **Qty, Rate and Amount run off the right edge, the description is squeezed to a word a line, and the page scrolls sideways.** The top bar wraps onto three rows. Client / Job address / Job details sit two across (about 120 px each). The buttons are 26–32 px.

## Part 1 — The top bar on two lines (`Builder.tsx`, the `topbar` block)

The same pattern as round 9's invoice page.
1. **Line one:** ‹ (back to Estimates, 44 px), the number and the status pill (and the revised tag when there is one), "● Saved" (the dot and the word as today's indicator), then **⋯** (44 px).
2. **Line two:** **Builder | Client view** as one switch filling the row, then **Review & send** (or **Resend**) as the filled button at the right, 44 px.
3. On a phone **📷 Photos (with its count) and ☰ Quote details move into ⋯**, at the top of its list, above Download PDF, Duplicate estimate, Save as template and the rest that are there today. The ⋯ list opens full screen on a phone, one 52 px row each.
4. The type chip is not on the bar on a phone (the type already shows under the client's name on the paper); choosing a type on a new quote still opens the chooser as today.

## Part 2 — The paper and the three cards (`Builder.tsx`, the `paper` block and `card(...)`)

1. **The paper fills the screen:** no page padding around it, no rounded corner or shadow; a 4 px purple edge on the left; 16 px padding (18 top).
2. The client's name 25 px; the type and address line under it, as today.
3. **Client, Job address and Job details one under another,** in one box, each a row: the small label, the main line, the second line, and its **Change / Edit / Add** button at the right (44 px). "No email yet · Add email" keeps its words; the Add email link 40 px tall.

## Part 3 — Rooms and lines (`Builder.tsx` `Group` and `LineRow`)

1. **A room on a phone:** no 44 px number column — the number sits small before the name; then the name (the same editable box), the room's total and ⋯ (44 px) on one line, with the 2 px rule under it. The ▲ / ▼ to move a room are in its ⋯ (Move up / Move down are there today).
2. **Under the name:** W, L and H as three boxes, 64 px wide, 44 px tall, then the walls / ceiling m² line (red when something is missing, as today). The room's note under that, as today. The approved-variation "+" marker stays beside the total.
3. **No column headings on a phone. Each line is a block:**
   - line one: the kind tag (Prep, Repair…) if any, **the name (a tap opens Line details)**, and the amount at the right (optional lines "+ $x" in grey, a $0 line in red, as today);
   - line two: the line's details as today (products, colour, coats, time, 📷 count, or its warning in red); the note under it as today;
   - line three: **the Qty box (80 px, 44 px tall), the unit with AUTO / MANUAL under it** (and the reset link as today), **×, the Rate box (80 px, 44 px tall)** — or the rate as text where it is not editable today — then ⋯ (44 px) at the right. Typing in Qty and Rate saves as today.
4. **"+ Add work to …"** full width, dashed, 44 px. "+ Add room / area" and the "+ Add interior area / + Add exterior zone" pair one under another, full width, 44 px.
5. Approved variation rows under a room and the Whole job variations (`components/estimate/v2/Variations.tsx` `VariationRows`, `WholeJobVariations`) without the 44 px column, full width, their amount at the right; a tap opens them as today.

## Part 4 — Quote total, Paint and Terms (`components/estimate/v2/QuoteDetails.tsx` `QuoteTotal`, `PaintCard.tsx`, `TermsCard.tsx`)

1. **No Σ / 44 px column on a phone.** "Quote total", its hours line under it, then the big total; the rows (Subtotal, Paint, the discount line, GST, Total, "Quote as accepted" and the Total now rows on an accepted quote) **full width** instead of a 360 px box on the right. Words unchanged.
2. **Paint for this quote** and **Terms & conditions** full width, without the 44 px column; In my rates / Charge on top as one switch, 40 px; their buttons and links 40 px tall. Words unchanged.

## Part 5 — The pop-ups and sheets on a phone

1. **Wrap the builder in round 9's `PhoneFullDialogs` provider** (as `InvoiceBuilder.tsx` and `employee-detail.tsx` do), so every `Dialog` in it is full screen on a phone: Client (choose / new / edit), Job address, Job details, the room's note, Save as template, Photos, the chooser.
2. **Line details** (`LinePanel.tsx`, already a full-width `Sheet`): its insides one column on a phone — Description, then Room; Quantity and Unit side by side (no fixed 130 / 170 / 160 px); the AUTO line with its "type my own" link 40 px tall; **each step of Rate and time as a block** — the step's name, then its $ and its minutes side by side; Paint, colour and coats; the note. The foot as today: quantity × rate and the total on the left, Delete and Save at the right, 44 px. The prep pop-up inside it full screen.
3. **Add work** (`AddWorkSheet.tsx`): the header as today ("Add work to" with the room picker, "On the paper", search full width); **the categories in one row of chips that scrolls sideways** instead of a column beside the cards; **the cards one per row**, full width, each with its Add button 44 px; the measure strip and the custom line form one field under another; the foot as today (quote total and Done).
4. **The room picker** (`AreaPicker.tsx`) and **an approved variation** (`Variations.tsx` `VariationPanel`) full screen, one column.
5. **Quote details** (`QuoteDetails.tsx` `QuoteDetailsDrawer`, 520 px today) full screen on a phone; its payment rows and fields one under another where they do not fit.
6. **Review & send** (`ReviewSend.tsx`, a 1400 px pop-up with the form and the preview side by side): full screen on a phone — the checks, the message (to, subject, body, the PDF tick, the SMS part) one under another, **then the quote's preview under them**; Send at the foot, 44 px. The sent state as today.
7. **Reset to draft** (`components/estimate/ResetToDraftConfirm.tsx`) and the row / room ⋯ lists full screen or kept inside the screen — nothing past the edge.

## Part 6 — Client view on a phone (`Builder.tsx`, the `client-view` block)

The client's document at phone width: no 24 px padding around it (16 px inside), nothing past the edge. **Only the builder's wrapper changes** — the client's own quote page (checked at 390 in round 3) and `ClientDoc.tsx`'s layout on a computer are not touched.

## Checks

**Seed through the dry-run server, TS_ only:** a sent TS_ quote with two rooms (measured, with auto-measured lines, a prep line, an each line), a whole-job line, a note on a room and on a line, paint and terms; an accepted TS_ quote with one approved variation in a room and one for the whole job; a new blank TS_ quote.

**On screen — testing agent, the front end restarted,** at 390 × 844 and 360 × 640, on all three quotes:
- nothing past the right edge, no sideways page scroll, nothing cut off; every button and box at least 40 px (44 px for the boxes you type into);
- type in a room's W / L / H and see the m² and the auto lines change; type a Qty and a Rate on a line and see the amount, the room total and the quote total change, and "Saved";
- tap a line's name → Line details full screen; change a rate in a step; Save; Delete on another TS_ line;
- + Add work → the chips row and one-per-row cards; add an item; Done;
- ⋯ → Photos, Quote details, Download PDF are there; open Photos and Quote details;
- Change client, Edit job address, Edit job details — each full screen;
- Builder | Client view; Review & send (Resend) full screen with the preview under the form — **do not send**; close;
- on the accepted quote: the variation rows, "Quote as accepted" and Total now; open a variation;
- **every pop-up, sheet and list the builder opens fits 360** (list any that does not).
- **768, 1024 and 1440:** the three quotes and their pop-ups, before (the separate checkout) and after — the same; the only allowed differences are time words ("x min ago").

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add to the Draft card "The office on your phone": "The quote builder fits a phone too: each line shows its name and amount with Qty × Rate under it, and every pop-up fills the screen." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/round-10-quote-builder-phone-report.md`, with pictures at 390 and 360 of the three quotes (top, the lines, the totals), each pop-up at 360, and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
