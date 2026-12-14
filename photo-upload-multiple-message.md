# Photos — add up to 10 at once; and thirteen small fixes from the parking lots — SENT 14 Dec 02:30 UTC (round 8 built; Josh's send: "ok send this one after this round", "send out with the multiplephoto selection thing", "check and send the next work")

Josh, 13 Dec: "parking lot: fixing the photo upload, i just relaise while uploading photo you can only upload one at the time, we need to be able to upload multipule maybe6 at the times or 10 i go with your recommodation for that", then **"ok send this one after this round"**. Order: round 7 (running) → round 8 → this one, one at a time. His "send" is given; it goes when round 8 is built.

Josh, 13 Dec, later: **"can you also put all the other small itesm in the parking lots into one and send out with the multiplephoto selection thing please."** and, when shown the result, **"im sure there are more parking lots we had?"** — he was right: the crew chat's 30-item list for this chat (`admin-chat-handover.md` on its branch, never gone through with him), his 9 Oct parking lot (`round11-results.md`) and two parked tester feedbacks were checked too (notes, 14 Dec). Eight more small office items from the crew chat's list are Parts 5–12. Josh then answered three more (14 Dec, about 00:20 UTC): spell-check in the contract editor — **yes** (Part 13); a sign-out column in the timesheet CSV and the crew-message limit — not chosen; birthday notices — **"Switch it on"** (Part 11, rewritten); the emergency contact — **"Remove boxes and erase"** (Part 14). The parking lot was sorted against the code at `b35fd49` (notes, 13 Dec). Only one other item is small, clear and still open on the office side: **product search ignores the apostrophe** (Josh, 8 Dec: "check if we have the porters product list in the app as I can't find it" — the rows are there as "Porter's Paints"; typing "porters" finds nothing). It is Part 3. Josh was asked about three more (14 Dec 00:05 UTC) and answered: **"Invoice Done → Invoices list" — yes** (Part 4); the Help page's "quote polishing" line — not chosen (the Help page is Adam's); choosing Before / Process / After when adding photos — **"Keep stage deciding"** (no change). The rest are big, the crew chat's, already built, or dropped.

Read from the code here at `b35fd49` (read-only; nothing run on his account):

- **Job page** (`components/project/photos/ProjectPhotos.tsx`): `usePhotoSource({ onFiles: (fs) => fs[0] && upload(fs[0]), testID: 'photo-add', video: true, accept: 'image/*,video/*' })` — the picker is not asked for several, and only the first file is used. `upload(file)` checks a video is 200 MB or less, posts to `/projects/{id}/photos/upload`, shows "Uploading… n%", reloads, toasts "Photo saved to Process" and, in the office on the web, opens the mark-up editor on the new photo.
- **The same component is the crew's Photos card** (`app/employee/project/[id].tsx` passes `crew`). The crew app is the crew chat's, so the crew's card stays exactly as it is.
- **Quote** (`components/estimate/v2/Photos.tsx`, the Photos pop-up): "📷 Take photo" (`photo-capture`) and "Upload" (`photo-upload`) each use `files[0]` only; no `multiple`. `upload(file)` shrinks, posts to `/estimates/{id}/photos` with the area, line and tag, reloads the quote and toasts "Photo added · Edit to mark it up". There is no progress line and a failed upload is not caught.
- **The shared picker** (`utils/photoPick.tsx`) already takes `multiple` (the Rate pop-up uses it); on a phone its sheet offers Take photo / Record video / Choose from gallery, and only the gallery gets `multiple`. Every picture is shrunk on the device (long side 1,600 px, JPEG 0.82).
- **Product search** (`utils/productSearch.ts`): `productHaystack` joins name, brand, colours, description and the rest; `matchesProduct` splits what was typed into words and checks each with `includes` — exact characters, so "porters" never meets "porter's". The same matcher serves Library › Products (`app/admin/library/products.tsx`), the quote line's product search (`components/estimate/v2/LinePanel.tsx`), the job page's Add paint (`app/admin/project/[id].tsx`) and the task form (`app/admin/library/add-task.tsx`). The item form's "Suitable products" box has its own (`app/admin/library/add-variant.tsx` ~281: `productLabel(p).toLowerCase().includes(q)`). The seed catalogue stores "Porter's Paints" and "Cabot's" (`backend/data/catalogue.json`).
- **Done after sending an invoice** (`components/invoice/v2/InvoiceBuilder.tsx:191`): the send window (`ReviewSend`) takes an `onDone`; the quote passes one that goes to the Estimates list (`components/estimate/v2/Builder.tsx:174`: `onDone={() => { setDlg(null); router.push('/admin/estimates' as any); }}`); the invoice passes none, so Done only closes the window. `InvoiceBuilder` already has `router` (line 28) and its ← goes to `/admin/invoices` (line 174).
- **Why one after another, never together:** the first photo on a new quote creates its folder in the business's storage (`services/job_folder.py` `ensure_tree`, called from `_store` in `routes/estimates_v2.py`); two uploads at the same moment could make that folder twice in Google Drive.

