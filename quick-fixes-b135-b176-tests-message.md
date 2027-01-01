# Quick fixes — B-135, B-176, the two unreliable tests — SENT 1 Jan 2027 on Josh's "Quick fixes: ( lets do these)"

Parking lot 8 (B-135), 50 (B-176), 36 (part: the two tests). Josh's answer to Emergent's 26 Dec connector question (parking lot 48): "i dont see why so no". Read at GitHub `main` `f377e43`.

---

## The message for Emergent

# Quick fixes: B-135 (an older copy of a quote saved over a newer change), B-176 ("2 coats" on lines that aren't paint work), and the two tests that fail at random

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word ("lets do these"). Read at **GitHub `main` `f377e43`** (your variations round + the Save).

**Josh's answer to your 26 Dec question** (block team admins from the connector when Lucy is switched off?): **no.** He doesn't see why, so leave it as it is. Nothing to build.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backfill:** no stored quote is rewritten.
- **Never git stash.**

## 1. B-135 — an older copy of a quote can be saved over a newer change

**What happened** (Josh, 11 Dec, EST-0058):
1. He changed a line's paint product in the builder and saved.
2. A minute later, the crew notes were saved through the connector while the builder page was still open.
3. After a reload, the line was back on the old product.

**What the code shows** (I read it on 11 Dec; nothing there has changed since):
- **The builder sends its whole copy on every save** (`putBody` in `estModel.ts`): areas, lines, crew notes, everything. The server has nothing to compare it with, so the last save wins. A page holding a copy from before someone else's change puts the old values back when anything on it is touched.
- **The connector's `update_quote` replaces the whole line list when it is sent `lines`.** If those lines were read earlier, it writes the old ones back.

**The fix:**
1. **The builder sends only the fields it changed.**
   - Keep the copy as last loaded or saved, and send only the top-level fields that differ from it, plus `base_updated_at`: the `updatedAt` of that copy.
   - Move the base forward from each save's answer, so the page's own saves never clash with each other.
   - **The server must write only the fields it was sent.** Today the `Estimate` model's defaults would clobber a partial save; see the comment in `w_update_quote` about `items` / `totalPrice` / `totalTime`. Totals are still worked out from the stored and incoming quote together, as today.
2. **The server refuses a stale whole-list save.** When a save carries `base_updated_at` and the stored quote is newer:
   - **If the save carries `lines` or `areas`**, refuse it with **409** `{code: "stale"}`.
   - **Any other fields** save as sent. Only changed fields come, so they can't wipe anything else.
   - **When the builder gets the 409**, it loads the latest copy and shows its usual toast: "This quote was changed somewhere else, so it has been reloaded. Make your last change again."
   - **No banner.**
3. **The connector can guard too.**
   - `get_estimates` gives `updated_at` for each quote.
   - `update_quote` takes an optional `updated_at`. When it is given and the quote has changed since, the save is refused: "This quote changed after you read it — read it again and resend your change."
   - **Without `updated_at`**, the save works as today.
   - Add one line to the tool's description: when sending `lines`, pass the `updated_at` you read.
   - Lucy's quote saves go through the same code, so they get the same guard.

**Tests**, new `backend/tests/test_b135_stale_quote.py` (TS_ only):
- **Only the changed fields are written:** a builder-style save of only `crew_notes` leaves the lines, areas and products exactly as stored, and the totals unchanged.
- **Josh's steps:**
  1. Page copy A is loaded.
  2. The connector saves crew notes.
  3. Page A saves a line's product change → 409 stale.
  4. After a reload, the same change saves.
  5. The crew notes are kept.
- **A stale save of only crew notes** goes through and touches no line.
- **Two saves in a row from the same page,** with the base moved forward, give no 409.
- **The connector's `update_quote`:**
  - stale `updated_at` with `lines` → refused;
  - fresh `updated_at` → saved;
  - no `updated_at` → as today.

**On screen** (1440 and 390):
1. Open the same TS_ quote in two tabs.
2. In tab 1, change a line's product; it saves.
3. In tab 2, the older copy, change a line.

Tab 2 should show the toast and reload with tab 1's product, and tab 1's change should still be there after a reload.

## 2. B-176 — "2 coats" printed on lines that aren't paint work

**What happened:** EST-0073's hourly labour line "Plaster repairs › General · Labour – hourly" reads "2 coats · All plaster repairs…".

**Why:** two summaries add a coat count to every Library line, whatever it is priced by:
- the builder's line summary (`estModel.ts` `lineMeta`, `l.coats || 2`);
- the client's rows and PDF (`services/estimate_lines.py` `_sub_for`).

**The fix:** in both, show the coat count only when:
- the line is priced by area or length (unit `m2` or `lineal`); **or**
- it carries a paint product.

Prep and primer words stay as today. Pricing is untouched: hourly items keep their rate on every coat slot, and the connector's `coats: 2` default stays.

**Tests:**
- An hourly Library line: no "coat" in the builder summary, the client rows or the PDF text.
- An m² line and a lineal line: "2 coats" as today.
- An hourly line with a paint product: the coats show.

## 3. The two tests that fail at random

In your last rounds these two failed now and then and passed when run again:
- **`test_iteration_65_pdf_attachment.py::test_pdf_attachment_helper_emits_valid_base64`:** it fails inside a long batch and passes alone. You read it as an event-loop clash.
- **`test_iteration_62_estimate_drawer.py::test_status_patch_pushes_event`:** it fails when it is the first file after a fresh seed, because it picks the seeded accepted quote.

**The fix:** make each test stand on its own.
- The PDF one gets its own event loop and database client, or shares the suite's one properly; no state leaks between files.
- The drawer one makes its own TS_ draft quote through the dry-run server, uses that, and removes it at the end, instead of picking whatever quote is first in the list.
- Change only those two tests, and the smallest helper they need.

**Show they're steady:** run each file alone, as the first file after a fresh seed, and inside the long batch you used last round, **three times each**. Give the counts.

## Checks

- Run the new test files, the quote-save / quote-lock / connector / PDF / estimate files you used in the last rounds, and the two fixed tests, against the dry-run server, and give the counts.
- `tsc` must be clean.
- Restart the front end before the screen checks. Remove every row you seeded.

## What's New

**No card.** These are fixes. Don't write to the What's New draft.

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit:** only the files these fixes touch, the tests, and the report: `memory/reports/quick-fixes-b135-b176-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**
