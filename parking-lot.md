# Parking lot — everything still open

Updated 29 Dec 2026 (evening). Your word starts any of these. The date is when you parked it. The full notes for each item are in `admin-remaining.md`.

## Quotes

1. **A company line at the bottom of the quote** — your artwork and words, from the 25 Nov ask. *(The presentation as its own file was done 22 Dec; you said "company line later".)* **Josh, 1 Jan 2027:** no — dropped.
2. **Variations in their own section in the quote builder**, in this order: quoted items, variations (if any), paint for this job, total. *(14 Dec)*
3. **Approved variations inside the accepted quote are crowded** — clean up and simplify. *(12 Dec)*
4. **Estimates list shows one total**, with accepted variations added in, not on a separate line. *(12 and 14 Dec — the 15 Dec picture wasn't right)*
   - **Preview for 2, 3 and 4 (29 Dec): `variations-preview.html`** — the app's own builder (`components/estimate/v2/Builder.tsx`) and Estimates list at GitHub main, sample accepted quote EST-0083 with Josh's EST-0039 figures ($5,027.51 + $2,100.45 → $7,127.96; two variations naming an area the quote doesn't have, nine lines in one). Tooling `prototype-tools/estimates-list/` (`vbuild.sh`, `make_variations.py`, `variations-entry.tsx`, `stubs/variation-sample.ts`). **New:** no variation rows or "+ $x" inside the areas; a **Variations** section after the areas (one row each: title · area · approved date · n lines · + price; the existing right-hand panel shows its lines); **Paint for this quote** moved above the total; **Quote total** on an accepted quote with variations: the big figure is the Total now, rows Quote as accepted · Approved variations · n · Total now · Includes GST; no "Add a discount" on an accepted quote (a discount already on it still shows); the sub-line loses "· n approved variations since". **Estimates list:** one amount (quote + approved variations), the separate "+ $x · n variations" goes (desktop and phone). Checked 1440 / 390 + sandboxed frame, no errors. **Josh: "show prices exc GST and send it to emergent" — SENT 12:03 UTC** (`variations-round-message.md`; files `variations-round/`, base `2398d15`; dead pieces removed from `Variations.tsx`; the list drawer unchanged — Josh didn't ask). No What's New card. **Built `d7d78b68` (29 Dec); waiting on Josh's Save to GitHub.**
5. **Adding to an accepted quote** (not a variation) — the original stays, new things can be added. *(3 Dec — "we will figure the way in later")* **Josh, 1 Jan 2027:** no — dropped.
5a. **Changing an accepted contract makes a new revision, and the original is kept** (B-169). Today "Reset to draft" edits the same quote: the revision number goes up, and only the original's signing record is kept (who signed, when, the signature, the total). The accepted PDF is also saved in the Drive folder when the quote has one. A sent or paid deposit stays, and no second deposit is raised. It stays the same job. What's missing: a read-only copy of the original on the job page with a "Revised" tag, and checking that the progress payments and balance come off the new total less what's paid. Goes with item 5. *(19 Dec, from the other Claude's list)*
6. **Preview a variation before sending it.** **Josh, 1 Jan 2027:** **yes** — next.
7. **The client's signature on the accepted quote's PDF.** **Josh, 1 Jan 2027:** no — dropped.
8. **A paint product change on a quote line came undone** after a later save through the connector (B-135). *(11 Dec)* **SENT 1 Jan 2027 ~06:05 UTC** in the quick fixes round (`quick-fixes-b135-b176-tests-message.md`): the builder sends only changed fields + `base_updated_at`; a stale save carrying lines/areas is refused (409) and the page reloads with a toast; the connector takes an optional `updated_at`.
9. **The colour visualiser** — where it lives in the app, how a client gets it, and on the website. *(25 Nov — waits for the other chat)* **Josh, 1 Jan 2027:** no — dropped.

## Jobs