What Josh sees change: the gallery / Upload lets you tick several; while they go, the line reads **"Uploading 3 of 10 · 45%"**; at the end one toast, **"10 photos saved to Process"** (job) or **"10 photos added · Edit one to mark it up"** (quote); if any fail, one line names them with **Try again**. Button words stay as they are. No prototype — the change is a line of words.

---

## The message for Emergent

# Photos — add up to 10 at once; and thirteen small fixes from the parking lots

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One commit per part, fourteen parts. Parts 1–8, 10 and 13 are front end; Parts 9, 10 (one line), 11, 12 and 14 change the server. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`, and the crew's Photos card does not change. No server change beyond Parts 9–12 and 14. No stored row is rewritten — the one exception is Part 14's erase, and it runs on TS_ rows only in this round. `utils/photoPick.tsx` is not changed. Do not run the whole suite.** Round 8 is built before this one — Part 10 touches `components/calendar/CalDrawer.tsx`, which round 8 may have changed: work from the file as round 8 left it. Restart the preview's front end before any on-screen check.

**What is wrong today:** in the office you can add only one photo per go — on a job's Photos and in a quote's Photos pop-up. **After this round you can pick up to 10 at once from the gallery or files.** The camera stays one shot (a phone's camera takes one picture per open).

**The same rules for both parts:**
1. **Up to 10 per pick.** More than 10 picked → the first 10 go, and the toast at the end adds "— the first 10 of 14 went; add the rest next".
2. **One after another, never at the same time** — the first photo of a new quote creates its folder in the business's storage, and two at once could create it twice.
3. **Each one is kept as soon as it lands.** The list refreshes after each, so they appear one by one.
4. **The line while they go:** "Uploading 3 of 10 · 45%" (the percent is the current file, as today's bar). With one file picked the line is today's ("Uploading… 45%").
5. **At the end, one toast**, not one per photo (wording in each part).
6. **If any fail:** the others still go. At the end one line under the buttons: "2 did not upload: IMG_1234.jpg, IMG_1240.jpg" with **Try again** (sends just those again, the same way) and **×** (clears the line). It goes when they all succeed or when × is tapped.
7. **One file picked = today's behaviour exactly** (same toast; on the job page the mark-up editor still opens on it).

## Part 1 — the job page's Photos (`components/project/photos/ProjectPhotos.tsx`)

1. Ask the picker for several in the office only: `multiple: !crew`. In the crew view (`crew` set) nothing changes — one file, today's toast, today's flow.
2. `onFiles` hands every file (up to 10) to a queue that calls today's `upload` for each in turn.
3. **Videos:** at most one video per pick. If a pick has more than one, the first video goes with the photos and the toast at the end adds "— one video at a time; add the others one by one". The 200 MB check per video stays as today.
4. With more than one file: no editor opens; the end toast is "10 photos saved to Process" (the phase as today's single toast; "8 photos and 1 video saved to Process" when a video is in it).

## Part 2 — the quote's Photos pop-up (`components/estimate/v2/Photos.tsx`)

1. The **Upload** input (`photo-upload`) gets `multiple`. **Take photo** (`photo-capture`) stays one shot.
2. The files go one after another through today's `upload` (shrink, area, line, tag as today), each in a try / catch so one failure does not stop the rest.
3. Add the progress line under the buttons, as rule 4 (today the pop-up shows nothing while a photo goes).
4. With more than one file the end toast is "10 photos added · Edit one to mark it up". With one, today's "Photo added · Edit to mark it up".

## Part 3 — product search finds “Porter's” when you type “porters” (`utils/productSearch.ts`, `app/admin/library/add-variant.tsx`)

**What is wrong today:** brands and names are stored with an apostrophe — "Porter's Paints", "Cabot's" — and the search compares exact characters, so "porters" or "cabots" finds nothing.

1. In `productSearch.ts`, before comparing, drop the apostrophes `'`, `’` and `‘` from both the product's text (`productHaystack`) and what was typed (`matchesProduct`). Nothing else changes — same fields, same word-order rule, same lower case.
2. The item form's "Suitable products" box (`add-variant.tsx` ~281) follows the same rule (drop the three apostrophes from `productLabel(p)` and from what was typed).
3. No server change; nothing stored changes.

