# Parking lot — everything still open

Updated 20 Dec 2026. Your word starts any of these. The date is when you parked it. The full notes for each item are in `admin-remaining.md`.

## Quotes

1. **Presentation as its own file.** The client gets two files: the quote, and the presentation on its own. A company line with your artwork and words goes at the bottom of the quote. You still see the presentation in the builder when it's turned on. The reason: the presentation can then be improved without making the quote look overwhelming. *(25 Nov, 29 Nov, 17 Dec — needs a picture first)* **Taken up 22 Dec** — "same email but separate pdf files … on the online view the quote … same button but two different pages instead of one long page." Prototype `presentation-split.html` being made; the company line asked whether still wanted.
2. **Variations in their own section in the quote builder**, in this order: quoted items, variations (if any), paint for this job, total. *(14 Dec)*
3. **Approved variations inside the accepted quote are crowded** — clean up and simplify. *(12 Dec)*
4. **Estimates list shows one total**, with accepted variations added in, not on a separate line. *(12 and 14 Dec — the 15 Dec picture wasn't right)*
5. **Adding to an accepted quote** (not a variation) — the original stays, new things can be added. *(3 Dec — "we will figure the way in later")*
5a. **Changing an accepted contract makes a new revision, and the original is kept** (B-169). Today "Reset to draft" edits the same quote: the revision number goes up, and only the original's signing record is kept (who signed, when, the signature, the total). The accepted PDF is also saved in the Drive folder when the quote has one. A sent or paid deposit stays, and no second deposit is raised. It stays the same job. What's missing: a read-only copy of the original on the job page with a "Revised" tag, and checking that the progress payments and balance come off the new total less what's paid. Goes with item 5. *(19 Dec, from the other Claude's list)*
6. **Preview a variation before sending it.**
7. **The client's signature on the accepted quote's PDF.**
8. **A paint product change on a quote line came undone** after a later save through the connector (B-135). *(11 Dec)*
9. **The colour visualiser** — where it lives in the app, how a client gets it, and on the website. *(25 Nov — waits for the other chat)*

## Jobs