10. **Job money card — simpler, no repeated numbers.** *(10 Dec — **on it now**; waiting for your pick of the four options from 15 Dec)* **Josh, 1 Jan 2027:** no — dropped (none of the four options; the simpler-card idea is off).
11. **"Paint for this job" card — much simpler.** *(11 Dec — the 15 Dec picture wasn't right)* **Josh, 1 Jan 2027:** no — dropped.
12. **Job page full width.** *(3 Dec — needs your answer: stretch to the edge or stay centred; this page only or all pages)*
13. **Job page and Settings on a tablet** (B-040, B-063). **Josh, 1 Jan 2027:** no — dropped (job page on a tablet and a phone).
14. **Scaffold and lift hire from the quote carried into the job's equipment** when the quote is accepted (B-054, B-041). **Josh, 1 Jan 2027:** "check and explain" — checked 1 Jan: a job is made with `equipment: []` (`routes/projects.py` ~693); nothing from the quote's Equipment lines (custom lines with Kind = Equipment) goes to the job's Equipment hire list (name, details, supplier, cost, from, to, booked / on site / returned). Explained to Josh with a proposal; waiting on his word.
15. **A Materials expense with receipt photos**, and the variations picker made like the quote's (B-041). **Josh, 1 Jan 2027:** **yes** — "ability to upload the receipts".
16. **Timesheets: done jobs stop showing for the crew.** *(14 Dec — needs your answer: the list crew pick from when signing in, or the office Timesheets page)*
16a. **A started job whose start is moved into the future goes back to Not started** (B-168). Jobs start themselves on their start day (after 6 am). If the start is then moved later and no hours are logged, the job stays In progress. Choose: it goes back by itself, or the app asks. *(18 Dec — EST-0062 was put back by hand through the connector)*

## Money

18. **Record a payment and "Mark as" inside the invoice editor**, drafts included (B-026, B-081). **Josh, 1 Jan 2027:** not yet — "we need to finish off the connectors and check them first".
19. **Xero and MYOB.** *(29 Nov)* **Josh, 1 Jan 2027:** not yet — after the connectors are finished and checked.
19a. **Archiving an invoice that has a payment on it** (B-167). Archiving drops its payment out of the job's money card. The app's own Archive pop-up names the amount, but Lucy and the connector archive with no warning. Choose: block it until the payment is moved or credited, or keep warning everywhere. *(18 Dec, from the other Claude's list)*
19b. **Variations pulled into the next invoice — a way to turn it off** for a job or an invoice, for clients who want variations billed separately. A milestone invoice took all 9 open variations, including one already charged another way. *(18 Dec — idea)*
19c. **Connector: `get_invoices` with status "archived" returns nothing** (B-166). This is on purpose (archived items are in no connector list), but the tool still offers "archived" as a choice. Choose: list them, or take the choice out and say why. *(18 Dec)*
19d. **Deposit invoice by hand after acceptance, with a prompt.** When a client accepts, the job is still made by itself, but the deposit invoice is not. The morning briefing and "Needs attention" ask whether to create it, with a button. **Checked in the code:** the deposit draft comes from a switch in Quote setup › Pricing, "Create the deposit invoice when a client accepts (as a draft for you to send)". It's on unless turned off, so you can stop the automatic draft yourself today. What's missing is the prompt. An accepted quote only shows in Recent activity ("… signed EST-…"), not in the briefing's "needs you" list, and Live Projects' "Needs attention" has no "no deposit invoice yet" flag. **Your answers (20 Dec):** the reminder shows **in both places**, Live Projects' "Needs attention" and the job page. **No switch:** the deposit invoice is always made by hand, and the Quote setup switch goes. *(20 Dec — still parked; needs a picture first. **"Auto-invoicing" stays on the plans (20 Dec):** it still means the app creates the invoice. The only change is that it asks first instead of creating without asking. The plans keep the same feature as today.)*

## Clients and calendar

20. **The CRM — a major redo.** *(30 Nov)* **Josh, 1 Jan 2027:** not now.
21. **Mobile and landline on a client**, so "Text client" texts the mobile (B-036). **Josh, 1 Jan 2027:** "one number is ok" — dropped.
22. **Two-way calendar sync** — events made in the app show in your Google, Outlook or Apple calendar. *(26 Nov)* **Josh, 1 Jan 2027:** **yes, soon** ("we need to do this soon").

## Lucy and AI

23. **Lucy's setup moves into Settings**, under Crew app. *(28 Nov)* **Josh, 1 Jan 2027:** mid January (all Lucy work).
24. **AI credits** — see what you've used and buy more. *(28 Nov)* **Josh, 1 Jan 2027:** mid January (all Lucy work).
25. **AI pricing** — what each plan includes and what a top-up costs. *(28 Nov)* **Josh, 1 Jan 2027:** mid January (all Lucy work).
26. **Lucy reads a supplier's price list.** **Josh, 1 Jan 2027:** mid January (all Lucy work).
27. **Lucy more human** (beyond the tone setting), and **Lucy skills**. **Josh, 1 Jan 2027:** mid January (all Lucy work).
28. **Lucy's "Text polish" switch does nothing** — build Polish, or take the switch out. **Josh, 1 Jan 2027:** mid January (all Lucy work).
29. **Talk to Lucy by voice** — exploring only. *(17 Nov)* **Josh, 1 Jan 2027:** mid January (all Lucy work).

## Office parts that touch the crew app (planned with the crew chat)

30. **Admin messages the crew** — one person, a job's crew or everyone (B-078). **Josh, 1 Jan 2027:** not now — later.
31. **Crew invites, office side** — send, approve, badge. **Josh, 1 Jan 2027:** not now — later.
32. **Equipment "Problem" alert.** **Josh, 1 Jan 2027:** not now — later.
33. **Crew messages** — unread count and threads. **Josh, 1 Jan 2027:** not now — later.
34. **Contracts** — tick boxes in a template (B-085c); attach files when issuing documents (B-089c). **Josh, 1 Jan 2027:** not now — later.
35. **Daily reports** — who may backdate and how far; hours per person (B-048). **Josh, 1 Jan 2027:** not now — later.

## Housekeeping

36. **The whole test suite runs clean.** *(5 Dec)* The two unreliable tests (`test_iteration_65_pdf_attachment`, `test_iteration_62_estimate_drawer`) **SENT 1 Jan 2027 ~06:05 UTC** in the quick fixes round.
37. **Photo links that last 7 days; 101 leftover private-file records** (removing them deletes records — your word).
38. **The SMS sender name** (Twilio / ACMA) and **gaps in the privacy policy** (for the lawyer).

## Drive folders and the connector

42. **One set of quoting rules for you, Lucy and Claude** (B-172; updated 21 Dec with 12b colour samples and 12c non-painting work as custom lines, tests 4b / 4c). **Being discussed 21 Dec. My suggestion: numbers stay in Quote setup and the Library, the app enforces what it can, the written rules live in one Quoting rules place that Lucy and the connector both read.** **Lucy part already exists:** Lucy's setup › Standing instructions is sent with every message to Lucy, so the 19 rules can go in there today with no code change (`lucy-quoting-rules.md` has them ready to paste). **Missing:** Claude through the connector can't read those rules. A small read tool would let both follow the one list. The Drive folder rule (17) waits on item 39. *(20 Dec, from the other Claude's list)* **Josh, 1 Jan 2027:** mid January (with the Lucy work).

## Added since 20 Dec


45. **Test-only stand-ins can't be refused in the live app** (the one security finding left from 22 Dec): the app has no way to tell the live version from the preview. None is switched on, so no risk today. *(29 Dec)*
46. **Website → app sign-up and subscriptions go live.** painttradehq.com sells three packages through a live Stripe payment link the app doesn't know about; the app has its own sign-up, trial (90 days) and plan prices ($59/$179/$249 vs the website's $98/$178/$249 + GST). His answers so far: everyone starts on the website (Sign in → `/admin/login`, Sign up → `/signup`), Stripe's prices, 30-day trial. Still open: extra seats, the payment link, the Terms (tester "No fee is charged" + 30 days' notice; §6 "does not take payments from your clients"). *(23 Dec — **parked by Josh until the end of January**: "not sure about it yet. park this for the end of jan"; reminder set for 28 Jan 2027, 9am Melbourne)*
47. **New app address — Microsoft, Xero, MYOB return addresses.** `APP_PUBLIC_URL` is now `https://painttradehq.co`. Google is done. Still to add (keep the old ones): `https://painttradehq.co/api/integrations/outlook-calendar/callback` and `…/onedrive/callback` in the Microsoft Entra app; `…/xero/callback` in the Xero app; `…/myob/callback` in the MYOB app. Until then, connecting or reconnecting those gives a redirect error; existing connections keep working. *(26 Dec — parked by Josh: "we will do tha other platforms later on")*
48. **Connector: block team admins with Lucy switched off?** Emergent's question after the connector sign-in round. *(26 Dec — waiting on his answer)* **Josh, 1 Jan 2027:** "i dont see why so no" — don't block; told Emergent in the quick fixes brief. Closed.
50. **B-176 — "2 coats" printed on Library lines that aren't paint work**, e.g. an hourly labour line (EST-0073 Plaster repairs › General · Labour – hourly: "2 coats · All plaster repairs…"). Cause read in the code: the line summary adds a coat count to every Library line (`frontend/components/estimate/v2/estModel.ts` `lineMeta`, `coats || 2`), whatever it's priced by; the connector also gives new Library lines `coats: 2` by default. Show coats only on lines priced by area or length (or with a paint product). Small. *(28 Dec — parked by Josh)* **SENT 1 Jan 2027 ~06:05 UTC** in the quick fixes round: coats shown only on area/length lines or lines with a paint product (builder summary and client rows/PDF).
51. **Storage: Microsoft OneDrive, Apple, others** (Josh, 29 Dec: "we also need to start wiring the microsoft storage like the google drive and is there any other storage like apple?"). **Read in the code (`0cbe028`):** OneDrive is already built (Round 36) the same way as Google Drive — `routes/onedrive.py`, `services/file_storage.py` (storage_mode builtin | drive | onedrive), job folders in `services/job_folder.py`, Settings › Connections. Scopes `Files.ReadWrite offline_access openid email User.Read`, Microsoft `common` sign-in (personal and work accounts); keys `MS_CLIENT_ID` / `MS_CLIENT_SECRET` (shared with Outlook calendar). **What's left is the Microsoft side, not code:** item 47 (add `https://painttradehq.co/api/integrations/onedrive/callback` and the Outlook one to the Microsoft Entra app), then try it on a test Microsoft account; before other businesses use it, Microsoft publisher verification so work accounts aren't blocked from approving the app. **Apple iCloud Drive:** no public way for a web app to save into someone's iCloud Drive (only unofficial workarounds) — Apple users see Google Drive / OneDrive / Dropbox folders in the Files app. **Dropbox:** has a documented API; would be a new third option built like Drive/OneDrive (a new round). **Josh (29 Dec): "lets only do microsoft and drop the others"** → Apple and Dropbox dropped. Microsoft steps given to Josh (Entra: add the two painttradehq.co return addresses, check supported account types and the secret's expiry; keys only in Emergent's secrets card; try it on the TS_ test business with a new test Microsoft account; publisher verification before other businesses use it). *(29 Dec — Josh's clicks in Microsoft Entra)*