## Part 4 — after sending an invoice, Done goes to the Invoices list (`components/invoice/v2/InvoiceBuilder.tsx`)

**What is wrong today:** after a quote is sent, Done in the "sent" window goes to the Estimates list; after an invoice is sent, Done only closes the window and leaves you on the invoice.

1. Give the invoice's send window the same kind of `onDone` the quote has (`Builder.tsx:174`): close the window and go to `/admin/invoices`.
2. Nothing else changes — the "sent" window's words, Copy, and closing it with ✕ (`onClose`) stay as today.

## Part 5 — Settings › Crew app: the third sign-in choice, "Ask them first" (`components/settings/pages/CrewAppPage.tsx`)

**Today:** the page offers Flag it and Refuse it only (`Settings.signin.rule` is typed `'flag' | 'block'`, ~line 12; the radios ~92). The server has accepted `ask` since Round D (`services/crew_app_settings.py` `RULES`) and the time clock uses it (`routes/timeclock.py` — a sign-in, and a sign-out, outside the distance answer 409 with the question until confirmed).

1. A third radio, **"Ask them first"**: "Outside the distance the crew member is asked 'Sign in anyway?' and the answer is recorded. Signing out far away is asked the same way." It saves `{ signin: { rule: "ask" } }`; its toast "Outside the distance: they are asked first".
2. Add to Refuse it's sentence: "Signing out is never refused — it is recorded and flagged."
3. The type gains `'ask'`. Nothing else on the page moves.

## Part 6 — Settings › Crew app: "Show planned hours to crew" (`CrewAppPage.tsx`)

**Today:** the server stores `scope.planned_hours` (`crew_app_settings.py`, off by default) and the crew's scope shows "about N h planned" when it is on (`routes/projects.py` `_crew_scope`), but the page has no switch for it.

1. A switch **"Show planned hours to crew"**, off by default, in the section where the crew's job scope is set (or the nearest section about what crew see): "Crew see the hours you planned for each area." It saves `{ scope: { planned_hours: true|false } }`. The `Settings` type gains `scope`.

## Part 7 — Settings › Crew app: the notifications sentence (`CrewAppPage.tsx`, `backend/services/crew_app_settings.py` docstring)

**Today:** the Crew notifications section still says push "arrives with the crew app's next round" (~line 101). Push shipped on 2 Nov.

1. The sentence becomes: "What lands in the crew's Inbox and, for anyone who turned alerts on, on their phone."
2. The docstring in `crew_app_settings.py` that says "Push notifications" says "Crew notifications". Words only.

## Part 8 — Timesheets › a person's drawer: the sign-in and sign-out lines (`components/timesheets/PersonDrawer.tsx`, `components/timesheets/tsUtils.ts`)

**Today:** `locationLine` (~lines 11–19) ignores three fields the server already sends on each session (`services/timesheets.py`): `confirmed`, `sign_out_outside_radius`, `sign_out_distance_from_site_m`. The `Sess` type lacks them.

1. Add the three to `Sess`. Pass the person's first name into `locationLine`.
2. An off-site sign-in that was confirmed reads "Off-site sign-in · {distance} from the job · confirmed by {first name}".
3. A sign-out outside the distance adds the line "Signed out {distance} from the job" (same colour as the off-site line).
4. A sign-in with no position that was confirmed reads "No position · confirmed by {first name}" (instead of "No GPS").
5. Everything else in the line as today.

## Part 9 — Training: the counts leave out removed crew and the owner (`backend/routes/training.py`)

**Today:** the admin summary (~line 136) and `watched_count` (~line 312) read employees with `is_active` not false — which nothing sets — so removed crew and the owner's own bridge row are counted.

1. Both reads add `"deleted": {"$ne": True}, "admin_id": {"$exists": False}` — the same filter `routes/employees.py` uses (~line 373). Nothing else.

