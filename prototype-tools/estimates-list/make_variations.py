"""Variations preview — writes the 'New' copies beside the app's own files (exact edits; the originals are untouched):
  components/estimate/v2/Builder.new.tsx      — no variation rows inside the areas; a Variations section after the areas; Paint for this job before the total
  components/estimate/v2/Variations.new.tsx   — + VariationsSection (one row per variation; its lines in the right-hand panel, as today)
  components/estimate/v2/QuoteDetails.new.tsx — accepted with variations: Quote as accepted · Approved variations · Total now; the big figure is the total now; no "Add a discount" on an accepted quote
  app/admin/estimates.vnew.tsx                — one amount per row (quote + approved variations); the separate "+ $x · n variations" goes
Usage: python3 make_variations.py <frontend dir>"""
import sys
from pathlib import Path

FE = Path(sys.argv[1])


def edit(src: str, dst: str, pairs: list[tuple[str, str]]) -> None:
    s = (FE / src).read_text()
    for a, b in pairs:
        n = s.count(a)
        assert n == 1, (src, n, a[:90])
        s = s.replace(a, b)
    (FE / dst).write_text(s)
    print("wrote", dst)


V2 = "components/estimate/v2"

# ── Variations.new: the section that replaces the rows inside the areas and the Whole job block
edit(f"{V2}/Variations.tsx", f"{V2}/Variations.new.tsx", [
    ("/** Whole job — shown for the variations that name no area of the quote, even when the quote has no whole-job line. */",
     """/** New — one Variations section after the quoted areas: a row per approved variation (title, area, when, its price); its lines open in the right-hand panel. */
export function VariationsSection({ est, onOpen }: { est: any; onOpen: (v: VItem) => void }) {
  const phone = usePhone(); const b = variationBlock(est); if (!b) return null;
  return <div data-testid="eb-variations" style={phone ? { marginTop: 28 } : { display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', gap: 10, marginTop: 30 }}>
    {!phone && <div style={{ fontFamily: FONT.display, fontSize: 22, color: C.textMuted, paddingTop: 4 }}>+</div>}
    <div style={{ minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, borderBottom: `2px solid ${C.text}`, paddingBottom: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontFamily: FONT.display, fontSize: 22 }}>Variations</div><div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 2 }}>Approved by the client after the quote was accepted</div></div>
        <div data-testid="eb-variations-total" style={{ ...mono, fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap' }}>+ {money(b.prices)}</div>
      </div>
      {b.items.map((v) => <button key={v.id} type="button" data-testid={`variation-row-${v.id}`} onClick={() => onOpen(v)} style={{ display: 'grid', gridTemplateColumns: phone ? 'minmax(0,1fr) auto' : 'minmax(0,1fr) auto 18px', gap: 12, alignItems: 'center', width: '100%', textAlign: 'left', font: 'inherit', color: 'inherit', background: 'none', border: 'none', borderBottom: `1px solid ${C.border}`, padding: '12px 0', minHeight: phone ? 52 : undefined, cursor: 'pointer', boxSizing: 'border-box' }}>
        <div style={{ minWidth: 0 }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 14, overflowWrap: 'anywhere' }}>{v.title}</div>
          <div data-testid={`variation-sub-${v.id}`} style={{ fontSize: 12, color: C.textSecondary, marginTop: 2 }}>{[v.area || null, `approved ${fmtDate(v.approved_at)}`, `${v.lines.length} line${s(v.lines.length)}`].filter(Boolean).join(' · ')}</div></div>
        <div data-testid={`variation-amount-${v.id}`} style={{ ...mono, fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', textAlign: 'right' }}>+ {money(v.price)}</div>
        {!phone && <span aria-hidden style={{ color: C.textMuted, fontSize: 18, lineHeight: 1 }}>›</span>}
      </button>)}
    </div>
  </div>;
}

/** Whole job — shown for the variations that name no area of the quote, even when the quote has no whole-job line. */"""),
])

