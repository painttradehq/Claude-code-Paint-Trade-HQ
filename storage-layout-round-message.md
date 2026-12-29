# Storage layout round — Project-Portfolios, Employee-Contract-Documentation, Business-Files — drafted 29 Dec, waiting on Josh's "send"

Josh, 29 Dec: "we have a system for the photo in the drive but we dont have one for the contract … i think this folder should be main and inside of it should be one folder called Project-Profalios and other one is employee-Contract-Documetation" · "note that lucy also should be aware of this" · answers: "1. fix the speling. 2. yes. 3. yes. 4. move them." Read at GitHub `main` `e7116b9` (parking lot, "Contracts and job folders in Drive").

---

## The message for Emergent

# Storage layout: three folders inside "Paint Trade HQ", existing folders moved in, and Lucy told where things are

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. Read at **GitHub `main` `e7116b9`**, plus your fixes round if it has landed; build on whatever is current.

**Josh has said yes to the one-off move of existing folders (part 3).**
- It runs in the app, for each business, with that business's own Drive or OneDrive connection, after Josh publishes.
- **You never run it on production yourself**, and never against his business.
- Test it only on TS_ businesses, against an in-process fake of the Drive and OneDrive calls; nothing reaches Google or Microsoft.
- **Nothing under `app/employee/*` or `components/crew/*`.** Never git stash.

## 1. The layout

The same on Google Drive and OneDrive, for every business:

```
Paint Trade HQ
├── Project-Portfolios
│   ├── EST-0031 South Wharf              (one per quote/job: today's job folder)
│   │   ├── Content/Before · Content/Process · Content/After
│   │   ├── Crew reports
│   │   ├── Final project report
│   │   ├── Quotes and invoices
│   │   └── Plans and files               (new: the quote's / job's attachments)
│   └── Client files
│       └── <client name>                 (attachments on a client with no quote or job)
├── Employee-Contract-Documentation
│   └── <crew member's name>
│       └── <document> - <name> - YYYY-MM-DD.pdf
└── Business-Files                        (logo, brand and product pictures; Crew app/ welcome video)
```

- Put the four names in one place (`Project-Portfolios`, `Employee-Contract-Documentation`, `Business-Files`, `Plans and files`) and use them everywhere.
- Spelled exactly as above.
- Nothing about one business is built in.

## 2. Where new files go

| What | Today | From now on |
|---|---|---|
| Job folder (quotes with `folder_v2`) | `Paint Trade HQ/EST-… <suburb>/` (`job_folder.py`, `parent=""`) | `Paint Trade HQ/Project-Portfolios/EST-… <suburb>/`. `folder_path` and the label read "Paint Trade HQ › Project-Portfolios › EST-… <suburb>". Add `Plans and files` to `SUBFOLDERS`. |
| Quote / job attachments (plans, any file) | `Paint Trade HQ/Jobs/<job name>/` (`services/attachments.py:63`) | the quote's or job's `Project-Portfolios/<job folder>/Plans and files/`. A quote without `folder_v2` uses `Project-Portfolios/<EST> <client>/Plans and files/`. |
| Client attachments (no quote or job) | `Jobs/<client name>/` | `Project-Portfolios/Client files/<client name>/` |
| Old quotes' photos (no `folder_v2`) | `Estimates/<EST> <client>/` (`estimates_v2.py:150`) | `Project-Portfolios/<EST> <client>/` |
| Old-builder photo folders (Drive, `organize_estimate_photos`) | `Paint Trade HQ/<First> EST-xxxx/` | `Project-Portfolios/<First> EST-xxxx/` |
| Signed employee contracts (countersign) | `Estimates/Employee contracts/<crew name>/` (`contracts.py:424`, default `parent`) | `Employee-Contract-Documentation/<crew name>/`. Clean the name: `\ / : * ? " < > \| '` become spaces, as `job_folder.folder_name` does. |
| Crew app welcome video | `Estimates/Crew app/` (`crew_app_settings.py:101`) | `Business-Files/Crew app/` |
| Uploads with no folder (brand tiles, product and PDF-settings pictures) | `Estimate Photos/` (Drive) / `Uploads/` (OneDrive) | `Business-Files/` on both. On Drive, `photos_folder_id` keeps that folder's id. |

