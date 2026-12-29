// Variations — the quote builder (an accepted quote with two approved variations) and the Estimates list, today and as Josh asked (12 and 14 Dec).
// Each page is the app's own code at GitHub main, drawn with React Native for web and sample data; make_variations.py writes the New copies by exact edits.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { View, useWindowDimensions } from 'react-native';
import BuilderToday from '@pthq/components/estimate/v2/Builder';
import BuilderNew from '@pthq/components/estimate/v2/Builder.new';
import EstToday from '@pthq/app/admin/estimates';
import EstNew from '@pthq/app/admin/estimates.vnew';
import { Sidebar } from '@pthq/components/design-system/Sidebar';
import { t } from '@pthq/theme/tokens';

const WHAT = {
  builder: {
    today: 'Today: the two variations sit under "Whole job" with every line printed, the totals have six lines under a big figure that is the old total, and "Add a discount" still shows.',
    neu: 'New: the quoted areas, then Variations (one row each — tap for its lines), then Paint for this job, then the total. The big figure is the total now; the total reads Quote as accepted · Approved variations · Total now.',
  },
  list: {
    today: 'Today: EST-0083 and EST-0078 show the quote, then "+ $x" and "n variations" on their own lines.',
    neu: 'New: one amount — the quote with its approved variations in it. Nothing written separately.',
  },
} as const;
type Pg = keyof typeof WHAT;
const chip = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'Arial, sans-serif' });
const sep = <span style={{ width: 1, alignSelf: 'stretch', background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />;

function App() {
  const { width } = useWindowDimensions(); const phone = width < 768;
  const [pg, setPg] = React.useState<Pg>('builder');
  const [v, setV] = React.useState<'today' | 'new'>('new');
  (globalThis as any).__pthqPath = pg === 'list' ? '/admin/estimates' : '/admin/estimate/est-sample';
  const [nav, setNav] = React.useState<string | null>(null);
  React.useEffect(() => { let h: any; const f = (e: any) => { setNav(e.detail || ''); clearTimeout(h); h = setTimeout(() => setNav(null), 2600); }; window.addEventListener('pthq:navigate', f); return () => window.removeEventListener('pthq:navigate', f); }, []);
  const navWords = (to: string) => (to.includes('/estimate/') ? 'Opens the estimate builder' : to.includes('/project/') ? 'Opens the job page' : `Goes to ${to}`);
  return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '10px 16px', fontFamily: 'Arial, sans-serif', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><div style={{ fontFamily: t.fonts.display, fontSize: 16 }}>Variations — preview</div><div style={{ fontSize: 12, color: '#B9B4A8' }}>The app's own page code · sample quote EST-0083 (your EST-0039 figures)</div></div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', alignItems: 'center' }}>
        <button type="button" data-testid="pg-builder" style={chip(pg === 'builder')} onClick={() => setPg('builder')}>Quote builder</button>
        <button type="button" data-testid="pg-list" style={chip(pg === 'list')} onClick={() => setPg('list')}>Estimates list</button>
        {sep}
        <button type="button" data-testid="v-new" style={chip(v === 'new')} onClick={() => setV('new')}>New</button>
        <button type="button" data-testid="v-today" style={chip(v === 'today')} onClick={() => setV('today')}>Today</button>
      </div>
      <div data-testid="what" style={{ fontSize: 12, color: '#B9B4A8', marginTop: 6 }}>{v === 'new' ? WHAT[pg].neu : WHAT[pg].today}</div>
    </div>
    {pg === 'builder'
      ? <div data-testid="builder-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: t.colors.bg }}>{v === 'new' ? <BuilderNew key="bn" id="est-sample" /> : <BuilderToday key="bt" id="est-sample" />}</div>
      : <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', backgroundColor: t.colors.bg }}>
        {!phone && <Sidebar brandSubtitle="Sample Painting Co" userName="Alex Owner" userRole="Owner" onSignOut={() => {}} testID="admin-sidebar" />}
        <View style={{ flex: 1, minWidth: 0, backgroundColor: t.colors.bg }}>{v === 'new' ? <EstNew key="en" /> : <EstToday key="et" />}</View>
      </View>}
    {nav !== null && <div data-testid="nav-note" style={{ position: 'fixed', left: '50%', bottom: 18, transform: 'translateX(-50%)', background: '#1E1C1A', color: '#fff', borderRadius: 999, padding: '9px 16px', fontSize: 13, fontFamily: 'Arial, sans-serif', zIndex: 9999 }}>Preview: {navWords(nav)}</div>}
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