## Part 10 — Calendar: a "Show to crew" tick on an event (`components/calendar/CalDrawer.tsx`, one line in `backend/routes/calendar_feed.py`)

**Today:** the server accepts `share_with_crew` on an event (`server.py` ~350 / ~370): a shared event lands on every crew member's Team events, and with nobody invited every crew member gets a notice (~645). Billing and reminder events never reach crew. Nothing in the office sets it, and the calendar feed does not carry the field (`calendar_feed.py` ~83–88), so the drawer cannot show it.

1. In the event drawer's form, next to **Invite crew**, a tick **"Show to crew"**, off by default, saved as `share_with_crew`. Not offered for billing and reminder events.
2. The event's view drawer shows a line "Shared with crew" when it is on.
3. `calendar_feed.py` adds `"share_with_crew": bool(e.get("share_with_crew"))` to the event's fields. Nothing else in the feed.
4. The quick add in a calendar cell stays as today (unshared).

## Part 11 — Birthday notices: each business's own crew only, and switched on (`backend/server.py` `run_birthday_check`)

**Today:** the daily check (09:00, `worker.py` `birthday_reminder_job`) reads `{"status": "active"}` across **every business** and would tell every crew member it found about every birthday, full names, with no `owner_admin_id` on the notice. It sends nothing only because the app never writes `status: "active"`. **One business must never see another's people.** Josh, 14 Dec: **switch it on.**

