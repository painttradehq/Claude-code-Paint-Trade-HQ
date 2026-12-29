/** Live Projects — Business performance, given the room the three tiles left (Josh, 29 Dec: "with not having those three we have space for a nicer looking business performance section").
 *  Same data as today's YearlyPerformance: GET /projects/stats/yearly?year= exactly as returned ({year, months, income, expenses, profit, totals}).
 *  Four numbers on top, a taller chart (income bars with expenses inside, profit line), a year switch, and a month readout on hover or tap.
 *  The scale takes in expenses and losses too: a month with costs but no payment yet shows its expenses bar, and a loss sits below a $0 line. */
import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import Svg, { Rect, Polyline, Line, Circle, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { t } from '../../theme/tokens';
import { money } from '../../utils/format';

const web = (o: any) => (Platform.OS === 'web' ? o : {});
const INC = '#DCD3F0', EXP = '#4B3E86', PROFIT = '#1C8A4B';

export function BusinessPerformance({ phone }: { phone?: boolean }) {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [stats, setStats] = useState<any>(null);
  const [w, setW] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => { setStats(null); api.get(`/projects/stats/yearly?year=${year}`).then((r) => setStats(r.data)).catch(() => {}); }, [year]);
  const box = { backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 16, padding: phone ? 16 : 24, marginBottom: phone ? 0 : 32, marginTop: phone ? 18 : 0, ...web({ boxShadow: '0 1px 2px rgba(30,28,26,0.03)' }) } as any;
  const head = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <Text style={{ fontFamily: t.fonts.displaySemi, fontSize: phone ? 18 : 22, color: t.colors.textPrimary, flex: 1, minWidth: 180 }}>Business performance</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: t.colors.surfaceSunken, borderRadius: 999, padding: 3 }} testID="perf-year">
        <Pressable onPress={() => setYear(year - 1)} accessibilityLabel="Previous year" testID="perf-year-prev" style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="chevron-back" size={15} color={t.colors.textSecondary} /></Pressable>
        <Text style={{ fontFamily: t.fonts.monoMedium, fontSize: 13, color: t.colors.textPrimary, minWidth: 40, textAlign: 'center' }}>{year}</Text>
        <Pressable onPress={() => year < thisYear && setYear(year + 1)} accessibilityLabel="Next year" testID="perf-year-next" style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', opacity: year < thisYear ? 1 : 0.35 }}><Ionicons name="chevron-forward" size={15} color={t.colors.textSecondary} /></Pressable>
      </View>
    </View>
  );
  if (!stats) return <View style={box} testID="projects-yearly-performance">{head}<View style={{ height: phone ? 300 : 330 }} /></View>;

  const tt = stats.totals || {};
  const months: string[] = stats.months || [];
  const inc: number[] = stats.income || [], exp: number[] = stats.expenses || [], pro: number[] = stats.profit || [];
  const expTotal = exp.reduce((a, v) => a + (v || 0), 0);
  const best = inc.reduce((b, v, i) => (v > (inc[b] || 0) ? i : b), 0);
  const isNow = year === thisYear; const nowIdx = isNow ? new Date().getMonth() : 11;
  const act = (i: number) => !!(inc[i] || exp[i]);
  const kpis: [string, string, string | null, boolean][] = [
    [isNow ? 'Income · year to date' : 'Income', money(tt.income), inc[best] ? `Best month ${months[best]} · ${money(inc[best])}` : null, false],
    ['Profit', money(tt.profit), `After ${money(expTotal)} of expenses`, true],
    ['Margin', `${tt.margin_pct ?? 0}%`, 'Profit as a share of income', false],
    ['Jobs done', String(tt.jobs_done ?? 0), isNow ? 'So far this year' : `In ${year}`, false],
  ];

  const W = w || (phone ? 320 : 900), H = phone ? 180 : 230, padL = 40, padB = 22, padT = 12, n = 12, bw = (W - padL) / n;
  const hi = Math.max(0, ...inc, ...exp, ...pro), lo = Math.min(0, ...pro);
  const raw = (hi - lo) / 6 || 250, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw) || raw;
  const top = hi > 0 ? Math.ceil(hi / step) * step : lo < 0 ? 0 : step * 4, bot = Math.floor(lo / step) * step;
  const y = (v: number) => padT + (H - padT - padB) * ((top - v) / (top - bot));
  const ticks: number[] = []; for (let v = bot; v <= top + step / 2; v += step) ticks.push(Math.round(v));
  const lab = (v: number) => { const a = Math.abs(v), s = v < 0 ? '-$' : '$'; return a >= 1000 ? `${s}${+(a / 1000).toFixed(1)}k` : `${s}${a}`; };
  const pts = pro.map((v, i) => (act(i) ? `${padL + i * bw + bw / 2},${y(v || 0)}` : null)).filter(Boolean).join(' ');
  const shown = sel ?? (act(nowIdx) ? nowIdx : best);
  const short = bw < 26;
  const two = phone || (w > 0 && w < 860);  // four numbers in two rows when the card is narrow, so a six-figure amount never breaks mid-number

  return (
    <View style={box} testID="projects-yearly-performance">
      {head}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: phone ? 12 : 18, rowGap: 14 }} testID="perf-kpis">
        {kpis.map(([l, v, sub, green], i) => (
          <View key={l} style={{ width: two ? '50%' : '25%', paddingRight: 12, paddingLeft: !phone && (two ? i % 2 === 1 : i > 0) ? 18 : 0, borderLeftWidth: !phone && (two ? i % 2 === 1 : i > 0) ? 1 : 0, borderLeftColor: t.colors.border }}>
            <Text style={{ fontSize: 11, letterSpacing: 0.55, textTransform: 'uppercase', fontFamily: t.fonts.bodySemi, color: t.colors.textMuted }}>{l}</Text>
            <Text style={{ fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: phone ? 19 : 26, color: green ? ((tt.profit || 0) < 0 ? t.colors.danger : t.colors.success) : t.colors.textPrimary, marginTop: 4 }}>{v}</Text>
            {sub ? <Text numberOfLines={2} style={{ fontSize: 12, color: t.colors.textSecondary, fontFamily: t.fonts.body, marginTop: 2 }}>{sub}</Text> : null}
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: phone ? 16 : 22, marginBottom: 8, flexWrap: 'wrap' }}>
        <Text testID="perf-readout" style={{ fontSize: 13, color: t.colors.textSecondary, fontFamily: t.fonts.body }}>
          <Text style={{ fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary }}>{months[shown]} {year}</Text>{'  '}Income <Text style={{ fontFamily: t.fonts.monoMedium, color: t.colors.textPrimary }}>{money(inc[shown] || 0)}</Text> · Expenses <Text style={{ fontFamily: t.fonts.monoMedium, color: t.colors.textPrimary }}>{money(exp[shown] || 0)}</Text> · Profit <Text style={{ fontFamily: t.fonts.monoMedium, color: (pro[shown] || 0) < 0 ? t.colors.danger : PROFIT }}>{money(pro[shown] || 0)}</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>{[[INC, 'Income'], [EXP, 'Expenses'], [PROFIT, 'Profit']].map(([c, l]) => <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><Text style={{ fontSize: 11.5, color: t.colors.textSecondary, fontFamily: t.fonts.body }}>{l}</Text></View>)}</View>
      </View>

      <View onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))} style={{ position: 'relative' }}>
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} testID="projects-yearly-chart">
          {ticks.map((v) => (<React.Fragment key={v}>
            <Line x1={padL} x2={W} y1={y(v)} y2={y(v)} stroke={v === 0 && bot < 0 ? '#CFC9BC' : '#E7E3DA'} strokeDasharray={v === 0 && bot < 0 ? undefined : '2 3'} />
            <SvgText x={padL - 6} y={y(v) + 3} textAnchor="end" fontSize={10} fill="#9B968A" fontFamily={t.fonts.mono}>{lab(v)}</SvgText>
          </React.Fragment>))}
          <Rect x={padL + shown * bw} y={padT} width={bw} height={H - padT - padB} fill="#4B3E86" opacity={0.06} rx={6} />
          {months.map((m, i) => { const a = inc[i] || 0, b = exp[i] || 0, z = y(0); const x = padL + i * bw + bw * 0.2, bwid = bw * 0.6; return act(i) ? (<React.Fragment key={m}>
            {a > 0 ? <Rect x={x} y={y(a)} width={bwid} height={z - y(a)} rx={4} fill={INC} /> : null}
            {b > 0 ? <Rect x={x} y={y(b)} width={bwid} height={z - y(b)} rx={4} fill={EXP} opacity={0.85} /> : null}
          </React.Fragment>) : <Rect key={m} x={x} y={z - 1} width={bwid} height={1} fill="#E7E3DA" />; })}
          {pts ? <Polyline points={pts} fill="none" stroke={PROFIT} strokeWidth={2.2} strokeLinejoin="round" /> : null}
          {pro.map((v, i) => (act(i) ? <Circle key={i} cx={padL + i * bw + bw / 2} cy={y(v || 0)} r={i === shown ? 4.5 : 3} fill="#fff" stroke={(v || 0) < 0 ? t.colors.danger : PROFIT} strokeWidth={2} /> : null))}
          {months.map((m, i) => <SvgText key={m} x={padL + i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize={10.5} fill={i === shown ? '#1E1C1A' : '#9B968A'} fontWeight={i === shown ? '700' : '400'} fontFamily={t.fonts.body}>{short ? String(m).slice(0, 1) : m}</SvgText>)}
        </Svg>
        <View style={{ position: 'absolute', left: padL, right: 0, top: 0, bottom: 0, flexDirection: 'row' }}>
          {months.map((m, i) => <Pressable key={m} testID={`perf-month-${i}`} accessibilityLabel={`${m} ${year}`} onPress={() => setSel(i)} onHoverIn={() => setSel(i)} style={{ flex: 1, ...web({ cursor: 'pointer' }) }} />)}
        </View>
      </View>
    </View>
  );
}
export default BusinessPerformance;
