// Approved variations shown inside the accepted quote — read from the server's `variation_block`, never part of the quote's lines or its save.
import React from 'react';
import { C, FONT, UNIT } from './estModel';
import { Sheet, btn } from './ui';
import { usePhone } from '../../phone/phoneKit';
import { fmtDate, money } from '../../../utils/format';

export type VItem = { id: string; project_id?: string; title: string; description?: string; area?: string | null; area_id?: string | null; approved_by?: string | null; approved_at?: string; timeframe?: string | null; price: number; gst: number; amount: number; lines: { name: string; qty: number; unit: string; rate: number; amount: number }[] };
export type VBlock = { count: number; prices: number; gst: number; amount: number; accepted_total: number; total_now: number; gst_on_top: boolean; tax_label: string; tax_rate: number; project_id?: string; items: VItem[] };
const mono: React.CSSProperties = { fontFamily: FONT.mono };
const qty = (n: number) => Number(n).toLocaleString('en-AU', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const unit = (u: string) => UNIT[u] || u;
const s = (n: number) => (n === 1 ? '' : 's');

/** The block, only while the quote is Accepted. */
export const variationBlock = (est: any): VBlock | null => (est && est.status === 'accepted' && est.variation_block && est.variation_block.items?.length ? est.variation_block : null);
/** One Variations section after the quoted areas: a row per approved variation (title, area, when, its price); its lines open in the right-hand panel. */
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

const row: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 13, padding: '3px 0' };
export function VariationPanel({ v, b, onClose, onJob }: { v: VItem; b: VBlock; onClose: () => void; onJob: () => void }) {
  const tall = usePhone() ? { minHeight: 44 } : {};
  const lbl: React.CSSProperties = { fontSize: 10.5, letterSpacing: 1.1, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi };
  return <Sheet width={440} onClose={onClose} testID="variation-panel" header={<div style={{ fontFamily: FONT.display, fontSize: 20 }}>Variation</div>}
    footer={<><button data-testid="variation-panel-close" onClick={onClose} style={{ ...btn('ghost'), ...tall }}>Close</button><button data-testid="variation-panel-job" onClick={onJob} style={{ ...btn('primary'), ...tall }}>Open on the job</button></>}>
    <div><span style={{ display: 'inline-flex', padding: '2px 9px', borderRadius: 99, fontSize: 11.5, fontFamily: FONT.bodySemi, background: '#E7F5EC', color: '#1C8A4B' }}>Approved</span>
      <div data-testid="variation-panel-title" style={{ fontFamily: FONT.display, fontSize: 21, marginTop: 8, overflowWrap: 'anywhere' }}>{v.title}</div>
      <div data-testid="variation-panel-meta" style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 3 }}>{v.area || 'Whole job'} · approved by {v.approved_by || 'the client'} on {fmtDate(v.approved_at)}{v.timeframe ? ` · ${v.timeframe}` : ''}</div></div>
    {v.description ? <div style={{ fontSize: 13.5, lineHeight: '20px', whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{v.description}</div> : null}
    {v.lines.length > 0 && <div><div style={lbl}>Lines</div>{v.lines.map((l, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '7px 0', borderBottom: `1px solid ${C.border}`, fontSize: 13 }}><span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{l.name}<div style={{ fontSize: 12, color: C.textMuted, ...mono }}>{qty(l.qty)} {unit(l.unit)} × {money(l.rate)}</div></span><span style={{ ...mono, whiteSpace: 'nowrap' }}>{money(l.amount)}</span></div>)}</div>}
    <div data-testid="variation-panel-money" style={{ fontSize: 13.5 }}>
      <div style={row}><span style={{ color: C.textSecondary }}>Price</span><span style={mono}>{money(v.price)}</span></div>
      {v.gst > 0 && <div style={row}><span style={{ color: C.textSecondary }}>{b.tax_label} {b.tax_rate}%</span><span style={mono}>{money(v.gst)}</span></div>}
      <div style={{ ...row, fontWeight: 700, fontSize: 15, borderTop: `1px solid ${C.border}`, marginTop: 4, paddingTop: 7 }}><span>The client pays</span><span style={mono}>{money(v.amount)}</span></div>
    </div>
    <div style={{ fontSize: 12.5, color: C.textMuted, lineHeight: '18px' }}>A variation is made, sent and changed on the job. The quote shows it once the client has approved it; the quote the client accepted stays as it was.</div>
  </Sheet>;
}
