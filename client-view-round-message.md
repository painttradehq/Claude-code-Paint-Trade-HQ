# Client view round (estimate + invoice) — brief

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

**Checked at GitHub `main` `2fdd17f`.** Josh went through the client view with me, section by section, on a prototype built from the app's own `ClientDoc.tsx` / `InvoiceDoc.tsx`. The two finished files are at the end of this message.

## Part 1 — the two client documents (online): write them exactly

1. **Replace `frontend/components/estimate/v2/ClientDoc.tsx`** with File A below, exactly. sha256 **`c13fceaeb8d7bc99f4faaded873b17a67b2f55fc0482e43f338402465ca03fe5`**.
2. **Replace `frontend/components/invoice/v2/InvoiceDoc.tsx`** with File B below, exactly. sha256 **`67f30510c770b367c3ef6ce195b0b460e8c3abf1ef38501ad3b8e0253d9b830b`**.
3. Check both sums after writing. **If either differs, stop before committing and tell me which.** Both files keep every export, prop and `data-testid` they have today, except that `doc-optional-note` is gone (the line is removed).

**What File A changes (the estimate):**
- **Words on the client's document:** "ESTIMATE" / "REVISED ESTIMATE", "Estimate #", "Estimate as accepted" (approved variations), and the default closing line **"Thank you for the opportunity to provide this estimate."** (a business's own closing line still wins). The section heading **"What we will do" becomes "Scope of work"**, with **no amount beside it**.
- **The top** (header, About us, Prepared for / Job details) keeps its layout with more space. On a phone, About us puts its words above the stat tiles, and the tiles can't push past the edge. Today, a business with **four** stats gets a page wider than the phone.
- **The lines:** more room on each line and between rooms.
- **A room's note** moves from under the room's name to **under the room's lines**, in its own light box headed "Note". A room with a note and no lines shows its heading and then the note.
- **The "Items marked Optional are not included in the total…" line is removed** (both wordings). The OPTIONAL tags, the client's tick boxes and the totals' optional box stay.
- **More gap between sections.**
- **Payment terms move beside the totals, as one box.** Payment terms are on the left and the totals on the right, with a line between. On a phone, the totals come first. The old Payment terms block after Terms & conditions is gone. With no payment terms, the totals sit alone on the right as today.

**What File B changes (the invoice):** the same layout and words, **with more space throughout**. The invoice keeps "Quote EST-…" and "% of quote" (Josh: keep them quote).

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

### File A — `frontend/components/estimate/v2/ClientDoc.tsx` (sha256 `c13fceaeb8d7bc99f4faaded873b17a67b2f55fc0482e43f338402465ca03fe5`)

