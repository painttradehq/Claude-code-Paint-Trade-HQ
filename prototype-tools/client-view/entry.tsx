// The client view of the quote and the invoice, rendered by the app's own components (src/, copied unchanged by fetch.sh),
// inside the same wrappers the builders use (Builder.tsx line 165, InvoiceBuilder.tsx line 191). Only the dark bar on top is the prototype's.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { ClientDoc, recomputeDoc } from './src/components/estimate/v2/ClientDoc';
import { PresentationPages } from './src/components/estimate/v2/PresentationPages';
import { InvoiceDoc } from './src/components/invoice/v2/InvoiceDoc';
// Proposed versions (next/): copies of the two views with only the top swapped, from the header down to "What we will do"
import { ClientDoc as ClientDocA } from './next/ClientDocA';
import { ClientDoc as ClientDocB } from './next/ClientDocB';
import { InvoiceDoc as InvoiceDocA } from './next/InvoiceDocA';
import { InvoiceDoc as InvoiceDocB } from './next/InvoiceDocB';
import { C, FONT } from './src/components/calendar/categories';
import { EST, QDOC, INV, INV_FIRST } from './sample';

declare const __REV__: string;
const DESKTOP_BREAKPOINT = 768; // AdminShell.tsx, web

function useWidth() {
  const [w, setW] = React.useState(window.innerWidth);
  React.useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return w;
}

const tab = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'Arial, sans-serif' });