1. **Who counts as crew** — the filter the crew app's own birthday list uses (`routes/employees.py` ~373): `admin_id` absent, `deleted` not true, `is_active` not false, `flag_type` not `"red"`; a birthday person also needs a `dob`. This replaces `status: "active"`.
2. **Business by business** (`owner_admin_id`): a birthday two days ahead (in that business's time zone, as today) is told only to the crew of the same business, never to the birthday person.
3. **First name only** in the words; today's title and wording otherwise. Each notice carries `owner_admin_id`.
4. **Never twice:** before writing a notice, skip it if one already exists for the same person, the same birthday person and the same `birthday_date` (a restart or a missed run must not double them).
5. No notice to the office (Round 35: birthdays print in the morning brief — unchanged).

## Part 12 — The contract PDF's date: the month with its capital (`backend/routes/contracts.py`, `when()` in `_pdf_bytes`)

**Today:** `when()` lower-cases the whole date: "29 nov 2026, 9:15 am".

1. Lower-case only am / pm: `d.strftime("%-d %b %Y, %-I:%M ") + d.strftime("%p").lower()` → "29 Nov 2026, 9:15 am". PDFs made before stay as they are.

## Part 13 — Contracts: spell-check while writing a template (`components/contracts/TemplateEditor.tsx`)

**Today:** the wording box sets `spellCheck={false}` (~line 52), so the browser's red underline does not show there.

1. `spellCheck` on (true) in the template's wording box. Nothing else.

## Part 14 — The emergency contact: gone from the office, and the stored ones erased (Josh, 4 Dec and 14 Dec)

**Today:** the crew's own box went in the crew chat's Round C16. The office still has it: Add employee (`components/employees/EmpDialogs.tsx` ~53, its starting state ~28), Edit details (`app/admin/employee-detail.tsx` ~89, state ~76) and the employee page's Contact section (`components/employees/detail/FileCard.tsx` ~79). The server stores and returns it (`backend/models/employee.py` ~48, ~73, ~99; `backend/routes/employees.py` ~149 / ~180 the joining finish, ~229 and ~300 the two create paths, ~475 the crew self-edit list).

1. **Office:** remove the box from Add employee and Edit details, and the line from the Contact section. The layouts close up; nothing else moves.
2. **Server:** stop saving and stop returning it — drop it from what create, update, finish and self-edit write, and from what the employee reads return (the read model's required `emergency_contact: str` goes). **Keep accepting it in a request body without error** (an older crew phone may still send it) — it is ignored.
3. **The values already stored are erased** — a one-off clean-up that unsets `emergency_contact` on employee rows. **In this round it runs on TS_ rows only**, to check it. It does not run on any other row: it runs for everyone **on Josh's word after he publishes** — report how it will be run then, and that it is safe to run twice.
4. **Not in this part:** the Crew notice (`backend/content/legal/crew-notice.md` ~13) and the Privacy Policy (`privacy.md` ~20) still list "emergency contact" — legal text, left for Josh (a Crew notice change makes every crew member see it again).

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted,** at 390 × 844 and 1440:
- **Job page (office):** pick 3 photos → "Uploading 1 of 3 … 3 of 3", all three show, one toast, no editor; pick 1 → today's flow (editor opens); pick 12 → 10 go, toast says the first 10 of 12; a pick with 2 videos → the first video goes, toast says one at a time; make one fail in the test browser (block that one request) → the others land, the line names it, Try again sends it, × clears it.
- **Quote Photos pop-up:** the same with Upload, inside an area and for the whole job (the area and line tags are right on each photo); Take photo still takes one.
- **Crew view of the job's Photos** (the TS_ crew member): unchanged — one file per go, today's toast.
- **Folder:** on a new TS_ quote with no photos yet, pick 5 → one folder, not two (read through the TS_ business's own filter).
- **Product search (Part 3), on the TS_ business's own products:** type "porters", "porters eggshell", "Porter’s" (curly apostrophe) and "cabots" in Library › Products, a quote line's product search, the job page's Add paint and the task form → the Porter's / Cabot's rows show; "porter's" still works; "dulux wash" and "ceiling white" give the same rows as before. If the TS_ business has no Porter's or Cabot's product, add one as a TS_ row and remove it after.
- **Done after sending an invoice (Part 4):** on a TS_ draft invoice to a TS_ client at a reserved test address, Review & send → Send → Done lands on the Invoices list; ✕ on the sent window still leaves you on the invoice; a quote's Done still goes to the Estimates list. (Sending goes through the dry-run server only — nothing leaves.)
- **Settings › Crew app (Parts 5–7), on the TS_ business:** pick Ask them first → the settings read back `signin.rule: "ask"`; a TS_ crew sign-in far from the job gets the question, confirming signs in with `confirmed: true`; Flag it and Refuse it still save as before. The planned-hours switch saves and reads back; with it on, the TS_ crew scope shows "about N h planned". The notifications sentence reads as Part 7.
- **Timesheets (Part 8):** with Ask on, a far TS_ sign-in confirmed, a far sign-out, and a confirmed sign-in with no position → the drawer shows the three lines; an ordinary on-site session reads as today.
- **Calendar (Part 10):** a TS_ event with Show to crew ticked and nobody invited → every TS_ crew member sees it and gets a notice; unticked → nobody does; reopening the event shows the tick as saved; the view drawer shows "Shared with crew".
- **Contracts (Part 13):** a misspelt word typed in a TS_ template's wording shows the browser's red underline.
- **Emergency contact (Part 14):** Add employee and Edit details have no Emergency contact box; a TS_ employee's page shows no emergency line; creating and editing a TS_ employee still save; a request that still carries `emergency_contact` is accepted and nothing is stored.
- **768, 1024 and 1440:** the job page and the quote's pop-up before and after, no pick made — the same; the employee page and the two employee pop-ups the same apart from the removed box and line.

**In-process (through the dry-run server, TS_ rows only):** Part 9 — remove a TS_ crew member who had watched a video: they leave the progress list and the video's watched count drops; the owner's own row is never counted. Part 11 — two TS_ businesses, each with current crew and one crew member whose birthday is in two days, plus a removed crew member with a birthday the same day: run the birthday check once — each business's crew get only their own business's notice, first names only, stamped with the business; the removed one is neither told nor told about; nothing reaches the other business; run it again — no second notice. Part 14 — the clean-up on TS_ employee rows only: their `emergency_contact` is gone; run it again — no error; no other row read or written. Part 12 — `_pdf_bytes` on a TS_ contract: the date reads "29 Nov 2026, 9:15 am" style. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add a Draft card: **"Add up to 10 photos at once"** — "On a job's Photos and in a quote's Photos, pick up to 10 from your gallery or files and they upload one after another. The camera still takes one at a time." And these lines on it: "Product search now finds Porter's when you type porters." · "After you send an invoice, Done takes you back to your invoices." · "Settings › Crew app: a third choice for sign-ins far from the job — Ask them first — and a switch to show crew the hours you planned." · "Events can be shown to the whole crew with one tick." · "Crew get a heads-up two days before a workmate's birthday." · "The emergency contact box is gone from Add employee and Edit details." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/photos-up-to-10-and-search-report.md`, with pictures at 390 of the progress line mid-way and the failed line, and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