```tsx
// One renderer (§8) for Client view, public page and (structure mirrored by) the PDF. Consumes server rows.
import React from 'react';
import { C, FONT, fmtStart, r2 } from './estModel';
import { fmtDate, money } from '../../../utils/format';
export type Doc = { terms?: any[]; business_profile?: any; business_name?: string; rows: any[]; products_rows: any[]; paint_line?: { label: string; amount: number; products: string[] } | null; disclosures: any[]; subtotal: number; discount_amount: number; tax_amount: number; total: number; optional_total: number; discount: any; tax: any; accepted_options: string[] };
export const recomputeDoc = (d: Doc, chosen: string[]): Doc => {
  const set = new Set(chosen); const inc = d.rows.filter((r) => !r.optional || set.has(r.id));
  const subtotal = r2(inc.reduce((s, r) => s + r.total, 0) + Number(d.paint_line?.amount || 0)); const disc = d.discount || {};  // Round 88 — the Paint line sits in the subtotal
  const discount = disc.enabled && Number(disc.value) > 0 ? r2((disc.type || 'percent') === 'percent' ? (subtotal * Number(disc.value)) / 100 : Math.min(Number(disc.value), subtotal)) : 0;
  const base = r2(subtotal - discount); const rate = Number(d.tax?.rate ?? 10); const incl = !!d.tax?.inclusive && d.tax?.enabled !== false;  // Round 72 — mirrors estModel.calc / compute_estimate
  const tax = d.tax?.enabled === false ? 0 : incl ? (rate > 0 ? r2((base * rate) / (100 + rate)) : 0) : r2((base * rate) / 100);
  return { ...d, accepted_options: chosen, subtotal, discount_amount: discount, tax_amount: tax, total: incl ? base : r2(base + tax), optional_total: r2(d.rows.filter((r) => r.optional && !set.has(r.id)).reduce((s, r) => s + r.total, 0)) };
};
const OptTag = ({ added }: { added?: boolean }) => <span style={{ fontSize: 10, fontFamily: FONT.bodySemi, letterSpacing: 0.3, textTransform: 'uppercase', padding: '1px 6px', borderRadius: 5, display: 'inline-block', lineHeight: '14px', verticalAlign: 'middle', background: added ? C.accentBg : 'transparent', color: added ? C.accent : C.textSecondary, border: added ? 'none' : `1px solid ${C.borderStrong}` }}>{added ? 'Optional · added' : 'Optional'}</span>;
const H = ({ t, right }: { t: string; right?: string }) => <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `2px solid ${C.text}`, padding: '0 0 6px', margin: '52px 0 6px' }}><span style={{ fontSize: 11.5, letterSpacing: 1.2, textTransform: 'uppercase', fontFamily: FONT.bodySemi, color: C.text }}>{t}</span>{right && <span style={{ fontFamily: FONT.mono, fontSize: 13, fontWeight: 700 }}>{right}</span>}</div>;
const th: React.CSSProperties = { fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi, padding: '8px 6px', textAlign: 'left', borderBottom: `1px solid ${C.border}` };
const td: React.CSSProperties = { padding: '15px 6px', fontSize: 13, borderBottom: `1px solid ${C.border}`, verticalAlign: 'top' };
const R: React.CSSProperties = { textAlign: 'right', fontFamily: FONT.mono };
const Sub = ({ t }: { t?: string }) => (t ? <div style={{ fontSize: 12, color: C.textSecondary, marginTop: 5, lineHeight: '18px', whiteSpace: 'pre-line' }}>{t}</div> : null);  // Fix Round K B-068 — a note keeps its line breaks
const Table = ({ rows, hideHead }: { rows: any[]; hideHead?: boolean }) => <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse' }}>{!hideHead && <thead><tr><th style={th}>Description</th><th style={{ ...th, textAlign: 'right' }}>Qty</th><th style={th}>Unit</th><th style={{ ...th, textAlign: 'right' }}>Rate</th><th style={{ ...th, textAlign: 'right' }}>Amount</th></tr></thead>}<tbody>{rows}</tbody></table></div>;
const Line = ({ r, prefix = '', extra, tag, muted }: { r: any; prefix?: string; extra?: React.ReactNode; tag?: React.ReactNode; muted?: boolean }) => <tr data-testid={`doc-row-${r.id}`}><td style={td}><div style={{ display: 'flex', gap: extra ? 5 : 8, alignItems: 'flex-start' }}>{extra}<div><div style={{ fontFamily: FONT.bodySemi, ...(tag ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px 8px' } : {}) }}>{tag ? <span>{r.name}</span> : r.name}{tag}</div><Sub t={r.sub} />{r.photo_url && <img src={r.photo_url} alt="" style={{ width: 54, height: 40, objectFit: 'cover', borderRadius: 5, marginTop: 5 }} />}</div></div></td><td style={{ ...td, ...R }}>{Number(r.qty).toLocaleString('en-AU', { maximumFractionDigits: 1 })}</td><td style={td}>{r.unit_label}</td><td style={{ ...td, ...R, ...(muted ? { color: C.textMuted } : {}) }}>{money(r.rate)}</td><td style={{ ...td, ...R, fontWeight: 700, ...(muted ? { color: C.textMuted, whiteSpace: 'nowrap' } : {}) }}>{prefix}{money(r.total)}</td></tr>;

export function ClientDoc({ est, doc, business, sections, onToggleOption, selectable, presentation }: { est: any; doc: Doc; business: any; sections?: { id: string; enabled: boolean }[]; onToggleOption?: (id: string) => void; selectable?: boolean; presentation?: React.ReactNode }) {
  const on = (id: string) => { const s = (sections || []).find((x) => x.id === id); return s ? s.enabled : true; };
  const chosen = new Set<string>(doc.accepted_options || []);
  const included = doc.rows.filter((r) => !r.optional || chosen.has(r.id));
  const labour = included.filter((r) => r.kind !== 'material'); const materials = included.filter((r) => r.kind === 'material'); const extras = doc.rows.filter((r) => r.optional && !chosen.has(r.id));
  // An optional row sits in its own area, chosen or not: grey "+ $" with its tick box until it is chosen
  const allLabour = doc.rows.filter((r) => r.kind !== 'material'); const allMaterials = doc.rows.filter((r) => r.kind === 'material');
  const open = !['accepted', 'declined', 'on_hold', 'archived'].includes(est?.status);
  const row = (r: any) => { if (!r.optional) return <Line key={r.id} r={r} />; const added = chosen.has(r.id);
    return <Line key={r.id} r={r} prefix={added ? '' : '+ '} muted={!added} tag={<OptTag added={added} />} extra={selectable ? <input type="checkbox" data-testid={`extra-${r.id}`} aria-label={`Add ${r.name}`} checked={added} onChange={() => onToggleOption?.(r.id)} style={{ margin: '3px 0 0', flexShrink: 0 }} /> : undefined} />; };
  const groups: { key: string; rows: any[] }[] = []; for (const r of allLabour) { const k = r.area_id || '__job'; let g = groups.find((x) => x.key === k); if (!g) { g = { key: k, rows: [] }; groups.push(g); } g.rows.push(r); }
  // Fix Round K B-065 — a zone with a note marked "show on quote" and no lines still prints, in its place among the zones
  const zoneOrder = (g: { rows: any[]; zone?: any }) => Number((g.zone ?? g.rows[0])?.area_order ?? 10000);
  const sectionsList: { key: string; rows: any[]; zone?: any }[] = [...groups, ...(((doc as any).note_zones || []) as any[]).map((z) => ({ key: `note-${z.area_id}`, rows: [], zone: z }))].map((g, i) => ({ g, i })).sort((a, b) => zoneOrder(a.g) - zoneOrder(b.g) || a.i - b.i).map((x) => x.g);
  const validity = Number(business.validity_days || 30); const created = est.createdAt ? new Date(est.createdAt) : new Date(); const until = new Date(created.getTime() + validity * 86400000);
  const ja = est.jobAddressDetails || {}; const site = [ja.address, [ja.suburb, ja.state, ja.postcode].filter(Boolean).join(' ')].filter(Boolean).join(', ') || est.clientAddress || '';  // Fix Round I §15 — the client's address when the quote has no job address
  const hasJobDetails = !!(site || est.est_duration || fmtStart(est.start_date));
  const tl = doc.tax?.label || business.tax_label || 'GST'; const tr = doc.tax?.rate ?? business.tax_rate ?? 10; const incl = !!doc.tax?.inclusive && doc.tax?.enabled !== false;  // Round 72
  const terms: any[] = doc.terms?.length ? doc.terms : business.terms?.length ? business.terms : []; const milestones: any[] = business.payment_milestones || business.milestones || [];
  const vb = est?.status === 'accepted' && est?.variation_block?.items?.length ? est.variation_block : null;  // approved variations, after the quote the client signed
  const kv = (k: string, v?: string) => (v ? <div style={{ display: 'flex', gap: 10, fontSize: 13, padding: '3px 0' }}><span style={{ width: 96, color: C.textMuted, flexShrink: 0 }}>{k}</span><span>{v}</span></div> : null);
  return (
    <div data-testid="client-doc" style={{ background: '#fff', color: C.text, fontFamily: FONT.body, padding: 'clamp(18px, 4vw, 48px)', borderRadius: 12, boxShadow: '0 2px 30px rgba(0,0,0,0.08)', maxWidth: 860, margin: '0 auto' }}>
      {/* Client view round (Josh, 28 Dec) — the top keeps its layout with more space; on a phone About us puts its words above the stat tiles */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, borderBottom: `1px solid ${C.border}`, paddingTop: 6, paddingBottom: 28 }}>
        <div>{business.logo_url && !String(business.logo_url).endsWith('/pending') && <img data-testid="client-doc-logo" src={business.logo_url} alt="" style={{ maxWidth: 160, maxHeight: 56, display: 'block', marginBottom: 20, objectFit: 'contain' }} />}<div style={{ fontFamily: FONT.display, fontSize: 26 }}>{business.business_name || business.name || 'Your painter'}</div><div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '22px', marginTop: 6 }}>{business.abn && <div>{/abn/i.test(business.abn) ? business.abn : `ABN ${business.abn}`}</div>}{business.address && <div>{business.address}</div>}<div>{[business.phone, business.email].filter(Boolean).join(' · ')}</div></div></div>
        <div style={{ textAlign: 'right' }}><div data-testid="doc-title" style={{ fontFamily: FONT.display, fontSize: (est as any).revision > 1 ? 30 : 40, color: C.accent, lineHeight: '40px' }}>{(est as any).revision > 1 ? 'REVISED ESTIMATE' : 'ESTIMATE'}</div>{[['Estimate #', est.estimate_number], ...((est as any).revision > 1 ? [['Revised', fmtDate((est as any).revised_at)]] : []), ['Date issued', fmtDate(created)], ['Valid until', fmtDate(until)]].map(([k, v]) => <div key={k as string} style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '22px' }}>{k} <span style={{ fontFamily: FONT.mono, color: C.text, fontWeight: 700 }}>{v as string}</span></div>)}</div>
      </div>
      {on('about') && (business.about_us_blurb || business.about_us) && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, marginTop: 32 }}><div><div style={{ ...th, border: 'none', padding: 0, marginBottom: 6 }}>About us</div><div style={{ fontSize: 13.5, lineHeight: '21px' }}>{business.about_us_blurb || business.about_us}</div></div><div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>{(business.about_us_stats || business.stats || []).slice(0, 4).map((s: any, i: number) => <div key={i} style={{ background: C.sunken, borderRadius: 8, padding: '14px 16px' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 15, overflowWrap: 'anywhere' }}>{s.value}</div><div style={{ fontSize: 11.5, color: C.textMuted }}>{s.label}</div></div>)}</div></div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 32 }}>
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 6 }}>Prepared for</div><div style={{ fontFamily: FONT.bodySemi, fontSize: 15 }}>{est.clientName || '—'}</div><div style={{ fontSize: 13, color: C.textSecondary, lineHeight: '19px' }}>{est.clientAddress && <div>{est.clientAddress}</div>}{est.clientPhone && <div>{est.clientPhone}</div>}{est.clientEmail && <div>{est.clientEmail}</div>}</div></div>
        {hasJobDetails && <div data-testid="doc-job-details" style={{ background: C.sunken, borderRadius: 10, padding: 18 }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 6 }}>Job details</div>{kv('Site', site)}{kv('Est. duration', est.est_duration)}{kv('Start', fmtStart(est.start_date))}</div>}
      </div>
      <H t="Scope of work" />
      <Table rows={sectionsList.flatMap((g, gi) => { const f = g.zone ?? g.rows[0]; return [<tr key={g.key} data-testid={`doc-area-${g.key}`}><td colSpan={4} style={{ ...td, paddingTop: gi ? 46 : 22 }}><span style={{ fontFamily: FONT.bodySemi, fontSize: 14 }}>{f.area_name}</span>{f.area_dims && <span style={{ fontFamily: FONT.mono, fontSize: 12, color: C.textSecondary, marginLeft: 8 }}>{f.area_dims}</span>}</td><td style={{ ...td, ...R, paddingTop: 14 }} /></tr>, ...g.rows.map(row), ...(f.area_note ? [<tr key={`${g.key}-note`} data-testid={`doc-area-note-${g.key}`}><td colSpan={5} style={{ ...td, paddingTop: 12, paddingBottom: 16 }}><div style={{ background: C.sunken, borderRadius: 8, padding: '10px 14px' }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 3 }}>Note</div><div style={{ fontSize: 12.5, lineHeight: '18px', color: C.textSecondary, whiteSpace: 'pre-line' }}>{f.area_note}</div></div></td></tr>] : [])]; })} />  {/* Client view round — a room's note sits under its lines, in its own box */}
      {allMaterials.length > 0 && <><H t="Materials supplied" right={money(materials.reduce((s, r) => s + r.total, 0))} /><Table rows={allMaterials.map(row)} /></>}
      {doc.products_rows.length > 0 && <><H t="Products and colours" /><table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr>{['Product', 'Colour', 'Surface', 'Where'].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead><tbody>{doc.products_rows.map((p, i) => <tr key={i}><td style={td}><div style={{ fontFamily: FONT.bodySemi }}>{[p.brand, p.name].filter(Boolean).join(' ')}</div></td><td style={td}>{p.colour || <span style={{ color: C.textMuted }}>To be confirmed</span>}</td><td style={td}>{(p.surfaces || []).join(' · ')}</td><td style={td}>{(p.areas || []).join(', ')}</td></tr>)}</tbody></table>{doc.paint_line && <div data-testid="doc-paint-line" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, padding: '8px 6px 0' }}><span>{doc.paint_line.label}</span><span style={{ fontFamily: FONT.mono }}>{money(doc.paint_line.amount)}</span></div>}</>}
      {doc.disclosures.length > 0 && <div data-testid="doc-disclosures" style={{ marginTop: 52, border: `1px solid ${C.danger}`, borderRadius: 10, padding: 14, background: '#FFF8F7' }}><div style={{ ...th, border: 'none', padding: 0, color: C.danger, marginBottom: 6 }}>Hazard disclosures</div>{doc.disclosures.map((d, i) => <div key={i} style={{ marginBottom: 8 }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 13.5 }}>{d.name} <span style={{ fontSize: 11, padding: '1px 6px', borderRadius: 4, background: C.dangerBg, color: C.danger, marginLeft: 6 }}>{d.mode_label}</span> <span style={{ color: C.textMuted, fontSize: 12 }}>{d.area_name}</span></div><div style={{ fontSize: 12.5, color: C.textSecondary }}>{d.text}</div></div>)}<div style={{ fontSize: 12, color: C.textSecondary }}>Disclosed so it can be accepted in writing. Licensing requirements vary by state and material.</div></div>}
      {/* Client view round — Payment terms sit beside the totals, as one box */}
      <div data-testid="doc-money" style={on('payment-bank') && milestones.length > 0 ? { display: 'flex', flexWrap: 'wrap-reverse', alignItems: 'stretch', gap: 1, background: C.border, border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden', marginTop: 52 } : { display: 'flex', marginTop: 52 }}>  {/* one box: Payment terms | totals, a line between; on a phone the totals come first */}
        {on('payment-bank') && milestones.length > 0 && <div data-testid="doc-payment-terms" style={{ flex: '1 1 260px', background: '#fff', padding: '18px 20px' }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 8 }}>Payment terms</div>{milestones.map((m: any, i: number) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, padding: '5px 0', borderTop: i ? `1px solid ${C.border}` : 'none' }}><span>{m.label}</span><span style={{ ...R, whiteSpace: 'nowrap' }}><span style={{ color: C.textMuted }}>{m.pct}%</span>&nbsp;&nbsp;{money((doc.total * Number(m.pct)) / 100)}</span></div>)}</div>}
      <div data-testid="doc-totals" style={on('payment-bank') && milestones.length > 0 ? { flex: '1 1 300px', background: '#fff', padding: '18px 20px', fontSize: 13.5 } : { flex: '0 1 340px', marginLeft: 'auto', fontSize: 13.5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>{incl ? `Subtotal incl. ${tl}` : 'Subtotal'}</span><span style={R}>{money(doc.subtotal)}</span></div>
        {doc.discount_amount > 0 && <div data-testid="doc-discount" style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Discount{doc.discount?.reason ? ` · ${doc.discount.reason}` : ''}{doc.discount?.type === 'percent' ? ` (${Number(doc.discount.value)}%)` : ''}</span><span style={R}>−{money(doc.discount_amount)}</span></div>}
        {doc.tax_amount > 0 && !incl && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>{tl} {tr}%</span><span style={R}>{money(doc.tax_amount)}</span></div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: `2px solid ${C.text}`, marginTop: 6, fontSize: 17, fontFamily: FONT.bodySemi }}><span>Total (AUD)</span><span style={R} data-testid="doc-total">{money(doc.total)}</span></div>
        {incl && <div data-testid="cdoc-gst-incl" style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', fontSize: 11.5, color: C.textMuted }}><span>Includes {tl} {tr}%</span><span style={R}>{money(doc.tax_amount)}</span></div>}
        {open && extras.length > 0 && <div data-testid="doc-optional-box" style={{ marginTop: 10, border: `1px dashed ${C.borderStrong}`, borderRadius: 9, padding: '4px 10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '5px 0' }}><span>Optional items, not included · {extras.length} item{extras.length === 1 ? '' : 's'}{incl ? '' : ` (excl. ${tl})`}</span><span style={{ ...R, fontWeight: 700, whiteSpace: 'nowrap' }} data-testid="doc-optional-total">+ {money(doc.optional_total)}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '5px 0', fontSize: 12, color: C.textSecondary }}><span>Total if all are added (incl. {tl})</span><span style={{ ...R, whiteSpace: 'nowrap' }} data-testid="doc-total-all">{money(recomputeDoc(doc, doc.rows.filter((r) => r.optional).map((r) => r.id)).total)}</span></div>
        </div>}
      </div>
      </div>
      {vb && <div data-testid="doc-variations">
        <H t="Approved variations" right={money(vb.prices)} />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th style={th}>Variation</th><th style={th}>Area</th><th style={th}>Approved</th><th style={{ ...th, textAlign: 'right' }}>Amount</th></tr></thead>
          <tbody>{vb.items.map((v: any, i: number) => <tr key={i} data-testid={`doc-variation-${i}`}><td style={td}><div style={{ fontFamily: FONT.bodySemi, overflowWrap: 'anywhere' }}>{v.title}</div><Sub t={(v.line_names || (v.lines || []).map((l: any) => l.name)).filter(Boolean).join(' · ')} /></td><td style={{ ...td, overflowWrap: 'break-word' }}>{v.area || 'Whole job'}</td><td style={{ ...td, whiteSpace: 'nowrap' }}>{fmtDate(v.approved_at)}</td><td style={{ ...td, ...R, fontWeight: 700, whiteSpace: 'nowrap' }}>{money(v.price)}</td></tr>)}</tbody></table>
        <div data-testid="doc-variation-totals" style={{ marginTop: 14, marginLeft: 'auto', maxWidth: 340, fontSize: 13.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Variations</span><span style={R}>{money(vb.prices)}</span></div>
          {vb.gst_on_top && <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>{vb.tax_label} {vb.tax_rate}%</span><span style={R}>{money(vb.gst)}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}><span>Estimate as accepted</span><span style={R}>{money(vb.accepted_total)}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 12px', marginTop: 6, borderRadius: 9, background: C.accentBg, color: C.accent, fontSize: 16, fontFamily: FONT.bodySemi }}><span>Total with variations</span><span style={R} data-testid="doc-total-with-variations">{money(vb.total_now)}</span></div>
        </div>
      </div>}
      {on('terms') && terms.length > 0 && <><H t="Terms & conditions" /><div style={{ columns: 2, columnGap: 24, fontSize: 12.5, lineHeight: '18px' }}>{terms.map((t: any, i: number) => <div key={i} style={{ breakInside: 'avoid', marginBottom: 8 }}><b>{i + 1}. {t.t || t.title || t[0]}</b> {t.d || t.body || t[1]}</div>)}</div></>}
      <div style={{ marginTop: 30, textAlign: 'center', fontSize: 13, color: C.textSecondary }}>{business.footer_text || 'Thank you for the opportunity to provide this estimate.'}{business.phone && <div style={{ fontSize: 12 }}>Questions? Call {business.phone}{business.email ? ` or email ${business.email}` : ''}.</div>}</div>
      {presentation}
    </div>
  );
}
```

