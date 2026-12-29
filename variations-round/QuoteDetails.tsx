/** Round 31 fix 2 — Quote total section at the bottom of the paper (replaces the rail's totals) and the Quote details drawer (payments · presentation pages · crew notes). */
import { variationBlock } from './Variations';
import { PlanCard, usePlan, hasFeature } from '../../PlanCard';
import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { useDrawerOpen } from '../../../utils/drawerOpen';
import { C, Est, FONT, ProductCard, paintSummary } from './estModel';
import { DiscountBox, defaultStages, stageLabels } from './Dialogs';
import { btn, inp } from './ui';
import { Portal } from '../../timesheets/tsUtils';
import { usePhone } from '../../phone/phoneKit';
import { QuoteAttachmentsSection } from '../../files/AttachmentHomes';

import { money } from '../../../utils/format';
import { countLine, coverPhoto } from './PresentationPages';
const mono: React.CSSProperties = { fontFamily: 'JetBrains Mono, ui-monospace, monospace' };
const kicker: React.CSSProperties = { fontSize: 10.5, letterSpacing: 1.2, textTransform: 'uppercase', fontFamily: FONT.bodySemi, color: C.textMuted, marginBottom: 8 };
// Round 87 §15 — module scope: defined inside the drawer it remounted its children (and dropped input focus) on every keystroke
const Sec = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => <div data-testid={id} style={{ padding: '18px 22px', borderBottom: `1px solid ${C.border}` }}><div style={kicker}>{title}</div>{children}</div>;
const RR = ({ l, v, testID, bold }: { l: string; v: string; testID?: string; bold?: boolean }) => <div data-testid={testID} style={{ display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: bold ? 15 : 13, fontWeight: bold ? 700 : 400, padding: '3px 0', borderTop: bold ? `1px solid ${C.border}` : undefined, marginTop: bold ? 4 : 0 }}><span style={{ color: bold ? C.text : C.textSecondary }}>{l}</span><span style={mono}>{v}</span></div>;

export function QuoteTotal({ est, tot, update, cards = [] }: { est: Est; tot: { subtotal: number; discount: number; tax: number; total: number; optional: number; hours: number; days: number; inclusive?: boolean; paintTotal?: number }; update: (fn: (e: Est) => Est) => void; cards?: ProductCard[] }) {
  const nPaint = est.paint_charge ? paintSummary(est, cards).length : 0;  // Round 88 — the Paint row above the discount line
  const tl = est.tax?.label || 'GST'; const tr = est.tax?.rate ?? 10; const incl = !!tot.inclusive;  // Round 72
  const phone = usePhone();  // Round 10 — no Σ column, rows full width
  const vb = variationBlock(est);  // approved variations since the acceptance: the accepted total stays, a Total now is shown under it
  return <div data-testid="eb-totals" style={phone ? { marginTop: 30 } : { display: 'grid', gridTemplateColumns: '44px minmax(0,1fr)', gap: 10, marginTop: 34 }}>
    {!phone && <div style={{ fontFamily: FONT.display, fontSize: 22, color: C.textMuted, paddingTop: 4 }}>Σ</div>}
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, borderBottom: `2px solid ${C.text}`, paddingBottom: 8, ...(phone ? { flexDirection: 'column', alignItems: 'stretch', gap: 4 } : {}) }}>
        <div style={{ flex: 1 }}><div style={{ fontFamily: FONT.display, fontSize: 22 }}>Quote total</div><div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 2 }}>{tot.hours > 0 ? `${tot.hours.toFixed(1)} labour hours · about ${Math.max(0.5, Math.round(tot.days * 2) / 2)} days for one painter` : 'No labour hours yet'}{tot.optional > 0 ? ` · optional extras not included: + ${money(tot.optional)}` : ''}</div></div>
        <div style={{ textAlign: phone ? 'left' : 'right' }}>{vb && <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi }}>Total now</div>}<div data-testid="eb-total" style={{ ...mono, fontSize: 26, fontWeight: 700 }}>{money(vb ? vb.total_now : tot.total)}</div></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 10 }}><div style={{ width: phone ? '100%' : 360, maxWidth: '100%' }}>
        {vb ? <>
          <RR l="Quote as accepted" v={money(tot.total)} testID="eb-total-row" />
          <RR l={`Approved variations · ${vb.count}`} v={`+ ${money(vb.amount)}`} testID="eb-variations-row" />
          <RR l="Total now" v={money(vb.total_now)} bold testID="eb-total-now" />
          <div data-testid="eb-gst-incl" style={{ display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 12, color: C.textMuted, padding: '3px 0' }}><span>Includes {tl} {tr}%</span><span style={{ ...mono, color: C.textSecondary }}>{money(Math.round((tot.tax + (vb.gst || 0)) * 100) / 100)}</span></div>
        </> : <>
        <RR l={incl ? `Subtotal incl. ${tl}` : 'Subtotal'} v={money(tot.subtotal)} testID="eb-subtotal" />
        {!!est.paint_charge && <RR l={`Paint · ${nPaint} product${nPaint === 1 ? '' : 's'} at your prices (in the subtotal)`} v={money(tot.paintTotal || 0)} testID="eb-paint-row" />}
        {(est.status !== 'accepted' || est.discount?.enabled) && <DiscountBox est={est} update={update} amount={tot.discount} light />}
        {incl ? <>
          <RR l={vb ? 'Quote as accepted' : 'Total'} v={money(tot.total)} bold testID="eb-total-row" />
          <div data-testid="eb-gst-incl" style={{ display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 12, color: C.textMuted, padding: '3px 0' }}><span>Includes {tl} {tr}%</span><span data-testid="eb-gst" style={{ ...mono, color: C.textSecondary }}>{money(tot.tax)}</span></div>
        </> : <>
          <RR l={`${tl} ${tr}%`} v={money(tot.tax)} testID="eb-gst" />
          <RR l={vb ? 'Quote as accepted' : `Total incl. ${tl}`} v={money(tot.total)} bold testID="eb-total-row" />
        </>}
        </>}
      </div></div>
    </div>
  </div>;
}

