// Estimates list — today, and without the three tiles at the top. The page is the app's own code (app/admin/estimates.tsx at GitHub main),
// drawn with React Native for web and sample estimates; the side menu is the app's own Sidebar. Only the tiles (and, as an option, the money in the line under the title) differ.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { View, useWindowDimensions } from 'react-native';
import Today from '@pthq/app/admin/estimates';
import NoTiles from '@pthq/app/admin/estimates.notiles';
import CountOnly from '@pthq/app/admin/estimates.countonly';
import { Sidebar } from '@pthq/components/design-system/Sidebar';
import { t } from '@pthq/theme/tokens';

const chip = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'Arial, sans-serif' });
function App() {
  const { width } = useWindowDimensions(); const phone = width < 768;
  const [v, setV] = React.useState<'today' | 'new'>('new'); const [money, setMoney] = React.useState(true);
  const Page = v === 'today' ? Today : money ? NoTiles : CountOnly;
  return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '10px 16px', fontFamily: 'Arial, sans-serif', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><div style={{ fontFamily: t.fonts.display, fontSize: 16 }}>Estimates list — preview</div><div style={{ fontSize: 12, color: '#B9B4A8' }}>The app's own page code · sample estimates</div></div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', alignItems: 'center' }}>
        <button type="button" data-testid="v-new" style={chip(v === 'new')} onClick={() => setV('new')}>Without the three tiles</button>
        <button type="button" data-testid="v-today" style={chip(v === 'today')} onClick={() => setV('today')}>Today</button>
        {v === 'new' && <><span style={{ width: 1, alignSelf: 'stretch', background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: '#B9B4A8', flexShrink: 0 }}>Line under the title:</span>
          <button type="button" data-testid="m-on" style={chip(money)} onClick={() => setMoney(true)}>As today</button>
          <button type="button" data-testid="m-off" style={chip(!money)} onClick={() => setMoney(false)}>Count only</button></>}
      </div>
    </div>
    <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', backgroundColor: t.colors.bg }}>
      {!phone && <Sidebar brandSubtitle="Sample Painting Co" userName="Alex Owner" userRole="Owner" onSignOut={() => {}} testID="admin-sidebar" />}
      <View style={{ flex: 1, minWidth: 0, backgroundColor: t.colors.bg }}><Page key={v + String(money)} /></View>
    </View>
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