### File B — `frontend/components/invoice/v2/InvoiceDoc.tsx` (sha256 `67f30510c770b367c3ef6ce195b0b460e8c3abf1ef38501ad3b8e0253d9b830b`)

```tsx
import React from 'react';
// Client view round (Josh, 28 Dec: "keep the layout just give more gap to all elements") — same layout, more space throughout
import { C, FONT, GREEN, ul } from './invModel';
import { fmtDate, money } from '../../../utils/format';
const m = money;
const SL: React.CSSProperties = { fontSize: 10.5, letterSpacing: 0.8, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi, marginBottom: 10 };
const card: React.CSSProperties = { flex: 1, border: `1px solid ${C.border}`, borderRadius: 10, padding: '18px', fontSize: 13, lineHeight: 1.65 };
const mono: React.CSSProperties = { fontFamily: FONT.mono };

// One renderer for the builder Client view, the public page and (structurally) the PDF. `doc` = GET /invoices/{id}/client-rows or GET /public/invoice/{token}.
const CardIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19" /><path d="M6 15h4" /></svg>;
const BankIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 10l9-6 9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" /><path d="M3 20h18" /></svg>;
type Pay = { onPay?: (method: 'card' | 'payto') => void; paying?: string; payErr?: string };
// Stripe payments — one way to pay; opens Stripe's Checkout with that method alone.
function PayChoice({ k, icon, title, sub, pay }: { k: 'card' | 'payto'; icon: React.ReactNode; title: string; sub: string; pay: Pay }) {
  const [hover, setHover] = React.useState(false);
  return <button type="button" data-testid={`pay-${k}`} disabled={!!pay.paying} onClick={() => pay.onPay?.(k)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '12px 14px', border: `1.5px solid ${hover && pay.onPay ? GREEN : C.border}`, borderRadius: 10, background: '#fff', cursor: pay.onPay && !pay.paying ? 'pointer' : 'default', minHeight: 60, width: '100%', fontFamily: 'inherit', color: C.text, opacity: pay.paying && pay.paying !== k ? 0.55 : 1 }}>
    <span style={{ width: 34, height: 34, borderRadius: 8, background: '#EEF4F0', color: GREEN, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</span>
    <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{pay.paying === k ? 'Opening Stripe…' : title}</b><span style={{ display: 'block', fontSize: 12.5, color: C.textSecondary, marginTop: 1 }}>{sub}</span></span>
    <span style={{ color: C.textMuted, fontSize: 18 }}>›</span>
  </button>;
}

export function InvoiceDoc({ doc, narrow, onPay, paying, payErr }: { doc: any; narrow?: boolean } & Pay) {
  const bp = doc.business_profile || {}; const cov = doc.covers; const st = doc.status; const paid = doc.amount_paid || 0; const bal = doc.balance ?? Math.max(0, (doc.total || 0) - paid);
  const isPaid = st === 'paid' || (doc.total > 0 && bal <= 0); const overdue = st === 'overdue'; const processing = !isPaid && !!doc.payment_processing;
  const dueTxt = doc.due_date ? fmtDate(doc.due_date) : (doc.terms_label || `${doc.terms_days ?? 14} days from sending`);
  const row: React.CSSProperties = { display: 'flex', gap: 16, flexDirection: narrow ? 'column' : 'row' };
  return <div data-testid="invoice-doc" style={{ background: '#fff', color: C.text, fontFamily: FONT.body, padding: narrow ? 20 : 40, borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
    {isPaid && <div data-testid="doc-banner-paid" style={{ background: '#E8F5EC', color: GREEN, padding: '10px 14px', borderRadius: 8, fontFamily: FONT.bodySemi, marginBottom: 14 }}>Paid in full on {fmtDate(doc.paid_at)}. Thank you!</div>}
    {!isPaid && overdue && <div data-testid="doc-banner-overdue" style={{ background: C.dangerBg, color: C.danger, padding: '10px 14px', borderRadius: 8, fontFamily: FONT.bodySemi, marginBottom: 14 }}>This invoice was due on {fmtDate(doc.due_date)}. {m(bal)} is outstanding.</div>}
    <div style={{ ...row, justifyContent: 'space-between', borderBottom: `1px solid ${C.border}`, paddingTop: 6, paddingBottom: 28 }}>
      <div>{bp.logo_url && !String(bp.logo_url).endsWith('/pending') && <img data-testid="invoice-doc-logo" src={bp.logo_url} alt="" style={{ maxWidth: 160, maxHeight: 56, display: 'block', marginBottom: 20, objectFit: 'contain' }} />}<div style={{ fontFamily: FONT.display, fontSize: 22 }}>{bp.business_name || doc.business_name}</div><div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.85, marginTop: 6 }}>{bp.abn ? `ABN ${bp.abn}` : ''}<br />{bp.address}<br />{[bp.phone, bp.email].filter(Boolean).join(' · ')}</div></div>
      <div style={{ textAlign: narrow ? 'left' : 'right' }}><div style={{ fontFamily: FONT.display, fontSize: 30, color: GREEN, letterSpacing: 2 }}>INVOICE</div>
        <div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.9 }}>Invoice # <b style={mono} data-testid="doc-number">{doc.invoice_number}</b><br />Issued <b style={mono}>{fmtDate(doc.issue_date)}</b><br />Due <b style={mono} data-testid="doc-due">{dueTxt}</b>{cov && <><br />Quote <b style={mono}>{cov.quote_number}</b></>}{doc.reference && <><br />Ref <b style={mono} data-testid="doc-reference">{doc.reference}</b></>}</div></div>
    </div>
    <div style={{ ...row, marginTop: 30 }}>
      <div style={card} data-testid="doc-bill-to"><div style={SL}>Bill to</div><b>{doc.clientName}</b><br />{doc.clientAddress}<br />{doc.clientPhone}<br />{doc.clientEmail}</div>
      {(cov || doc.job_address) && <div style={card} data-testid="doc-job"><div style={SL}>Job</div>{cov?.quote_type ? <><b data-testid="doc-job-type">{cov.quote_type}</b><br /></> : null}{doc.job_address || cov?.quote_address}</div>}
    </div>
    {cov && <div data-testid="doc-covers" style={{ background: C.sunken, borderRadius: 10, padding: '16px 18px', marginTop: 20, fontSize: 13 }}>
      {cov.kind === 'milestone' && <><b>This invoice covers:</b> {cov.label} · {cov.pct}% of quote {cov.quote_number} ({m(cov.quote_total)})</>}
      {cov.kind === 'full' && <><b>This invoice covers:</b> the full quote {cov.quote_number}</>}
      {cov.kind === 'balance' && <><b>This invoice covers:</b> the remaining balance of quote {cov.quote_number}</>}
      {cov.kind === 'custom' && <>This invoice relates to quote {cov.quote_number} · {m(cov.invoiced_before)} invoiced before this</>}
    </div>}
    <div style={{ marginTop: 52 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `2px solid ${C.text}`, paddingBottom: 6, ...SL, color: C.text }}><span>Charges</span><span style={mono} data-testid="doc-subtotal-head">{m(doc.subtotal)}</span></div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ ...SL, textAlign: 'left' }}><th style={{ padding: '12px 4px', fontWeight: 600 }}>Description</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Qty</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Unit</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Rate</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Amount</th></tr></thead>
        <tbody>{(doc.rows || []).map((r: any) => <tr key={r.id} data-testid={`doc-row-${r.id}`} style={{ borderBottom: `1px solid ${C.border}` }}><td style={{ padding: '15px 4px' }}><b>{r.name}</b>{r.detail && <div style={{ fontSize: 12, color: C.textMuted }}>{r.detail}</div>}{r.scope && <div data-testid={`doc-row-scope-${r.id}`} style={{ fontSize: 12, color: C.textMuted, whiteSpace: 'pre-line', marginTop: 2 }}>{r.scope}</div>}</td><td style={{ ...mono, textAlign: 'right', padding: '15px 4px' }}>{r.qty}</td><td style={{ textAlign: 'right', padding: '15px 4px', color: C.textMuted }}>{ul(r.unit)}</td><td style={{ ...mono, textAlign: 'right', padding: '15px 4px' }}>{m(r.rate)}</td><td style={{ ...mono, textAlign: 'right', padding: '15px 4px' }}>{m(r.total)}</td></tr>)}</tbody></table>
    </div>
    {doc.note_client && <div data-testid="doc-message" style={{ margin: '24px 0', padding: '10px 14px', borderLeft: `3px solid ${C.border}`, fontSize: 13, whiteSpace: 'pre-wrap' }}>{doc.note_client}</div>}
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 30 }}><div style={{ width: narrow ? '100%' : '55%' }} data-testid="doc-totals">
      {[[doc.gst_inclusive && doc.tax?.enabled !== false ? `Subtotal incl. ${doc.tax?.label || 'GST'}` : 'Subtotal', m(doc.subtotal)], ...(doc.discount?.enabled && doc.discount_amount > 0 ? [[`Discount${doc.discount.reason ? ` · ${doc.discount.reason}` : ''}${doc.discount.type !== 'flat' ? ` (${doc.discount.value}%)` : ''}`, `−${m(doc.discount_amount)}`, 'doc-discount']] : []), ...(doc.tax?.enabled !== false && !doc.gst_inclusive ? [[`${doc.tax?.label || 'GST'} (${Number(doc.tax?.rate ?? 10)}%)`, m(doc.tax_amount)]] : [])].map(([k, v, tid]) => <div key={k as string} data-testid={tid as string} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 4px', borderBottom: `1px solid ${C.border}` }}><span>{k}</span><span style={mono}>{v}</span></div>)}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '10px 4px', fontFamily: FONT.bodySemi, borderBottom: `2px solid ${C.text}` }}><span>Total</span><span style={mono}>{m(doc.total)}</span></div>
      {doc.gst_inclusive && doc.tax?.enabled !== false && <div data-testid="doc-gst-incl" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, padding: '3px 4px', color: C.textMuted }}><span>Includes {doc.tax?.label || 'GST'} {Number(doc.tax?.rate ?? 10)}%</span><span style={mono}>{m(doc.tax_amount)}</span></div>}
      {paid > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 4px', color: GREEN }}><span>Paid</span><span style={mono}>−{m(paid)}</span></div>}
      {processing ? <><div data-testid="doc-balance-processing" style={{ display: 'flex', justifyContent: 'space-between', background: '#FBF3E4', borderRadius: 8, padding: '14px 16px', marginTop: 14, color: '#B7791F', fontFamily: FONT.bodySemi, fontSize: 15 }}><span>Payment processing</span><span style={mono}>{m(bal)}</span></div>
        <div data-testid="doc-processing-note" style={{ fontSize: 12, color: C.textSecondary, marginTop: 6, lineHeight: 1.5 }}>Your bank is confirming your PayTo payment. This page shows Paid as soon as it is confirmed. Nothing more to do.</div></>
        : <div data-testid="doc-balance-box" style={{ display: 'flex', justifyContent: 'space-between', background: '#EEF4F0', borderRadius: 8, padding: '14px 16px', marginTop: 14, color: GREEN, fontFamily: FONT.bodySemi, fontSize: 15 }}><span>{isPaid ? 'Paid in full' : 'Balance due'}</span><span style={mono}>{isPaid ? '' : m(bal)}</span></div>}
    </div></div>
    {doc.credits?.length > 0 && <div style={{ marginTop: 44 }} data-testid="doc-credits"><div style={SL}>Credits applied</div>{doc.credits.map((c: any) => <div key={c.credit_note_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 4px', borderBottom: `1px solid ${C.border}` }}><span>{c.number}</span><span style={{ color: C.textMuted }}>{c.reason}</span><span style={mono}>−{m(c.amount)}</span></div>)}</div>}
    {doc.payments?.length > 0 && <div style={{ marginTop: 44 }} data-testid="doc-payments"><div style={SL}>Payments received</div>{doc.payments.map((p: any) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 4px', borderBottom: `1px solid ${C.border}` }}><span>{fmtDate(p.date)}</span><span style={{ color: C.textMuted }}>{String(p.method || '').replace(/_/g, ' ').replace(/^\w/, (c: string) => c.toUpperCase())}{p.notes ? ` · ${p.notes}` : ''}</span><span style={mono}>{m(p.amount)}</span></div>)}</div>}
    {!isPaid && !processing && <div style={{ marginTop: 44 }} data-testid="doc-how-to-pay" id="how-to-pay"><div style={SL}>How to pay</div>
      {doc.pay_online ? <div data-testid="doc-pay-online" style={{ ...card, padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><b style={{ fontSize: 14 }}>Pay online</b><span style={{ ...mono, fontSize: 15 }} data-testid="doc-pay-balance">{m(bal)}</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1fr 1fr', gap: 12, marginTop: 14 }}>
          <PayChoice k="card" icon={<CardIcon />} title="Card" sub="Debit or credit card, Apple Pay or Google Pay" pay={{ onPay, paying, payErr }} />
          <PayChoice k="payto" icon={<BankIcon />} title="Bank (PayTo)" sub="Approve it in your banking app" pay={{ onPay, paying, payErr }} />
        </div>
        {!!payErr && <div data-testid="pay-error" role="alert" style={{ fontSize: 12.5, color: C.danger, marginTop: 10, lineHeight: 1.5 }}>{payErr}</div>}
        <div style={{ fontSize: 12, color: C.textMuted, marginTop: 10, lineHeight: 1.5 }}>The money goes to {bp.business_name || doc.business_name} through Stripe, with the invoice number as the reference. This invoice shows Paid as soon as your payment goes through.</div>
      </div> : <div style={card} data-testid="doc-bank"><b>Bank transfer</b>{doc.bank_details?.acc_no || doc.bank_details?.bsb ? <div style={{ fontSize: 12.5, display: 'grid', gridTemplateColumns: '100px 1fr', rowGap: 2, marginTop: 4 }}><span style={{ color: C.textMuted }}>Account name</span><span>{doc.bank_details.account_name}</span><span style={{ color: C.textMuted }}>BSB</span><span style={mono}>{doc.bank_details.bsb}</span><span style={{ color: C.textMuted }}>Account no.</span><span style={mono}>{doc.bank_details.acc_no}</span><span style={{ color: C.textMuted }}>Reference</span><b style={mono} data-testid="doc-bank-reference">{doc.invoice_number}</b></div> : <div style={{ fontSize: 12.5, marginTop: 4 }}><span style={{ color: C.textMuted }}>Reference </span><b style={mono} data-testid="doc-bank-reference">{doc.invoice_number}</b><div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>Bank details available on request.</div></div>}<div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>Please use the invoice number as the reference so we can match it.</div></div>}
    </div>}
    <div style={{ marginTop: 44 }} data-testid="doc-terms"><div style={SL}>Payment terms</div><div style={{ fontSize: 12.5, color: C.textMuted }}>Payable within {doc.terms_days ?? 14} days of the issue date. {doc.terms_text}</div></div>
    <div style={{ textAlign: 'center', marginTop: 52, borderTop: `1px solid ${C.border}`, paddingTop: 24 }}><div style={{ fontFamily: FONT.display, fontSize: 16 }}>{doc.footer_text || 'Thank you for your business.'}</div><div style={{ fontSize: 12, color: C.textMuted }}>Questions? Call {bp.phone} or email {bp.email}.</div></div>
  </div>;
}
```
