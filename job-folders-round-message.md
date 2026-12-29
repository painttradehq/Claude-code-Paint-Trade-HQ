# Job folders round — made with the quote, Josh's name rule, one only, link straight away, existing folders renamed — drafted 29 Dec, waiting on Josh's "send"

Parking lot 39 (B-171, Josh's rule of 20 Dec), 40 (B-170), 41 (connector upload). Josh, 29 Dec: "yes write it up and rename them". Read at GitHub `main` `760f947` (storage layout round on top of the fixes round).

---

## The message for Emergent

# Job folders: made with the quote, named "EST-0066 Sophie Ivanhoe East", one per quote, link straight away, existing folders renamed; two connector items

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. Read at **GitHub `main` `760f947`** (your storage layout round).

**Josh has said yes to renaming existing quote folders (part 5).** It runs in the app after he publishes, the same way as the storage move:
- per business, with its own Drive or OneDrive connection;
- **never run by you on production**, never against his business;
- tested only on TS_ businesses with `tests/fake_cloud.py`.

**Nothing under `app/employee/*` or `components/crew/*`.** Never git stash.

## 1. The name

`folder_name` (`services/job_folder.py`) becomes Josh's rule: **"EST-0066 Sophie Ivanhoe East"**.
- **The parts, in order:** the quote number, the client's first name (the first word of `clientName`), and the job's suburb (`presentation_pages.site_of(est)[1]`, the same suburb the rest of the app uses).
- **A missing part is left out:** "EST-0066 Sophie", "EST-0066 Ivanhoe East", or just "EST-0066".
- **Characters:** `\ / : * ? " < > | '` become spaces, as today.
- **Scope:** this applies to every quote with the folder tree (`folder_v2`), and to the built-in store's logical path too.

## 2. Made the moment a quote is made

- **Every path that creates a quote makes its folder tree** (`ensure_tree`) right after the quote is saved:
  - New estimate / `from-chooser` (`estimates_v2.py` ~385);
  - `POST /estimates` (`estimates.py` ~212);
  - Duplicate (`estimates_v2.py` ~371; the copy gets its own new folder, no files copied);
  - the connector's `create_quote` / `duplicate_quote`;
  - Lucy's create and duplicate;
  - any other insert you find, all listed in the report.
- **Run it in the background.** Making a quote never waits on Drive or OneDrive, and never fails because they fail; a failed tree is made on the next save or first photo, as today.
- **A tree quote that has no folder yet** (made before this round) gets one on its next save.

## 3. One folder per quote, and it follows the quote's name

- **Stop the doubles.** Hold a per-quote lock while making the tree (your Mongo job locks, e.g. `job_folder:<estimate id>`), so two uploads at once can't make two folders (EST-0064 had two). Store the folder's id when it is made (`folder_id`; Drive file id or OneDrive item id) and use it from then on.
- **`folder_path` is the truth once set.** `root_path(est)` returns the stored `folder_path` when there is one, and only works it out from the quote for a new folder.
- **Rename when the name changes.** When a save changes the client's first name or the job suburb, so the name from part 1 no longer matches, **rename the same folder** by its id:
  - one call, no new folder;
  - then update `folder_path`, the `job_folder_files` paths and, on OneDrive, the web link.
  - Typical case: a quote made before its client is picked starts as "EST-0066" and becomes "EST-0066 Sophie Ivanhoe East".
- **If another folder of the app's already has the new name:**
  - Same quote number (a leftover double): move its contents in and bin the empty double.
  - Different quote number: add the next free " (2)" and log it.

## 4. The link straight away

- **Fill `photos_link`** (the drawer's "Photos link" tile) with the folder's link as soon as the tree exists. Today that only happens on the first photo, the send, or the job.
- **Don't overwrite the owner's own link.** Later tree calls (job made, document filed) leave `photos_link` alone when the owner has put in their own link or removed it. Only an empty link, or one still pointing at this folder, is (re)filled.
  - Track "the owner set this" with a flag; don't guess from the address.
- **The connector and Lucy:**
  - `get_estimates` (one quote and the list) gives the folder: `folder` = "Paint Trade HQ / Project-Portfolios / EST-0066 Sophie Ivanhoe East" and `folder_link`.
  - `update_quote` can set or clear the owner's own Photos link, with the same rules as the drawer.

## 5. The one-off rename of existing folders

**What gets renamed:** every quote folder the app made under `Project-Portfolios` goes to its name from part 1, using the same machinery as the storage move:
- the worker pass plus a first-write trigger;
- a per-business lock;
- marked when done (e.g. `storage_layout: 3`), so it runs once;
- an off switch: reuse `STORAGE_LAYOUT_MOVE_OFF`, or name a new flag.

**Which folders:**
- **Tree quotes** (`folder_path` / `folder_id`): rename by id.
- **Older quotes' folders** (`<EST> <client full name>`) and Drive's old `<First> EST-xxxx` folders, both now under `Project-Portfolios`: rename to the same pattern.
- **Two or more folders that end up for the same quote** (the EST-0064 pair, or an old folder next to a tree folder): move all contents into one, keeping the tree folder if there is one, and bin the empty rest.

**Rules, as for the move:**
- Rename and move only, never copy, never delete a file; ids stay the same.
- Only folders the app made.
- Update `folder_path`, `job_folder_files`, OneDrive web links, and the Drive id of any stored folder.
- A failure stops that business, leaves it unmarked, and the next pass finishes it.
- A business still on layout 1 (not yet moved) gets the move first, then the rename.
- One server-log line per business ("Quote folders renamed · n renamed · n merged"). **No banner, no notice.**

## 6. Two connector items

- **B-170:** `get_estimates` (`connector_tools.py` ~161) reports `sqm: null` for areas saved with width and length, because it reads a stored `sqm` the connector never writes. Report the size the builder uses (width × length where `sqm` isn't stored).
- **Upload a file to a quote (parking lot 41):** a new connector write tool, `upload_quote_file`. It takes:
  - quote id;
  - file name;
  - file content (base64);
  - optional `crew_can_see`, default off.

  Behaviour:
  - **Same rules as the builder's Add file:** PDF, images and Word only, 15 MB each.
  - **Where it's saved:** the quote's `Project-Portfolios/<folder>/Plans and files`, logged and listed like any attachment.
  - **Scope:** the business's own quotes only; refused on an archived quote; one audit row.
  - **Lucy:** not offered to Lucy this round (connector only).

## Tests

**Update only the assertions about the old name, and list each line** (`test_r100_job_folders.py` `folder_name` cases, any `folder_path` / label lines).

**New `backend/tests/test_job_folders_named.py`**, TS_ businesses, `fake_cloud.py`, Drive and OneDrive:
1. **The name:**
   - "EST-0066 Sophie Ivanhoe East";
   - no client → "EST-0066 Ivanhoe East";
   - no address → "EST-0066 Sophie";
   - neither → "EST-0066";
   - characters cleaned.
2. **Made with the quote:** a quote made from the chooser, from `POST /estimates`, by Duplicate and by the connector's `create_quote` has its tree and `photos_link` at once. With the fake cloud failing, the quote is still made.
3. **One only:** two photo uploads at the same moment on a new quote leave one folder.
4. **Rename:**
   - picking the client and address renames "EST-0066" to "EST-0066 Sophie Ivanhoe East";
   - it is the same folder id, with no second folder, and the paths are updated;
   - a clash with a double merges it.
5. **The owner's link:** an owner-set Photos link survives the job being made and a document being filed; a removed link stays removed.
6. **The one-off rename:**
   - a TS_ business seeded with old names, an old-style folder and a double ends with one correctly named folder per quote;
   - file ids are unchanged and stored paths updated;
   - a second pass does nothing;
   - a failure part-way finishes on the next pass;
   - business B is untouched;
   - the built-in store is untouched;
   - the off flag works.
7. **Connector:**
   - `get_estimates` gives `folder` / `folder_link` and a real `sqm` for a width × length area;
   - `upload_quote_file` lands in Plans and files;
   - it refuses another business's quote, a wrong file type and an oversize file.

Run these plus today's job-folder, storage-layout, attachments, estimates, duplicate and connector test files against the dry-run server, and give the counts. `tsc` must be clean.

## Checks on screen

1440 and 390, TS_ on the dry-run server with the fake storage. Restart the front end first.
- A new estimate's drawer shows "Photos link" at once.
- After picking the client and address, the Photos panel's storage line reads "… › Project-Portfolios › EST-#### <First> <Suburb>".
- An owner-set link stays after the job is made.

Remove every row you seeded.

## What's New

**No card this round**, as with the storage round. Don't write to the What's New draft.

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, token, password or admin id** in any reply or file.
- **Commit** only the files this round touches, the tests, and the report: `memory/reports/job-folders-report.md`.
- **Save to GitHub and Publish are Josh's clicks.** The rename happens only after he publishes.
