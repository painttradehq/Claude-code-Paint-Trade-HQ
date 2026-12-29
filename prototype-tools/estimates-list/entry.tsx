// The three list pages — Estimates, Invoices, Live Projects — today and as Josh asked on 29 Dec. Each page is the app's own code (app/admin/*.tsx at GitHub main),
// drawn with React Native for web and sample data; the side menu is the app's own Sidebar. make_variants.py writes the new versions by exact edits.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { View, useWindowDimensions } from 'react-native';
import EstToday from '@pthq/app/admin/estimates';
import EstNew from '@pthq/app/admin/estimates.notiles';
import EstNewDrop from '@pthq/app/admin/estimates.phonedrop';
import InvToday from '@pthq/app/admin/invoices';
import InvNew from '@pthq/app/admin/invoices.mini';
import InvNewDrop from '@pthq/app/admin/invoices.minidrop';
import ProjToday from '@pthq/app/admin/projects';
import ProjNew from '@pthq/app/admin/projects.new';
import ProjNewDrop from '@pthq/app/admin/projects.newdrop';
import CrmToday from '@pthq/components/crm/v2/CrmHome';
import CrmNew from '@pthq/components/crm/v2/CrmHome.new';
import CrmNewDrop from '@pthq/components/crm/v2/CrmHome.newdrop';
import { Sidebar } from '@pthq/components/design-system/Sidebar';
import { t } from '@pthq/theme/tokens';

const PAGES = {
  estimates: { label: 'Estimates', path: '/admin/estimates', today: EstToday, neu: EstNew, drop: EstNewDrop, what: 'Today already has no tiles (Part 6). New: on a phone, the statuses as a dropdown, and more space top to bottom.' },
  invoices: { label: 'Invoices', path: '/admin/invoices', today: InvToday, neu: InvNew, drop: InvNewDrop, what: 'The three numbers kept, smaller and without the frames (each still filters the list); more space top to bottom.' },
  projects: { label: 'Live Projects', path: '/admin/projects', today: ProjToday, neu: ProjNew, drop: ProjNewDrop, what: 'The three tiles gone; a bigger Business performance section; job cards trimmed; more space between things.' },
  crm: { label: 'CRM', path: '/admin/crm', today: CrmToday, neu: CrmNew, drop: CrmNewDrop, what: 'The four tiles gone; no right-hand panel — a click on a client opens their page; the row ⋯ menu goes (it only held Open client and Quick view); more space top to bottom.' },
} as const;
type PageKey = keyof typeof PAGES;
const chip = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'Arial, sans-serif' });
const sep = <span style={{ width: 1, alignSelf: 'stretch', background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />;
function App() {
  const { width } = useWindowDimensions(); const phone = width < 768;
  const [pg, setPg] = React.useState<PageKey>('estimates');
  const [v, setV] = React.useState<'today' | 'new'>('new'); const [drop, setDrop] = React.useState(true);
  const P = PAGES[pg]; (globalThis as any).__pthqPath = P.path;
  const [nav, setNav] = React.useState<string | null>(null);
  React.useEffect(() => { let h: any; const f = (e: any) => { setNav(e.detail || ''); clearTimeout(h); h = setTimeout(() => setNav(null), 2600); }; window.addEventListener('pthq:navigate', f); return () => window.removeEventListener('pthq:navigate', f); }, []);
  const navWords = (to: string) => to.includes('customer-detail') ? "Opens the client's page" : to.includes('/estimate/') ? 'Opens the estimate builder' : to.includes('/invoice/') ? 'Opens the invoice' : to.includes('/project/') ? 'Opens the job page' : `Goes to ${to}`;
  const Page = v === 'today' ? P.today : drop ? P.drop : P.neu;
  return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '10px 16px', fontFamily: 'Arial, sans-serif', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><div style={{ fontFamily: t.fonts.display, fontSize: 16 }}>List pages — preview</div><div style={{ fontSize: 12, color: '#B9B4A8' }}>The app's own page code · sample data</div></div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', alignItems: 'center' }}>
        {(Object.keys(PAGES) as PageKey[]).map((k) => <button key={k} type="button" data-testid={`pg-${k}`} style={chip(pg === k)} onClick={() => setPg(k)}>{PAGES[k].label}</button>)}
        {sep}
        <button type="button" data-testid="v-new" style={chip(v === 'new')} onClick={() => setV('new')}>New</button>
        <button type="button" data-testid="v-today" style={chip(v === 'today')} onClick={() => setV('today')}>Today</button>
        {v === 'new' && <>{sep}<span style={{ fontSize: 12, color: '#B9B4A8', flexShrink: 0 }}>Statuses on a phone:</span>
          <button type="button" data-testid="d-on" style={chip(drop)} onClick={() => setDrop(true)}>Dropdown</button>
          <button type="button" data-testid="d-off" style={chip(!drop)} onClick={() => setDrop(false)}>Tabs, as today</button></>}
      </div>
      {v === 'new' && <div data-testid="what" style={{ fontSize: 12, color: '#B9B4A8', marginTop: 6 }}>{P.what}</div>}
    </div>
    <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', backgroundColor: t.colors.bg }}>
      {!phone && <Sidebar key={pg} brandSubtitle="Sample Painting Co" userName="Alex Owner" userRole="Owner" onSignOut={() => {}} testID="admin-sidebar" />}
      <View style={{ flex: 1, minWidth: 0, backgroundColor: t.colors.bg }}><Page key={pg + v + String(drop)} /></View>
    </View>
    {nav !== null && <div data-testid="nav-note" style={{ position: 'fixed', left: '50%', bottom: 18, transform: 'translateX(-50%)', background: '#1E1C1A', color: '#fff', borderRadius: 999, padding: '9px 16px', fontSize: 13, fontFamily: 'Arial, sans-serif', zIndex: 99999, boxShadow: '0 6px 20px rgba(0,0,0,.25)' }}>Preview: {navWords(nav)}</div>}
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
