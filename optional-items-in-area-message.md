# Optional items in their area on the client's quote, with their total shown — SENT 20 Dec on Josh's "send all"

Josh, 20 Dec: the client's PDF lists optional items separately from the quoted work, while the builder keeps them in their area ("can we make the client version bit more organised looking like what we have in the estimate builder"), and the optional items' total doesn't show anywhere ("we want to have the total of the cost of the optional items showing"). Checked at `067c48f`; prototype `optional-items-quote.html` (the PDF pictures drawn from the app's own `services/pdf.py`; the proposed change is `prototype-tools/optional-items/render_new.py`). Josh's "send all" came before he answered the prototype's two questions, so the brief takes the prototype as shown: **"Total if all are added" stays**; **Products and colours is left as it is** (not part of this round).

---

## The message for Emergent

# Optional items in their area on the client's quote, with their total shown

**Start this after the What's new card fix is finished and reported.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill. Do not run the whole suite.** One commit for the PDF, one for the online quote.

**Today:** the quote builder shows an optional line inside its area, with an outline **Optional** tag and a grey "+ $x". The client doesn't see it that way. The PDF (`services/pdf.py`) leaves unchosen optional rows out of "What we will do" and prints them in a separate **OPTIONAL EXTRAS** table after Materials (`_optional_extras`). The online quote, the public page and the builder's Client view all use `components/estimate/v2/ClientDoc.tsx`, which does the same with an "Optional extras" list of tick boxes. Neither shows what the optional items add up to: `_totals` prints Subtotal / GST / Total, and `doc.optional_total` is worked out but never shown.

Josh: the client's quote must be laid out like the builder, with each optional item in its own area, and the optional items' total shown.

## Part 1 — the PDF (`services/pdf.py`)

1. In "What we will do" (and in "Materials supplied" for a material row), **each optional row prints in its own area, in the builder's order**, the same as a quoted row. It doesn't go in a separate table.
2. **An optional row the client hasn't chosen:**
   - The description gets a small outline tag **OPTIONAL** after the name (about 7.5 px, uppercase, 1 px border `#D8D3C7`, muted text).
   - Its rate and amount are in the muted colour, and the amount reads **"+ $248.40"**.
   - It isn't counted in any money figure.
3. **An optional row the client has chosen** prints as a normal row with the tag **OPTIONAL · ADDED** in the accent colour.
4. **`_optional_extras` and its "OPTIONAL EXTRAS" table go.** When there's at least one unchosen optional row, one line goes under the work tables in the muted 9.5 px style: **"Items marked OPTIONAL are not included in the total. Tick any you would like on the online quote, or tell us when you accept."**
5. **In `_totals`, under the Total bar,** while the quote isn't accepted and has unchosen optional rows, add a box with a 1 px dashed `PAPER_RULE` border and 8 px corners. It has two rows in the existing `.row` style:
   - **"Optional items, not included · 3 items (excl. GST)"** with **"+ $1,208.40"**. Leave out "(excl. GST)" when the business prices GST-inclusive.
   - A smaller row, like `.row.incl`: **"Total if all are added (incl. GST)"** with the figure. Work it out with the same sums as the quote total, with every optional row in. Use `compute_estimate` on a copy with every option chosen, so the discount and GST follow the quote's own rules. Don't write your own sums.
6. On an accepted quote: unchosen optional rows still print in their area (grey, "+ $"), and the box under the total doesn't print.

The exact look is in Josh's prototype, which was made from this file. Copy the CSS from it: `.opt`, `.opt.added`, `tr.optrow td.r`, `.optnote`, `.totals .optsum`. Nothing else on the PDF changes.

## Part 2 — the online quote (`ClientDoc.tsx`, so the public page and the builder's Client view both get it)

1. **Optional rows sit in their area in "What we will do"**, in the builder's order.
   - An unchosen one has its tick box (`extra-{id}`) at the left of the name and an outline **Optional** tag (the builder's `Tag tone="outline"` look). Its rate and amount are in `C.textMuted`, and the amount reads **"+ $x"**.
   - A ticked one gets **Optional · added** (accent tone) and its amount in the normal colour, and it counts.
   - On a closed or accepted quote there's no tick box. The tags stay.
2. **The "Optional extras" section goes, and so does the "Chosen extras are shown above… / Remove …" line** (unticking does that now). When there's at least one unchosen optional row, the small note under the table reads **"Items marked Optional are not included in the total. Tick any you would like and they are added to your quote before you accept."** On a non-selectable view, use the PDF's sentence.
3. **"What we will do"'s figure on the right counts only rows in the price**, as today.
4. **Under the totals,** while the quote is open and some optional rows aren't ticked, add a box with a 1 px dashed `C.borderStrong` border and 9 px corners:
   - **"Optional items, not included · n items (excl. GST)"** with **"+ $x"**. This is `optional_total`.
   - A smaller line in `C.textSecondary`: **"Total if all are added (incl. GST)"** with `recomputeDoc(doc, every optional id).total`.

   The box goes when nothing is left unticked.
5. The public page's bottom bar is unchanged.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** No CSS keyed on data-testid, no `!important`, no `:has()`. The layout on a phone stays inside the components, as today.

**In-process, through the dry-run server, TS_ only:** use a TS_ quote with 3 areas and one optional line in each (like the prototype's), with GST on top.
- The PDF HTML has no "OPTIONAL EXTRAS", has each optional row under its own area heading, and shows the box. Its "+ $" sum equals the sum of the optional rows. "Total if all are added" equals `compute_estimate` with every option chosen.
- With one option chosen: that row reads ADDED and counts, and the box shows the other two.
- Accepted: no box.
- Update any existing test that looks for "OPTIONAL EXTRAS" or the "Optional extras" list, and name each one in the report.

**On screen, TS_ business only:** the public page at 1440 and 390, and the builder's Client view at 1440.
- Tick one optional item: it stays in its area, reads Optional · added, and the totals, the box and the bottom bar update.
- Untick it: it goes back.
- Take "before" pictures from a separate checkout (git worktree), never git stash.
- Pages other than the quote PDF, the public quote page and the Client view must not change by a pixel.

## What's new

Draft line (do not publish): **"Quotes: optional items now sit in their own area on the client's quote, and the total shows what they add up to."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/optional-items-report.md`. Save to GitHub and Publish are Josh's clicks.
