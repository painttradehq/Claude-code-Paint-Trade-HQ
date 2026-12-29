# Variations round — own section in the builder, a tidy total, one amount on the Estimates list — SENT 29 Dec 12:03 UTC on Josh's "show prices exc GST and send it to emergent"

Parking lot 2, 3, 4. Preview `variations-preview.html` (the app's own builder and Estimates list). Files `variations-round/` (4 app files + `SHA256.txt`), base GitHub `main` `2398d15`. Made by `prototype-tools/estimates-list/make_variations_final.py`; checked with the final files in place (builder draws, panel opens, no area "+ $x", list one amount, 1440 / 390, no errors).

---

## The message for Emergent

# Variations: their own section in the quote builder, a tidy total on an accepted quote, one amount on the Estimates list

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. He went through a preview drawn from the app's own builder and Estimates list at **GitHub `main` `2398d15`**, and chose this. Front end only; **no backend change**.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **Never git stash.**

## Step 0 — the files Josh is adding to this chat

This is the brief for the preview and pictures Josh has just added. He is now uploading five more files:
- the four app files below;
- `SHA256.txt`.

`variations-preview.html` (already here) is the look; it has Today / New switches.

**If the four app files aren't in this chat, stop and say so.** Don't rebuild them from this brief.

## Part 1 — put the four files in place, exactly

| File uploaded | Goes to | Today's sha256 (must match before you copy) | sha256 after |
|---|---|---|---|
| `Builder.tsx` | `frontend/components/estimate/v2/Builder.tsx` | `bbba8cf33dda671b8422776336ccd710fea834ba707d9932806656c8e6227ffb` | `f17aeca4a2bc16c7a4edba48966da443da715a8b8087478647f6908341ac92da` |
| `Variations.tsx` | `frontend/components/estimate/v2/Variations.tsx` | `84c90496ea016d52fe2d4e625165aa2a621447a5c3f007182f245da53ec141fa` | `cdedbf72f4db65875d6b46e389ac2861f850b6e5ac4a3003b12990e3ac7ad489` |
| `QuoteDetails.tsx` | `frontend/components/estimate/v2/QuoteDetails.tsx` | `2d64d9e395e798d8d44e1f0ea92c79a94ab46c1129acfb5347a7d811d0dffc86` | `abd431b75e91b4dcfbcab1f911a54a73be5a226a0f7dc0ecbcf6a55846008bbe` |
| `estimates.tsx` | `frontend/app/admin/estimates.tsx` | `f1b41d6db66889f6c910e34258644b8c75e02d89848d5dd14dcd49a4d7cb5338` | `59220b8c4f861404f445b02a7013f1a8489ae0c237dc20871fb7c92b4958a268` |

1. **Check before copying.** Check all four "today" sums first. **If any file in `/app` differs, stop, copy nothing, and tell me which.**
2. **Copy, then check.** Copy all four and check the "after" sums. `tsc` must be clean.

## What the files change

**Quote builder** (`Builder.tsx`, `Variations.tsx`). The paper reads top to bottom:
1. the quoted areas;
2. **Variations**, only when the accepted quote has approved variations;
3. **Paint for this quote**;
4. **Quote total**;
5. Terms.

Paint now comes before the total, on every quote.

- **Inside the areas:** approved variations no longer show as rows, and there's no "+ $x variations" next to an area's total.
- **The new Variations section** (`VariationsSection`, `data-testid="eb-variations"`):
  - The heading has "Approved by the client after the quote was accepted" under it, and the variations' total **before GST** on the right (`eb-variations-total`).
  - One row per variation (`variation-row-{id}`): its title; the area, approval date and number of lines under it (`variation-sub-{id}`); and "+ price" before GST (`variation-amount-{id}`).
  - A click opens the existing right-hand `VariationPanel` with its lines, unchanged.
- **Removed from `Variations.tsx`**, because nothing else uses them: `AreaPlus`, `VariationRows`, `WholeJobVariations` (the "Whole job" block, `area-job-variations`), `TotalNowRows`, `variationsOf`, `VTag`, `COLS`.

**Quote total** (`QuoteDetails.tsx`), on an accepted quote with approved variations:
- **The big figure** is the **Total now**, with a small "TOTAL NOW" label over it.
- **The rows:** Quote as accepted (`eb-total-row`) · Approved variations · n (`eb-variations-row`) · **Total now** (`eb-total-now`) · "Includes GST 10%", which is the quote's GST plus the variations' GST (`eb-gst-incl`).
- **The sub-line** no longer says "· n approved variations since".
- **Quotes without variations** show the total as today.

**On any accepted quote**, "Add a discount for the client" no longer shows. A discount already on the quote still shows.

**Estimates list** (`estimates.tsx`):
- An accepted quote's amount includes its approved variations (quote + `variations.amount`), on desktop and phone.
- The separate "+ $x" and "n variations" lines go (`estimate-variations-*`).
- Sorting by amount follows the same figure.
- The drawer that opens from the list is unchanged.

## Tests and checks

**Tests:**
- No backend test should change.
- Update **only** front-end assertions about the items removed or changed:
  - `area-job-variations`;
  - `area-plus-*`;
  - the variation rows' old line rows;
  - `eb-variations-gst`;
  - `eb-total` reading the total now on an accepted quote with variations;
  - the discount link on accepted quotes;
  - `estimate-variations-*`;
  - the list amount.
- List each changed line in the report.

**Checks on screen.** Restart the front end first; use one dev server, TS_ on the dry-run server, at **1440 and 390**. Use an accepted TS_ quote with two approved variations: one naming an area the quote has, one naming an area it doesn't (made through the job's variation flow).
- The areas show no variation rows and no "+ $x".
- The Variations section comes after the areas, then Paint, then the total.
- A row opens the panel with its lines.
- The big figure and the four total rows read right.
- No "Add a discount" link on the accepted quote.
- A draft quote's total and order read as before, except that Paint now comes before the total.
- On the Estimates list, the quote shows one amount with the variations in it, and no separate line.
- Nothing past the edge.

Remove every row you seeded.

## What's New

**No card this round.** Don't write to the What's New draft.

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit:** only the four files, any test lines changed, and the report: `memory/reports/variations-report.md`, with pictures in `memory/reports/variations/`.
- **Save to GitHub and Publish are Josh's clicks.**