**Callers and the default:**
- Make every `file_storage.upload` / `upload_to_drive` / OneDrive upload caller say where it writes.
- Change the default `parent="Estimates"` (`file_storage.py:50`, `google_drive.py:253`, `onedrive.py:127`) to `Business-Files`, so nothing new lands in `Estimates` or `Jobs`.
- List every caller and its folder in the report.

**Labels:** the storage lines the app shows say the real place:
- the Photos panel (`Photos.tsx:28`, `estimates_v2.py` `_storage_folder`, which today always says "Estimates › …");
- the attachments label (`attachments.py:106`);
- the contract email and audit words (`contracts.py:448–451`: "saved under Employee-Contract-Documentation in your storage").

The built-in store (no Drive or OneDrive) is unchanged.

## 3. The one-off move of existing folders

**What moves where:**

| Today | Moves to |
|---|---|
| `Paint Trade HQ/EST-… <suburb>/` (job folders at the top) | `Paint Trade HQ/Project-Portfolios/EST-… <suburb>/` |
| files in `Paint Trade HQ/Jobs/…` | each file to its own place in the table above, found by its attachment record (quote, job or client), by file id, not by name |
| `Paint Trade HQ/Estimates/<EST> <client>/` | `Paint Trade HQ/Project-Portfolios/<EST> <client>/` |
| `Paint Trade HQ/<First> EST-xxxx/` (Drive) | `Paint Trade HQ/Project-Portfolios/<First> EST-xxxx/` |
| `Paint Trade HQ/Estimates/Employee contracts/<name>/` | `Paint Trade HQ/Employee-Contract-Documentation/<name>/` |
| `Paint Trade HQ/Estimates/Crew app/` | `Paint Trade HQ/Business-Files/Crew app/` |
| everything in `Estimate Photos/` (Drive) or `Uploads/` (OneDrive) | `Paint Trade HQ/Business-Files/` |

**Rules:**
- **Move, never copy, never delete a file.**
  - On Drive, change the parent; on OneDrive, PATCH `parentReference`. Ids stay the same, so every stored file id, Drive link and `/api/files/onedrive/{id}` link keeps working.
  - Move a whole folder in one call where the table moves a folder.
- **If the target already exists** (a new write got there first), move the contents in. Then remove the old folder only if it is empty.
- **`Estimates`, `Jobs`, `Estimate Photos` and `Uploads`:** remove each only when it is empty after the move; on Drive, move it to the bin.
  - Anything else left in them stays where it is, and that folder stays.
  - Count those leftovers in the report (counts only, no names).