const PLANS: Record<number, number[]> = { 2: [30, 70], 3: [20, 40, 40], 4: [20, 30, 30, 20] };
const COLS = ['#4B3E86', '#2E7DA1', '#1C8A4B', '#B7791F'];

export function QuoteDetailsDrawer({ est, total, update, onClose, say, onEditPres }: { est: Est; total: number; update: (fn: (e: Est) => Est) => void; onClose: () => void; say: (m: string) => void; onEditPres?: (tab: 'blocks' | 'tailor') => void }) {
  useDrawerOpen();
  const stages: { label: string; pct: number | string }[] = est.payment_plan?.stages || defaultStages(20, 1);
  const [notes, setNotes] = useState(est.crew_notes || ''); const [vis, setVis] = useState(est.crew_visible !== false); const [savingNotes, setSavingNotes] = useState(false);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const setStages = (s: { label: string; pct: number | string }[]) => update((e) => ({ ...e, payment_plan: { deposit_pct: parseFloat(String(s[0]?.pct)) || 0, progress_count: Math.max(0, s.length - 2), stages: s } }));
  const setPlan = (n: number) => setStages(PLANS[n].map((pct, i) => ({ label: stageLabels(n - 2)[i], pct })));
  const sum = Math.round(stages.reduce((a, s) => a + (parseFloat(String(s.pct)) || 0), 0) * 100) / 100; const ok = sum === 100;
  const presOn = !!est.presentation_enabled; const pres = (est.presentation as any) || null; const presSnap = usePlan(); const presAllowed = hasFeature(presSnap, 'presentation');
  const phone = usePhone(); const tall = phone ? { minHeight: 44, fontSize: 16 } : {}; const b40 = phone ? { minHeight: 40 } : {};
  const [tpls, setTpls] = useState<any[] | null>(null);
  useEffect(() => { api.get('/estimate/presentation-templates').then((r) => setTpls(r.data || [])).catch(() => setTpls([])); }, []);  // null = loading  // Round 74 — the cards describe the business's real templates
  const isSel = (t: any) => (pres?.template_id && pres.template_id === t.id) || (!pres?.template_id && pres?.name === t.name);
  const pick = (t: any) => update((x) => ({ ...x, presentation: { ...t, id: undefined, owner_admin_id: undefined, createdAt: undefined, updatedAt: undefined, summary: undefined, description: undefined, template_id: t.id, changed: false } }));
  const [swapTo, setSwapTo] = useState<any>(null); const [resetAsk, setResetAsk] = useState(false);
  const fromTpl = (tpls || []).find((t) => t.id === pres?.template_id) || null; const changed = !!pres?.changed; const cap = (v: string) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : '');
  const saveNotes = async () => { setSavingNotes(true); try { await api.patch(`/estimates/${est.id}`, { crew_notes: notes, crew_visible: vis }); update((e) => ({ ...e, crew_notes: notes, crew_visible: vis })); say('Crew notes saved'); } catch { say('Could not save the notes'); } finally { setSavingNotes(false); } };
  const drawer = <div onMouseDown={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(20,18,30,0.35)', zIndex: 10000, display: 'flex', justifyContent: 'flex-end' }}>
    <aside data-testid="eb-drawer" onMouseDown={(e) => e.stopPropagation()} style={{ width: phone ? '100vw' : 520, maxWidth: '100vw', height: '100%', background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '-16px 0 40px rgba(0,0,0,0.18)', fontFamily: FONT.body, color: C.text }}>
      <div style={{ padding: phone ? '10px 6px 10px 16px' : '18px 22px 14px', borderBottom: `1px solid ${C.border}`, display: 'flex', gap: 12, alignItems: 'flex-start' }}><div style={{ flex: 1 }}><div style={{ fontFamily: FONT.display, fontSize: 21 }}>Quote details</div><div style={{ fontSize: 13, color: C.textSecondary, marginTop: 3 }}>How this quote is paid, what follows it, and what the crew needs to know.</div></div><button data-testid="ed-close" aria-label="Close" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1, color: C.textSecondary, ...(phone ? { width: 44, height: 44, flex: 'none' } : {}) }}>×</button></div>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <Sec id="ed-payments" title="Deposit & payments">
          <div style={{ display: 'inline-flex', background: C.sunken, borderRadius: 9, padding: 3, gap: 2, marginBottom: 12 }}>{[2, 3, 4].map((n) => <button key={n} data-testid={`ed-plan-${n}`} onClick={() => setPlan(n)} style={{ ...b40, padding: '5px 12px', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 12.5, fontFamily: FONT.bodySemi, background: stages.length === n ? '#fff' : 'transparent', color: stages.length === n ? C.text : C.textSecondary }}>{n} payments</button>)}</div>
          <div data-testid="ed-plan-bar" style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: C.sunken, marginBottom: 10 }}>{stages.map((s, i) => <div key={i} style={{ width: `${Math.max(0, Math.min(100, parseFloat(String(s.pct)) || 0))}%`, background: COLS[i % COLS.length] }} />)}</div>
          {stages.map((s, i) => <div key={i} style={{ display: 'grid', gridTemplateColumns: phone ? '10px minmax(0,1fr) 76px 78px' : '10px minmax(0,1fr) 84px 96px', gap: 8, alignItems: 'center', padding: '4px 0' }}><span style={{ width: 10, height: 10, borderRadius: 5, background: COLS[i % COLS.length] }} /><input data-testid={`ed-name-${i}`} value={s.label} onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} style={{ ...inp, padding: '5px 8px', ...tall }} /><input data-testid={`ed-pct-${i}`} type="number" min={0} max={100} value={s.pct} onChange={(e) => setStages(stages.map((x, j) => (j === i ? { ...x, pct: e.target.value } : x)))} style={{ ...inp, padding: '5px 8px', textAlign: 'right', ...tall }} /><span style={{ ...mono, fontSize: 13, textAlign: 'right' }}>{money(total * ((parseFloat(String(s.pct)) || 0) / 100))}</span></div>)}
          <div data-testid="ed-plan-sum" style={{ fontSize: 12.5, marginTop: 8, color: ok ? C.textSecondary : C.danger }}>{ok ? `Client pays ${money(total * ((parseFloat(String(stages[0]?.pct)) || 0) / 100))} to book the job, the rest as the work lands.` : `${sum}% — the payments must add up to 100%.`}</div>
          <button data-testid="ed-plan-defaults" onClick={() => setStages(defaultStages(20, 1))} style={{ ...btn('ghost', true), marginTop: 10, ...b40 }}>Use Quote setup defaults</button>
        </Sec>
        <Sec id="ed-gst" title={est.tax?.label || 'GST'}>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5, fontFamily: FONT.bodyMed }}><input type="checkbox" data-testid="ed-gst-toggle" checked={!!est.tax?.inclusive} onChange={(e) => { const on = e.target.checked; update((x) => ({ ...x, tax: { ...(x.tax || { enabled: true, rate: 10, label: 'GST' }), inclusive: on } })); say(on ? `This quote's prices now include ${est.tax?.label || 'GST'}` : `${est.tax?.label || 'GST'} is added at the bottom again`); }} />{est.tax?.inclusive ? `Prices include ${est.tax?.label || 'GST'}` : `${est.tax?.label || 'GST'} added at the bottom`}</label>
          <div data-testid="ed-gst-text" style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 6 }}>{est.tax?.inclusive ? `Every rate on this quote is read as including ${est.tax?.label || 'GST'} ${est.tax?.rate ?? 10}%; the quote shows the total with “includes ${est.tax?.label || 'GST'}”.` : `${est.tax?.label || 'GST'} ${est.tax?.rate ?? 10}% is added under the subtotal; the rates are ex-${est.tax?.label || 'GST'}.`} The rate and the default for new quotes live in Quote set-up › Pricing. Switching changes how the numbers are read, not the numbers.</div>
        </Sec>
        <Sec id="ed-presentation" title="Presentation pages">
          {!presAllowed ? <PlanCard feature="presentation" compact /> : <>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5, fontFamily: FONT.bodyMed }}><input type="checkbox" data-testid="ed-pres-toggle" checked={presOn} onChange={(e) => update((x) => ({ ...x, presentation_enabled: e.target.checked }))} />{presOn ? 'On this quote' : 'Off'}</label>
          <div style={{ fontSize: 12.5, color: C.textSecondary, margin: '6px 0 10px' }}>The pages your client sees with this estimate. Pick a template, then change it for this client if you like — the template stays as it is.</div>
          {tpls === null ? <div data-testid="ed-tpl-loading" style={{ fontSize: 12.5, color: C.textMuted }}>Loading templates…</div>
            : tpls.length === 0 ? <div data-testid="ed-tpl-none" style={{ fontSize: 12.5, color: C.textMuted }}>No presentation template yet — create one under the Estimates gear › Presentation.</div>
            : <div style={{ display: 'grid', gridTemplateColumns: tpls.length > 1 && !phone ? '1fr 1fr' : '1fr', gap: 8, opacity: presOn ? 1 : 0.5 }}>{tpls.map((t) => { const k = String(t.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); const on = isSel(t); return <button key={t.id} data-testid={`ed-tpl-${k}`} disabled={!presOn} onClick={() => (on ? null : changed ? setSwapTo(t) : pick(t))} style={{ textAlign: 'left', border: `1px solid ${on ? C.accent : C.border}`, background: on ? C.accentBg : '#fff', borderRadius: 10, padding: '10px 12px', cursor: presOn ? 'pointer' : 'default' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 13.5 }}>{t.name}</div><div style={{ fontSize: 12, color: C.textSecondary, marginTop: 2 }}>{cap(t.type || 'residential')} · {countLine(t)}</div></button>; })}</div>}
          {swapTo && <div data-testid="ed-pres-switch-ask" style={{ marginTop: 8, padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 10, background: '#fff', fontSize: 13 }}>Switch to “{swapTo.name}”? The changes made for this quote go.<div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}><button data-testid="ed-pres-switch-ok" onClick={() => { pick(swapTo); setSwapTo(null); }} style={{ ...btn('primary', true), ...b40 }}>Switch</button><button data-testid="ed-pres-switch-keep" onClick={() => setSwapTo(null)} style={{ ...btn('ghost', true), ...b40 }}>Keep my changes</button></div></div>}
          {presOn && pres && <div data-testid="ed-pres-own" style={{ marginTop: 10, border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, background: '#fff' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><div style={{ width: 52, height: 68, borderRadius: 8, flexShrink: 0, background: coverPhoto(pres) ? `url(${coverPhoto(pres)}) center/cover` : C.sunken }} />
              <div style={{ minWidth: 0 }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 14 }}>This quote’s pages</div><div data-testid="ed-pres-own-line" style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 2 }}>{pres.name ? `From “${pres.name}” · ` : ''}{countLine(pres)}</div>
                <span data-testid="ed-pres-pill" style={{ display: 'inline-block', marginTop: 6, fontSize: 11.5, fontFamily: FONT.bodySemi, borderRadius: 999, padding: '2px 9px', background: changed ? C.accentBg : C.sunken, color: changed ? C.accent : C.textSecondary }}>{changed ? 'Changed for this quote' : 'Same as the template'}</span></div></div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}><button data-testid="ed-pres-edit" onClick={() => onEditPres?.('blocks')} style={{ ...btn('primary', true), ...b40 }}>✎ Edit for this quote</button><button data-testid="ed-pres-tailor" onClick={() => onEditPres?.('tailor')} style={{ ...btn('ghost', true), ...b40, color: C.accent, background: C.accentBg, borderColor: C.accentBg }}>✦ Tailor with Claude</button></div>
            {changed && fromTpl && (resetAsk ? <div data-testid="ed-pres-reset-ask" style={{ marginTop: 10, fontSize: 12.5, color: C.textSecondary }}>Put this quote’s pages back to “{fromTpl.name}”? The changes made for this quote go.<div style={{ display: 'flex', gap: 8, marginTop: 6 }}><button data-testid="ed-pres-reset-ok" onClick={() => { pick(fromTpl); setResetAsk(false); }} style={{ ...btn('ghost', true), ...b40 }}>Reset</button><button data-testid="ed-pres-reset-cancel" onClick={() => setResetAsk(false)} style={{ ...btn('ghost', true), ...b40 }}>Cancel</button></div></div>
              : <button data-testid="ed-pres-reset" onClick={() => setResetAsk(true)} style={{ border: 0, background: 'none', padding: 0, marginTop: 10, minHeight: phone ? 40 : undefined, fontSize: 12.5, color: C.textMuted, textDecoration: 'underline', cursor: 'pointer' }}>Reset to the template</button>)}
          </div>}
        </>}
        </Sec>
        <Sec id="ed-crew" title="Crew notes">
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, marginBottom: 8 }}><input type="checkbox" data-testid="ed-crew-visible" checked={vis} onChange={(e) => setVis(e.target.checked)} />Visible to the crew</label>
          <textarea data-testid="ed-crew-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Access, parking, keys, pets, what to protect…" style={{ ...inp, width: '100%', resize: 'vertical', ...(phone ? { fontSize: 16 } : {}) }} />
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}><button data-testid="ed-crew-save" onClick={saveNotes} disabled={savingNotes} style={{ ...btn('primary', true), ...b40, flex: 'none' }}>{savingNotes ? 'Saving…' : 'Save notes'}</button><span style={{ fontSize: 12, color: C.textMuted }}>Shown on the job in the crew app once this becomes a project. Never printed on the quote.</span></div>
        </Sec>
        <QuoteAttachmentsSection estimateId={est.id} say={say} />
      </div>
      <div style={{ padding: phone ? '10px 16px calc(10px + env(safe-area-inset-bottom))' : '12px 96px 12px 22px', borderTop: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ flex: 1, fontSize: 12.5, color: C.textSecondary }}>Payments, pages and attachments save as you change them.</span><button data-testid="ed-done" onClick={onClose} style={{ ...btn('primary'), ...(phone ? { minHeight: 44 } : {}) }}>Done</button></div>
    </aside>
  </div>;
  return phone ? <Portal>{drawer}</Portal> : drawer;  // Round 10 — above the shell's phone bar
}
