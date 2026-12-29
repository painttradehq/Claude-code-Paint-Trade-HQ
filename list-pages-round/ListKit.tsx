import { parseDate } from '../../utils/format';
/**
 * Shared kit for the Estimates / Invoices list redesign (memory/specs/lists/*.html).
 * page-top · stats · toolbar · table-card · pager · drawer shell.
 */
import { usePhone } from '../phone/phoneKit';
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, TextInput, Modal, ScrollView, TouchableOpacity } from 'react-native';
import { useDrawerOpen } from '../../utils/drawerOpen';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../../theme/tokens';

import { fmtDay } from '../../utils/format';
export const web = (o: any) => (Platform.OS === 'web' ? o : {});
export const DAY = 86400000;
export const QUIET_DAYS = 3;
export const SOON_DAYS = 3;
export const PAGE = 15;
const sod = (x: number | string) => { const d = typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x) ? new Date(`${x.slice(0, 10)}T00:00:00`) : new Date(x); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const daysUntil = (iso: string) => { const n = Math.round((sod(iso) - sod(Date.now())) / DAY); return Number.isFinite(n) ? n : NaN; };  // Fix Round I §9 — callers check Number.isNaN
export const daysAgo = (iso: string) => -daysUntil(iso);
export const longDate = (iso?: string | null) => { if (!iso) return ''; const d = /^\d{4}-\d{2}-\d{2}/.test(iso) ? new Date(`${iso.slice(0, 10)}T00:00:00`) : new Date(iso); return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
export const ago = (iso?: string | null) => {
  if (!iso) return '';
  const dt = parseDate(iso); if (!dt) return '';
  const ms = Date.now() - dt.getTime(); const m = Math.floor(ms / 60000);  // B-007 — a naive server stamp is UTC
  if (m < 1) return 'just now'; if (m < 60) return m + 'm ago';
  const h = Math.floor(m / 60); if (h < 24) return h + 'h ago';
  const d = Math.floor(h / 24); if (d === 1) return 'yesterday'; if (d < 30) return d + 'd ago';
  return fmtDay(iso);
};
export type Tone = 'danger' | 'warning' | 'success' | 'info' | 'muted' | '';
export const dueWords = (iso: string): { cls: Tone; text: string } => {
  const d = daysUntil(iso);
  if (d < 0) return { cls: 'danger', text: `Overdue ${-d} day${-d === 1 ? '' : 's'}` };
  if (d === 0) return { cls: 'warning', text: 'Due today' };
  if (d === 1) return { cls: 'warning', text: 'Due tomorrow' };
  if (d <= 3) return { cls: 'warning', text: `Due in ${d} days` };
  return { cls: '', text: `Due ${fmtDay(iso)}` };
};
export const sameMonth = (iso?: string | null) => { if (!iso) return false; const a = new Date(iso), b = new Date(); return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth(); };
export const toneColor = (c: Tone) => c === 'danger' ? t.colors.danger : c === 'warning' ? t.colors.warning : c === 'success' ? t.colors.success : c === 'info' ? t.colors.accent : t.colors.textMuted;
export const useHover = () => { const [h, setH] = useState(false); const isWeb = Platform.OS === 'web'; return { h, on: () => isWeb && setH(true), off: () => isWeb && setH(false) }; };

// ─── stat tile ───
export function StatTile({ view, tone, icon, label, value, sub, active, onPress, compact }: { view: string; tone?: 'danger' | 'success' | 'warning'; icon: any; label: string; value: string; sub: string; active: boolean; onPress: () => void; compact?: boolean }) {
  const { h, on, off } = useHover();
  const tc = tone === 'danger' ? t.colors.danger : tone === 'success' ? t.colors.success : tone === 'warning' ? t.colors.warning : null;
  const bg = tone === 'danger' ? t.colors.dangerBg : tone === 'success' ? t.colors.successBg : tone === 'warning' ? t.colors.warningBg : t.colors.accentBg;
  return (
    <Pressable onPress={onPress} onHoverIn={on} onHoverOut={off} testID={`stat-${view}`}
      style={[k.stat, h && k.statHover, active && { borderColor: tc || t.colors.accent, backgroundColor: bg }]}>
      <View style={k.statLbl}><Ionicons name={icon} size={14} color={tc || t.colors.textMuted} /><Text style={[k.statLblText, tc ? { color: tc } : null]}>{label}</Text></View>
      <Text style={[k.statVal, compact && { fontSize: 21 }, tone === 'danger' && { color: t.colors.danger }]}>{value}</Text>
      <Text style={k.statSub}>{sub}</Text>
      {h && <View style={k.statGo}><Ionicons name="chevron-forward" size={14} color={t.colors.textMuted} /></View>}
    </Pressable>
  );
}

// ─── toolbar pieces ───
export function AttentionTab({ count, active, onPress, tall }: { count: number; active: boolean; onPress: () => void; tall?: boolean }) {
  const hot = count > 0; // red bell + count only when something needs chasing; otherwise a quiet semi-transparent black tab
  return (
    <Pressable onPress={onPress} style={[k.tab, k.attn, active && k.attnActive, tall && k.tabTall]} testID="tab-attention">
      <Ionicons name={hot ? 'notifications' : 'notifications-outline'} size={14} color={active ? '#fff' : hot ? t.colors.danger : 'rgba(30,28,26,0.55)'} />
      <Text style={[k.tabText, k.attnText, active && { color: '#fff' }]}>Needs attention</Text>
      <Text style={[k.tabN, k.attnN, hot && !active && k.attnNHot, active && { backgroundColor: 'rgba(255,255,255,.25)', color: '#fff' }]}>{count}</Text>
    </Pressable>
  );
}
export function StatusTab({ label, active, count, onPress, testID, tall }: { label: string; active: boolean; count: number; onPress: () => void; testID?: string; tall?: boolean }) {
  const { h, on, off } = useHover();
  return (
    <Pressable onPress={onPress} onHoverIn={on} onHoverOut={off} style={[k.tab, active && k.tabActive, h && !active && { backgroundColor: t.colors.surfaceSunken }, tall && k.tabTall]} testID={testID || `tab-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <Text style={[k.tabText, active && k.tabTextActive]}>{label}</Text>
      <Text style={[k.tabN, active && k.tabNActive]}>{count}</Text>
    </Pressable>
  );
}
export const TabSep = () => <View style={k.tsep} />;
export function SearchBox({ value, onChange, placeholder, testID, style }: { value: string; onChange: (v: string) => void; placeholder: string; testID: string; style?: any }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[k.search, style, focus && { borderColor: t.colors.accent }]}>
      <Ionicons name="search" size={16} color={t.colors.textMuted} />
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={t.colors.textMuted} style={k.searchInput} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} testID={testID} />
      {!!value && <Pressable onPress={() => onChange('')} hitSlop={6} testID={`${testID}-clear`}><Ionicons name="close" size={16} color={t.colors.textMuted} /></Pressable>}
    </View>
  );
}

// ─── table ───
export function TableCard({ children, testID }: { children: React.ReactNode; testID: string }) {
  const [w, setW] = useState(0);
  return (
    <View style={k.tableCard} testID={testID} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View style={{ width: Math.max(900, w) }}>{children}</View>
      </ScrollView>
    </View>
  );
}
export function HeadCell({ label, w, flex, right }: { label?: string; w?: number; flex?: number; right?: boolean }) {
  return <Text style={[k.headText, w ? { width: w } : null, flex ? { flex, minWidth: 150 } : null, right && { textAlign: 'right' }]}>{label || ''}</Text>;
}
export function Row({ children, onPress, testID, last, style }: { children: React.ReactNode; onPress: () => void; testID: string; last?: boolean; style?: any }) {
  const { h, on, off } = useHover();
  return (
    <Pressable onPress={onPress} onHoverIn={on} onHoverOut={off} style={[k.trow, style, h && { backgroundColor: t.colors.accentBg }, last && { borderBottomWidth: 0 }]} testID={testID}>{children}</Pressable>
  );
}
export function Cell({ w, flex, right, children, style }: { w?: number; flex?: number; right?: boolean; children?: React.ReactNode; style?: any }) {
  return <View style={[k.cell, w ? { width: w } : null, flex ? { flex, minWidth: 150 } : null, right && { alignItems: 'flex-end' }, style]}>{children}</View>;
}
export const L1 = ({ children, style, testID }: any) => <Text style={[k.l1, style]} numberOfLines={1} testID={testID}>{children}</Text>;
export const L2 = ({ children, style, testID }: any) => <Text style={[k.l2, style]} numberOfLines={1} testID={testID}>{children}</Text>;
export function ClientLink({ name, onPress, testID }: { name: string; onPress: () => void; testID?: string }) {
  const { h, on, off } = useHover();
  return <Text onPress={(e: any) => { e?.stopPropagation?.(); onPress(); }} {...({ onMouseEnter: on, onMouseLeave: off } as any)} style={[k.clientLink, h && { color: t.colors.accent, textDecorationLine: 'underline' }]} numberOfLines={1} testID={testID}>{name}</Text>;
}
export function Act({ icon, text, ago: agoText, tone }: { icon: any; text: string; ago?: string; tone?: Tone }) {
  const strong = tone === 'danger' || tone === 'warning';
  const c = tone === 'danger' ? t.colors.danger : tone === 'warning' ? t.colors.warning : tone === 'success' ? t.colors.success : tone === 'info' ? t.colors.accent : t.colors.textMuted;
  return (
    <View style={k.act}>
      <Ionicons name={icon} size={14} color={c} />
      <Text style={[k.actText, strong && { color: c, fontFamily: t.fonts.bodySemi }]} numberOfLines={1}>{text}{agoText ? <Text style={k.actAgo}> {agoText}</Text> : null}</Text>
    </View>
  );
}
export function Flag({ icon, text, tone, testID }: { icon?: any; text: string; tone: 'danger' | 'warning' | 'muted'; testID?: string }) {
  const c = tone === 'danger' ? t.colors.danger : tone === 'warning' ? t.colors.warning : t.colors.textMuted;
  return (
    <View style={k.flag} testID={testID}>
      {icon ? <Ionicons name={icon} size={12} color={c} /> : null}
      <Text style={[k.flagText, { color: c }, tone === 'muted' && { fontFamily: t.fonts.bodyMedium }]} numberOfLines={1}>{text}</Text>
    </View>
  );
}
export function RowMenu({ onPress, testID }: { onPress: () => void; testID: string }) {
  const { h, on, off } = useHover();
  return (
    <View style={k.cmenu}>
      <Pressable onPress={(e: any) => { e?.stopPropagation?.(); onPress(); }} onHoverIn={on} onHoverOut={off} style={[k.rowmenu, h && { backgroundColor: t.colors.accentBg }]} testID={testID}>
        <Ionicons name="ellipsis-horizontal" size={16} color={h ? t.colors.accent : t.colors.textMuted} />
      </Pressable>
    </View>
  );
}
export function Empty({ icon, title, sub, cta, onCta, ctaTestID }: { icon: any; title: string; sub: string; cta?: string; onCta?: () => void; ctaTestID?: string }) {
  return (
    <View style={k.empty}>
      <Ionicons name={icon} size={34} color={t.colors.textMuted} />
      <Text style={k.emptyTitle}>{title}</Text>
      <Text style={k.emptySub}>{sub}</Text>
      {cta ? <Btn label={cta} icon="add" onPress={onCta!} style={{ marginTop: 8 }} testID={ctaTestID} /> : null}
    </View>
  );
}
export function Pager({ shown, total, onMore, testID }: { shown: number; total: number; onMore: () => void; testID: string }) {
  const left = total - Math.min(shown, total);
  if (!total) return <View style={k.pager} />;
  return (
    <View style={k.pager}>
      <Text style={k.pagerText}>Showing {Math.min(shown, total)} of {total}</Text>
      {left > 0 && <Btn ghost small label={`Show ${Math.min(PAGE, left)} more`} icon="chevron-down" onPress={onMore} testID={testID} />}
    </View>
  );
}
export function Btn({ label, icon, onPress, ghost, small, style, testID, disabled }: { label: string; icon?: any; onPress: () => void; ghost?: boolean; small?: boolean; style?: any; testID?: string; disabled?: boolean }) {
  const { h, on, off } = useHover();
  return (
    <Pressable onPress={onPress} disabled={disabled} onHoverIn={on} onHoverOut={off} testID={testID}
      style={[k.btn, ghost ? k.btnGhost : k.btnPrimary, h && (ghost ? { backgroundColor: t.colors.surfaceSunken } : { backgroundColor: t.colors.accentHover }), small && { paddingVertical: 8, paddingHorizontal: 14 }, disabled && { opacity: 0.5 }, style]}>
      {icon ? <Ionicons name={icon} size={15} color={ghost ? t.colors.textPrimary : '#fff'} /> : null}
      <Text style={[k.btnText, ghost && { color: t.colors.textPrimary }, small && { fontSize: 13 }]}>{label}</Text>
    </Pressable>
  );
}

// ─── drawer shell ───
export function Drawer({ visible, onClose, title, sub, children, footer, testID, phoneFull, above }: { visible: boolean; onClose: () => void; title: string; sub: React.ReactNode; children: React.ReactNode; footer: React.ReactNode; testID?: string; phoneFull?: boolean; above?: React.ReactNode }) {
  useDrawerOpen(visible); const full = usePhone() && !!phoneFull;  // Round 9 — the whole screen on a phone where the page asks for it
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={k.scrim} onPress={onClose}>
        <Pressable style={[k.drawer, typeof window !== 'undefined' && window.innerWidth <= 1024 ? { width: 440 } : null, full && { width: '100%', maxWidth: '100%', borderLeftWidth: 0 }]} onPress={(e) => e.stopPropagation()} testID={testID}>
          <View style={k.dhead}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={k.dtitle} numberOfLines={1}>{title}</Text>
              <Text style={k.dsub} numberOfLines={1}>{sub}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={[k.dclose, full && { width: 44, height: 44, marginRight: -10 }]} testID="drawer-close"><Ionicons name="close" size={18} color={t.colors.textMuted} /></TouchableOpacity>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={k.dbody}>{children}</ScrollView>
          {above ? <View style={{ paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.colors.border, backgroundColor: t.colors.surface }}>{above}</View> : null}
          {footer ? <View style={[k.dfoot, !!above && { borderTopWidth: 0 }]}>{footer}</View> : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
export function Timeline({ steps, testID }: { steps: { label: string; at?: string | null; on: boolean; color: string; extra?: string }[]; testID?: string }) {
  return (
    <View style={k.timeline} testID={testID}>
      <Text style={k.tlHead}>Progress</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
        {steps.map((st, i) => { const nx = steps[i + 1]; return (
          <View key={st.label} style={{ flex: 1, alignItems: 'center' }}>
            <View style={[k.dot, st.on && { backgroundColor: st.color, borderColor: st.color }]} />
            <Text style={[k.sl, st.on && { color: t.colors.textPrimary, fontFamily: t.fonts.bodySemi }]}>{st.label}</Text>
            {st.on && st.at ? <Text style={k.st}>{ago(st.at)}</Text> : null}
            {st.extra ? <Text style={[k.st, { color: t.colors.warning }]}>{st.extra}</Text> : null}
            {nx ? <View style={[k.conn, nx.on && { backgroundColor: t.colors.accent }]} /> : null}
          </View>
        ); })}
      </View>
    </View>
  );
}
export function ATile({ icon, label, onPress, kind, wide, testID, onEdit, editTestID }: { icon: any; label: string; onPress: () => void; kind?: 'success' | 'accentf' | 'danger'; wide?: boolean; testID?: string; onEdit?: () => void; editTestID?: string }) {
  const { h, on, off } = useHover();
  const color = kind === 'accentf' ? '#fff' : kind === 'success' ? t.colors.success : kind === 'danger' ? t.colors.danger : t.colors.accent;
  const text = kind === 'accentf' ? '#fff' : kind === 'success' ? t.colors.success : kind === 'danger' ? t.colors.danger : t.colors.textPrimary;
  return (
    <TouchableOpacity onPress={onPress} onPressIn={on} onPressOut={off} testID={testID}
      style={[k.atile, kind === 'success' && { borderColor: '#BFE3CC' }, kind === 'danger' && { borderColor: '#EFC9C6' }, kind === 'accentf' && { backgroundColor: t.colors.accent, borderColor: t.colors.accent }, h && (kind === 'accentf' ? { backgroundColor: t.colors.accentHover } : { backgroundColor: t.colors.accentBg }), wide && { flexBasis: '100%' }]}>
      <Ionicons name={icon} size={17} color={color} />
      <Text style={[k.atileText, { color: text, flex: 1, minWidth: 0 }]}>{label}</Text>
      {onEdit ? <Pressable onPress={(e: any) => { e?.stopPropagation?.(); onEdit(); }} hitSlop={10} testID={editTestID} accessibilityLabel="Change" style={{ padding: 4, margin: -4 }}><Ionicons name="pencil" size={13} color={t.colors.textMuted} /></Pressable> : null}
    </TouchableOpacity>
  );
}
export function DRow({ label, icon, value, link, onPress, testID }: { label: string; icon: any; value: string; link?: boolean; onPress?: () => void; testID?: string }) {
  return (
    <View style={k.drow}>
      <Text style={k.dk}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, minWidth: 0, flexShrink: 1 }}>
        <Ionicons name={icon} size={14} color={t.colors.textMuted} />
        {link ? <Text onPress={onPress} style={k.dlink} numberOfLines={1} testID={testID}>{value}</Text> : <Text style={k.dv} numberOfLines={2} testID={testID}>{value}</Text>}
      </View>
    </View>
  );
}
export function DSection({ title, action, actionLabel, actionTestID, children }: { title: string; action?: () => void; actionLabel?: string; actionTestID?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={k.dk}>{title}</Text>
        {action ? <Pressable onPress={action} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} testID={actionTestID}><Ionicons name="add" size={13} color={t.colors.accent} /><Text style={k.dsecBtn}>{actionLabel}</Text></Pressable> : null}
      </View>
      {children}
    </View>
  );
}
export function FooterBtn({ label, icon, primary, onPress, testID, trailing }: { label: string; icon: any; primary?: boolean; onPress: () => void; testID: string; trailing?: React.ReactNode }) {
  return (
    <TouchableOpacity onPress={onPress} style={[k.fbtn, primary && { backgroundColor: t.colors.accent, borderColor: t.colors.accent }]} testID={testID}>
      <Ionicons name={icon} size={16} color={primary ? '#fff' : t.colors.textPrimary} />
      <Text style={[k.fbtnText, primary && { color: '#fff' }]}>{label}</Text>
      {trailing}
    </TouchableOpacity>
  );
}
export function MarkAsList({ options, current, onPick, testIDPrefix }: { options: { k: string; l: string; i: any }[]; current: string; onPick: (k: string) => void; testIDPrefix: string }) {
  return (
    <View style={k.markas} testID={`${testIDPrefix}-list`}>
      {options.map((o) => { const on = current === o.k; return (
        <TouchableOpacity key={o.k} onPress={() => onPick(o.k)} style={[k.markItem, on && { backgroundColor: t.colors.accentBg }]} testID={`${testIDPrefix}-${o.k}`}>
          <Ionicons name={o.i} size={15} color={on ? t.colors.accent : t.colors.textPrimary} />
          <Text style={[k.markText, on && { color: t.colors.accent, fontFamily: t.fonts.bodySemi }]}>{o.l}</Text>
        </TouchableOpacity>
      ); })}
    </View>
  );
}
export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return <View style={{ flex: 1, gap: 4 }}><Text style={k.flabel}>{label}</Text>{children}</View>;
}
export const formInput = () => k.finput;
export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return <View style={k.toast}><Text style={k.toastText}>{msg}</Text></View>;
}

export const k = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  stat: { flex: 1, minWidth: 0, backgroundColor: t.colors.surface, borderWidth: 1.5, borderColor: t.colors.border, borderRadius: 14, paddingTop: 14, paddingHorizontal: 16, paddingBottom: 13, gap: 4, position: 'relative', ...web({ cursor: 'pointer', transitionProperty: 'box-shadow, border-color, transform', transitionDuration: '150ms' }) },
  statHover: { borderColor: t.colors.accent, ...web({ boxShadow: '0 6px 20px rgba(30,28,26,0.09), 0 1px 3px rgba(30,28,26,0.06)', transform: 'translateY(-2px)' }) },
  statLbl: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  statLblText: { fontSize: 11, fontFamily: t.fonts.bodySemi, textTransform: 'uppercase', letterSpacing: 0.66, color: t.colors.textMuted },
  statVal: { fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: 24, color: t.colors.textPrimary, lineHeight: 27, marginTop: 2 },
  statSub: { fontSize: 12, color: t.colors.textSecondary, fontFamily: t.fonts.body },
  statGo: { position: 'absolute', right: 12, top: 12, opacity: 0.7 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14, flexWrap: 'wrap' },
  tabs: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap', flexShrink: 1, minWidth: 0, rowGap: 6 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, ...web({ cursor: 'pointer' }) },
  tabActive: { backgroundColor: t.colors.accentBg },
  tabTall: { minHeight: 36, flexShrink: 0 },
  tabText: { fontSize: 13, fontFamily: t.fonts.bodyMedium, color: t.colors.textSecondary },
  tabTextActive: { color: t.colors.accentInk, fontFamily: t.fonts.bodySemi },
  tabN: { fontFamily: t.fonts.monoMedium, fontSize: 11, color: t.colors.textMuted, backgroundColor: t.colors.surfaceSunken, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 999, minWidth: 18, textAlign: 'center' },
  tabNActive: { color: t.colors.accent, backgroundColor: '#fff' },
  attn: { borderWidth: 1, borderColor: 'rgba(30,28,26,0.18)', backgroundColor: 'rgba(30,28,26,0.04)', paddingLeft: 9 },
  attnActive: { backgroundColor: 'rgba(30,28,26,0.82)', borderColor: 'rgba(30,28,26,0.82)' },
  attnText: { color: 'rgba(30,28,26,0.72)', fontFamily: t.fonts.bodySemi },
  attnN: { backgroundColor: 'rgba(30,28,26,0.08)', color: 'rgba(30,28,26,0.6)' },
  attnNHot: { backgroundColor: t.colors.dangerBg, color: t.colors.danger },
  tsep: { width: 1, height: 20, backgroundColor: t.colors.borderStrong, marginHorizontal: 6 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, flexGrow: 1, minWidth: 240, maxWidth: 380, marginLeft: 'auto', backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  searchInput: { flex: 1, fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body, minWidth: 0, ...web({ outlineStyle: 'none' }) },
  tableCard: { backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 14, overflow: 'hidden', ...web({ boxShadow: '0 1px 2px rgba(30,28,26,0.03)' }) },
  thead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, paddingHorizontal: 20, backgroundColor: t.colors.surfaceSunken, borderBottomWidth: 1, borderBottomColor: t.colors.border },
  headText: { fontSize: 11.5, fontFamily: t.fonts.bodySemi, letterSpacing: 0.46, color: t.colors.textMuted, textTransform: 'uppercase', minWidth: 0 },
  trow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: t.colors.border, ...web({ cursor: 'pointer', transitionProperty: 'background-color', transitionDuration: '120ms' }) },
  cell: { minWidth: 0 },
  l1: { fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body },
  l2: { fontSize: 11.5, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 2 },
  mono: { fontFamily: t.fonts.monoMedium, fontSize: 13 },
  strong: { fontFamily: t.fonts.bodySemi },
  clientLink: { fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.bodySemi, alignSelf: 'flex-start', maxWidth: '100%', ...web({ cursor: 'pointer' }) },  // Round 87 §14 — the link is the width of its text
  act: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 },
  actText: { fontSize: 13, color: t.colors.textPrimary, fontFamily: t.fonts.body, flexShrink: 1 },
  actAgo: { color: t.colors.textMuted, fontFamily: t.fonts.body },
  flag: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3, minWidth: 0 },
  flagText: { fontSize: 11.5, fontFamily: t.fonts.bodySemi, flexShrink: 1 },
  cmenu: { width: 40, flexShrink: 0, flexDirection: 'row', justifyContent: 'flex-end' },
  rowmenu: { width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', ...web({ cursor: 'pointer' }) },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 56, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 15, color: t.colors.textSecondary, fontFamily: t.fonts.bodySemi },
  emptySub: { fontSize: 13, color: t.colors.textMuted, fontFamily: t.fonts.body, textAlign: 'center' },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 16, minHeight: 20 },
  pagerText: { fontSize: 13, color: t.colors.textMuted, fontFamily: t.fonts.body },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: 'transparent', ...web({ cursor: 'pointer' }) },
  btnPrimary: { backgroundColor: t.colors.accent },
  btnGhost: { backgroundColor: t.colors.surface, borderColor: t.colors.borderStrong },
  btnText: { fontSize: 13.5, fontFamily: t.fonts.bodySemi, color: '#fff' },
  // drawer
  scrim: { flex: 1, backgroundColor: 'rgba(30,26,20,.35)', flexDirection: 'row', justifyContent: 'flex-end' },
  drawer: { width: 460, maxWidth: '92%', height: '100%', backgroundColor: t.colors.bg, ...web({ height: '100dvh', maxHeight: '100dvh' }), borderLeftWidth: 1, borderLeftColor: t.colors.border, ...web({ boxShadow: '-12px 0 40px rgba(20,16,10,.18)' }) },
  dhead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 18, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: t.colors.border, backgroundColor: t.colors.surface },
  dtitle: { fontFamily: t.fonts.displaySemi, fontSize: 19, color: t.colors.textPrimary },
  dsub: { fontSize: 12.5, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 3 },
  dsubMono: { fontFamily: t.fonts.monoMedium, color: t.colors.textSecondary },
  dclose: { width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  dbody: { paddingVertical: 20, paddingHorizontal: 24, gap: 16 },
  dfoot: { flexDirection: 'row', gap: 10, paddingVertical: 16, paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: t.colors.border, backgroundColor: t.colors.surface, position: 'relative' },
  timeline: { backgroundColor: t.colors.accentBg, borderLeftWidth: 3, borderLeftColor: t.colors.accent, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 16 },
  tlHead: { fontSize: 11, fontFamily: t.fonts.bodySemi, letterSpacing: 0.66, textTransform: 'uppercase', color: t.colors.accent, marginBottom: 12 },
  dot: { width: 14, height: 14, borderRadius: 999, borderWidth: 2, borderColor: t.colors.borderStrong, backgroundColor: t.colors.surface, marginBottom: 6, zIndex: 1 },
  sl: { fontSize: 12, fontFamily: t.fonts.bodyMedium, color: t.colors.textMuted },
  st: { fontFamily: t.fonts.mono, fontSize: 11, color: t.colors.textMuted, marginTop: 2 },
  conn: { position: 'absolute', top: 6, left: '60%', right: '-40%', height: 2, backgroundColor: t.colors.border },
  agrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  atile: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 10, backgroundColor: t.colors.surfaceSunken, borderWidth: 1, borderColor: t.colors.border, ...web({ cursor: 'pointer' }) },
  atileText: { fontSize: 13.5, fontFamily: t.fonts.bodySemi },
  drow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 4 },
  dk: { fontSize: 11, fontFamily: t.fonts.bodySemi, letterSpacing: 0.44, textTransform: 'uppercase', color: t.colors.textMuted },
  dv: { fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body, textAlign: 'right', flexShrink: 1 },
  dlink: { fontSize: 13.5, color: t.colors.accent, fontFamily: t.fonts.bodySemi, ...web({ cursor: 'pointer' }) },
  dsecBtn: { fontSize: 12, fontFamily: t.fonts.bodySemi, color: t.colors.accent },
  dempty: { fontSize: 13, color: t.colors.textMuted, fontFamily: t.fonts.body },
  fbtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: t.colors.borderStrong, backgroundColor: t.colors.surface, ...web({ cursor: 'pointer' }) },
  fbtnText: { fontSize: 13.5, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary },
  markas: { position: 'absolute', bottom: 64, right: 20, minWidth: 200, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 10, padding: 6, zIndex: 5, ...web({ boxShadow: '0 8px 24px rgba(30,28,26,.12)' }) },
  markItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 6 },
  markText: { fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body },
  form: { backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.borderStrong, borderRadius: 12, padding: 14, gap: 10 },
  fr: { flexDirection: 'row', gap: 10 },
  fa: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  flabel: { fontSize: 11.5, fontFamily: t.fonts.bodySemi, color: t.colors.textSecondary },
  finput: { fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body, backgroundColor: t.colors.surfaceSunken, borderWidth: 1, borderColor: t.colors.borderStrong, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10, ...web({ outlineStyle: 'none' }) },
  quiet: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: t.colors.warningBg, borderWidth: 1, borderColor: '#F1D9B8', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12 },
  quietB: { fontSize: 13.5, fontFamily: t.fonts.bodySemi, color: '#6B3F0A' },
  quietS: { fontSize: 12, color: t.colors.warning, fontFamily: t.fonts.body, marginTop: 1 },
  bigmoney: { backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  bmK: { fontSize: 11, fontFamily: t.fonts.bodySemi, letterSpacing: 0.66, textTransform: 'uppercase', color: t.colors.textMuted, marginBottom: 4 },
  bmV: { fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: 26, lineHeight: 28, color: t.colors.textPrimary },
  bmOf: { fontSize: 12.5, color: t.colors.textSecondary, fontFamily: t.fonts.body, marginTop: 6 },
  bmDue: { alignItems: 'flex-end' },
  bmDueB: { fontSize: 13.5, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary },
  bmDueS: { fontSize: 12.5, color: t.colors.textSecondary, fontFamily: t.fonts.body },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 12 },
  payText: { fontSize: 13, color: t.colors.textPrimary, fontFamily: t.fonts.body, flex: 1 },
  payD: { fontSize: 13, color: t.colors.textMuted, fontFamily: t.fonts.body },
  payM: { fontFamily: t.fonts.monoMedium, fontWeight: '600', fontSize: 13, color: t.colors.textPrimary },
  alink: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', ...web({ cursor: 'pointer' }) },
  alinkText: { fontSize: 12.5, fontFamily: t.fonts.bodySemi, color: t.colors.textMuted },
  fu: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12 },
  fuDue: { borderColor: '#F1D9B8', backgroundColor: t.colors.warningBg },
  fuN: { fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body },
  fuW: { fontSize: 11.5, fontFamily: t.fonts.bodySemi, marginTop: 2 },
  check: { width: 15, height: 15, borderRadius: 3, borderWidth: 1.5, borderColor: t.colors.borderStrong, marginTop: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: t.colors.surface },
  prow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: t.colors.border },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.colors.accentBg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 6 },
  badgeText: { fontSize: 11, fontFamily: t.fonts.bodySemi, color: t.colors.accentInk },
  toast: { position: 'absolute', bottom: 22, alignSelf: 'center', backgroundColor: t.colors.textPrimary, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, zIndex: 60 },
  toastText: { color: '#fff', fontSize: 13, fontFamily: t.fonts.mono },
  pageTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 18, flexWrap: 'wrap' },
  pageTitle: { fontFamily: t.fonts.displayBold, color: t.colors.textPrimary, fontSize: 34, lineHeight: 40, letterSpacing: -0.34 },
  pageSub: { color: t.colors.textSecondary, fontFamily: t.fonts.body, fontSize: 13.5, marginTop: 4, maxWidth: 620 },
  pageActions: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
});