10. **Job money card — simpler, no repeated numbers.** *(10 Dec — **on it now**; waiting for your pick of the four options from 15 Dec)*
11. **"Paint for this job" card — much simpler.** *(11 Dec — the 15 Dec picture wasn't right)*
12. **Job page full width.** *(3 Dec — needs your answer: stretch to the edge or stay centred; this page only or all pages)*
13. **Job page and Settings on a tablet** (B-040, B-063).
14. **Scaffold and lift hire from the quote carried into the job's equipment** when the quote is accepted (B-054, B-041).
15. **A Materials expense with receipt photos**, and the variations picker made like the quote's (B-041).
16. **Timesheets: done jobs stop showing for the crew.** *(14 Dec — needs your answer: the list crew pick from when signing in, or the office Timesheets page)*
16a. **A started job whose start is moved into the future goes back to Not started** (B-168). Jobs start themselves on their start day (after 6 am). If the start is then moved later and no hours are logged, the job stays In progress. Choose: it goes back by itself, or the app asks. *(18 Dec — EST-0062 was put back by hand through the connector)*

## Money

17. **Know when an invoice is paid** — a Stripe pay link on the invoice, and an "I've paid" button for bank transfers. *(25 Nov, 7 Dec)* **Taken up 21 Dec** ("now can we start wiring the strip payment to the app?") — plan given, waiting on his answers (see admin-remaining.md, 21 Dec Stripe entry). **Done 23 Dec:** live for JSPR — a $2 card payment marked its invoice Paid by itself. Other businesses connect their own Stripe in Settings › Connections.
18. **Record a payment and "Mark as" inside the invoice editor**, drafts included (B-026, B-081).
19. **Xero and MYOB.** *(29 Nov)*
19a. **Archiving an invoice that has a payment on it** (B-167). Archiving drops its payment out of the job's money card. The app's own Archive pop-up names the amount, but Lucy and the connector archive with no warning. Choose: block it until the payment is moved or credited, or keep warning everywhere. *(18 Dec, from the other Claude's list)*
19b. **Variations pulled into the next invoice — a way to turn it off** for a job or an invoice, for clients who want variations billed separately. A milestone invoice took all 9 open variations, including one already charged another way. *(18 Dec — idea)*
19c. **Connector: `get_invoices` with status "archived" returns nothing** (B-166). This is on purpose (archived items are in no connector list), but the tool still offers "archived" as a choice. Choose: list them, or take the choice out and say why. *(18 Dec)*
19d. **Deposit invoice by hand after acceptance, with a prompt.** When a client accepts, the job is still made by itself, but the deposit invoice is not. The morning briefing and "Needs attention" ask whether to create it, with a button. **Checked in the code:** the deposit draft comes from a switch in Quote setup › Pricing, "Create the deposit invoice when a client accepts (as a draft for you to send)". It's on unless turned off, so you can stop the automatic draft yourself today. What's missing is the prompt. An accepted quote only shows in Recent activity ("… signed EST-…"), not in the briefing's "needs you" list, and Live Projects' "Needs attention" has no "no deposit invoice yet" flag. **Your answers (20 Dec):** the reminder shows **in both places**, Live Projects' "Needs attention" and the job page. **No switch:** the deposit invoice is always made by hand, and the Quote setup switch goes. *(20 Dec — still parked; needs a picture first. **"Auto-invoicing" stays on the plans (20 Dec):** it still means the app creates the invoice. The only change is that it asks first instead of creating without asking. The plans keep the same feature as today.)*

## Clients and calendar

20. **The CRM — a major redo.** *(30 Nov)*
21. **Mobile and landline on a client**, so "Text client" texts the mobile (B-036).
22. **Two-way calendar sync** — events made in the app show in your Google, Outlook or Apple calendar. *(26 Nov)*

## Lucy and AI

23. **Lucy's setup moves into Settings**, under Crew app. *(28 Nov)*
24. **AI credits** — see what you've used and buy more. *(28 Nov)*
25. **AI pricing** — what each plan includes and what a top-up costs. *(28 Nov)*
26. **Lucy reads a supplier's price list.**
27. **Lucy more human** (beyond the tone setting), and **Lucy skills**.
28. **Lucy's "Text polish" switch does nothing** — build Polish, or take the switch out.
29. **Talk to Lucy by voice** — exploring only. *(17 Nov)*

## Office parts that touch the crew app (planned with the crew chat)

30. **Admin messages the crew** — one person, a job's crew or everyone (B-078).
31. **Crew invites, office side** — send, approve, badge.
32. **Equipment "Problem" alert.**
33. **Crew messages** — unread count and threads.
34. **Contracts** — tick boxes in a template (B-085c); attach files when issuing documents (B-089c).
35. **Daily reports** — who may backdate and how far; hours per person (B-048).

## Housekeeping

36. **The whole test suite runs clean.** *(5 Dec)*
37. **Photo links that last 7 days; 101 leftover private-file records** (removing them deletes records — your word).
38. **The SMS sender name** (Twilio / ACMA) and **gaps in the privacy policy** (for the lawyer).

## Drive folders and the connector

39. **Each quote's Drive folder: made when the quote is created, with the right name, one only** (B-171). Your rule (20 Dec): the folder is named "EST-0066 Sophie Ivanhoe East" (quote number, client's first name, suburb, leaving out any part that's missing). It's made the moment the quote is created, by the builder, the connector, Lucy or Duplicate. It has the agreed subfolders, and its link is in the quote page's Drive link straight away. Lucy files photos she's given there and can give the link back. **Checked in the code:** today the folder is made only on the quote's first photo, when it's sent, or when its job is made. It's named "EST-0066 Ivanhoe East" (with the client's full name instead when there's no job address). The app shows a second, made-up path, "Paint Trade HQ / Jobs / …", for the quote's attached files. Two uploads at the same moment can make two folders (EST-0064). The connector can't read or set the link. *(20 Dec — one round; existing quotes' folders would be a one-off clean-up, your word)*
40. **Connector: an area's size shows as empty** (B-170). `get_estimates` reports `sqm: null` for areas saved with width and length (it reads a stored figure the connector never writes). Pricing is right; only the readout is wrong. *(19 Dec — small)*
41. **Connector: upload a file to a quote** — today `set_quote_files` can only tick files already on the quote, so plans have to be uploaded by hand. *(19 Dec — idea)*
42. **One set of quoting rules for you, Lucy and Claude** (B-172; updated 21 Dec with 12b colour samples and 12c non-painting work as custom lines, tests 4b / 4c). **Being discussed 21 Dec. My suggestion: numbers stay in Quote setup and the Library, the app enforces what it can, the written rules live in one Quoting rules place that Lucy and the connector both read.** **Lucy part already exists:** Lucy's setup › Standing instructions is sent with every message to Lucy, so the 19 rules can go in there today with no code change (`lucy-quoting-rules.md` has them ready to paste). **Missing:** Claude through the connector can't read those rules. A small read tool would let both follow the one list. The Drive folder rule (17) waits on item 39. *(20 Dec, from the other Claude's list)*

## Not on this list, and why

- **Already built:** terms editable in the quote builder; Done after sending a quote goes to the Estimates list; any Library item on any quote; a variation approved on a phone; approved variations shown inside the accepted quote; up to 10 photos at once; crew add photos by stage; a job starts on its start date (switched off by your pick, 12 Nov); Lucy does the work (rounds L1–L5).
- **Dropped by your word:** connect your own AI account (29 Nov); duplicate a quote (it already exists); a reference number on a quote (B-066); bulk supplier price-list import (became item 26).
- **Phone pages still to do** (a round, not a parked idea): the job page and the client page.

43. **B-174 — an old accepted quote (stored with no areas) can't be saved at all**, not even a date change: the app adds a "Site & setup" area with a new id each time it opens it, so the lock thinks something changed. Found by Emergent in the B-173 round; quotes made in the current builder are fine. *(21 Dec — waiting on his word)*

44. **B-175 — a Stripe payment could go unmarked if recording it fails half-way.** The webhook stores the event as handled even when recording fails, so Stripe's retry is ignored. The money is still in the business's Stripe; only the invoice isn't marked paid. Small fix. *(22 Dec — waiting on his word)*
45. **Security audit findings (Emergent, 22 Dec):** medium — PDF images fetched without the app's URL-safety guard; lows — test mocks gate, connector key compare, CORS fallback, `.env` bundling. Emergent offers to fix. *(22 Dec — waiting on his word)*

46. **Website → app sign-up and subscriptions go live.** painttradehq.com sells three packages through a live Stripe payment link the app doesn't know about; the app has its own sign-up, trial (90 days) and plan prices ($59/$179/$249 vs the website's $98/$178/$249 + GST). His answers so far: everyone starts on the website (Sign in → `/admin/login`, Sign up → `/signup`), Stripe's prices, 30-day trial. Still open: extra seats, the payment link, the Terms (tester "No fee is charged" + 30 days' notice; §6 "does not take payments from your clients"). *(23 Dec — **parked by Josh until the end of January**: "not sure about it yet. park this for the end of jan"; reminder set for 28 Jan 2027, 9am Melbourne)*

