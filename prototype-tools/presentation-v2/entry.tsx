// Presentation makeover mock-up — the client's view (online and PDF) and the editor (template and this quote), with Claude.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { C, FONT } from '../client-view/src/components/calendar/categories';
import { Block, BUSINESS, CLIENT, TEMPLATES, Theme } from './data';
import { PresentationView } from './View';
import { Editor } from './Editor';

function useWidth() { const [w, setW] = React.useState(window.innerWidth); React.useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []); return w; }
const tab = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' });

function App() {
  const w = useWidth(); const phone = w < 768;
  const [view, setView] = React.useState<'web' | 'pdf' | 'template' | 'quote'>('web');
  const [tpl, setTpl] = React.useState<Block[]>(() => TEMPLATES[0].make());
  const [quote, setQuote] = React.useState<Block[]>(() => TEMPLATES[0].make());
  const [theme, setTheme] = React.useState<Theme>({ accent: BUSINESS.accent, font: 'classic' });
  const [part, setPart] = React.useState<'estimate' | 'pres'>('pres');
  const sw = (k: 'estimate' | 'pres', l: string) => <button key={k} type="button" onClick={() => { setPart(k); window.scrollTo(0, 0); }} style={{ border: 0, cursor: 'pointer', borderRadius: 8, padding: phone ? '8px 0' : '7px 18px', flex: phone ? 1 : undefined, minHeight: phone ? 40 : undefined, fontSize: 13.5, fontFamily: FONT.bodySemi, background: part === k ? '#fff' : 'transparent', color: part === k ? C.text : C.textSecondary, boxShadow: part === k ? '0 1px 3px rgba(0,0,0,.10)' : 'none' }}>{l}</button>;
  const client = <div style={{ maxWidth: 980, margin: '0 auto', padding: phone ? '12px 0 40px' : '20px 20px 60px' }}>
    <div style={{ padding: phone ? '0 12px' : 0, display: 'flex', justifyContent: 'center', marginBottom: 12 }}><div style={{ display: phone ? 'flex' : 'inline-flex', width: phone ? '100%' : undefined, background: C.sunken, border: `1px solid ${C.border}`, borderRadius: 10, padding: 3, gap: 2 }}>{sw('estimate', 'Estimate')}{sw('pres', 'Presentation')}</div></div>
    {part === 'pres' ? <PresentationView blocks={quote} theme={theme} mode="web" narrow={phone} onAccept={() => { setPart('estimate'); window.scrollTo(0, 0); }} />
      : <div style={{ background: '#fff', borderRadius: phone ? 0 : 16, padding: 40, textAlign: 'center', color: C.textSecondary, boxShadow: '0 2px 30px rgba(0,0,0,.08)' }}><div style={{ fontFamily: FONT.display, fontSize: 22, color: C.text }}>{CLIENT.number} · {CLIENT.total}</div><div style={{ marginTop: 8, fontSize: 14 }}>The estimate opens here, as built in the client view round, with Accept in the bottom bar.</div></div>}
  </div>;
  return <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', flexDirection: 'column', fontFamily: FONT.body, color: C.text }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '12px 16px 10px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ fontFamily: FONT.display, fontSize: 17 }}>Presentation makeover — mock-up</div>
      <div style={{ fontSize: 12, color: '#B9B4A8', marginTop: 2 }}>The app's fonts and colours · sample business and client · people, reviews, photos, colours and Claude's words are stand-ins</div>
      <div style={{ display: 'flex', gap: 6, marginTop: 10, overflowX: 'auto' }}>
        <button type="button" data-testid="tab-web" style={tab(view === 'web')} onClick={() => setView('web')}>Client view · Online</button>
        <button type="button" data-testid="tab-pdf" style={tab(view === 'pdf')} onClick={() => setView('pdf')}>Client view · PDF</button>
        <span style={{ width: 1, background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />
        <button type="button" data-testid="tab-template" style={tab(view === 'template')} onClick={() => setView('template')}>Editor · Template (Quote setup)</button>
        <button type="button" data-testid="tab-quote" style={tab(view === 'quote')} onClick={() => setView('quote')}>Editor · This quote</button>
      </div>
    </div>
    <div style={{ flex: 1 }}>
      {view === 'web' && client}
      {view === 'pdf' && <div style={{ padding: phone ? 12 : 24 }}><PresentationView blocks={quote} theme={theme} mode="pdf" /></div>}
      {view === 'template' && <Editor key="t" mode="template" blocks={tpl} setBlocks={setTpl} theme={theme} setTheme={setTheme} width={w} />}
      {view === 'quote' && <Editor key="q" mode="quote" blocks={quote} setBlocks={setQuote} theme={theme} setTheme={setTheme} width={w} />}
    </div>
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