function App() {
  const [view, setView] = React.useState<'quote' | 'invoice'>('quote');
  const [hdr, setHdr] = React.useState<'a' | 'b' | 'today'>('a');
  const [part, setPart] = React.useState<'quote' | 'pres'>('pres');
  const QuoteDoc = { a: ClientDocA, b: ClientDocB, today: ClientDoc }[hdr]; const InvDoc = { a: InvoiceDocA, b: InvoiceDocB, today: InvoiceDoc }[hdr];
  const phone = useWidth() < DESKTOP_BREAKPOINT;
  const clientDoc = React.useMemo(() => recomputeDoc(QDOC, []), []);
  const est = EST;
  // Builder.tsx line 104, as it is
  // New (A): the quote ends at "Thank you"; the presentation is its own page behind a Quote / Presentation switch,
  // copied from the client's own page (app/quote/[token].tsx lines 54-62). Today: the builder appends it, as now (Builder.tsx line 104).
  const hasPres = !!est.presentation_enabled; const split = hdr === 'a' && hasPres;
  const go = (k: 'quote' | 'pres') => { setPart(k); window.scrollTo(0, 0); };
  const ghost: React.CSSProperties = { padding: '9px 14px', borderRadius: 8, fontSize: 13.5, fontFamily: FONT.bodySemi, cursor: 'pointer', border: `1px solid ${C.border}`, background: '#fff', color: C.text, display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }; // ui.tsx btn('ghost')
  const presNode = split ? <div style={{ textAlign: 'center', marginTop: 18 }}><button type="button" data-testid="see-presentation" onClick={() => go('pres')} style={ghost}>See our presentation ›</button></div> : hasPres ? <PresentationPages pres={est.presentation} business={clientDoc.business_profile || {}} /> : null;
  const pageSwitch = split ? <div style={{ padding: phone ? '12px 12px 0' : 0 }}><div style={{ maxWidth: 860, margin: '0 auto 12px', display: 'flex', justifyContent: 'center' }}>
    <div data-testid="page-switch" style={{ display: phone ? 'flex' : 'inline-flex', width: phone ? '100%' : undefined, boxSizing: 'border-box', background: C.sunken, border: `1px solid ${C.border}`, borderRadius: 10, padding: 3, gap: 2 }}>
      {([['quote', 'Estimate'], ['pres', 'Presentation']] as const).map(([k, l]) => <button key={k} type="button" data-testid={`switch-${k}`} aria-pressed={part === k} onClick={() => go(k)} style={{ border: 0, cursor: 'pointer', borderRadius: 8, padding: phone ? '8px 0' : '7px 18px', flex: phone ? 1 : undefined, minHeight: phone ? 40 : undefined, fontSize: 13.5, fontFamily: FONT.bodySemi, background: part === k ? '#fff' : 'transparent', color: part === k ? C.text : C.textSecondary, boxShadow: part === k ? '0 1px 3px rgba(0,0,0,.10)' : 'none' }}>{l}</button>)}
    </div></div></div> : null;
  const presCard = <div data-testid="presentation-card" style={{ background: '#fff', color: C.text, padding: phone ? 18 : 48, borderRadius: 12, boxShadow: '0 2px 30px rgba(0,0,0,0.08)', maxWidth: 860, margin: '0 auto', boxSizing: 'border-box' }}><PresentationPages pres={est.presentation} business={clientDoc.business_profile || {}} narrow={phone} own /></div>;
  const clientNode = <QuoteDoc est={est} doc={clientDoc} business={{ ...(clientDoc.business_profile || {}), business_name: clientDoc.business_name || clientDoc.business_profile?.business_name, footer_text: clientDoc.business_profile?.pdf_layout?.estimate_footer_text }} sections={clientDoc.business_profile?.pdf_layout?.estimate} presentation={presNode} />;
  const quote = <div data-testid="builder-root" style={{ fontFamily: FONT.body, color: C.text, background: C.bg, minHeight: '100%' }}>
    <div data-testid="client-view" style={{ padding: phone ? 0 : 24 }}>{pageSwitch}{split && part === 'pres' ? presCard : clientNode}</div>
  </div>;
  // InvoiceBuilder.tsx lines 168 and 191, as they are
  const first = INV_FIRST;
  const invNode = <InvDoc doc={INV} />;
  const invoice = <div data-testid="invoice-root" style={{ fontFamily: FONT.body, color: C.text, background: C.bg, minHeight: '100%', overflow: 'hidden' }}>
    <div data-testid="client-view" style={{ maxWidth: 900, margin: phone ? '16px auto 96px' : '24px auto', padding: phone ? '0 16px' : '0 20px' }}><div data-testid="client-view-caption" style={{ fontSize: 12.5, color: C.textSecondary, marginBottom: 10 }}>This is exactly what {first || 'the client'} sees on the invoice link and in the PDF.</div>{invNode}</div>
  </div>;
  return <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: C.bg }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '12px 16px 10px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ fontFamily: FONT.display, fontSize: 17 }}>{hdr === 'today' ? 'Client view — exactly as the app shows it today' : 'Client view — new (invoice: today’s layout with more space). Estimate: top as today with more space; more gap between sections; "Quote" → "Estimate"; "What we will do" renamed "Scope of work"; more space between lines and rooms; no total beside "Scope of work"; room notes under their lines; ends at "Thank you", presentation on its own page; no "Items marked Optional…" line; Payment terms beside the totals (the rest exactly as today)'}</div>
      <div style={{ fontSize: 12, color: '#B9B4A8', marginTop: 2 }}>The app's own code from GitHub main ({__REV__}) and its fonts · made-up client · logo and photos are stand-ins</div>
      <div style={{ display: 'flex', gap: 6, marginTop: 10, overflowX: 'auto' }}>
        <button type="button" data-testid="tab-quote" style={tab(view === 'quote' && !(part === 'pres' && hdr === 'a'))} onClick={() => { setView('quote'); setPart('quote'); window.scrollTo(0, 0); }}>Estimate · Client view</button>
        <button type="button" data-testid="tab-invoice" style={tab(view === 'invoice')} onClick={() => { setView('invoice'); window.scrollTo(0, 0); }}>Invoice · Client view</button>
        <button type="button" data-testid="tab-presentation" style={tab(view === 'quote' && part === 'pres' && hdr === 'a')} onClick={() => { setView('quote'); setHdr('a'); setPart('pres'); window.scrollTo(0, 0); }}>Presentation · Client view</button>
        <span style={{ width: 1, background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />
        <button type="button" data-testid="hdr-a" style={tab(hdr === 'a')} onClick={() => { setHdr('a'); setPart('quote'); }}>New</button>
        <button type="button" data-testid="hdr-today" style={tab(hdr === 'today')} onClick={() => { setHdr('today'); setPart('quote'); }}>Today</button>
      </div>
    </div>
    <div style={{ flex: 1 }}>{view === 'quote' ? quote : invoice}</div>
  </div>;
}

createRoot(document.getElementById('app')!).render(<App />);
