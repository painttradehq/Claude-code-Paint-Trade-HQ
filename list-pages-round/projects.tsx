/**
 * /admin/projects — Live Projects redesign (memory/specs/projects/live.html).
 * page-top · stats · perf · toolbar · content (board | list).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, useWindowDimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../utils/api';
import { invoiceForJob } from '../../utils/jobInvoice';
import { t, PAGE_CONTENT } from '../../theme/tokens';
import { Pill, Modal } from '../../components/design-system';
import { BusinessPerformance } from '../../components/project/BusinessPerformance';
import { StatusSelect } from '../../components/lists/StatusSelect';
import { k, ago, daysUntil, daysAgo, web, AttentionTab, StatusTab, TabSep, SearchBox, TableCard, HeadCell, Row, Cell, L1, L2, ClientLink, Act, Flag, Empty, Btn, Toast, Tone } from '../../components/lists/ListKit';
import { fmtDay, money } from '../../utils/format';
import { DESKTOP_BREAKPOINT } from '../../components/AdminShell';
import { ph } from '../../components/phone/phoneRN';
type P = any;
const COLS: { key: string; label: string; c: string; pill: 'neutral' | 'info' | 'warning' | 'success' }[] = [
  { key: 'quoted', label: 'Not started', c: '#9B968A', pill: 'neutral' }, { key: 'in_progress', label: 'In progress', c: '#4B3E86', pill: 'info' }, { key: 'on_hold', label: 'On hold', c: '#B45309', pill: 'warning' },
  { key: 'done', label: 'Done', c: '#1C8A4B', pill: 'success' }, { key: 'invoiced', label: 'Invoiced', c: '#1E1C1A', pill: 'neutral' },
];
const NEXT: Record<string, [string, string] | null> = { quoted: ['in_progress', 'Start job'], in_progress: ['done', 'Mark done'], on_hold: ['in_progress', 'Resume'], done: ['invoiced', 'Invoice'], invoiced: null };
const ACTIVE = new Set(['in_progress', 'on_hold', 'done', 'invoiced']); // live = on site / on hold, plus finished jobs until 30 days after the last invoice is paid (then p.retired)
const isActive = (p: P) => ACTIVE.has(p.status) && !p.retired;
const VIEWS = new Set(['attention', 'active', 'owed', 'past']);
const HOLD_DAYS = 7, IDLE_DAYS = 7;
const initials = (n: string) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const mgTone = (pct: number): Tone => pct >= 40 ? 'success' : pct >= 20 ? 'warning' : 'danger';
const num = (v: any) => Number(v || 0);

function derive(p: P) {
  const m = p.margin || {};
  const revenue = num(m.estimated_revenue), estCost = num(m.estimated_cost), actualCost = num(m.actual_cost);
  const invoiced = num(m.invoiced), paid = num(m.invoice_paid), outstanding = Math.max(0, invoiced - paid);
  // Fix Round J B-029 / B-055 — the server's snapshot (services/job_money.py) is the one truth: projected profit as it computes it,
  // margin "so far" against what is invoiced, "est" until something is. B-012 — a job counts as invoiced only once an invoice is raised
  // (the deposit auto-drafted on accept is not an invoice yet).
  const projectedProfit = m.projected_profit !== undefined && m.projected_profit !== null ? num(m.projected_profit) : revenue - Math.max(estCost, actualCost);
  const revenueToDate = m.revenue_to_date !== undefined && m.revenue_to_date !== null ? num(m.revenue_to_date) : invoiced; const toDate = revenueToDate > 0;
  const raised = m.raised_invoice_count !== undefined && m.raised_invoice_count !== null ? num(m.raised_invoice_count) : invoiced > 0 ? 1 : 0;
  const mo = { revenue, estCost, actualCost, invoiced, paid, outstanding, projectedProfit, projectedMargin: (num(m.quoted_revenue) || revenue) ? projectedProfit / (num(m.quoted_revenue) || revenue) * 100 : 0, toDate, actualMargin: toDate ? (revenueToDate - actualCost) / revenueToDate * 100 : 0, noBudget: !!m.no_cost_budget, costPct: estCost ? actualCost / estCost * 100 : 0, hasInvoice: raised > 0 || invoiced > 0, hasDraft: (m.invoice_count || 0) > 0 && raised === 0 && invoiced <= 0 };
  const flags: { key: string; cls: 'danger' | 'warning'; text: string }[] = [];
  const st = p.status, crew = p.assigned_employee_ids || [];
  if (p.deposit_ask) flags.push({ key: 'deposit', cls: 'warning', text: 'Accepted · no deposit invoice yet' });
  if (st === 'in_progress' && p.target_end_date && daysUntil(p.target_end_date) < 0) { const n = -daysUntil(p.target_end_date); flags.push({ key: 'late', cls: 'danger', text: `${n} day${n === 1 ? '' : 's'} over target` }); }
  if (st === 'in_progress' && !m.no_cost_budget && actualCost > estCost) flags.push({ key: 'budget', cls: 'danger', text: `Cost ${money(actualCost - estCost)} over budget` });
  if (st === 'on_hold' && p.on_hold_at && daysAgo(p.on_hold_at) >= HOLD_DAYS) flags.push({ key: 'hold', cls: 'warning', text: `On hold ${daysAgo(p.on_hold_at)} days` });
  if (st === 'done' && !mo.hasInvoice) flags.push({ key: 'noinv', cls: 'danger', text: 'Done but not invoiced' });
  if (st === 'quoted' && !p.start_date && (p.accepted_at || p.created_at) && daysAgo(p.accepted_at || p.created_at) >= IDLE_DAYS) flags.push({ key: 'idle', cls: 'warning', text: `Accepted ${daysAgo(p.accepted_at || p.created_at)} days ago · no start date` });
  if (st === 'invoiced' && outstanding > 0) flags.push({ key: 'owed', cls: 'warning', text: `${money(outstanding)} still owed` });
  if (st === 'in_progress' && !crew.length) flags.push({ key: 'crew', cls: 'warning', text: 'No crew assigned' });
  const lastAt = [p.accepted_at, p.start_date, p.completed_date, p.on_hold_at, p.updated_at, ...(p.activity_log || []).map((a: any) => a.at || a.timestamp)].filter(Boolean).sort().pop() || p.created_at || '';
  return { m: mo, flags, attention: flags.length > 0, lastAt, worst: flags.find((f) => f.cls === 'danger') || flags[0] };
}
type D = ReturnType<typeof derive>;

function dateLine(p: P): { cls: Tone; icon: any; text: string } {
  const acc = p.accepted_at || p.created_at;
  if (p.status === 'quoted') return p.start_date ? { cls: daysUntil(p.start_date) <= 1 ? 'warning' : '', icon: 'calendar-outline', text: `Starts ${daysUntil(p.start_date) === 0 ? 'today' : daysUntil(p.start_date) === 1 ? 'tomorrow' : fmtDay(p.start_date)}` } : { cls: acc && daysAgo(acc) >= IDLE_DAYS ? 'warning' : '', icon: 'calendar-outline', text: `Accepted ${ago(acc)} · no start date` };
  if (p.status === 'in_progress') { if (!p.target_end_date) return { cls: '', icon: 'calendar-outline', text: `Day ${p.start_date ? daysAgo(p.start_date) + 1 : 1} · no target date` }; const du = daysUntil(p.target_end_date); return du < 0 ? { cls: 'danger', icon: 'warning-outline', text: `${-du} day${-du === 1 ? '' : 's'} over target (${fmtDay(p.target_end_date)})` } : { cls: du <= 1 ? 'warning' : '', icon: 'calendar-outline', text: `Day ${p.start_date ? daysAgo(p.start_date) + 1 : 1} · due ${du === 0 ? 'today' : du === 1 ? 'tomorrow' : fmtDay(p.target_end_date)}` }; }
  if (p.status === 'on_hold') return { cls: p.on_hold_at && daysAgo(p.on_hold_at) >= HOLD_DAYS ? 'warning' : '', icon: 'pause-circle-outline', text: `On hold ${p.on_hold_at ? daysAgo(p.on_hold_at) : 0} days · ${p.on_hold_reason || 'no reason given'}` };
  const late = p.target_end_date && p.completed_date ? daysUntil(p.completed_date) - daysUntil(p.target_end_date) : 0;
  return { cls: 'success', icon: 'checkmark-circle-outline', text: `Done ${fmtDay(p.completed_date)}${late > 0 ? ` · ${late}d late` : ' · on time'}` };
}
function invWords(p: P, d: D): [any, string, Tone | undefined] | null {
  const m = d.m;
  if (!m.hasInvoice) return p.status === 'done' ? ['receipt-outline', m.hasDraft ? 'Invoice drafted · not sent' : 'Not invoiced yet', 'danger'] : p.status === 'in_progress' ? ['receipt-outline', m.hasDraft ? 'Deposit invoice drafted · not sent' : 'No deposit invoiced', undefined] : null;
  if (m.outstanding > 0) return ['receipt-outline', `Invoiced ${money(m.invoiced)} · ${money(m.outstanding)} owed`, 'warning'];
  if (m.invoiced > 0) return ['checkmark-circle-outline', `Invoiced ${money(m.invoiced)} · paid in full`, 'success'];
  return ['receipt-outline', 'Invoiced · nothing owing', undefined];
}
function InvLine({ p, d }: { p: P; d: D }) { const w = invWords(p, d); return w ? <Act icon={w[0]} text={w[1]} tone={w[2]} /> : null; }
function Avatars({ ids, emps }: { ids: string[]; emps: Record<string, any> }) {
  if (!ids.length) return <View style={s.avNone}><Text style={s.avNoneText}>No crew</Text></View>;
  return <View style={{ flexDirection: 'row' }}>{ids.slice(0, 3).map((id, i) => <View key={id} style={[s.av, i > 0 && { marginLeft: -6 }]}><Text style={s.avText}>{initials(emps[id]?.name || '?')}</Text></View>)}{ids.length > 3 && <View style={[s.av, s.avMore, { marginLeft: -6 }]}><Text style={[s.avText, { color: t.colors.textSecondary }]}>+{ids.length - 3}</Text></View>}</View>;
}

export default function ProjectsPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; view?: string; status?: string; q?: string; toast?: string }>();
  const { width } = useWindowDimensions();
  const phone = width < DESKTOP_BREAKPOINT;  // Round 7 — the phone layout, under the shell's own breakpoint
  const [rows, setRows] = useState<P[]>([]);
  const [emps, setEmps] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'board' | 'list'>(params.mode === 'list' ? 'list' : 'board');
  const [view, setView] = useState<string>(() => VIEWS.has(params.view || '') ? params.view! : COLS.some((c) => c.key === params.status) ? params.status! : 'all');
  const [q, setQ] = useState(params.q || '');
  const [picker, setPicker] = useState<{ open: boolean; rows: any[]; loading: boolean; err: string | null }>({ open: false, rows: [], loading: false, err: null });
  const [creating, setCreating] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (params.toast !== 'archived') return; setToast('Project archived.'); router.setParams({ toast: '' } as any); const h = setTimeout(() => setToast(null), 3200); return () => clearTimeout(h); }, [params.toast]);  // eslint-disable-line react-hooks/exhaustive-deps
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2400); };

  const load = useCallback(async () => {
    try {
      const [b, e] = await Promise.all([api.get('/projects/board'), api.get('/employees').catch(() => ({ data: [] }))]);
      setRows(Object.values(b.data.columns || {}).flat() as P[]);
      const list = Array.isArray(e.data) ? e.data : (e.data?.items || []);
      setEmps(Object.fromEntries(list.map((x: any) => [x.id || x._id, x])));
    } catch { /* keep */ } finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { if (params.view && VIEWS.has(params.view)) setView(params.view); else if (params.status && COLS.some((c) => c.key === params.status)) setView(params.status); }, [params.view, params.status]);
  useEffect(() => { if (params.mode === 'list' || params.mode === 'board') setMode(params.mode); }, [params.mode]);

  const D = useMemo(() => Object.fromEntries(rows.map((p) => [p.id, derive(p)])) as Record<string, D>, [rows]);
  const past = rows.filter((p) => p.retired), cur = rows.filter((p) => !p.retired);
  const act = cur.filter(isActive), attn = cur.filter((p) => D[p.id].attention);
  const notInv = cur.filter((p) => p.status === 'done' && !D[p.id].m.hasInvoice), owedP = cur.filter((p) => D[p.id].m.outstanding > 0);
  const owed = owedP.reduce((a, p) => a + D[p.id].m.outstanding, 0), notInvSum = notInv.reduce((a, p) => a + D[p.id].m.revenue, 0);
  const matches = (p: P) => { const sq = q.trim().toLowerCase(); if (!sq) return true; const cs = p.client_snapshot || {}; return [p.name, cs.name, cs.address, p.estimate_number, p.estimate_type, ...(p.assigned_employee_ids || []).map((id: string) => emps[id]?.name)].filter(Boolean).join(' ').toLowerCase().includes(sq); };
  const inView = (p: P) => { const d = D[p.id]; if (view === 'past') return !!p.retired; if (p.retired) return false; switch (view) { case 'all': return true; case 'attention': return d.attention; case 'active': return isActive(p); case 'owed': return d.m.outstanding > 0 || (p.status === 'done' && !d.m.hasInvoice); default: return p.status === view; } };
  const visible = rows.filter((p) => inView(p) && matches(p));
  const pick = (v: string) => setView(view === v && VIEWS.has(v) ? 'all' : v);
  const openCustomer = (p: P) => { if (p.customer_id) router.push({ pathname: '/admin/customer-detail', params: { id: p.customer_id } } as any); else say('No customer record linked.'); };

  const advance = async (p: P) => {
    const nx = NEXT[p.status]; if (!nx) return;
    if (nx[0] === 'invoiced') { await invoiceForJob(p, router, say); return; }
    if (nx[0] === 'in_progress' && p.status === 'quoted' && !(p.assigned_employee_ids || []).length && !window.confirm(`Start "${p.name}" with no crew assigned?`)) return;
    try { await api.put(`/projects/${p.id}`, { status: nx[0] }); say(`${p.name}: ${COLS.find((c) => c.key === nx[0])!.label}`); await load(); }
    catch (e: any) { say(e?.response?.data?.detail || 'Could not update.'); }
  };
  const openPicker = async () => {
    setPicker({ open: true, rows: [], loading: true, err: null });
    try { const r = await api.get('/estimates?status=accepted'); const data = (Array.isArray(r.data) ? r.data : r.data?.items || []).filter((e: any) => !rows.some((p) => p.estimate_id === e.id)); setPicker((x) => ({ ...x, rows: data, loading: false })); }
    catch (e: any) { setPicker((x) => ({ ...x, loading: false, err: e?.response?.data?.detail || 'Failed to load estimates' })); }
  };
  const createFrom = async (e: any) => {
    setCreating(e.id);
    try { const r = await api.post(`/projects/from-estimate/${e.id}`); setPicker((x) => ({ ...x, open: false })); await load(); const id = r.data?.id || r.data?._id; if (id) router.push(`/admin/project/${id}` as any); }
    catch (er: any) { const det = er?.response?.data?.detail; setPicker((x) => ({ ...x, err: typeof det === 'object' ? det?.message || 'Already has a project' : det || 'Could not create project' })); } finally { setCreating(null); }
  };

  const Card = ({ p }: { p: P }) => { const d = D[p.id], m = d.m, dl = dateLine(p), nx = NEXT[p.status]; const cs = p.client_snapshot || {}; return (
    <Pressable onPress={() => router.push(`/admin/project/${p.id}` as any)} style={({ hovered }: any) => [s.pcard, phone && s.pcardPh, d.attention && s.pcardAttn, d.worst?.cls === 'danger' && { borderLeftColor: t.colors.danger }, hovered && !phone && s.pcardHover]} testID={`project-card-${p.id}`}>
      <Text style={s.pn} numberOfLines={2}>{p.name}</Text>
      <Text style={s.pc} numberOfLines={1}><Text onPress={(e: any) => { e?.stopPropagation?.(); openCustomer(p); }} style={s.pcLink}>{cs.name || '—'}</Text>{cs.address ? ` · ${cs.address}` : ''}</Text>
      <View style={{ marginTop: 16 }}><Act icon={dl.icon} text={dl.text} tone={dl.cls} /></View>
      <View style={{ marginTop: 16 }}><InvLine p={p} d={d} /></View>
      <View style={s.pf}><Avatars ids={p.assigned_employee_ids || []} emps={emps} />{nx && <Pressable onPress={(e: any) => { e?.stopPropagation?.(); advance(p); }} style={[s.adv, phone && s.advPh]} testID={`advance-${p.id}`}><Text style={[s.advText, phone && { fontSize: 13 }]}>{nx[1]}</Text><Ionicons name="arrow-forward" size={13} color={t.colors.accent} /></Pressable>}</View>
    </Pressable>
  ); };

  const sorted = [...visible].sort((a, b) => (Number(D[b.id].attention) - Number(D[a.id].attention)) || String(D[b.id].lastAt).localeCompare(String(D[a.id].lastAt)));
  return (
    <View style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={phone ? ph.page : [PAGE_CONTENT, { maxWidth: 1360 }]} testID="projects-page">
        {phone ? <>
          <View testID="projects-page-top">
            <View style={[ph.head, { gap: width < 380 ? 6 : 8 }]}>
              <Text style={[k.pageTitle, ph.title]} numberOfLines={1} testID="projects-title">Live Projects</Text>
              <Btn label="From an estimate" icon="add" onPress={openPicker} testID="projects-go-to-estimates" style={[ph.btn, { paddingHorizontal: width < 380 ? 8 : 12 }]} />
            </View>
            <Text style={[k.pageSub, ph.sub]} testID="projects-page-sub">{act.length} active job{act.length === 1 ? '' : 's'} · {money(act.reduce((a, p) => a + D[p.id].m.revenue, 0))} of work on the books · {cur.filter((p) => p.status === 'in_progress').length} on site today</Text>
            <View style={ph.acts}>
              <View style={[s.seg, { borderRadius: 10 }]}>{(['board', 'list'] as const).map((mm) => <Pressable key={mm} onPress={() => setMode(mm)} style={[s.segBtn, s.segBtnPh, mode === mm && s.segOn]} testID={`projects-view-${mm}`}><Ionicons name={mm === 'board' ? 'grid-outline' : 'list-outline'} size={14} color={mode === mm ? t.colors.textPrimary : t.colors.textSecondary} /><Text style={[s.segText, mode === mm && { color: t.colors.textPrimary }]}>{mm === 'board' ? 'Board' : 'List'}</Text></Pressable>)}</View>
            </View>
          </View>
          <BusinessPerformance phone />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, zIndex: 20 }} testID="projects-tabs">
            <AttentionTab tall count={attn.length} active={view === 'attention'} onPress={() => pick('attention')} />
            <StatusSelect value={view} options={[{ k: 'all', l: 'All', n: cur.length }, ...COLS.map((c) => ({ k: c.key, l: c.label, n: cur.filter((p) => p.status === c.key).length })), { k: 'past', l: 'Past', n: past.length }]} onPick={(kk) => pick(kk)} />
          </View>
          <SearchBox value={q} onChange={setQ} placeholder="Search job, client, address, estimate, crew…" testID="projects-search" style={ph.search} />
          {view === 'past' && <Text style={[k.pageSub, ph.sub, { marginTop: 10 }]} testID="projects-past-note">Jobs move here 30 days after their last invoice is paid in full.</Text>}
          {loading ? <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={t.colors.accent} /></View>
          : mode === 'board' ? (
            <View testID="projects-board">
              {COLS.map((c) => { const cs = visible.filter((p) => p.status === c.key); const sum = cs.reduce((a, p) => a + D[p.id].m.revenue, 0); return (
                <View key={c.key} testID={`column-${c.key}`}>
                  <View style={[s.colh, s.colhPh]}><View style={[s.dot, { backgroundColor: c.c }]} /><Text style={[s.colLabel, { fontSize: 14 }]}>{c.label}</Text><Text style={s.colSum}>{cs.length ? money(sum) : ''}</Text><Text style={s.colN}>{cs.length}</Text></View>
                  {cs.length ? cs.map((p) => <Card key={p.id} p={p} />) : <View style={s.colEmpty}><Text style={s.colEmptyText}>No jobs</Text></View>}
                </View>
              ); })}
            </View>
          ) : (
            <View style={[k.tableCard, { marginTop: 12 }]} testID="projects-list">
              {sorted.length === 0 ? <Empty icon="checkmark-circle-outline" title={view === 'attention' ? 'Nothing needs attention' : 'No jobs match'} sub={view === 'attention' ? 'Every job is on schedule, on budget and invoiced.' : 'Try clearing the search or picking another tab.'} />
              : sorted.map((p, i) => { const d = D[p.id], m = d.m, c = COLS.find((x) => x.key === p.status)!, dl = dateLine(p), extra = d.flags.filter((f) => !['late', 'hold', 'idle'].includes(f.key)), worst = extra.find((f) => f.cls === 'danger') || extra[0]; const cs = p.client_snapshot || {}; const nx = NEXT[p.status]; const iw = invWords(p, d); const est = p.status === 'quoted' || !m.toDate; return (
                <Pressable key={p.id} onPress={() => router.push(`/admin/project/${p.id}` as any)} testID={`project-list-row-${p.id}`} style={[ph.row, i === 0 && { borderTopWidth: 0 }, d.attention && { borderLeftWidth: 3, paddingLeft: 11, borderLeftColor: d.worst?.cls === 'danger' ? t.colors.danger : t.colors.warning }]}>
                  <View style={ph.rb}>
                    <View style={ph.l1}><Text style={ph.nm} numberOfLines={1}>{p.name}</Text><Text style={ph.amt}>{money(m.revenue)}</Text></View>
                    <Text style={[ph.l2, { flex: 0 }]} numberOfLines={1}>{cs.name || '—'}{cs.address ? ` · ${cs.address}` : ''}</Text>
                    <View style={{ marginTop: -5 }} />{/* the row's spacing as it was before the "n of N done" line went */}
                    <View style={ph.l3}><Pill label={c.label} variant={c.pill} small /><Text style={[ph.l2, (dl.cls === 'danger' || dl.cls === 'warning' || dl.cls === 'success') && { color: dl.cls === 'danger' ? t.colors.danger : dl.cls === 'warning' ? t.colors.warning : t.colors.success, fontFamily: t.fonts.bodySemi }]} numberOfLines={1}>{dl.text}</Text><Text style={[ph.r, { color: est ? t.colors.textMuted : mgFg(mgTone(m.actualMargin)) }]} testID={`project-margin-${p.id}`}>{(est ? m.projectedMargin : m.actualMargin).toFixed(0)}%</Text></View>
                    {worst ? <View style={{ minWidth: 0, marginTop: -3 }}><Flag icon="notifications-outline" text={worst.text} tone={worst.cls} /></View> : null}
                    <View style={ph.l3}><Text style={[ph.l2, { color: t.colors.textMuted }]} numberOfLines={1}>{iw ? iw[1] : ''}</Text><Avatars ids={p.assigned_employee_ids || []} emps={emps} /></View>
                  </View>
                  {nx ? <Pressable onPress={(e: any) => { e?.stopPropagation?.(); advance(p); }} style={ph.more} testID={`advance-${p.id}`} accessibilityLabel={nx[1]}><Ionicons name="arrow-forward" size={18} color={t.colors.accent} /></Pressable> : <View style={ph.more} />}
                </Pressable>
              ); })}
            </View>
          )}
        </> : <>
        <View style={[k.pageTop, { marginBottom: 26 }]} testID="projects-page-top">
          <View style={{ flex: 1, minWidth: 220 }}>
            <Text style={k.pageTitle} testID="projects-title">Live Projects</Text>
            <Text style={k.pageSub} testID="projects-page-sub">{act.length} active job{act.length === 1 ? '' : 's'} · {money(act.reduce((a, p) => a + D[p.id].m.revenue, 0))} of work on the books · {cur.filter((p) => p.status === 'in_progress').length} on site today</Text>
          </View>
          <View style={k.pageActions}>
            <View style={s.seg}>{(['board', 'list'] as const).map((mm) => <Pressable key={mm} onPress={() => setMode(mm)} style={[s.segBtn, mode === mm && s.segOn]} testID={`projects-view-${mm}`}><Ionicons name={mm === 'board' ? 'grid-outline' : 'list-outline'} size={14} color={mode === mm ? t.colors.textPrimary : t.colors.textSecondary} /><Text style={[s.segText, mode === mm && { color: t.colors.textPrimary }]}>{mm === 'board' ? 'Board' : 'List'}</Text></Pressable>)}</View>
            <Btn label="From an estimate" icon="add" onPress={openPicker} testID="projects-go-to-estimates" />
          </View>
        </View>


        <BusinessPerformance />

        <View style={[k.toolbar, { marginBottom: 30, rowGap: 18 }]}>
          <View style={k.tabs} testID="projects-tabs">
            <AttentionTab count={attn.length} active={view === 'attention'} onPress={() => pick('attention')} />
            <TabSep />
            <StatusTab label="All" count={cur.length} active={view === 'all'} onPress={() => pick('all')} />
            {COLS.map((c) => <StatusTab key={c.key} label={c.label} count={cur.filter((p) => p.status === c.key).length} active={view === c.key} onPress={() => pick(c.key)} testID={`tab-${c.key}`} />)}
            <TabSep />
            <StatusTab label="Past" count={past.length} active={view === 'past'} onPress={() => pick('past')} testID="tab-past" />
          </View>
          <SearchBox value={q} onChange={setQ} placeholder="Search job, client, address, estimate, crew…" testID="projects-search" />
        </View>
        {view === 'past' && <Text style={[k.pageSub, { marginTop: -10, marginBottom: 16 }]} testID="projects-past-note">Jobs move here 30 days after their last invoice is paid in full.</Text>}

        {loading ? <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={t.colors.accent} /></View>
        : mode === 'board' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ minWidth: '100%' }} testID="projects-board">
            <View style={[s.board, { width: Math.max(5 * 192 + 4 * 18, width - 260 - 96) }]}>
              {COLS.map((c) => { const cs = visible.filter((p) => p.status === c.key); const sum = cs.reduce((a, p) => a + D[p.id].m.revenue, 0); return (
                <View key={c.key} style={s.col} testID={`column-${c.key}`}>
                  <View style={s.colh}><View style={[s.dot, { backgroundColor: c.c }]} /><Text style={s.colLabel}>{c.label}</Text><Text style={s.colSum}>{cs.length ? money(sum) : ''}</Text><Text style={s.colN}>{cs.length}</Text></View>
                  {cs.length ? cs.map((p) => <Card key={p.id} p={p} />) : <View style={s.colEmpty}><Text style={s.colEmptyText}>No jobs</Text></View>}
                </View>
              ); })}
            </View>
          </ScrollView>
        ) : (
          <TableCard testID="projects-list">
            <View style={k.thead}><HeadCell label="Status" w={104} /><HeadCell label="Job · client" flex={1.4} /><HeadCell label="Schedule" w={200} /><HeadCell label="Crew" w={96} /><HeadCell label="Quoted" w={92} right /><HeadCell label="Cost · budget" w={110} right /><HeadCell label="Margin" w={72} right /><HeadCell label="Invoiced" w={150} /><View style={k.cmenu} /></View>
            {sorted.length === 0 ? <Empty icon="checkmark-circle-outline" title={view === 'attention' ? 'Nothing needs attention' : 'No jobs match'} sub={view === 'attention' ? 'Every job is on schedule, on budget and invoiced.' : 'Try clearing the search or picking another tab.'} />
            : sorted.map((p, i) => { const d = D[p.id], m = d.m, c = COLS.find((x) => x.key === p.status)!, dl = dateLine(p), extra = d.flags.filter((f) => !['late', 'hold', 'idle'].includes(f.key)), worst = extra.find((f) => f.cls === 'danger') || extra[0]; const cs = p.client_snapshot || {}; const nx = NEXT[p.status]; return (
              <Row key={p.id} onPress={() => router.push(`/admin/project/${p.id}` as any)} testID={`project-list-row-${p.id}`} last={i === sorted.length - 1}>
                <Cell w={104}><Pill label={c.label} variant={c.pill} small /></Cell>
                <Cell flex={1.4}><L1 style={k.strong}>{p.name}</L1><L2><ClientLink name={cs.name || '—'} onPress={() => openCustomer(p)} />{cs.address ? ` · ${cs.address}` : ''}</L2></Cell>
                <Cell w={200}><Act icon={dl.icon} text={dl.text} tone={dl.cls} />{worst && <Flag icon="notifications-outline" text={worst.text} tone={worst.cls} />}</Cell>
                <Cell w={96}><Avatars ids={p.assigned_employee_ids || []} emps={emps} /></Cell>
                <Cell w={92} right><L1 style={k.mono}>{money(m.revenue)}</L1></Cell>
                <Cell w={110} right><L1 style={[k.mono, !m.noBudget && m.actualCost > m.estCost && { color: t.colors.danger }]}>{p.status === 'quoted' ? '—' : money(m.actualCost)}</L1><L2>{m.noBudget ? 'no cost budget' : `of ${money(m.estCost)}`}</L2></Cell>
                <Cell w={72} right><L1 style={[k.mono, { color: p.status === 'quoted' || !m.toDate ? t.colors.textMuted : mgFg(mgTone(m.actualMargin)) }]}>{(p.status === 'quoted' || !m.toDate ? m.projectedMargin : m.actualMargin).toFixed(0)}%</L1></Cell>
                <Cell w={150}><InvLine p={p} d={d} /></Cell>
                <View style={k.cmenu}>{nx && <Pressable onPress={(e: any) => { e?.stopPropagation?.(); advance(p); }} style={k.rowmenu} testID={`advance-${p.id}`}><Ionicons name="arrow-forward" size={16} color={t.colors.accent} /></Pressable>}</View>
              </Row>
            ); })}
          </TableCard>
        )}
        </>}
      </ScrollView>

      <Modal visible={picker.open} onClose={() => setPicker((x) => ({ ...x, open: false }))} title="Start a job from an accepted estimate" testID="from-estimate-modal" maxWidth={560}>
        {picker.loading ? <View style={{ padding: 24, alignItems: 'center' }}><ActivityIndicator color={t.colors.accent} /></View>
        : picker.rows.length === 0 ? <Text style={k.dempty}>Every accepted estimate already has a project. Accept an estimate to start a new job.</Text>
        : picker.rows.map((e, i) => (
          <View key={e.id} style={[k.prow, i === picker.rows.length - 1 && { borderBottomWidth: 0 }]} testID={`from-estimate-row-${e.id}`}>
            <View style={{ flex: 1, minWidth: 0 }}><Text style={s.pTitle}>{e.estimate_number || e.id.slice(0, 8)}{e.jobTag ? ` · ${e.jobTag}` : ''}</Text><Text style={s.pSub} numberOfLines={1}>{e.clientName || 'No client'}{e.accepted_at ? ` · accepted ${ago(e.accepted_at)}` : ''}</Text></View>
            <Text style={s.pAmt}>{money(Number(e.total ?? e.totalPrice ?? 0))}</Text>
            <Btn small label={creating === e.id ? 'Creating…' : 'Create project'} onPress={() => createFrom(e)} disabled={!!creating} testID={`from-estimate-create-${e.id}`} />
          </View>
        ))}
        {!!picker.err && <Text style={s.pErr}>{picker.err}</Text>}
      </Modal>
      <Toast msg={toast} />
    </View>
  );
}

