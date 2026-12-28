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
  const QuoteDoc = { a: ClientDocA, b: ClientDocB, today: ClientDoc }[hdr]; const InvDoc = { a: InvoiceDocA, b: InvoiceDocB, today: InvoiceDoc }[hdr];
  const phone = useWidth() < DESKTOP_BREAKPOINT;
  const clientDoc = React.useMemo(() => recomputeDoc(QDOC, []), []);
  const est = EST;
  // Builder.tsx line 104, as it is
  const clientNode = <QuoteDoc est={est} doc={clientDoc} business={{ ...(clientDoc.business_profile || {}), business_name: clientDoc.business_name || clientDoc.business_profile?.business_name, footer_text: clientDoc.business_profile?.pdf_layout?.estimate_footer_text }} sections={clientDoc.business_profile?.pdf_layout?.estimate} presentation={est.presentation_enabled ? <PresentationPages pres={est.presentation} business={clientDoc.business_profile || {}} /> : null} />;
  const quote = <div data-testid="builder-root" style={{ fontFamily: FONT.body, color: C.text, background: C.bg, minHeight: '100%' }}>
    <div data-testid="client-view" style={{ padding: phone ? 0 : 24 }}>{clientNode}</div>
  </div>;
  // InvoiceBuilder.tsx lines 168 and 191, as they are
  const first = INV_FIRST;
  const invNode = <InvDoc doc={INV} />;
  const invoice = <div data-testid="invoice-root" style={{ fontFamily: FONT.body, color: C.text, background: C.bg, minHeight: '100%', overflow: 'hidden' }}>
    <div data-testid="client-view" style={{ maxWidth: 900, margin: phone ? '16px auto 96px' : '24px auto', padding: phone ? '0 16px' : '0 20px' }}><div data-testid="client-view-caption" style={{ fontSize: 12.5, color: C.textSecondary, marginBottom: 10 }}>This is exactly what {first || 'the client'} sees on the invoice link and in the PDF.</div>{invNode}</div>
  </div>;
  return <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: C.bg }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '12px 16px 10px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ fontFamily: FONT.display, fontSize: 17 }}>{hdr === 'today' ? 'Client view — exactly as the app shows it today' : `Client view — variation ${hdr.toUpperCase()}: ${hdr === 'a' ? 'Letterhead' : 'Brand band'} (from "What we will do" down: exactly as today)`}</div>
      <div style={{ fontSize: 12, color: '#B9B4A8', marginTop: 2 }}>The app's own code from GitHub main ({__REV__}) and its fonts · made-up client · logo and photos are stand-ins</div>
      <div style={{ display: 'flex', gap: 6, marginTop: 10, overflowX: 'auto' }}>
        <button type="button" data-testid="tab-quote" style={tab(view === 'quote')} onClick={() => { setView('quote'); window.scrollTo(0, 0); }}>Quote · Client view</button>
        <button type="button" data-testid="tab-invoice" style={tab(view === 'invoice')} onClick={() => { setView('invoice'); window.scrollTo(0, 0); }}>Invoice · Client view</button>
        <span style={{ width: 1, background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />
        <button type="button" data-testid="hdr-a" style={tab(hdr === 'a')} onClick={() => setHdr('a')}>A · Letterhead</button>
        <button type="button" data-testid="hdr-b" style={tab(hdr === 'b')} onClick={() => setHdr('b')}>B · Brand band</button>
        <button type="button" data-testid="hdr-today" style={tab(hdr === 'today')} onClick={() => setHdr('today')}>Today</button>
      </div>
    </div>
    <div style={{ flex: 1 }}>{view === 'quote' ? quote : invoice}</div>
  </div>;
}

createRoot(document.getElementById('app')!).render(<App />);
