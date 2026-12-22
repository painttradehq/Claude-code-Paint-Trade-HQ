# The presentation as its own file — SENT 22 Dec on Josh's "send"

Josh, 25 Nov / 29 Nov / 17 Dec / 22 Dec: "we need to seprate the presetion from the quote so this two go out at the same email but in a seprate pdf files how ever on the online "view the quote for the client they can be in the same bottom but two difrent pages insted of one long page." His answers on 22 Dec: **"open on the quote, company line later, send"**. On 29 Nov he said the builder still shows the presentation as it does today when it's turned on.

The prototype is `presentation-split.html` (`d0816b4`). Josh gave it to Emergent himself (06:31 UTC), and Emergent saved it as `memory/specs/round-74/presentation-split.html`. Checked at `4046ec0`. The Stripe round finished at 06:26, so this one starts now.

---

## The message for Emergent

# The presentation as its own file — two PDFs in the quote email, two pages online

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items".
- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No stored row is rewritten (no backfill).**
- **Do not run the whole suite.**
- **Never git stash.**
- **The app is used by other businesses too.** Each business's own presentation and set-up are read from the app.

**The prototype:** Josh gave you `presentation-split.html`, which you saved at `memory/specs/round-74/presentation-split.html`. Build the screens it shows. Where this message differs from it, this message wins.

**Today:**
- The presentation is the last section of the quote PDF. `services/pdf.py`: `"presentation"` closes `ESTIMATE_SECTION_ORDER`, and `_presentation_showcase` builds it. It's on when the quote's `presentation_enabled` is set, or the business's Quote PDF switch for it is on.
- Online, it sits at the bottom of the client's quote. `app/quote/[token].tsx` passes `presentation` into `ClientDoc` (`components/estimate/v2/PresentationPages.tsx`).
- The quote email attaches one `Estimate-{number}.pdf` plus the quote's own files. This happens in `routes/estimate_send.py` `_build_pdf_attachment` (~91), which is called at ~272 and ~514, and it saves `{number}.pdf` in the job folder.

**Josh:**
- The presentation goes **as its own PDF in the same email**.
- **Online, the same "View the quote" link opens one page with two parts: Quote and Presentation**, not one long page. **It opens on the Quote.**
- The builder is unchanged.
- The line about the business at the bottom of the quote comes later. **It is not in this round.**

## Part 1 — server

1. **One rule for "the presentation is on"** (the same test `_presentation_showcase` uses today), in one function. The PDFs, the email and the public read all use it.
2. **The quote PDF** (`render_estimate_pdf`) **never includes the presentation section.** Everything else is as it is now.
3. **The presentation PDF:** a new function that renders `_presentation_showcase` on its own.
   - Its first page opens with one small line: **"{business} · Presentation for {client} · with quote {EST-0057}"**, in the presentation's own style.
   - The first page must **not** take the page break the section uses today, or the line would sit alone on a blank page.
   - When the presentation is off, there is no presentation PDF.
4. **The email** (`_build_pdf_attachment` and both of its callers):
   - When the presentation is on, attach **`Estimate-{number}.pdf`** and **`Presentation-{number}.pdf`**, then the quote's own files as today. When it's off, attach only the quote, as today.
   - The email's words are unchanged.
   - Lucy's and the connector's quote sends go through the same path, so they get both files.
5. **The job folder:**
   - Save `{number} presentation.pdf` next to `{number}.pdf` in "Quotes and invoices", replaced when the quote is sent again, the same as the quote.
   - The accepted copy (`file_accepted_quote_pdf`) stays the quote only.
6. **Downloads:**
   - The public `/public/estimate/{token}/pdf` gives the quote.
   - A new public route gives the presentation PDF for the same token. It returns 404 when the presentation is off.
   - The admin's `/estimates/{id}/pdf` (the Builder and Estimates list download) gives the quote. There's no new admin button this round.
   - The data export stays the quote only.

## Part 2 — the client's online quote (`app/quote/[token].tsx`)

1. **When the presentation is on,** a two-part switch, **"Quote" | "Presentation"**, sits at the top of the client's page, under the business name row with Download PDF / Print.
   - It's styled like the app's existing segmented switches, and it's full width on a phone, inside the component.
   - The page **opens on Quote.**
2. **The Quote part:** today's quote without the presentation at the bottom.
   - At the end of the quote, a small link: **"See our presentation ›"**.
   - Accept and Decline stay in the dark bottom bar, as today.
   - Download PDF gives the quote PDF.
3. **The Presentation part:** the presentation blocks exactly as they render today (`PresentationPages`), as their own page.
   - In the bottom bar, the total stays, and **"‹ Back to the quote"** takes the place of Accept and Decline. Accept is only on the Quote part.
   - Download PDF gives the presentation PDF.
   - Switching parts scrolls to the top.
4. **When the presentation is off:** today's page, with no switch.
5. The status lines above the document (accepted, declined, the re-accept note) stay as today.

## Part 3 — the rest

1. **The builder:** no change. It shows the presentation as today when it's turned on.
2. **Quote setup › PDF section list:** the "Presentation" row's description gains **"It goes as its own PDF beside the quote, and as its own page online."** Nothing else in that list changes.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** No CSS keyed on data-testid, no `!important`, no `:has()`. Phone layout goes inside the components (usePhone / phoneKit). Email is through the dry-run outbound only.

**In-process, through the dry-run server, TS_ only:**
1. **A quote with the presentation on, sent:**
   - the email has two PDFs with the right names, then the quote's own files
   - the quote PDF has no presentation pages
   - the presentation PDF opens with the line on page 1 (no blank first page) and has every presentation page
   - the job folder has both files
2. **The same quote sent again** through the ~514 path: both files again, and the job-folder copies are replaced, not duplicated.
3. **A quote with the presentation off:** one PDF. The quote PDF reads the same as before this round. The presentation route returns 404.
4. **Lucy and the connector** sending the presentation-on quote: two PDFs.
5. **Public downloads:** the quote route gives the quote, and the presentation route gives the presentation.
6. **Accepted:** the accepted copy in the job folder is the quote only.

**On screen, TS_ only, at 1440 and 390:**
- the client's online quote, Quote part: switch, "See our presentation ›", Accept and Decline in the bar
- the Presentation part, with "‹ Back to the quote" in the bar
- a presentation-off quote, unchanged
- the builder, unchanged
- both PDFs printed

"Before" pictures come from a git worktree. Other pages must not change by a pixel.

## What's new

Draft line (do not publish): **"Presentations: your presentation now goes as its own PDF beside the quote, and on the client's online quote it has its own page — the quote stays short and clear."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

- This round only — nothing from your own suggestion list.
- No notices or banners.
- No key, password or admin id in any reply.
- Report: `memory/reports/presentation-split-report.md`.
- Save to GitHub and Publish are Josh's clicks.
