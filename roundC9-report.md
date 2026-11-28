# Round C9 — verdict (28 Nov 2026 UTC, read from `main` at e009140; the C9 commits are c32184f, bd31813, bb0e3a9, 7d6e34e)

**ACCEPTED. Nothing blocking.** The diff is exactly the brief's rule-1 list: six code files (`components/crew/SignaturePad.tsx` and `tests/test_c9_crew_contract_sign.py` new; `app/employee/contracts.tsx`, `app/employee/project/[id]/quote.tsx`, `routes/contracts.py`, one line of `tests/test_c5_crew_documents.py`). Nothing under `app/admin/*`; `routes/blobs.py` and `PhotoSheet.tsx` untouched; no route, package or env change. The saved brief and prototype match what was sent (29,282 B md5 266136d4…; 248,853 B md5 e41450cd…).

Read by me from the diff:

- **PNG check on sign** (`sign_document`): after the empty check and before the `private_files` insert — prefix, strict base64, PNG magic bytes, 400,000 bytes at most; 400 "Signature must be a drawn PNG image." and nothing written. The typed path is unchanged.
- **The PDF** (`_pdf_bytes`): fifth parameter optional; the drawing sits above the crew member's name in the left cell at the owner signature's size (180 × 60 at most). `_crew_sig` reads the row scoped to the document's own business and returns None for anything odd (the name prints alone). Both callers pass it (`countersign`, `_signed_pdf`).
- **No file ids to a phone**: `my_documents` drops `signature_file_id` and `pdf_file_id`; the admin responses keep them.
- **Sign sheet** (`contracts.tsx`): opens on Draw with the drawing and the error cleared; Draw | Type is the Jobs tab's control copied; the typed name survives a switch, a drawing does not; a close within 400 ms of a stroke is ignored (the mouse-over-the-dim case), Cancel closes at once.
- **Pad** (`SignaturePad.tsx`): web canvas with pointer capture, 2× backing size, PNG out on stroke end; hint, baseline and Clear as specified. `pointerEvents="none"` on the hint `Text` is honoured by react-native-web 0.21.2 (checked in the package source). Native branch built on `react-native-signature-canvas`, **Unverified** as the brief allowed.
- **Quote protection** (`quote.tsx`): the style block once; copy, cut, contextmenu, dragstart and selectstart refused while the screen is focused, also when a select-all started outside the paper; listeners removed on blur; the paper hidden in print. Web only.
- **Tests**: nine, as §5.3 — the four refusals leave the document `sent` and no file row; `crew_b` gets 404. `test_c5::test_02` fixed by the one line (the Round C8 open line is closed).

Checked by running the live code here (`tools/c9_pdf_check.py`, main e009140, WeasyPrint 70 in a scratch folder, no database):

- `_pdf_bytes` with a drawn signature prints the drawing above the name with "Signed (drawn in the crew app)", the time and the IP — `evidence/c9-verdict-signed-drawn-owner-copy.png`.
- The four-argument call still works; a typed document has no picture.
- The admin round's `locked_copy` of that PDF has the same page with the drawing in it and no text in the file — `evidence/c9-verdict-signed-drawn-crew-copy.png`.

## What the admin round after C9 changed in the same files (267fa00 … e009140, not a crew round)

- `routes/contracts.py`, `services/pdf.py`: the crew member's emailed copy and `GET …/my-pdf` are now **pictures of the pages** (`locked_copy`, 150 dpi, about 350 KB a page); the owner's copies keep their text. The drawn signature is part of the picture.
- If the picture copy cannot be made, the crew member gets no attachment and `my-pdf` answers 404 "No signed PDF yet" — the crew screen then shows its existing download-error line.
- `test_c9_crew_contract_sign.py::test_5` now reads the drawing on the owner's copy (the crew copy is all picture); two lines of `test_r78_contracts.py` changed for the same reason.
- That round reported two rule breaches of its own (a bare `pytest --collect-only` that seeded against the preview backend; one over-wide read of two non-TS_ admin records, nothing written). Not a crew matter; the C10 brief now forbids a bare `pytest`.

## Open (none blocking)

1. **The native pad is Unverified.** Needs one pass on a real phone build before crew sign on the phone app.
2. **A small drawing prints small.** The whole pad is scaled into 180 × 60, so a signature drawn across half the pad is about 20 mm wide on paper. Possible later: crop the picture to the ink before sending. Parked.
3. **The contract wording on the crew's own screen is still selectable** (the admin round says so too). The quote is protected, the PDF copy is protected, the on-screen contract text is not. One small crew round if Josh wants it.
4. **The date on the contract PDF prints the month in lower case** ("29 nov 2026, 9:15 am"). Older than C9 (`when()` lower-cases the whole string). Admin chat's file by origin; one line.
5. **The full suite is not green, before or after**: the agent's four chunks show the same order-dependent reds on both sides (and `test_c5::test_13` "Event loop is closed" in mixed runs). C9's own nine pass. Not caused by this round; still worth a round of its own some day.

## Notes

- The screen checks (both sizes) were run by the agent's harness and the testing agent; `test_reports/` is not on GitHub, so those screens and the agent's two PDFs are **not seen by eye here**. The PDF result is confirmed independently above; the sign sheet and the quote protection are accepted from the code.
- Silences 1–9 accepted (the extra `onBegin` on the native pad, the 12 px above the buttons on both tabs, a tap on the selected tab does nothing, the left-edge stroke starting 18 px from the screen edge, the mouse check in the phone-emulated browser).
- The What's new draft card ("Sign with your finger", #47, unpublished) and "TS_ rows left: 0" are the agent's statements; not checkable from GitHub.
- A parked-feedback entry (`FB-eda0ff58`, a TS_ test idea) was added and removed inside the round; the parking lot is unchanged but for one blank line.