- **Update the stored paths** that point at moved places:
  - `estimates.folder_path`;
  - `estimates.photos_link` (Drive folder links keep their id; refresh OneDrive's web link);
  - `job_folder_files` paths;
  - attachment records' folder and label;
  - contract and employee-document labels.

  Nothing else in any record changes.
- **Only what the app made.** With Drive's `drive.file` scope it can only see its own folders anyway. Never rename or touch a folder the owner made.
- **When and how often:**
  - A business's move runs once, in the background, with a per-business lock. Use your existing Mongo job locks: the first scheduler pass after the deploy (`worker.py`), and also on that business's first storage write, whichever comes first.
  - When it finishes, mark the business's layout as moved, e.g. `storage_layout: 2` on its settings.
  - A business that connects storage after the deploy starts at 2.
  - Running it again moves nothing.
- **If anything fails part-way** (token expired, Drive error): stop that business, leave its layout unmarked, log it (no names, no tokens) and try again on the next pass.
  - New files keep going to the new layout regardless.
  - A business whose token is gone stays unmarked until it reconnects.
- **A way to switch it off without a code change**, an environment flag you name, in case Josh needs to stop it.
- One audit line per business when done ("Storage folders moved into the new layout"), the way other background work logs. **No banner, no notice.**

## 4. Lucy and the connector

- **Real folders in the file tools.** `get_job_files` / `get_quote_files` / `get_client_files` (`connector_tools.py:801–832`) report the real folder: "Paint Trade HQ / Project-Portfolios / <job folder> / Plans and files" (or "Client files / <client>"), and the job's photo folders. Today they say "Paint Trade HQ / Jobs / …", which is already wrong for job folders.
- **A new read-only tool, `get_employee_contracts`** (office only, the business's own crew only), for Lucy and the connector.
  - It lists a crew member's issued contracts: document name, type, status, issued / signed / countersigned dates.
  - It gives where the signed copy is saved: "Paint Trade HQ / Employee-Contract-Documentation / <name>", or "Paint Trade HQ cloud".
  - It gives no file contents and no signature images.
  - Lucy only offers it when her contracts tools are on (`lucy_tools.py` `CONTRACT_TOOLS` and the no-contracts line).
  - Nothing for the crew app.
- **Lucy's instructions** (`ai_routes.py` files line ~70) get one line, in plain words: job files are saved per job under Project-Portfolios, signed employee contracts under Employee-Contract-Documentation by crew member, and logo and product pictures under Business-Files.

## Tests

**Update only the assertions about the old places, and list each line:**
- `test_r100_job_folders.py` (`folder_path`, the label, the `job_folder_files` paths);
- `test_r46_attachments.py:42`;
- `_lucy_l4_inproc.py:124`;
- `test_r78_contracts.py:136–145` (assert the new parent too);
- `test_phase7_drive.py` (the organise parent);
- `test_fixk_drive_root.py` (its call count, if you add root calls).

**New `backend/tests/test_storage_layout.py`**, on TS_ businesses with the in-process fake Drive and OneDrive:
1. **New writes:**
   - a new quote's folder, a photo, a plan on the quote, a plan on a client with no quote, and a countersigned contract (for a crew member with "/" in the name) each land in the new place;
   - a brand picture with no folder lands in `Business-Files`;
   - none of them goes to `Estimates` or `Jobs`.
2. **The move:**
   - a TS_ business seeded in today's layout ends in the new layout;
   - its stored paths are updated and every file id is unchanged;
   - `storage_layout` is 2;
   - a second run moves nothing.
3. **Merge:** a target that already exists gets the contents; the old folder is removed only when empty, and a leftover file keeps its folder.
4. **Failure part-way:** the layout stays unmarked, nothing is lost, and the next pass finishes it.
5. **Isolation:**
   - business A's move never touches business B's folders or records;
   - a business on the built-in store is untouched;
   - the off flag stops the move.
6. **Lucy and connector:**
   - the file tools report the new folders;
   - `get_employee_contracts` returns the business's own crew only, with the saved place;
   - it is refused for another business's employee;
   - it is not offered when Lucy's contracts tools are off.

Run these plus today's Drive, OneDrive, job-folder, attachments, contracts, Lucy and connector test files against the dry-run server, and give the counts. `tsc` must be clean.

## Checks on screen

1440 and 390, TS_ on the dry-run server, with the fake storage:
- the Photos panel's storage line on a new quote and on an old quote;
- a plan uploaded on a quote shows its new place;
- a countersigned contract's place on the employee's page.

Restart the front end first. Remove every row you seeded.

## What's New

One Draft card in the current draft, word for word. Read the draft back before and after: the count goes up by exactly one. Report the id. **Do not publish.**
- **Title:** Tidier storage folders
- **Text:** Your Paint Trade HQ folder in Google Drive or OneDrive now has three folders: Project-Portfolios, with a folder for each job (photos, reports, quotes and invoices, plans); Employee-Contract-Documentation, for signed contracts; and Business-Files, for your logo and product pictures. Existing folders move in by themselves.

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, token, password or admin id** in any reply or file.
- **Commit** only the files this round touches, the tests, and the report: `memory/reports/storage-layout-report.md`.
- **Save to GitHub and Publish are Josh's clicks.** The move happens only after he publishes.