const mgFg = (tn: Tone) => tn === 'success' ? t.colors.success : tn === 'warning' ? t.colors.warning : t.colors.danger;
const s = StyleSheet.create({
  seg: { flexDirection: 'row', backgroundColor: t.colors.surfaceSunken, borderRadius: 8, padding: 3, borderWidth: 1, borderColor: t.colors.border },
  segBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, ...web({ cursor: 'pointer' }) },
  segBtnPh: { height: 34, paddingVertical: 0, paddingHorizontal: 14, borderRadius: 8 },
  colhPh: { marginTop: 24, marginBottom: 14, marginHorizontal: 2 },
  pcardPh: { padding: 16, marginBottom: 14 },
  advPh: { minHeight: 36, paddingHorizontal: 12, borderRadius: 9, backgroundColor: t.colors.accentBg },
  segOn: { backgroundColor: t.colors.surface, ...web({ boxShadow: '0 1px 2px rgba(30,28,26,.08)' }) },
  segText: { fontSize: 13, fontFamily: t.fonts.bodySemi, color: t.colors.textSecondary },
  board: { flexDirection: 'row', gap: 18, paddingBottom: 8 },
  col: { flex: 1, minWidth: 192 },
  colh: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  colLabel: { fontSize: 13.5, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary, flex: 1 },
  colSum: { fontFamily: t.fonts.mono, fontSize: 11, color: t.colors.textMuted },
  colN: { fontFamily: t.fonts.mono, fontSize: 12, color: t.colors.textMuted },
  colEmpty: { borderWidth: 1, borderStyle: 'dashed', borderColor: t.colors.borderStrong, borderRadius: 12, padding: 18, alignItems: 'center' },
  colEmptyText: { fontSize: 12.5, color: t.colors.textMuted, fontFamily: t.fonts.body },
  pcard: { backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 14, padding: 18, marginBottom: 22, ...web({ cursor: 'pointer', boxShadow: '0 1px 2px rgba(30,28,26,0.03)', transitionProperty: 'box-shadow, border-color, transform', transitionDuration: '150ms' }) },
  pcardAttn: { borderLeftWidth: 3, borderLeftColor: t.colors.warning },
  pcardHover: { borderColor: t.colors.accent, ...web({ boxShadow: '0 6px 20px rgba(30,28,26,0.09), 0 1px 3px rgba(30,28,26,0.06)', transform: 'translateY(-2px)' }) },
  pn: { fontSize: 14.5, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary },
  pc: { fontSize: 12, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 4 },
  pcLink: { color: t.colors.textSecondary, fontFamily: t.fonts.bodyMedium },
  pm: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  pq: { fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: 15, color: t.colors.textPrimary },
  pqs: { fontFamily: t.fonts.body, fontWeight: '400', fontSize: 11.5, color: t.colors.textMuted },
  mg: { paddingVertical: 2, paddingHorizontal: 8, borderRadius: 999 },
  mgNeutral: { backgroundColor: t.colors.surfaceSunken },
  mgText: { fontFamily: t.fonts.monoMedium, fontSize: 11.5, fontWeight: '600' },
  bar: { height: 5, borderRadius: 3, backgroundColor: t.colors.surfaceSunken, marginTop: 10, overflow: 'hidden' },
  barFill: { height: 5, borderRadius: 3, backgroundColor: t.colors.accent },
  pf: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: t.colors.border },
  av: { width: 24, height: 24, borderRadius: 12, backgroundColor: t.colors.accentInk, borderWidth: 2, borderColor: t.colors.surface, alignItems: 'center', justifyContent: 'center' },
  avMore: { backgroundColor: t.colors.surfaceSunken },
  avText: { fontSize: 9, fontFamily: t.fonts.bodySemi, color: '#fff' },
  avNone: { borderWidth: 1, borderStyle: 'dashed', borderColor: t.colors.borderStrong, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 8 },
  avNoneText: { fontSize: 11, color: t.colors.textMuted, fontFamily: t.fonts.bodyMedium },
  adv: { flexDirection: 'row', alignItems: 'center', gap: 4, ...web({ cursor: 'pointer' }) },
  advText: { fontSize: 12.5, fontFamily: t.fonts.bodySemi, color: t.colors.accent },
  pTitle: { fontSize: 14, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary },
  pSub: { fontSize: 12.5, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 2 },
  pAmt: { fontFamily: t.fonts.monoMedium, fontWeight: '600', minWidth: 80, textAlign: 'right', color: t.colors.textPrimary, fontSize: 13.5 },
  pErr: { color: t.colors.danger, fontSize: 13, fontFamily: t.fonts.bodyMedium, marginTop: 10 },
});
