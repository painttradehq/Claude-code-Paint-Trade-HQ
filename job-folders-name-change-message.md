# Job folders — name change: number + client's full name + Interior / Exterior / Full Repaint — SENT 29 Dec 10:42 UTC on Josh's answers

Josh, 29 Dec: "need to change the content saving again. the saved project has to be divided between interior and exterior too. so i sajjest naming it by the estimate number, the client name and the interior or exterior". Answers: in the name only (no separate folders) · full name · a full repaint says "Full Repaint" · "Yes, send now". On top of Emergent's job folders round `16c3e434` (not yet saved to GitHub).

---

## The message for Emergent

# Job folders round — change the name: quote number + client's full name + Interior / Exterior / Full Repaint

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word: he has changed the folder name. Build it on top of your `16c3e434` (not yet saved to GitHub). Everything else in the job folders round stays as it is.

## The new name

`folder_name` becomes: **quote number + client's full name + the job type**. Examples:
- "EST-0066 Sophie Smith Interior"
- "EST-0067 Mark Evans Exterior"
- "EST-0068 Jo Rossi Full Repaint"

**The parts:**
- **Client's full name:** `clientName` as written, trimmed.
- **The job type**, from `estimate_type`:

  | `estimate_type` contains | The name says |
  |---|---|
  | "Interior" | `Interior` |
  | "Exterior" | `Exterior` |
  | "Full Repaint" | `Full Repaint` |
  | anything else, or blank | the type is left out |

  "Residential" and "Commercial" are not in the name.
- **The suburb is no longer in the name.**

**As before:**
- A missing part is left out: "EST-0066 Interior", "EST-0066 Sophie Smith", "EST-0066".
- `\ / : * ? " < > | '` become spaces.
- It applies to Drive, OneDrive and the built-in store's logical path.
- It stays directly inside `Project-Portfolios`, with no Interior/Exterior folders.

**Rename trigger:** a save that changes the client's name or the quote's type now renames the folder, by its id as you built it. The suburb no longer triggers a rename.

**The one-off rename** after Publish uses this name.

## One rule to tighten

In the one-off rename, treat a folder under `Project-Portfolios` as a quote's folder only when **the app made it**: its id is stored on the quote (`folder_id`, or the Drive id in `photos_link`), or its name is one the app used for that quote (today's or an older pattern).
- Don't treat a folder as the quote's just because its name starts with the quote number. On OneDrive the app can see folders the owner made by hand, and those must never be merged.

## Tests

**Change the name cases in `test_job_folders_named.py`** (and the matching lines in `test_r100_job_folders.py`) to:
- "EST-0066 Sophie Smith Interior";
- Commercial Exterior → "EST-0066 Sophie Smith Exterior";
- Residential Full Repaint → "… Full Repaint";
- no client → "EST-0066 Interior";
- no type → "EST-0066 Sophie Smith";
- neither → "EST-0066";
- characters cleaned.

**Rename tests:**
- Picking the client renames "EST-0066 Interior" to "EST-0066 Sophie Smith Interior".
- Changing the type from Interior to Full Repaint renames it again: same folder id, paths updated.
- Changing only the address does not rename.

**New test for the tightened rule:**
- On the OneDrive fake, a hand-made folder "EST-0066 my notes" under `Project-Portfolios`, not made by the app, is left alone by the one-off rename.

Run the same batches as before and give the counts. `tsc` must be clean.

## Checks on screen

1440 and 390. After picking the client on an Interior quote, the Photos panel's storage line reads "… › Project-Portfolios › EST-#### <Client full name> Interior".

## Report and rules

- **Report:** update `memory/reports/job-folders-report.md` (name, triggers, the tightened rule, changed test lines).
- **What's New:** no card.
- **Commit:** only the files this change touches. Save to GitHub and Publish are Josh's.
- **No key, token, password or admin id** in any reply or file.
