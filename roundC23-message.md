Round C23 — The crew's project page in a new order, and the real quote. (A) The project page starts with a client card that opens the client's details and directions, then access & notes, the quote, dates & crew, colours, files, reports and content. (B) "Open the quote" shows the owner's own quote PDF without the money, made by the same code. Save this message as `memory/specs/crew/c23-round-message.md` and the spec below (from the line "# C23 —" to the end) as `memory/specs/crew/c23-project-page-notes.md`.

**Josh uploads two files with this round:**
- `C23-prototype-UPLOAD-THIS.html` (570,733 bytes, md5 d99f3a8f8fa3da15230facc1a33d218b): save it over `memory/specs/crew/c1-crew-shell.html`.
- `C23-server-code-UPLOAD-THIS.md` (23,933 bytes, md5 ec178441af56a22825b1b5704e4730e4): a git patch with an .md name; save it unchanged as `memory/specs/crew/c23-server-code.patch`.

If either is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress or waiting, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: `backend/services/pdf.py` and `backend/routes/projects.py` (the patch); `backend/tests/test_c7_crew_quote.py`; `frontend/app/employee/project/[id].tsx`; `frontend/app/employee/project/[id]/quote.tsx`; `frontend/components/crew/ScopeBody.tsx`; `frontend/components/project/photos/ProjectPhotos.tsx` (only what shows when `crew` is set); plus this round's saved message, spec, prototype and patch under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*`, `components/settings/*` or `backend/content/legal/*`. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The owner's and the client's quote, on screen and as a PDF, must not change in any way.
3. The prototype shows the look and the words; where it and the spec differ, the spec wins. No notices, no banners, no pop-ups. The crew app has no AI of any kind. If a line has moved, find it by its text.
4. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant through the dry-run test server only (`PTHQ_TEST_BASE_URL` set), never the preview backend: §6 items 1–11.
5. Tests only through `backend/scripts/run_tests.sh` with the files named in §6 — never a bare `pytest` (it seeds against the preview backend — PRD, 28 Nov), no full-suite run. Counts from the runner's own summary line.
6. `TS_` rows only, deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS.
7. The What's new card (§7) goes in as a **Draft**. Never publish.
8. Report at the end, starting with the words **"Round C23 done"**, as `memory/reports/roundC23-report.md`: each verify item (§6) as agent-tested or Unverified at both sizes; the changed files; the test counts; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c23-project-page-notes.md`):

# C23 — The crew's project page in a new order, and the real quote (spec v1.0, 1 Jan 2027)

Josh, 1 Jan: the project page starts with a client card that opens the client's details and directions, then access & notes, the quote, dates & crew, colours, files, reports (with its own button) and content; the button says "Create new report"; opening the quote shows "the pdf version of the actual quote … including all the colours and variations and everything in". Look and words: the prototype, `?screen=job&id=j1` and `?screen=quote&id=j1`, at 390 × 844, then 360 × 800. Live facts read from `main` at f377e43.

## 1. What this round builds

**A. The project page** (`/employee/project/{id}`) in a new order, with the two buttons at the top gone.

**B. The quote** the crew open becomes the owner's own quote PDF, made by the same code (`render_estimate_pdf`), without the money, sized for a phone and sent as pictures of its pages. Today it is a separate hand-built copy from Round C7 that has fallen behind the PDF (no approved variations, older headings, notes and optional items in the old places). After this round there is one document, so it cannot fall behind again.

## 2. The server (already written — apply the patch)

`memory/specs/crew/c23-server-code.patch` changes two files and nothing else. It was made against f377e43 and tried on that code: five made-up quotes (accepted with variations; sent; the old `lineItems` shape; the Total section switched off; 30 rooms with 120 lines) printed no `$`, no RATE, AMOUNT or payment terms, and no client phone or email; the owner's and client's PDF read the same, page for page, before and after. Not tried: a real database, a real logo.

`git apply` it. If a hunk fails because the file has moved on, make the same change by hand, keep the newer code, and say so in the report. What it does:

- **`backend/services/pdf.py`** — `render_estimate_pdf(estimate, business_profile, crew=False)`. With `crew=True`: no RATE or AMOUNT columns, no paint amount, no totals, no options sum, no payment terms; "Prepared for" keeps the name and address and drops the phone and email; an optional row the client has not chosen is tagged "Optional · not chosen"; APPROVED VARIATIONS prints after the breakdown with each variation's title, its lines with quantities, description and time frame, area and approved date. `_CREW_CSS` sets a phone-width page. Everything else is the same code as the client's PDF. New `crew_quote_pages(estimate, business_profile)` returns `[{"src": "data:image/png;base64,…", "w": 780, "h": …}]`, the last page ending under its last line.
- **`backend/routes/projects.py`** — `GET /api/projects/mine/{project_id}/quote` now returns exactly `{"job_name", "number", "pages"}`; the same crew check and the same two 404s as today; the quote's chosen terms template is used, as the client's PDF does; the work runs in a thread. The variations are **this project's own** approved ones, shown whatever the quote's status. `has_quote` on `GET /projects/mine/{id}` is true only when the quote still exists.

`render_estimate_pdf` without `crew` must give the same PDF as today: nothing may change for the owner or the client.

## 3. The project page (`frontend/app/employee/project/[id].tsx`, `frontend/components/crew/ScopeBody.tsx`)

**Header:** Back and the project's name, nothing else. The line under the name (`crew-job-sub`) and the Directions and Daily report buttons go.

**Then, in this order.** Labels are the page's own `Sect`, 28 above and 10 below; the client card has no label and is first.

1. **Client card** — one `ui.row` in a `List`: person icon, title, second line, chevron.
   - Title: `client_name`; without one, the address; with neither, no card.
   - Second line: the address, unless it is the title or the project's name already holds it, then **"Details and directions"**. Use the test the app already has: `jobSub({ name: job.name, client_name: null, address: job.address })` returns the address or an empty string. No address but a site contact: **"Details"**. Neither: no second line, no chevron, and the card does not open.
   - A tap opens a sheet (`Sheet` and `SheetButton` from `components/crew/PhotoSheet.tsx`, laid out as the Calendar's entry sheet): the client's name as the title; the whole address; the site contact's row when there is one (name, "Site contact · {phone}", the "Call" pill, a tap calls; no phone: the name and "Site contact", no pill, no tap); then **Close** and **Directions** side by side. Directions calls `openDirections(job.address)` and is left out when there is no address.
   - The client's own phone and email are **not** shown or sent. The site contact is shown here only, no longer under Dates & crew.
2. **Access & notes** — as today; left out when empty.
3. **The quote** — one card under the label **"The quote"**: the quoted words (`scope.summary`) at the top when there are any, without the "What was quoted" label; then the row **"Open the quote"**, whose second line is **"4 areas · 8 lines"**, with **" · about 46.5 h planned"** when the owner's planned-hours switch is on (the numbers and wording `ScopeBody` uses today). Scope did not load, or it has no areas: the row without a second line.
   - **With a quote, no added-work rows here**: the variations are in the quote.
   - **No quote, but approved added work:** the label is **"Added work"** and the card holds the rows as they are today. **Neither:** the section is left out.
4. **Dates & crew** — as today, without the site contact.
5. **Paints & colours**, 6. **Files** — as today.
7. **My reports** — one card: the button **"Create new report"** at the top (primary, full width, the same route as the old Daily report button), then the latest three reports, then **"Show all {n}"** when there are more; a tap opens the rest in place. Each row: the day as the title ("Fri 10 Oct", or "Report"), and one line under it, "7.5 h · Living room walls…" (or "No hours · …"); the icon and "Replied" as today. None yet: the button and "No reports for this project yet." The whole section follows the owner's Daily reports switch.
8. **Content · {n}** — was "Photos · {n}" (the label "Content" until the count is known). The whole section follows the Photos switch.

`ScopeBody.tsx` is used only by this page; change it or fold it into the page, whichever is shorter, and leave nothing unused behind.

**`frontend/components/project/photos/ProjectPhotos.tsx`** — shared with the owner's project page: change only what shows when `crew` is set. The sentence above the button ("Photos and videos of this project…") and the "New photos and videos are saved to…" line go; "Add photo or video" becomes an outline button (`btn('ghost')`, full width, at least 44 tall); the four filters fit one line at 360 (padding 7 × 8, 12.5 px, 5 apart) and may wrap when the counts are long. The owner's view stays exactly as it is.

## 4. The quote page (`frontend/app/employee/project/[id]/quote.tsx`)

Rewritten, much shorter: everything that drew the old copy goes. Header as today: back = the project's name, title **Quote**, the line under it **"{number} · without the prices"**. Body: the pages one under the other, full width with 16 at each side, each a white card (radius 10, hairline border, 10 apart) holding one `Image` at its own `w / h` ratio, labelled "Quote, page 1 of 3" for screen readers. The line under the paper (`crew-quote-note`) goes. Loading and the three error sentences as today. `useCopyGuard('crew-quote-paper')` stays, on the one element that holds all the pages: no saving, dragging or long-press menu, nothing when printed. Pinch to zoom keeps working.

## 5. Behaviour, case by case

1. The owner changes the quote, its layout, colours or terms → the crew see it the next time they open it.
2. A variation is approved → it is in the crew's quote the next time they open it. A draft, sent or declined one never is.
3. Two projects made from one quote → each crew sees its own project's variations only.
4. An archived project, or one they are not on → 404, "This project is not on your list.", as today.
5. The pages cannot be made → the page says "Could not load the quote."; the text PDF is never sent in its place.
6. Words the owner typed (terms, notes) are printed as typed, as they are today.

## 6. Tests and verify

**Rewrite `backend/tests/test_c7_crew_quote.py`** (keep its fixture, its restore in `finally`, and tests 4 and 5 as they are):
1. The route: the keys are exactly `job_name`, `number`, `pages`; each page has exactly `src`, `w`, `h`; `w` is 780; `src` decodes to a PNG of that size.
2. The words, read from `render_estimate_pdf(est, bp, crew=True)` in the test itself with pypdfium2: no `$`, RATE, AMOUNT, PAYMENT TERMS, client phone or email; the area note shown to the client is there, the internal ones (`TS_INTERNAL`, "Dog in the yard") are not; the chosen option reads as added, the other as "not chosen".
3. The same quote without `crew` still has RATE, AMOUNT, the total, and the client's phone when the quote has one, also straight after a crew render.
4. Variations, through the route (the pages are compared, they hold no text) and through `_crew_quote_variations`: approving one on the project changes the pages, also when the quote's status is `sent`; a draft one changes nothing; quantities are there and no price is.
5. The Total section switched off in the layout: the variations still print for the crew.
6. `has_quote` is false and the route answers 404 "This project has no quote." when the project's `estimate_id` points at nothing (TS_ row, restored).

Run through `backend/scripts/run_tests.sh` with these files named: `tests/test_c7_crew_quote.py`, `tests/test_c2_crew_jobs.py`, `tests/test_e_crew_scope.py`, `tests/test_crew_paint_once.py`, `tests/test_optional_items.py`, `tests/test_variation_in_quote.py`, `tests/test_pdf_layout.py`, `tests/test_terms_on_quote.py`. Counts before and after from the runner's own summary line.

**Testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server; the demo's keys set first, as in Round C21:**
1. The page, top to bottom, in the order of §3; no buttons under the name; nothing scrolls sideways.
2. The client card → the sheet: name, address, site contact with Call, Close, Directions (the Maps address is right). No client phone or email on the page, in the sheet or in the reply.
3. A project named after its address reads "Details and directions"; one with no site contact has none in the sheet.
4. The quote card: words, "Open the quote", areas and lines; planned hours on and off; no added-work row. A project with added work and no quote shows "Added work"; one with neither shows no section.
5. "Open the quote" → the pages, with the colours, the notes and two approved variations; no price on any page (look at every picture); Back returns to the project.
6. The owner opens the same quote's PDF: prices, totals and payment terms as before.
7. "Create new report" opens the report form with this project chosen. Five reports: three show, "Show all 5" opens the rest. None: the button and the sentence.
8. Content: no sentence, the button, the filters on one line at 360; add a photo and the count goes up. The owner's project page Photos card is unchanged.
9. Daily reports off: no My reports. Photos off: no Content.
10. Pictures at 390 wide under `memory/reports/roundC23/`: the page top, the page bottom, the client sheet, every page of the quote, and the owner's first PDF page.
11. Housekeeping: only the files of rule 1 in the code diff; TS_ rows deleted or restored, 0 left; no bare `pytest`; nothing published.

## 7. What's new — Draft (never published)

One card in the current draft, in the shape of the cards already there. Title **Your crew open the real quote**. Text: "Crew now open your own quote from the project, with the colours, notes and approved variations, and no prices. The project page starts with the client and directions."

## 8. Decisions (reversible)

1. Prices, totals, payment terms and the client's phone and email are left out of the crew's copy.
2. Variations carry quantities, description and time frame for the crew, which the client's PDF does not print: the crew see them on today's page and would lose them.
3. Pages are phone-width, not A4: an A4 page is too small to read at 390 without zooming.
4. Pictures, not a PDF file: nothing to copy, save or forward, as decided in Round C9. The cost: a screen reader cannot read the quote.
5. Nothing is stored; the pages are made each time. About 1 second for a normal quote and 3 for a very large one on my machine.

## 9. Test ids

New: `crew-job-client`, `crew-client-sheet`, `crew-client-name`, `crew-client-address`, `crew-client-close`, `crew-job-quote-card`, `crew-job-reports-all`, `crew-quote-page`. Kept: `crew-job-title`, `crew-job-back`, `crew-job-directions` (now in the sheet), `crew-job-site-contact` (now in the sheet), `crew-job-notes`, `crew-job-work` (the label), `crew-scope-summary`, `crew-job-quote`, `crew-scope-added`, `crew-job-crew`, `crew-job-paints`, `crew-job-files`, `crew-job-reports`, `crew-job-report`, `crew-job-report-btn` (now in My reports), `crew-job-photos`, `crew-quote`, `crew-quote-back`, `crew-quote-title`, `crew-quote-meta`, `crew-quote-paper`, `crew-quote-error`. Gone: `crew-job-sub`, `crew-quote-note` and the ids of the old copy.
