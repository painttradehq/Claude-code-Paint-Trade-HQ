# Parking lot — everything still open

Updated 29 Dec 2026. Your word starts any of these. The date is when you parked it. The full notes for each item are in `admin-remaining.md`.

## Quotes

1. **A company line at the bottom of the quote** — your artwork and words, from the 25 Nov ask. *(The presentation as its own file was done 22 Dec; you said "company line later".)*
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

39. **Each quote's Drive folder: made when the quote is created, with the right name, one only** (B-171). Your rule (20 Dec): the folder is named "EST-0066 Sophie Ivanhoe East" (quote number, client's first name, suburb, leaving out any part that's missing). It's made the moment the quote is created, by the builder, the connector, Lucy or Duplicate. It has the agreed subfolders, and its link is in the quote page's Drive link straight away. Lucy files photos she's given there and can give the link back. **Checked in the code:** today the folder is made only on the quote's first photo, when it's sent, or when its job is made. It's named "EST-0066 Ivanhoe East" (with the client's full name instead when there's no job address). The app shows a second, made-up path, "Paint Trade HQ / Jobs / …", for the quote's attached files. Two uploads at the same moment can make two folders (EST-0064). The connector can't read or set the link. *(20 Dec)* **29 Dec — Josh: "yes write it up and rename them".** Brief drafted with 40 and 41: `job-folders-round-message.md` (name rule via `site_of`, tree made on every create path in the background, per-quote lock + stored `folder_id`, `folder_path` as truth, rename by id when the client or suburb changes, owner-set Photos link kept, connector `folder`/`folder_link` + `update_quote` link, one-off rename/merge of existing folders like the storage move, `sqm` fix, `upload_quote_file` connector-only). Lucy taking in photos left out (no such tool today). No What's New card. *Waiting on Josh's "send".*
40. **Connector: an area's size shows as empty** (B-170). `get_estimates` reports `sqm: null` for areas saved with width and length (it reads a stored figure the connector never writes). Pricing is right; only the readout is wrong. *(19 Dec — small)*
41. **Connector: upload a file to a quote** — today `set_quote_files` can only tick files already on the quote, so plans have to be uploaded by hand. *(19 Dec — idea)*
42. **One set of quoting rules for you, Lucy and Claude** (B-172; updated 21 Dec with 12b colour samples and 12c non-painting work as custom lines, tests 4b / 4c). **Being discussed 21 Dec. My suggestion: numbers stay in Quote setup and the Library, the app enforces what it can, the written rules live in one Quoting rules place that Lucy and the connector both read.** **Lucy part already exists:** Lucy's setup › Standing instructions is sent with every message to Lucy, so the 19 rules can go in there today with no code change (`lucy-quoting-rules.md` has them ready to paste). **Missing:** Claude through the connector can't read those rules. A small read tool would let both follow the one list. The Drive folder rule (17) waits on item 39. *(20 Dec, from the other Claude's list)*

## Added since 20 Dec

**Contracts and job folders in Drive** (Josh, 29 Dec): "we have a system for the photo in the drive but we dont have one for the contract. in the contract page all the signed contract will be saved in the Paint trade hq folder. i think this folder should be main and inside of it should be one folder called Project-Profalios and other one is employee-Contract-Documetation" — and "note that lucy also should be aware of this". **Read at `e7116b9` (29 Dec):**
   - **Today, under "Paint Trade HQ":** `Estimate Photos` (Drive) / `Uploads` (OneDrive) for brand and product pictures; `Estimates/` holding old-quote photos, **`Employee contracts/<crew name>/`** (signed contracts, saved on countersign, `contracts.py:424` with the default `parent="Estimates"` from `file_storage.py:50`) and `Crew app/` (welcome video); `Jobs/<job name>/` for plans and other attachments (`services/attachments.py:63`); one folder per new quote `EST-0031 South Wharf/` (Content/Before·Process·After, Crew reports, Final project report, Quotes and invoices; `services/job_folder.py`, `folder_v2` quotes only); legacy `<First> EST-xxxx` folders on Drive. Nothing is saved loose; contracts sit inside `Estimates`.
   - **Lucy / connector:** `get_job_files` / `get_quote_files` / `get_client_files` report `Paint Trade HQ / Jobs / <folder>` (`connector_tools.py:808`), wrong already for job folders; no tool reads signed contracts or says where they are; Lucy's prompt names no folders.
   - **Existing businesses:** no code moves folders; folders are found by name + parent, so a new layout makes new folders and leaves old ones (no backfill unless Josh says).
   - **Proposed:** `Paint Trade HQ/Project-Portfolios/EST-… <suburb>/` (+ a `Plans and files` subfolder instead of `Jobs/`), `Paint Trade HQ/Employee-Contract-Documentation/<crew name>/`, maybe `Paint Trade HQ/Business-Files/`; Lucy's file tools report the real folder, her instructions say where things are saved, a read-only tool to find a crew member's signed contracts. **Josh's answers (29 Dec):** "1. fix the speling. 2. yes. 3. yes. 4. move them." → Project-Portfolios / Employee-Contract-Documentation / Business-Files; plans and files into each job's folder (`Plans and files`); client-only attachments in `Project-Portfolios/Client files/<client>` (my choice, told Josh); the one-off move of existing folders approved. Brief drafted: `storage-layout-round-message.md` — move runs in the app per business after Publish (scheduler pass or first write, lock, idempotent, off flag, never deletes a file), Lucy/connector file tools report the real folders, new read-only `get_employee_contracts`, one line in Lucy's instructions, no What's New card (Josh: "leave the whats new out for now"). **SENT 29 Dec 09:18 UTC. Built and saved** (`7fd67e4`): `services/storage_layout.py`; the move runs on the worker every 10 minutes for each Drive/OneDrive business not yet marked (and on its first storage write), under a per-business lock, marks `storage_layout: 2`, never copies or deletes a file, empty old folders to the bin, off switch `STORAGE_LAYOUT_MOVE_OFF=1`; Lucy/connector report real folders, `get_employee_contracts`, Lucy's files line names the three folders. 8 new tests (Drive and OneDrive); 71 passed, 29 skipped (need the real services). **Runs for real only after Publish** — Josh to glance at his Drive afterwards.

43. **B-174 — an old accepted quote (stored with no areas) can't be saved at all**, not even a date change: the app adds a "Site & setup" area with a new id each time it opens it, so the lock thinks something changed. Found by Emergent in the B-173 round; quotes made in the current builder are fine. *(21 Dec)* **Done** (`4319cbd`, saved 29 Dec): stable ids for migrated areas and old lines, old `lineItems` not counted on save, Site & setup lines handled the same by the lock.
44. **B-175 — a Stripe payment could go unmarked if recording it fails half-way.** The webhook stores the event as handled even when recording fails, so Stripe's retry is ignored. The money is still in the business's Stripe; only the invoice isn't marked paid. Small fix. *(22 Dec)* **Done** (`4319cbd`, saved 29 Dec).
45. **Security audit findings (Emergent, 22 Dec):** medium — PDF images fetched without the app's URL-safety guard; lows — test mocks gate, connector key compare, CORS fallback, `.env` bundling. Emergent offers to fix. *(22 Dec)* **Done except the test-mock one** (`4319cbd`, saved 29 Dec): PDF images through one safe fetcher, `compare_digest`, CORS fallback → none, `.env` in no bundle. **Still open:** the test-only mocks can't be refused in production because the app has no way to tell production apart (none is switched on).
46. **Website → app sign-up and subscriptions go live.** painttradehq.com sells three packages through a live Stripe payment link the app doesn't know about; the app has its own sign-up, trial (90 days) and plan prices ($59/$179/$249 vs the website's $98/$178/$249 + GST). His answers so far: everyone starts on the website (Sign in → `/admin/login`, Sign up → `/signup`), Stripe's prices, 30-day trial. Still open: extra seats, the payment link, the Terms (tester "No fee is charged" + 30 days' notice; §6 "does not take payments from your clients"). *(23 Dec — **parked by Josh until the end of January**: "not sure about it yet. park this for the end of jan"; reminder set for 28 Jan 2027, 9am Melbourne)*
47. **New app address — Microsoft, Xero, MYOB return addresses.** `APP_PUBLIC_URL` is now `https://painttradehq.co`. Google is done. Still to add (keep the old ones): `https://painttradehq.co/api/integrations/outlook-calendar/callback` and `…/onedrive/callback` in the Microsoft Entra app; `…/xero/callback` in the Xero app; `…/myob/callback` in the MYOB app. Until then, connecting or reconnecting those gives a redirect error; existing connections keep working. *(26 Dec — parked by Josh: "we will do tha other platforms later on")*
48. **Connector: block team admins with Lucy switched off?** Emergent's question after the connector sign-in round. *(26 Dec — waiting on his answer)*
50. **B-176 — "2 coats" printed on Library lines that aren't paint work**, e.g. an hourly labour line (EST-0073 Plaster repairs › General · Labour – hourly: "2 coats · All plaster repairs…"). Cause read in the code: the line summary adds a coat count to every Library line (`frontend/components/estimate/v2/estModel.ts` `lineMeta`, `coats || 2`), whatever it's priced by; the connector also gives new Library lines `coats: 2` by default. Show coats only on lines priced by area or length (or with a paint product). Small. *(28 Dec — parked by Josh)*
51. **Storage: Microsoft OneDrive, Apple, others** (Josh, 29 Dec: "we also need to start wiring the microsoft storage like the google drive and is there any other storage like apple?"). **Read in the code (`0cbe028`):** OneDrive is already built (Round 36) the same way as Google Drive — `routes/onedrive.py`, `services/file_storage.py` (storage_mode builtin | drive | onedrive), job folders in `services/job_folder.py`, Settings › Connections. Scopes `Files.ReadWrite offline_access openid email User.Read`, Microsoft `common` sign-in (personal and work accounts); keys `MS_CLIENT_ID` / `MS_CLIENT_SECRET` (shared with Outlook calendar). **What's left is the Microsoft side, not code:** item 47 (add `https://painttradehq.co/api/integrations/onedrive/callback` and the Outlook one to the Microsoft Entra app), then try it on a test Microsoft account; before other businesses use it, Microsoft publisher verification so work accounts aren't blocked from approving the app. **Apple iCloud Drive:** no public way for a web app to save into someone's iCloud Drive (only unofficial workarounds) — Apple users see Google Drive / OneDrive / Dropbox folders in the Files app. **Dropbox:** has a documented API; would be a new third option built like Drive/OneDrive (a new round). **Josh (29 Dec): "lets only do microsoft and drop the others"** → Apple and Dropbox dropped. Microsoft steps given to Josh (Entra: add the two painttradehq.co return addresses, check supported account types and the secret's expiry; keys only in Emergent's secrets card; try it on the TS_ test business with a new test Microsoft account; publisher verification before other businesses use it). *(29 Dec — Josh's clicks in Microsoft Entra)*

## Not on this list, and why

- **Already built:** terms editable in the quote builder; Done after sending a quote goes to the Estimates list; any Library item on any quote; a variation approved on a phone; approved variations shown inside the accepted quote; up to 10 photos at once; crew add photos by stage; a job starts on its start date (switched off by your pick, 12 Nov); Lucy does the work (rounds L1–L5). **Done and published 29 Dec:** Stripe pay link on the invoice (17, live 23 Dec); the client view of the quote and invoice and the presentation makeover (49); the builder ⋯ menu and Quote details tidy, Add follow-up on the Today briefing, B-178 (52); no 10-photo limit (53); the list pages — no number tiles, phone status dropdown, Business performance, CRM opens the client page (54, 55); the chart with real numbers and suburb-only photo labels. Full notes in `admin-remaining.md`.
- **Dropped by your word:** connect your own AI account (29 Nov); duplicate a quote (it already exists); a reference number on a quote (B-066); bulk supplier price-list import (became item 26).
- **Phone pages still to do** (a round, not a parked idea): the job page and the client page.