# ── QuoteDetails.new: the Quote total block
edit(f"{V2}/QuoteDetails.tsx", f"{V2}/QuoteDetails.new.tsx", [
    ("import { TotalNowRows, variationBlock } from './Variations';", "import { variationBlock } from './Variations.new';"),
    ("{vb ? ` · ${vb.count} approved variation${vb.count === 1 ? '' : 's'} since` : ''}", ""),
    ("<div data-testid=\"eb-total\" style={{ ...mono, fontSize: 26, fontWeight: 700 }}>{money(tot.total)}</div>",
     "<div style={{ textAlign: phone ? 'left' : 'right' }}>{vb && <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi }}>Total now</div>}<div data-testid=\"eb-total\" style={{ ...mono, fontSize: 26, fontWeight: 700 }}>{money(vb ? vb.total_now : tot.total)}</div></div>"),
    ("        <RR l={incl ? `Subtotal incl. ${tl}` : 'Subtotal'} v={money(tot.subtotal)} testID=\"eb-subtotal\" />",
     """        {vb ? <>
          <RR l="Quote as accepted" v={money(tot.total)} testID="eb-total-row" />
          <RR l={`Approved variations · ${vb.count}`} v={`+ ${money(vb.amount)}`} testID="eb-variations-row" />
          <RR l="Total now" v={money(vb.total_now)} bold testID="eb-total-now" />
          <div data-testid="eb-gst-incl" style={{ display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 12, color: C.textMuted, padding: '3px 0' }}><span>Includes {tl} {tr}%</span><span style={{ ...mono, color: C.textSecondary }}>{money(Math.round((tot.tax + (vb.gst || 0)) * 100) / 100)}</span></div>
        </> : <>
        <RR l={incl ? `Subtotal incl. ${tl}` : 'Subtotal'} v={money(tot.subtotal)} testID="eb-subtotal" />"""),
    ("<DiscountBox est={est} update={update} amount={tot.discount} light />",
     "{(est.status !== 'accepted' || est.discount?.enabled) && <DiscountBox est={est} update={update} amount={tot.discount} light />}"),
    ("        {vb && <TotalNowRows b={vb} />}", "        </>}"),
])

# ── Builder.new: order — the quoted areas, Variations (only when there are any), Paint for this job, then the total
b = (FE / f"{V2}/Builder.tsx").read_text()
qt = "          <QuoteTotal est={est} tot={tot} update={update} cards={cards} />\n"
pc_start = b.index("          <PaintCard est={est} cards={cards} update={update}")
pc_end = b.index("\n", pc_start) + 1
pc = b[pc_start:pc_end]
assert b.count(qt) == 1 and b.index(qt) < pc_start
b = b[:pc_start] + b[pc_end:]
b = b.replace(qt, "          <VariationsSection est={est} onOpen={setVOpen} />\n" + pc + qt)
(FE / f"{V2}/Builder.new.tmp.tsx").write_text(b)
edit(f"{V2}/Builder.new.tmp.tsx", f"{V2}/Builder.new.tsx", [
    ("import { AreaPlus, VariationPanel, VariationRows, WholeJobVariations, variationBlock, variationsOf } from './Variations';",
     "import { AreaPlus, VariationPanel, VariationRows, VariationsSection, variationBlock } from './Variations.new';"),
    ("import { QuoteDetailsDrawer, QuoteTotal } from './QuoteDetails';", "import { QuoteDetailsDrawer, QuoteTotal } from './QuoteDetails.new';"),
    ("    const vars = a ? variationsOf(b.est, a.id) : [];  // approved variations of this area — shown, never lines of the quote",
     "    const vars: any[] = [];  // New: no variation rows inside the areas — they have their own section after the areas"),
    ("          <WholeJobVariations est={est} onOpen={setVOpen} />\n", ""),
])
(FE / f"{V2}/Builder.new.tmp.tsx").unlink()

# ── Estimates list: one amount per row, the separate variations line goes
edit("app/admin/estimates.tsx", "app/admin/estimates.vnew.tsx", [
    ("const total = (e: Est) => Number(e.total ?? e.totalPrice ?? 0);",
     "const total = (e: Est) => Number(e.total ?? e.totalPrice ?? 0) + (e.status === 'accepted' && e.variations?.count > 0 ? Number(e.variations.amount || 0) : 0);  // New: the quote's amount with its approved variations in it"),
    ("{vr && <Text style={[ph.r, { color: t.colors.accent }]} numberOfLines={1} testID={`estimate-variations-${num}`}>+ {money(e.variations.amount)} · {e.variations.count} variation{e.variations.count === 1 ? '' : 's'}</Text>}", ""),
    ("{e.status === 'accepted' && e.variations?.count > 0 && <View testID={`estimate-variations-${num}`} style={{ alignItems: 'flex-end' }}><Text numberOfLines={1} style={[k.l2, k.mono, { textAlign: 'right', fontSize: 11, lineHeight: 14, color: '#4B3E86' }]}>+ {money(e.variations.amount)}</Text><Text numberOfLines={1} style={[k.l2, { textAlign: 'right', fontSize: 11, lineHeight: 14 }]}>{e.variations.count} variation{e.variations.count === 1 ? '' : 's'}</Text></View>}", ""),
])