---

# The agent's report, verbatim (`memory/reports/roundC9-sign-quote-report.md`)

Round C9 done

# Round C9 — Sign by drawing, the drawing on the signed contract, the crew Quote copy-protected (28 Nov 2026)

Brief `memory/specs/crew/c9-round-message.md` (29,282 bytes, md5 266136d4…), spec `c9-sign-quote-protect-notes.md`, prototype `c1-crew-shell.html` (248,853 bytes, md5 e41450cd…). Code commit `bd31813`.

Screen checks ran on TS_ Alpha only, through a dry-run test server, iPhone user agent with touch, 390 × 844 first, then 360 × 800. The owner's tenant was not signed in to or written.

## Verify (§6) — testing agent `test_reports/iteration_c9.json` (one iteration, both sizes)

| # | Item | 390 × 844 | 360 × 800 |
|---|---|---|---|
| 1 | Sign sheet on Draw: sentence, tabs, pad 150 px, hint, Clear 44 px, no name field; empty confirm line; touch stroke from the pad's left edge inks, sheet did not move, time clock did not open; mouse stroke released over the dim leaves the sheet open with the ink; Clear; Confirm sends `drawn` + PNG; pill Signed, Sign bar gone | agent-tested | agent-tested |
| 2 | Type tab: today's field and preview; empty line; name kept across a switch; signs as `typed` | agent-tested | agent-tested |
| 3 | Signed copies downloaded and rendered: drawing above the name with "Signed (drawn in the crew app)", time, IP; typed shows the name alone; no file ids on the crew list | agent-tested | agent-tested |
| 4 | Quote: `user-select: none`; select-all of the paper yields nothing; copy, cut, contextmenu refused; paper hidden under print; job page still selects and copies | agent-tested | agent-tested |
| 5 | Tests, suite, teardown, `app/admin/*` diff empty, nothing published | see below | |

- **PDFs and page images:** `test_reports/c9_signed_drawn.pdf` / `.png`, `c9_signed_typed.pdf` / `.png`.
- **Screens and results:** `c9_{390,360}_*.jpeg`, `c9_{390,360}.json`, harness `c9_ui.py`.
- **Native pad:** built as §4.1 (`react-native-signature-canvas` required inside the native branch) and **Unverified** — the checks ran on the web. Requiring it did not break the web bundle.

## What changed

- **Backend:** `routes/contracts.py` — the PNG check in `sign_document`, `_pdf_bytes`'s optional fifth parameter and the image in the left cell, new `_crew_sig`, the two callers, the two file ids dropped from `my_documents`. New `tests/test_c9_crew_contract_sign.py`; one assertion in `tests/test_c5_crew_documents.py`.
- **Frontend:** new `components/crew/SignaturePad.tsx`; `app/employee/contracts.tsx` (sheet and `confirmSign`); `app/employee/project/[id]/quote.tsx` (the protection).
- **Env changes:** none. **New routes:** none. **Deleted files:** none. **`app/admin/*` diff:** empty.
- **What's new:** draft #47 has a 16th card, "Sign with your finger". Not published.

## Tests

`pytest --collect-only`: `test_c9_crew_contract_sign.py` 9 collected, 9 pass. Whole tree 1,724 (1,715 before), same 3 collection errors before and after.

`test_r22_contracts.py`, `test_r78_contracts.py`, `test_r87_fix_h.py`: untouched, all green before and after (r78 had no reds in either run). `test_c5_crew_documents.py`: red before, green after.

Full suite, 4 chunks with a 25 s pause:

| | Before | After |
|---|---|---|
| Chunk 1 | 2 failed, 376 passed | 1 failed, 380 passed |
| Chunk 2 | 1 failed, 367 passed, 61 errors | 1 failed, 373 passed, 33 errors |
| Chunk 3 | 21 failed, 366 passed, 1 error | 17 failed, 393 passed, 4 errors |
| Chunk 4 | 26 failed, 411 passed | 23 failed, 416 passed |

New reds after: five in `test_r43_isolation_and_rate_limit.py` and `test_r48_my_hours.py`. Run alone, both files pass 9 of 9 on the pre-change tree and on this one — order noise, not this round. 38 reds gone after, mostly the same kind of noise plus `test_c5::test_02`.

## Housekeeping

TS_ rows left: 0. Nothing sent. No `rm -rf` outside `/tmp`. No suite run interrupted.

## Spec silences (for the owner)

1. **Native pad, `onBegin`:** I added `onBegin` so the hint hides when a stroke starts on the phone; §4.1 does not list it.
2. **Buttons' top margin:** the 12 px above Cancel / Confirm applies on the Type tab too, so that tab's buttons sit 12 px lower than before.
3. **Tapping the tab already selected** does nothing (a drawing is not cleared by tapping Draw again).
4. **Quote "a term":** the TS_ seed quote has no terms block, so that element was not measured; instead all 46 elements inside the paper were checked and none is selectable.
5. **Left-edge stroke** began 1 px inside the pad, 18 px from the screen edge (inside the 24 px swipe strip).
6. **Mouse check** ran in the phone-emulated browser, not a desktop one.
7. **PDF rendering in checks** used PyMuPDF installed under `/tmp` only; nothing was added to the app's requirements.
8. **Signature size on the PDF** is the owner's (180 × 60 at most), so a short stroke prints small.
9. **Not exercised:** a real phone; the re-render path for an unreadable stored copy (code passes the drawing; no test deletes a stored file); rotation mid-signature (not handled, as specified).
10. **Handover to the admin chat:** §10 of the spec, unchanged, including the `GET /api/blobs/{id}` hazard.
