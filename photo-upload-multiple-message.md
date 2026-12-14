# Photos — add up to 10 at once on the job page and on the quote; product search finds “Porter's” — DRAFT, not sent

Josh, 13 Dec: "parking lot: fixing the photo upload, i just relaise while uploading photo you can only upload one at the time, we need to be able to upload multipule maybe6 at the times or 10 i go with your recommodation for that", then **"ok send this one after this round"**. Order: round 7 (running) → round 8 → this one, one at a time. His "send" is given; it goes when round 8 is built.

Josh, 13 Dec, later: **"can you also put all the other small itesm in the parking lots into one and send out with the multiplephoto selection thing please."** The parking lot was sorted against the code at `b35fd49` (notes, 13 Dec). Only one other item is small, clear and still open on the office side: **product search ignores the apostrophe** (Josh, 8 Dec: "check if we have the porters product list in the app as I can't find it" — the rows are there as "Porter's Paints"; typing "porters" finds nothing). It is Part 3. Josh was asked about three more (14 Dec 00:05 UTC) and answered: **"Invoice Done → Invoices list" — yes** (Part 4); the Help page's "quote polishing" line — not chosen (the Help page is Adam's); choosing Before / Process / After when adding photos — **"Keep stage deciding"** (no change). The rest are big, the crew chat's, already built, or dropped.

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

# Photos — add up to 10 at once on the job page and on the quote; product search finds “Porter's”

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. Front end only — one commit per part, four parts. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`, and the crew's Photos card does not change. No server change. No stored row is rewritten. `utils/photoPick.tsx` is not changed. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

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

## Checks

**On screen — testing agent, the TS_ business through the dry-run server, the front end restarted,** at 390 × 844 and 1440:
- **Job page (office):** pick 3 photos → "Uploading 1 of 3 … 3 of 3", all three show, one toast, no editor; pick 1 → today's flow (editor opens); pick 12 → 10 go, toast says the first 10 of 12; a pick with 2 videos → the first video goes, toast says one at a time; make one fail in the test browser (block that one request) → the others land, the line names it, Try again sends it, × clears it.
- **Quote Photos pop-up:** the same with Upload, inside an area and for the whole job (the area and line tags are right on each photo); Take photo still takes one.
- **Crew view of the job's Photos** (the TS_ crew member): unchanged — one file per go, today's toast.
- **Folder:** on a new TS_ quote with no photos yet, pick 5 → one folder, not two (read through the TS_ business's own filter).
- **Product search (Part 3), on the TS_ business's own products:** type "porters", "porters eggshell", "Porter’s" (curly apostrophe) and "cabots" in Library › Products, a quote line's product search, the job page's Add paint and the task form → the Porter's / Cabot's rows show; "porter's" still works; "dulux wash" and "ceiling white" give the same rows as before. If the TS_ business has no Porter's or Cabot's product, add one as a TS_ row and remove it after.
- **Done after sending an invoice (Part 4):** on a TS_ draft invoice to a TS_ client at a reserved test address, Review & send → Send → Done lands on the Invoices list; ✕ on the sent window still leaves you on the invoice; a quote's Done still goes to the Estimates list. (Sending goes through the dry-run server only — nothing leaves.)
- **768, 1024 and 1440:** the job page and the quote's pop-up before and after, no pick made — the same.

**In-process:** none needed — no server change. The TypeScript check passes for the files touched. The harness worker runs no job.

## What's new

Add a Draft card: **"Add up to 10 photos at once"** — "On a job's Photos and in a quote's Photos, pick up to 10 from your gallery or files and they upload one after another. The camera still takes one at a time." And two more lines on it: "Product search now finds Porter's when you type porters." and "After you send an invoice, Done takes you back to your invoices." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/photos-up-to-10-and-search-report.md`, with pictures at 390 of the progress line mid-way and the failed line, and the before / after pairs at 1440. Save to GitHub and Publish are Josh's clicks.
