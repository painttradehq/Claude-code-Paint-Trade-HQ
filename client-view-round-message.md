# Client view round (estimate + invoice) — SENT 28 Dec ~09:10 UTC on Josh's "send it to emergent"

Josh, 28 Dec: "alright give me both final files for estimation and the invoice and send it to emergent and lets work on the presentation". Prototype: `client-view-top.html` (New / Today; Estimate and Invoice tabs). Final files: `client-view-round/ClientDoc.tsx` (c13fceae…), `client-view-round/InvoiceDoc.tsx` (67f30510…). Checked at GitHub `main` `2fdd17f`.

---

## The message for Emergent

# Client view round — the estimate and the invoice the client sees, online and in the PDF

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word ("give me both final files for estimation and the invoice and send it to emergent"). It is not an answer to your "next action items".
- **Nothing under `app/employee/*` or `components/crew/*`** (the crew's quote screen keeps its words).
- **No stored row is rewritten (no backfill).** No setting is changed for any business.
- **Do not run the whole suite.** Only the tests named below.
- **Never git stash.**
- **The app is used by other businesses too.** Everything comes from each business's own set-up; nothing of Josh's goes into code.

**Checked at GitHub `main` `2fdd17f`.** Josh went through the client view with me, section by section, on a prototype built from the app's own `ClientDoc.tsx` / `InvoiceDoc.tsx`. The exact edits are in the script at the end of this message.

## Part 1 — the two client documents (online): one script, exact result

1. Save the script at the end of this message as **`/app/apply_client_view_round.py`** (sha256 **`944834ee1379c4259a37f65eb6976bb336f628a2bd83f1b94e51e2b85f176fcf`**).
2. Run it from `/app`: `python3 apply_client_view_round.py`. It edits `frontend/components/estimate/v2/ClientDoc.tsx` (File A) and `frontend/components/invoice/v2/InvoiceDoc.tsx` (File B) from today's `main`.
   - Each edit must match exactly.
   - It writes **only** if both files end with these sums: ClientDoc **`c13fceaeb8d7bc99f4faaded873b17a67b2f55fc0482e43f338402465ca03fe5`**, InvoiceDoc **`67f30510c770b367c3ef6ce195b0b460e8c3abf1ef38501ad3b8e0253d9b830b`**.
   - **If it prints STOP, change nothing and tell me the STOP line.**
3. Delete the script afterwards. Don't commit it.
4. Both files keep every export, prop and `data-testid` they have today, except `doc-optional-note`, which is gone with its line.

**What the script changes in File A (the estimate):**
- **Words on the client's document:** "ESTIMATE" / "REVISED ESTIMATE", "Estimate #", "Estimate as accepted" (approved variations), and the default closing line **"Thank you for the opportunity to provide this estimate."** (a business's own closing line still wins). The section heading **"What we will do" becomes "Scope of work"**, with **no amount beside it**.
- **The top** (header, About us, Prepared for / Job details) keeps its layout with more space. On a phone, About us puts its words above the stat tiles, and the tiles can't push past the edge. Today, a business with **four** stats gets a page wider than the phone.
- **The lines:** more room on each line and between rooms.
- **A room's note** moves from under the room's name to **under the room's lines**, in its own light box headed "Note". A room with a note and no lines shows its heading and then the note.
- **The "Items marked Optional are not included in the total…" line is removed** (both wordings). The OPTIONAL tags, the client's tick boxes and the totals' optional box stay.
- **More gap between sections.**
- **Payment terms move beside the totals, as one box.** Payment terms are on the left and the totals on the right, with a line between. On a phone, the totals come first. The old Payment terms block after Terms & conditions is gone. With no payment terms, the totals sit alone on the right as today.

**What it changes in File B (the invoice):** the same layout and words, **with more space throughout**. The invoice keeps "Quote EST-…" and "% of quote" (Josh: keep them quote).

## Part 2 — where the estimate is shown