47. **New app address — Microsoft, Xero, MYOB return addresses.** `APP_PUBLIC_URL` is now `https://painttradehq.co`. Google is done. Still to add (keep the old ones): `https://painttradehq.co/api/integrations/outlook-calendar/callback` and `…/onedrive/callback` in the Microsoft Entra app; `…/xero/callback` in the Xero app; `…/myob/callback` in the MYOB app. Until then, connecting or reconnecting those gives a redirect error; existing connections keep working. *(26 Dec — parked by Josh: "we will do tha other platforms later on")*
48. **Connector: block team admins with Lucy switched off?** Emergent's question after the connector sign-in round. *(26 Dec — waiting on his answer)*

49. **Redesign the client view of the quote and the invoice** (what the client sees on the link and in the PDF). Josh, 28 Dec: "we need to redesign the preview version of the quote and in the invoice so it looks better… we can discuss this." Screenshots: EST-0073 (quote, four screens) and INV-0043 (invoice). **First read, for the discussion:**
    - **Three typefaces at once** — a serif for the name and "QUOTE", plain text for words, a typewriter-style font for every number and size (3.5 × 5.5 × 2.4 m, $18.00). Reads technical rather than premium.
    - **The business name twice** at the top (in the logo and again in big type).
    - **The three tiles** (25+ yrs, $5M, 5–7 yr) sit in a 2 × 2 grid with one empty space.
    - **"Prepared for" and "Job details" are two different box styles side by side**, and the site address is printed twice when it's the client's address.
    - **Line notes repeat themselves** — "prep · 2 coats · … Prep: fill, sand… 2 coats. Paint included."; optional lines also say "Optional." in the note as well as the badge.
    - **"2 coats" shows on the hourly labour line** — parked on its own as item 50 (B-176).
    - **Products and colours: "To be confirmed" on every row** — could be one line.
    - **Terms and conditions take a full screen of small text in two columns**; payment terms show 23.33% / 23.34%.
    - **Invoice:** "This invoice covers: Deposit · 30% of quote EST-0042 ($1,650.00)" reads as if the deposit were $1,650 (it's the quote total; the deposit is $495); "Deposit" appears three times on one line; Total and Balance due show the same figure twice when nothing's paid.
    - ~~Invoice shown Overdue on its due date (B-177)~~ — Josh, 28 Dec: "dont worry about B-177". Dropped.
    - The round floating button sits over the content.
    **Josh (28 Dec):** the top header looks crowded and needs a nicer design; the look to follow is his own business's; not sure whether the online view and the PDF should match. **Mock-up made: `client-view-redesign.html`** (quote and invoice, online link and PDF, phone and desktop): one tidy top row (logo, name, ABN · Quote / number), one summary card (who · site · valid until / due · total), contact details moved to the bottom, one font for words and numbers, each line as a sentence with "qty × rate" beside it, room subtotals, optional items tickable online, products with one colours line, terms folded online and full in the PDF, invoice "This invoice is for…" line and Total · balance due as one line when nothing's paid. Must stay generic for every business (logo, accent colour and wording from each business's own setup). *(28 Dec — waiting on his reaction)*
    **Josh (28 Dec): "dont want this design. bring up exactly whats in the app and we edit from there."** Mock-up removed; `client-view-today.html` = the app's own components, unchanged. **Step 1, the header (28 Dec): `client-view-header.html`** — New header / Today switch, everything below the header exactly as today. Same header for the quote and the invoice: row 1 logo left, "QUOTE" / "INVOICE" small in the accent colour with the number large on the right (fills the empty space beside the logo); row 2 business name, then ABN · address · phone · email on one quiet line (wraps whole on a phone); row 3 the dates side by side with small labels (invoice: Issued · Due · Quote · Ref). Nothing removed. Also fixes the invoice header running off the right edge on a phone. Code: `prototype-tools/client-view/next/DocHeader.tsx`. Online view only; the PDF follows once agreed.
    **Josh (28 Dec): "from the header to the what we will do give me two variation".** **`client-view-top.html`** (A / B / Today switch; quote and invoice): **A · Letterhead** — the step-1 header, then Prepared for and Job in one panel, same style, a line between, then About us with the stats in one row (no empty box). **B · Brand band** — the business's colour across the top (logo on a white tile, name, details, QUOTE and number in white), then About us on a light tint with the stats as big numbers, then one card: Prepared for · Job · Dates (Valid until in the colour). Both: the colour is each business's own `pdf_accent_color` from Settings (the PDF already uses it; the online view doesn't today); the site reads "Same as the client's address" when it is. From "What we will do" down: unchanged.
    **Josh (28 Dec): "in the header give more space in length so it's not looks so crowded".** Both headers (A and B, quote and invoice) made taller: more room above and below, logo → name 14/16 → 28 px, name 24 px, details on 22 px lines with 8 px above, dates 28 px below the details with wider gaps, 28–34 px to the bottom edge, 30 px to the next block. Picture `client-view-header-space.png` (phone, before / after).
    **Josh (28 Dec): "a" — A · Letterhead chosen** for the top of the quote (and its header on the invoice). Prototype switch now New (A) / Today; B's code kept in `next/Tops.tsx` (`TopB`, `BandHeader`, `ClientDocB`, `InvoiceDocB`) but off the switch. Next: the rest of the page, then one build round.
    **Josh (28 Dec):** "change the what we will do to scope of work" → heading now **"Scope of work"** (online; in the build round also the PDF, `services/pdf.py` 416 and 418, and `tests/test_pdf_layout.py`; the crew's quote screen `app/employee/project/[id]/quote.tsx` also says "WHAT WE WILL DO" — crew area, not this chat's). "the lines between each other needs more space" → table rows 9 → 15 px top and bottom, line notes 5 px below the name on 18 px lines, 28 px above each room (applies to every table on the page: Scope of work, Materials, Products and colours, Variations). Picture `client-view-scope-lines.png`. "give bit more space between each area section too" → 46 px above each room after the first (first room 22 px under the column names).
    **Josh (28 Dec): "bring the banking detail next to the quote price totals".** The quote has had no bank details since 22 Dec (Josh: "the quote does not need the bank details at all as there is invoice always involve"); read as the **Payment terms** block (deposit / progress payments, section id `payment-bank`). Moved up beside the totals: Payment terms on the left in a light box, totals on the right; on a phone the totals come first, Payment terms under them. Removed from its old place after Terms & conditions. Picture `client-view-payment-terms.png`. Asked Josh whether he meant his bank account details instead.
    **Josh (28 Dec): "there is a total price next to 'scope of work', take it away"** → the amount beside the "Scope of work" heading removed (the totals box still has Subtotal / GST / Total). "Materials supplied" keeps its own amount (not asked).
    **Josh (28 Dec): "right now where the area is, the note also goes right under it. i want the note have its own place right under the tasks instead of the area."** → a room's note ("show on quote") moves from under the room name to under that room's last line, in its own light box headed "Note". A room with a note and no lines (note zones, B-065) shows the note straight under its name, as before. Picture `client-view-room-note.png`.
    **Josh (28 Dec): "the payment section and the price total section looks like two different sections next to one another, make them like they are one unit"** → one box with one outline: Payment terms on the left, totals on the right, a thin line between, same white; on a phone, one box with the totals on top and Payment terms below the line. With no payment terms set, the totals sit on their own on the right as today. Picture `client-view-payment-terms.png` (before / now).
    **Josh (28 Dec): "finish off the quote where it says 'thank you'. we need to separate the presentation section"** → the quote ends at "Thank you…" with a "See our presentation ›" button; the presentation is its own page behind a Quote / Presentation switch at the top — the same switch the client's own page has had since the 22 Dec round (`app/quote/[token].tsx`). What changes in the app: the builder's **Client view** (it still appends the presentation under "Thank you", per Josh's 29 Nov "still see it in the estimate builder the way it is"). **"Items marked Optional are not included in the total. Tick any you would like on the online quote, or tell us when you accept." — remove this** → removed (both wordings: the client's page says "Tick any you would like and they are added to your quote before you accept."); the OPTIONAL tags, the tick boxes on the client's page and the totals' "Optional items, not included" line stay. Picture `client-view-quote-end.png`.
    **Josh (28 Dec), with a picture of today's top (header with the big QUOTE, About us with the stat tiles, Prepared for / Job details): "bring this layer back"** → the top of the quote is back exactly as the app has it today (lines 46–54 of `ClientDoc.tsx`, checked identical); A's top is off. Everything else stays: Scope of work, line and room spacing, no amount by the heading, room notes under their lines, Payment terms + totals in one box, ends at Thank you with the presentation on its own page, no optional-items line. Invoice still shows A's header in the prototype — asked Josh. Full picture `quote-new-full-desktop.png`.
    **Josh (28 Dec): "just give more space to it and there is an empty area on the bottom of the $5M, please fill it for insurance number"** → today's top with more room: header 28 px to its line, logo 20 px above the name, details and quote dates on 22 px lines, About us and the client boxes 32 px apart, tiles and boxes roomier. The empty spot is because 3 of the 4 About-us stats are set: **no code — Josh adds the 4th in Quote setup › Quote PDF › About us** (sample: "BP 5735649" / "Insurance policy number", the number his own terms print). **Fix needed in the build:** with 4 stats, today's layout runs off the edge on a phone (the stats sit beside the blurb even at 390 px); new: blurb above the stats on a phone, tiles that can't push past the edge. So don't add the 4th stat until the build is live. Picture `client-view-top-space.png`. *(waiting on Josh)*

50. **B-176 — "2 coats" printed on Library lines that aren't paint work**, e.g. an hourly labour line (EST-0073 Plaster repairs › General · Labour – hourly: "2 coats · All plaster repairs…"). Cause read in the code: the line summary adds a coat count to every Library line (`frontend/components/estimate/v2/estModel.ts` `lineMeta`, `coats || 2`), whatever it's priced by; the connector also gives new Library lines `coats: 2` by default. Show coats only on lines priced by area or length (or with a paint product). Small. *(28 Dec — parked by Josh)*