## Not on this list, and why

- **Already built:** terms editable in the quote builder; Done after sending a quote goes to the Estimates list; any Library item on any quote; a variation approved on a phone; approved variations shown inside the accepted quote; up to 10 photos at once; crew add photos by stage; a job starts on its start date (switched off by your pick, 12 Nov); Lucy does the work (rounds L1–L5). **Done and published 29 Dec:** Stripe pay link on the invoice (17, live 23 Dec); the client view of the quote and invoice and the presentation makeover (49); the builder ⋯ menu and Quote details tidy, Add follow-up on the Today briefing, B-178 (52); no 10-photo limit (53); the list pages — no number tiles, phone status dropdown, Business performance, CRM opens the client page (54, 55); the chart with real numbers and suburb-only photo labels. **Also done 29 Dec:** B-174 old accepted quotes save, B-175 Stripe retries (43, 44); four of the five security findings (45); the storage layout — Project-Portfolios, Employee-Contract-Documentation, Business-Files, existing folders moved; job folders made with the quote, named "EST-0066 Sophie Smith Interior", one per quote, existing ones renamed, Photos link straight away (39); the connector's room sizes and file upload (40, 41). Full notes in `admin-remaining.md`.
- **Dropped by your word:** connect your own AI account (29 Nov); duplicate a quote (it already exists); a reference number on a quote (B-066); bulk supplier price-list import (became item 26).
- **Phone pages still to do** (a round, not a parked idea): the job page (Josh, 1 Jan: no) and the client page (Josh, 1 Jan: "not sure what this one is" — explained).