1. **The builder's Client view** (`components/estimate/v2/Builder.tsx`): **the estimate ends at "Thank you"**. When the builder shows the presentation today, it no longer goes under the estimate. Instead:
   - Add an **"Estimate" | "Presentation"** switch above the document. Copy the switch exactly from `app/quote/[token].tsx` lines 54–57, including its styling and full width on a phone (use the builder's own `phone`). It opens on **Estimate**.
   - The Estimate part passes `ClientDoc` the same small **"See our presentation ›"** button the client's page uses (line 62).
   - The Presentation part shows `PresentationPages` in its own card, as `app/quote/[token].tsx` line 61 does.
   - Switching parts scrolls to the top.
   - **When it shows:** the same condition the builder uses today (`est.presentation_enabled`). No change to when.
   - **`eb:client-view`** (the "Preview presentation" button in Quote details, `QuoteDetails.tsx` ~91) now opens the Client view **on the Presentation part**.
   - **Review & send** (`preview={clientNode}`, ~194) shows the estimate only: no button and no presentation.
2. **The client's own page** (`app/quote/[token].tsx`): the switch's first label **"Quote" becomes "Estimate"**. Nothing else on that page changes.
3. **Quote setup › Quote PDF** (`components/estimates/QsPdfTab.tsx` ~62): the closing line's placeholder becomes "Thank you for the opportunity to provide this estimate."
4. **Not in this round (they keep "quote"):** the Quotes pages, the emails (`sendWords.ts`), the Accept buttons, `QuoteDetails`, `VariationApproval`, the invoice's references and the presentation PDF's first line.

## Part 3 — the PDFs (`backend/services/pdf.py`)

The PDF keeps its own design and print sizes. It gets the same content changes and a little more space.

**The estimate PDF:**
1. `_hero` (~287): "ESTIMATE" / "REVISED ESTIMATE", and **"Estimate #"**.
2. `_cost_breakdown` (~416, ~418): "WHAT WE WILL DO" becomes **"SCOPE OF WORK"** (and the empty-quote table title "Scope of work").
3. **Remove the `optnote` line** (~419, "Items marked Optional…"). Remove the `.optnote` CSS only if nothing else uses it.
4. **A room's note goes under its lines.** `_area_heading` (~347) no longer prints the note. `_grouped_labour` (~351) adds, after each room's last line, one full-width row with the note. Use a light box (PAPER_SOFT, 6px radius, 8px 10px padding), a small "NOTE" tag in the PDF's own tag style, then the note with its line breaks kept. A note-only room prints its heading and then that row, in its place.
5. **Payment terms beside the totals.**
   - When both the "total" and the "payment-bank" sections are on, the "total" section prints **one box with two columns**:
     - one 1px PAPER_RULE outline, 8px radius, a 1px line between the columns
     - left: **"PAYMENT TERMS"** with the same milestone rows `_payment_bank` builds, without the intro sentence
     - right: the totals exactly as `_totals` builds them
   - In that case the "payment-bank" section prints nothing.
   - When "payment-bank" is off, the totals print as today. When "total" is off, Payment terms print alone in their own place as today.
   - Keep `avoid` so the box isn't split across pages.
6. `_approved_variations` (~505): **"Estimate as accepted"**.
7. `_footer_banner` (~619) default: **"Thank you for the opportunity to provide this estimate."**
   - If the crew quote's `thanks` (`test_c7_crew_quote.py` line 85) reads the same constant, keep the crew value exactly as it is.
8. **More space** (the CSS in `_render`'s estimate styles):

   | Selector | Change |
   |---|---|
   | `.section` margin-bottom | 14px → 22px |
   | `.hdr` | padding-bottom 12px → 18px; margin-bottom 16px → 22px |
   | `table.items th` / `table.items td` padding | 7px → 10px top and bottom |
   | area heading padding-top (`_area_heading`) | 10px → 18px |
   | `.stat` padding | 8px 10px → 10px 12px |
   | `.stats` gap | 6px → 8px |
   | `.about` gap | 14px → 18px |
   | `.card` padding | 11px 12px → 14px 14px |
   | `.tbl-title` margin-top | 6px → 12px |
   | `.thanks` margin-top | 20px → 28px |

**The invoice PDF** (`INVOICE_CSS`, ~820) — the same layout, more space:

| Selector | Change |
|---|---|
| `.header` | padding-bottom 10px → 16px; margin-bottom 12px → 18px |
| `.two-col` | margin 10px 0 → 16px 0; gap 12px → 14px |
| `.col` padding | 10px → 14px |
| `.covers` margin | 10px 0 → 14px 0 |
| `.sec` margin-top | 14px → 22px |
| `table.items th` padding | 6px 4px → 9px 4px |
| `table.items td` padding | 7px 4px → 10px 4px |
| `.totals-wrap` margin-top | 12px → 18px |
| `table.totals td` padding | 5px 4px → 7px 4px |
| `.bal` | padding 10px 12px → 12px 14px; margin-top 8px → 12px |
| `.foot` | margin-top 24px → 32px; padding-top 12px → 16px |

## Tests

Update **only** the assertions that check the old wording:
- `test_optional_items.py` (~50, ~69): the optnote is gone.
- `test_pdf_layout.py` (~141, ~164): the new closing line and "SCOPE OF WORK".

Then run **those two files, `test_c7_crew_quote.py`, and any test file that imports `ClientDoc` / `InvoiceDoc` or reads `pdf.py`'s estimate or invoice output.** Nothing else.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** No CSS keyed on data-testid, no `!important`, no `:has()`. "Before" pictures come from a git worktree.

**On screen, TS_ only, at 1440 and 390:**
1. A TS_ estimate with rooms, a room note, a note-only room, optional lines, payment terms and the presentation on, in the **builder's Client view**: the Estimate part, then "See our presentation ›", then the Presentation part.
2. The same estimate on the **client's page**.
3. A TS_ business with **four** About us stats: no sideways scroll at 390.
4. A revised estimate, an accepted estimate with approved variations, and an estimate with no payment terms.
5. The **"Preview presentation"** button in Quote details: it opens on Presentation.
6. **Review & send** preview: estimate only.
7. A TS_ invoice in the builder's Client view and on the client's invoice page (unpaid with Pay online, and paid).

**PDFs printed, TS_ only:**
- the same estimate with payment terms on, with them off, and with "total" off
- a revised estimate
- the invoice

Report each PDF's page count before and after. Other pages must not change by a pixel.

## What's new

Draft line (do not publish): **"Estimates and invoices: a cleaner look for your clients — more space, "Scope of work", room notes under their lines, payment terms beside the totals, and the presentation on its own page."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

- This round only — nothing from your own suggestion list.
- No notices or banners.
- No key, password or admin id in any reply.
- Report: `memory/reports/client-view-round-report.md`.
- Commit only the files named here plus that report and pictures.
- Save to GitHub and Publish are Josh's clicks.

---

### The script — `/app/apply_client_view_round.py` (sha256 `944834ee1379c4259a37f65eb6976bb336f628a2bd83f1b94e51e2b85f176fcf`)

```python
#!/usr/bin/env python3
"""Client view round (Josh, 28 Dec): turns today's ClientDoc.tsx and InvoiceDoc.tsx (GitHub main 2fdd17f) into the
final files Josh approved. Run from /app:  python3 apply_client_view_round.py
Every edit must match exactly once (or the stated number of times); the script stops on the first miss and writes nothing.
At the end both files must have the sha256 below, or nothing is written."""
import hashlib, re, sys

CD = 'frontend/components/estimate/v2/ClientDoc.tsx'
INV = 'frontend/components/invoice/v2/InvoiceDoc.tsx'
WANT = {CD: 'c13fceaeb8d7bc99f4faaded873b17a67b2f55fc0482e43f338402465ca03fe5',
        INV: '67f30510c770b367c3ef6ce195b0b460e8c3abf1ef38501ad3b8e0253d9b830b'}


def rep(t, a, b, n=1):
    c = t.count(a)
    if c != n:
        sys.exit(f'STOP: expected {n} of {a[:90]!r}, found {c}')
    return t.replace(a, b)


def client_doc(t):
    # section headings, line rows, line notes
    t = rep(t, "padding: '0 0 6px', margin: '26px 0 6px'", "padding: '0 0 6px', margin: '52px 0 6px'")
    t = rep(t, "const td: React.CSSProperties = { padding: '9px 6px',", "const td: React.CSSProperties = { padding: '15px 6px',")
    t = rep(t, "<div style={{ fontSize: 12, color: C.textSecondary, marginTop: 2, whiteSpace: 'pre-line' }}>{t}</div>",
            "<div style={{ fontSize: 12, color: C.textSecondary, marginTop: 5, lineHeight: '18px', whiteSpace: 'pre-line' }}>{t}</div>")
    # the top: same layout, more space; words
    t = rep(t, "      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 16 }}>",
            "      {/* Client view round (Josh, 28 Dec) — the top keeps its layout with more space; on a phone About us puts its words above the stat tiles */}\n"
            "      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, borderBottom: `1px solid ${C.border}`, paddingTop: 6, paddingBottom: 28 }}>")
    t = rep(t, "display: 'block', marginBottom: 8, objectFit: 'contain'", "display: 'block', marginBottom: 20, objectFit: 'contain'")
    t = rep(t, "<div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '18px' }}>", "<div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '22px', marginTop: 6 }}>")
    t = rep(t, "? 'REVISED QUOTE' : 'QUOTE'}", "? 'REVISED ESTIMATE' : 'ESTIMATE'}")
    t = rep(t, "[['Quote #', est.estimate_number]", "[['Estimate #', est.estimate_number]")
    t = rep(t, "<div key={k as string} style={{ fontSize: 12.5, color: C.textSecondary }}>", "<div key={k as string} style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '22px' }}>")
    t = rep(t, "gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18, marginTop: 22 }}>", "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, marginTop: 32 }}>")
    t = rep(t, "<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>", "<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>")
    t = rep(t, "background: C.sunken, borderRadius: 8, padding: '10px 12px' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 15 }}>",
            "background: C.sunken, borderRadius: 8, padding: '14px 16px' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 15, overflowWrap: 'anywhere' }}>")
    t = rep(t, "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginTop: 22 }}>", "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 32 }}>")
    t = rep(t, "<div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 14 }}>", "<div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>")
    t = rep(t, "style={{ background: C.sunken, borderRadius: 10, padding: 14 }}>", "style={{ background: C.sunken, borderRadius: 10, padding: 18 }}>")
    # Scope of work, rooms, room notes
    t = rep(t, '<H t="What we will do" right={money(labour.reduce((s, r) => s + r.total, 0))} />', '<H t="Scope of work" />')
    t = rep(t, "<Table rows={sectionsList.flatMap((g) => {", "<Table rows={sectionsList.flatMap((g, gi) => {")
    t = rep(t, "doc-area-${g.key}`}><td colSpan={4} style={{ ...td, paddingTop: 14 }}>", "doc-area-${g.key}`}><td colSpan={4} style={{ ...td, paddingTop: gi ? 46 : 22 }}>")
    t = rep(t, "{f.area_note && <div data-testid={`doc-area-note-${g.key}`} style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 3, whiteSpace: 'pre-line' }}>{f.area_note}</div>}", "")
    t = rep(t, "</tr>, ...g.rows.map(row)]; })} />",
            "</tr>, ...g.rows.map(row), ...(f.area_note ? [<tr key={`${g.key}-note`} data-testid={`doc-area-note-${g.key}`}><td colSpan={5} style={{ ...td, paddingTop: 12, paddingBottom: 16 }}><div style={{ background: C.sunken, borderRadius: 8, padding: '10px 14px' }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 3 }}>Note</div><div style={{ fontSize: 12.5, lineHeight: '18px', color: C.textSecondary, whiteSpace: 'pre-line' }}>{f.area_note}</div></div></td></tr>] : [])]; })} />  {/* Client view round — a room's note sits under its lines, in its own box */}")
    # the "Items marked Optional …" line goes
    m = re.findall(r"\n\s*\{extras\.length > 0 && <div data-testid=\"doc-optional-note\".*?</div>\}", t)
    if len(m) != 1:
        sys.exit(f'STOP: expected 1 optional-note line, found {len(m)}')
    t = t.replace(m[0], '')
    t = rep(t, "data-testid=\"doc-disclosures\" style={{ marginTop: 26", "data-testid=\"doc-disclosures\" style={{ marginTop: 52")
    # Payment terms beside the totals, as one box; the old Payment terms block goes
    L = t.split('\n')
    i = [k for k, l in enumerate(L) if l == "      <div data-testid=\"doc-totals\" style={{ marginTop: 26, marginLeft: 'auto', maxWidth: 340, fontSize: 13.5 }}>"]
    if len(i) != 1:
        sys.exit('STOP: doc-totals line not found once')
    i = i[0]
    j = next(k for k in range(i + 1, len(L)) if L[k] == '      </div>')
    L[j] = '      </div>\n      </div>'
    L[i] = ("      {/* Client view round — Payment terms sit beside the totals, as one box */}\n"
            "      <div data-testid=\"doc-money\" style={on('payment-bank') && milestones.length > 0 ? { display: 'flex', flexWrap: 'wrap-reverse', alignItems: 'stretch', gap: 1, background: C.border, border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden', marginTop: 52 } : { display: 'flex', marginTop: 52 }}>  {/* one box: Payment terms | totals, a line between; on a phone the totals come first */}\n"
            "        {on('payment-bank') && milestones.length > 0 && <div data-testid=\"doc-payment-terms\" style={{ flex: '1 1 260px', background: '#fff', padding: '18px 20px' }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 8 }}>Payment terms</div>{milestones.map((m: any, i: number) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, padding: '5px 0', borderTop: i ? `1px solid ${C.border}` : 'none' }}><span>{m.label}</span><span style={{ ...R, whiteSpace: 'nowrap' }}><span style={{ color: C.textMuted }}>{m.pct}%</span>&nbsp;&nbsp;{money((doc.total * Number(m.pct)) / 100)}</span></div>)}</div>}\n"
            "      <div data-testid=\"doc-totals\" style={on('payment-bank') && milestones.length > 0 ? { flex: '1 1 300px', background: '#fff', padding: '18px 20px', fontSize: 13.5 } : { flex: '0 1 340px', marginLeft: 'auto', fontSize: 13.5 }}>")
    old = [k for k, l in enumerate(L) if l.startswith("      {on('payment-bank') && <div style={{ display: 'grid'")]
    if len(old) != 1:
        sys.exit('STOP: old Payment terms block not found once')
    del L[old[0]]
    t = '\n'.join(L)
    # words
    t = rep(t, "<span>Quote as accepted</span>", "<span>Estimate as accepted</span>")
    t = rep(t, "'Thank you for the opportunity to quote.'", "'Thank you for the opportunity to provide this estimate.'")
    return t


def invoice_doc(t):
    pairs = [("padding: '9px 4px'", "padding: '15px 4px'", 5), ("padding: '8px 4px'", "padding: '12px 4px'", 5), ("padding: '5px 4px'", "padding: '8px 4px'", 2),
             ("padding: '7px 4px'", "padding: '10px 4px'", 1), ("marginTop: 18 }}", "marginTop: 44 }}", 4),
             ("padding: '10px 12px', marginTop: 8", "padding: '14px 16px', marginTop: 14", 2),
             ("lineHeight: 1.6 }}", "lineHeight: 1.85, marginTop: 6 }}", 1), ("lineHeight: 1.7 }}", "lineHeight: 1.9 }}", 1), ("marginTop: 16 }}", "marginTop: 30 }}", 2),
             ("marginTop: 22 }}", "marginTop: 52 }}", 1), ("padding: '12px 14px', marginTop: 14", "padding: '16px 18px', marginTop: 20", 1), ("margin: '14px 0'", "margin: '24px 0'", 1),
             ("marginTop: 28, borderTop: `1px solid ${C.border}`, paddingTop: 16", "marginTop: 52, borderTop: `1px solid ${C.border}`, paddingTop: 24", 1),
             ("gap: 10, marginTop: 10", "gap: 12, marginTop: 14", 1), ("...card, padding: 14", "...card, padding: 18", 1), ("marginBottom: 6 };", "marginBottom: 10 };", 1),
             ("padding: '12px 14px', fontSize: 13, lineHeight: 1.5", "padding: '18px', fontSize: 13, lineHeight: 1.65", 1), ("gap: 12, flexDirection", "gap: 16, flexDirection", 1),
             ("paddingBottom: 16 }}>", "paddingTop: 6, paddingBottom: 28 }}>", 1), ("marginBottom: 8, objectFit", "marginBottom: 20, objectFit", 1)]
    for a, b, n in pairs:
        t = rep(t, a, b, n)
    t = rep(t, "import React from 'react';", "import React from 'react';\n// Client view round (Josh, 28 Dec: \"keep the layout just give more gap to all elements\") — same layout, more space throughout")
    return t


out = {}
for path, fn in ((CD, client_doc), (INV, invoice_doc)):
    new = fn(open(path).read())
    got = hashlib.sha256(new.encode()).hexdigest()
    if got != WANT[path]:
        sys.exit(f'STOP: {path} would have sha256 {got}, expected {WANT[path]} — nothing written')
    out[path] = new
for path, new in out.items():
    open(path, 'w').write(new)
    print('written', path, WANT[path])
```
