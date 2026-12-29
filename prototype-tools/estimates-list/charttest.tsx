/** Business performance chart: today's (as saved on GitHub) vs the fix, on four sets of numbers a painting business really has. */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { View, Text, Pressable } from 'react-native';
import { BusinessPerformance as Today } from '@pthq/components/project/BusinessPerformance.today';
import { BusinessPerformance as Fixed } from '@pthq/components/project/BusinessPerformance';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const mk = (year: number, income: number[], expenses: number[], jobs: number) => {
  const profit = income.map((v, i) => v - expenses[i]); const ti = income.reduce((a, v) => a + v, 0), tp = profit.reduce((a, v) => a + v, 0);
  return { year, months: MONTHS, income, expenses, profit, totals: { income: ti, profit: tp, margin_pct: ti ? Math.round((tp / ti) * 100) : 0, jobs_done: jobs } };
};
const SETS: Record<string, { what: string; f: (y: number) => any }> = {
  real: { what: 'A normal year: costs land when the job starts, the payment a month later. March and August have costs and no payment yet; June and October spend more than came in.',
    f: (y) => mk(y, [18400, 22600, 0, 31200, 26800, 9400, 24100, 0, 33500, 12300, 41800, 36200], [10200, 12900, 8600, 17400, 14100, 11800, 13300, 9200, 18900, 15600, 22400, 19100], 38) },
  newbiz: { what: 'A new business: nothing recorded yet this year.', f: (y) => mk(y, Array(12).fill(0), Array(12).fill(0), 0) },
  first: { what: 'First jobs: small numbers, a couple of thousand a month.', f: (y) => mk(y, [0, 0, 0, 0, 0, 0, 0, 0, 1200, 0, 1850, 1600], [0, 0, 0, 0, 0, 0, 0, 640, 520, 900, 760, 700], 3) },
  loss: { what: 'A slow year with a loss overall.', f: (y) => mk(y, [6200, 4100, 0, 3800, 0, 2900, 5100, 0, 4400, 0, 3600, 2500], [5100, 4900, 3200, 4600, 2100, 3300, 4200, 2600, 4800, 1900, 3900, 3100], 9) },
};
function App() {
  const [k, setK] = useState('real'); const [phone, setPhone] = useState(false);
  (globalThis as any).__yearly = SETS[k].f;
  const btn = (on: boolean) => ({ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: on ? '#4B3E86' : '#DDD8CE', backgroundColor: on ? '#EEEAF7' : '#fff' });
  const col = (title: string, C: any) => (
    <View style={{ flex: 1, minWidth: phone ? 360 : 640, maxWidth: phone ? 390 : undefined }}>
      <Text style={{ fontFamily: 'Inter_600SemiBold', fontSize: 14, marginBottom: 8, color: '#1E1C1A' }}>{title}</Text>
      <C key={k + phone} phone={phone} />
    </View>);
  return (
    <View style={{ padding: 20, backgroundColor: '#F7F5F0', minHeight: '100%' as any }}>
      <Text style={{ fontFamily: 'Fraunces_700Bold', fontSize: 22, color: '#1E1C1A' }}>Business performance — the chart with real numbers</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {[['real', 'A normal year'], ['newbiz', 'New business'], ['first', 'First jobs'], ['loss', 'A loss year']].map(([kk, l]) => <Pressable key={kk} testID={`set-${kk}`} onPress={() => setK(kk)} style={btn(k === kk)}><Text style={{ fontFamily: 'Inter_500Medium', fontSize: 13 }}>{l}</Text></Pressable>)}
        <View style={{ width: 16 }} />
        {[[false, 'Desktop'], [true, 'Phone']].map(([p, l]: any) => <Pressable key={l} testID={`w-${l}`} onPress={() => setPhone(p)} style={btn(phone === p)}><Text style={{ fontFamily: 'Inter_500Medium', fontSize: 13 }}>{l}</Text></Pressable>)}
      </View>
      <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 13, color: '#5E5A52', marginTop: 10, marginBottom: 14 }}>{SETS[k].what}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>{col('As saved on GitHub today', Today)}{col('With the fix', Fixed)}</View>
    </View>);
}
createRoot(document.getElementById('app')!).render(<App />);
