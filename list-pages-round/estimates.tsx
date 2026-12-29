/**
 * /admin/estimates — list redesign (memory/specs/lists/estimates.html).
 * page-top · stats · toolbar · table-card · pager (+ row drawer, New estimate modal).
 */
import { pointerFine } from '../../hooks/useAutoFocus';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DateBox } from '../../components/DateBox';
import { View, Text, ScrollView, Pressable, TextInput, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../utils/api';
import { t, PAGE_CONTENT } from '../../theme/tokens';
import { ChooserDialog } from '../../components/estimate/v2/Dialogs';
import { PhotosLinkRow } from '../../components/lists/PhotosLinkRow';
import { QuoteSetupPanel } from '../../components/estimates/QuoteSetupPanel';
import type { Tab as SetupTab } from '../../components/estimates/qsUtils';
import { k, ago, daysUntil, daysAgo, sameMonth, QUIET_DAYS, PAGE, Tone, AttentionTab, StatusTab, TabSep, SearchBox, TableCard, HeadCell, Row, Cell, L1, L2, ClientLink, Act, Flag, RowMenu, Empty, Pager, Btn, Drawer, Timeline, ATile, DRow, DSection, FooterBtn, MarkAsList, FormField, Toast } from '../../components/lists/ListKit';
import { fmtDate, fmtDay, money } from '../../utils/format';
import { ConfirmModal } from '../../components/ConfirmModal';
import { ResetToDraftConfirm } from '../../components/estimate/ResetToDraftConfirm';
import { stillInUse } from '../../utils/archiveWords';
import { DESKTOP_BREAKPOINT } from '../../components/AdminShell';
import { ph } from '../../components/phone/phoneRN';
import { StatusSelect } from '../../components/lists/StatusSelect';
type Est = any;
const STATUS: Record<string, [string, 'neutral' | 'info' | 'success' | 'warning' | 'danger']> = { draft: ['Draft', 'neutral'], sent: ['Sent', 'info'], viewed: ['Viewed', 'info'], accepted: ['Accepted', 'success'], declined: ['Declined', 'danger'], on_hold: ['On hold', 'warning'], archived: ['Archived', 'neutral'] };
const TABS: [string, string][] = [['all', 'All'], ['draft', 'Draft'], ['sent', 'Sent'], ['viewed', 'Viewed'], ['accepted', 'Accepted'], ['declined', 'Declined'], ['on_hold', 'On hold'], ['archived', 'Archived']];
const OPEN = new Set(['draft', 'sent', 'viewed']);
const AWAIT = new Set(['sent', 'viewed']);
const VIEWS = new Set(['attention', 'open', 'awaiting', 'accepted_month']);
const TYPE_SHORT: Record<string, string> = { 'Residential Interior': 'Res · Interior', 'Residential Exterior': 'Res · Exterior', 'Commercial Interior': 'Com · Interior', 'Commercial Exterior': 'Com · Exterior', 'Residential Full Repaint': 'Res · Full', 'Commercial Full Repaint': 'Com · Full' };
const TIMES: [string, string][] = Array.from({ length: 96 }, (_, i) => { const h = Math.floor(i / 4), m = (i % 4) * 15; return [`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`]; });
const fuBox: React.CSSProperties = { height: 40, width: '100%', boxSizing: 'border-box', border: `1px solid ${t.colors.border}`, borderRadius: 10, padding: '0 10px', fontSize: 14, fontFamily: t.fonts.body, color: t.colors.textPrimary, background: t.colors.surface, outline: 'none' };
const norm = (s?: string) => (s || 'draft').toLowerCase().replace(/[\s-]+/g, '_');
const total = (e: Est) => Number(e.total ?? e.totalPrice ?? 0);
const invoiceNums = (e: Est): string[] => (e.events || []).filter((ev: any) => ev?.type === 'invoiced').map((ev: any) => ev.invoice_number).filter(Boolean);

function derive(e: Est) {
  const acts = [e.updatedAt, e.sent_at, e.last_viewed_at, e.accepted_at, e.declined_at, e.on_hold_at].filter(Boolean).map((x: string) => new Date(x).getTime());
  const lastAt = acts.length ? new Date(Math.max(...acts)).toISOString() : (e.createdAt || new Date(0).toISOString());
  const open = (e.followups || []).filter((f: any) => !f.done && f.due_at).sort((a: any, b: any) => String(a.due_at).localeCompare(String(b.due_at)));
  const next = open[0] || null;
  const due = next && daysUntil(next.due_at) <= 0 ? next : null;
  const st = norm(e.status);
  const quiet = AWAIT.has(st) && daysAgo(lastAt) >= QUIET_DAYS ? daysAgo(lastAt) : 0;
  return { st, lastAt, next, due, quiet, attention: !!due || quiet > 0 };
}
type D = ReturnType<typeof derive>;

function ActivityCell({ e, d }: { e: Est; d: D }) {
  let l1: React.ReactNode = null, flag: React.ReactNode = null;
  const inv = invoiceNums(e);
  switch (d.st) {
    case 'draft': { const ev = (e.events || []); const last = ev[ev.length - 1]; l1 = <Act icon="create-outline" text="Draft" ago={`· edited ${ago(e.updatedAt || e.createdAt)}`} />; if (last?.type === 'send_failed') flag = <Flag icon="alert-circle-outline" text={`Send failed · ${last.error || 'delivery error'}`} tone="danger" testID={`send-failed-${e.id}`} />; break; }
    case 'sent': l1 = <Act icon="paper-plane-outline" text="Sent" ago={ago(e.sent_at)} />; if (!e.view_count && e.sent_at && daysAgo(e.sent_at) >= 1) flag = <Flag icon="eye-outline" text="Not opened yet" tone="muted" />; break;
    case 'viewed': l1 = <Act icon="eye-outline" text={`Viewed ${e.view_count || 1}×`} ago={`· ${ago(e.last_viewed_at)}`} tone="info" />; break;
    case 'accepted': l1 = <Act icon="checkmark-circle-outline" text="Accepted" ago={fmtDay(e.accepted_at)} tone="success" />; flag = inv.length ? <Flag icon="receipt-outline" text={`Invoiced ${inv.join(', ')}`} tone="muted" /> : <Flag icon="pencil-outline" text={e.signer_name ? `Signed by ${e.signer_name} · not invoiced` : 'Accepted by hand · not invoiced'} tone="muted" />; break;
    case 'declined': l1 = <Act icon="close-circle-outline" text="Declined" ago={ago(e.declined_at)} />; if (e.decline_reason) flag = <Flag text={`“${e.decline_reason}”`} tone="muted" />; break;
    case 'on_hold': l1 = <Act icon="pause-circle-outline" text="On hold" ago={`since ${fmtDay(e.on_hold_at)}`} />; break;
    case 'archived': l1 = <Act icon="archive-outline" text="Archived" ago={fmtDay(e.archived_at)} />; break;
    default: l1 = <Act icon="create-outline" text={d.st} />;
  }
  if (d.due) { const n = -daysUntil(d.due.due_at); flag = n > 0 ? <Flag icon="notifications-outline" text={`Follow-up overdue ${n} day${n === 1 ? '' : 's'}`} tone="danger" testID={`estimate-flag-${e.estimate_number}`} /> : <Flag icon="notifications-outline" text="Follow-up due today" tone="warning" testID={`estimate-flag-${e.estimate_number}`} />; }
  else if (d.quiet) flag = <Flag icon="time-outline" text={`No reply for ${d.quiet} days`} tone="warning" testID={`estimate-flag-${e.estimate_number}`} />;
  else if (d.next) flag = <Flag icon="notifications-outline" text={`Follow-up ${fmtDay(d.next.due_at)}`} tone="muted" testID={`estimate-flag-${e.estimate_number}`} />;
  const rev = (e as any).revision > 1 ? (() => { const last = [...(e.events || [])].reverse().find((x: any) => x.type === 'sent'); const after = last && String(last.at) > String((e as any).revised_at || ''); return <Flag icon="git-branch-outline" text={after ? `Revision ${(e as any).revision} · sent ${fmtDay(last.at)}` : `Revised ${fmtDay((e as any).revised_at)} · not sent again yet`} tone={after ? 'muted' : 'warning'} testID={`estimate-revised-${e.estimate_number}`} />; })() : null;  // Round 101 §3
  return <>{l1}{flag}{rev}</>;
}

export default function EstimatesPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ view?: string; status?: string; q?: string; tab?: string; setup?: string }>();
  const setupTabOf = (v?: string): SetupTab | null => v === 'pricing' || v === 'payment' ? 'pricing' : v === 'terms' || v === 'pdf' || v === 'presentation' || v === 'rules' ? v : null;
  const [setup, setSetup] = useState<SetupTab | null>(() => setupTabOf(params.setup));
  const [setupToast, setSetupToast] = useState<string | null>(null);
  const saySetup = useCallback((m: string) => { setSetupToast(m); setTimeout(() => setSetupToast(null), 3000); }, []);
  useEffect(() => { const tb = setupTabOf(params.setup); if (tb) setSetup(tb); }, [params.setup]);
  const TAB_VIEW: Record<string, string> = { sent: 'awaiting', accepted: 'accepted_month' }; // dashboard cards: sent = sent + viewed, accepted = this month
  const { width } = useWindowDimensions();
  const phone = width < DESKTOP_BREAKPOINT;  // Round 7 — the phone layout, under the shell's own breakpoint
  const [rows, setRows] = useState<Est[]>([]);
  const [archived, setArchived] = useState<Est[]>([]); const [archivedCount, setArchivedCount] = useState(0); const archivedLoaded = React.useRef(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<string>(() => TAB_VIEW[params.tab || ''] || (VIEWS.has(params.view || '') ? params.view! : (params.status && STATUS[params.status]) ? params.status : 'all'));
  const [q, setQ] = useState(params.q || '');
  const [shown, setShown] = useState(PAGE);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [markOpen, setMarkOpen] = useState(false);
  const [fuAdding, setFuAdding] = useState(false);
  const [fuNote, setFuNote] = useState('');
  const todayIso = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
  const [fuDate, setFuDate] = useState(todayIso); const [fuTime, setFuTime] = useState('09:00'); const [plOpen, setPlOpen] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const say = (m: string, ms = 2400) => { setToast(m); setTimeout(() => setToast(null), ms); };

  const loadArchived = useCallback(async () => { try { const ra = await api.get('/estimates?status=archived'); setArchived(Array.isArray(ra.data) ? ra.data : []); archivedLoaded.current = true; } catch { /* keep last */ } }, []);
  const load = useCallback(async () => {
    try {
      // Round 76 §2.2 — one request on load; the Archived tab's count rides in a header, archived rows load on demand
      const r = await api.get('/estimates');
      const d = r.data; setRows(Array.isArray(d) ? d : (d?.items || d?.estimates || []));
      setArchivedCount(Number(r.headers?.['x-archived-count'] ?? 0) || 0);
      if (archivedLoaded.current) await loadArchived();
    } catch { /* keep last */ } finally { setLoading(false); }
  }, []);
  useEffect(() => { if (drawerId && !loading && !rows.some((r) => r.id === drawerId) && !archivedLoaded.current) void loadArchived(); }, [drawerId, loading, rows, loadArchived]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { if (params.tab && TAB_VIEW[params.tab]) setView(TAB_VIEW[params.tab]); else if (params.view && VIEWS.has(params.view)) setView(params.view); else if (params.status && STATUS[params.status]) setView(params.status); }, [params.view, params.status, params.tab]);
  useEffect(() => { if (params.q !== undefined) setQ(params.q || ''); }, [params.q]);

  const E = useMemo(() => [...rows, ...archived.filter((a) => !rows.some((r) => r.id === a.id))], [rows, archived]);
  const D = useMemo(() => Object.fromEntries(E.map((e) => [e.id, derive(e)])) as Record<string, D>, [E]);
  const live = E.filter((e) => D[e.id].st !== 'archived');
  const open = live.filter((e) => OPEN.has(D[e.id].st));
  const sum = (xs: Est[]) => xs.reduce((a, e) => a + total(e), 0);
  const attn = live.filter((e) => D[e.id].attention).length;
  const inView = (e: Est) => { const d = D[e.id]; switch (view) { case 'all': return d.st !== 'archived'; case 'attention': return d.attention && d.st !== 'archived'; case 'open': return OPEN.has(d.st); case 'awaiting': return AWAIT.has(d.st); case 'accepted_month': return d.st === 'accepted' && sameMonth(e.accepted_at); default: return d.st === view; } };
  // B-006 — the job address (street, suburb state postcode) when the quote has one; else the client's
  const siteAddress = (e: any) => { const ja = e.jobAddressDetails || {}; const st = String(ja.address || '').trim(); if (!st) return e.clientAddress || ''; const tail = [ja.suburb, ja.state, ja.postcode].map((x: any) => String(x || '').trim()).filter(Boolean).join(' '); return [st, tail].filter(Boolean).join(', '); };
  const matches = (e: Est) => { const s = q.trim().toLowerCase(); if (!s) return true; return [e.estimate_number, e.clientName, e.clientAddress, siteAddress(e), e.jobTag, e.estimate_type, e.estimator_name, e.clientPhone].filter(Boolean).join(' ').toLowerCase().includes(s); };
  const list = useMemo(() => E.filter((e) => inView(e) && matches(e)).sort((a, b) => D[b.id].lastAt.localeCompare(D[a.id].lastAt)), [E, D, view, q]);
  const pick = (v: string) => { setView(view === v && VIEWS.has(v) ? 'all' : v); setShown(PAGE); };
  const countFor = (kk: string) => kk === 'all' ? live.length : kk === 'archived' ? Math.max(archivedCount, archived.length) : E.filter((e) => D[e.id].st === kk).length;
  const est = drawerId ? E.find((e) => e.id === drawerId) : null;
  const dd = est ? D[est.id] : null;

  const openDrawer = (id: string) => { setDrawerId(id); setMarkOpen(false); setFuAdding(false); setPlOpen(false); setDrawerError(null); };
  const openCustomer = (e: Est) => { if (e.customer_id) router.push({ pathname: '/admin/customer-detail', params: { id: e.customer_id } } as any); else say('No customer record linked to this estimate.'); };
  const [arch, setArch] = useState<{ e: Est; more: string } | null>(null);  // Archive anything — asks first when the quote is accepted or still in use
  const [resetFor, setResetFor] = useState<Est | null>(null);  // Reset to draft — the pop-up asks first
  const doReset = async (e: Est) => {
    try { await api.post(`/estimates/${e.id}/revise`); await load(); say(`${e.estimate_number} is back in Draft — marked Revised`); }
    catch (er: any) { const d = er?.response?.data?.detail; setDrawerError(typeof d === 'string' ? d : 'Could not reset the quote.'); }
    setResetFor(null);
  };
  const changeStatus = async (e: Est, s: string, sure = false) => {
    setDrawerError(null); setMarkOpen(false); setArch(null);
    if (s === 'reset') { setResetFor(e); return; }
    if (s === 'archived' && !sure) {
      let u = { projects: 0, invoices: 0 };
      try { u = (await api.get(`/estimates/${e.id}/in-use`)).data; } catch { /* asks without the names */ }
      if ((e.status || 'draft') === 'accepted' || u.projects || u.invoices) { setArch({ e, more: stillInUse(u.projects, u.invoices) }); return; }
    }
    try { const r = await api.patch(`/estimates/${e.id}/status`, { status: s }); await load(); say(r.data?.acceptance_restored ? `${e.estimate_number} is Accepted again — ${(String(e.clientName || '').trim().split(/\s+/)[0]) || 'the client'}'s acceptance of ${fmtDate(r.data.accepted_at)} stands` : `Marked ${STATUS[s][0]}`); if (s === 'archived') setDrawerId(null); }
    catch (er: any) { const d = er?.response?.data?.detail; const m = (typeof d === 'string' ? d : d?.message) || 'Could not change status.'; setDrawerError(m); say(m, 6000); }  // B-114 — the refusal shows as the page's toast too, long enough to read
  };
  const resend = async (e: Est) => {
    if (dd?.st === 'draft') { router.push(`/admin/estimate/${e.id}?send=1` as any); return; }
    if (!e.share_token || !e.sent_to) { say('Send the estimate first before resending.'); return; }
    try { await api.post(`/estimates/${e.id}/resend`, { to: e.sent_to, subject: e.sent_subject || 'Your painting estimate is ready', body: 'Just resending the estimate link in case the first email got buried — happy to answer any questions.' }); say(`Resent to ${e.sent_to}.`); await load(); }
    catch (er: any) { say(er?.response?.data?.detail || 'Resend failed.'); }
  };
  const pdf = async (e: Est) => {
    try { const res = await api.get(`/estimates/${e.id}/pdf`, { responseType: 'blob' }); const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' })); const a = document.createElement('a'); a.href = url; a.download = `Estimate-${e.estimate_number || e.id.slice(0, 8)}.pdf`; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1500); }
    catch { say('PDF download failed.'); }
  };
  const project = async (e: Est) => {
    if (e.project_id) { router.push(`/admin/project/${e.project_id}` as any); return; }
    try { const r = await api.post(`/projects/from-estimate/${e.id}`); const pid = r.data?.id || r.data?._id; setDrawerId(null); if (pid) router.push(`/admin/project/${pid}` as any); }
    catch (er: any) { const det = er?.response?.data?.detail; const ex = typeof det === 'object' ? det?.project_id : null; if (ex) { setDrawerId(null); router.push(`/admin/project/${ex}` as any); } else say(typeof det === 'object' ? det?.message : det || 'Could not create project.'); }
  };
  const toggleFu = async (e: Est, f: any) => { try { await api.patch(`/estimates/${e.id}/followups/${f.id}`, { done: !f.done }); await load(); } catch { say('Could not update follow-up.'); } };
  const saveFu = async (e: Est) => {
    if (!fuNote.trim() || !fuDate) { say('Note and date are required'); return; }
    try { await api.post(`/estimates/${e.id}/followups`, { note: fuNote.trim(), due_at: `${fuDate}T${fuTime}` }); setFuAdding(false); setFuNote(''); say('Follow-up added'); await load(); } catch { say('Could not add follow-up.'); }
  };

  const filtered = !!q.trim() || view !== 'all';
  const emptyMsg = view === 'attention' ? ['Nothing needs attention', 'No quiet quotes and no follow-ups due. Nice.'] : filtered ? ['No estimates match this view', 'Try clearing the search or switching tabs.'] : ['No estimates yet', 'Create your first estimate to get started.'];
  const fus = est ? [...(est.followups || [])].sort((a: any, b: any) => (Number(!!a.done) - Number(!!b.done)) || String(a.due_at).localeCompare(String(b.due_at))) : [];
  const inv = est ? invoiceNums(est) : [];

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={phone ? ph.page : [PAGE_CONTENT, { maxWidth: 1360 }]} testID="estimates-page">
        {phone ? <>
          <View testID="estimates-page-top">
            <View style={ph.head}>
              <Text style={[k.pageTitle, ph.title]} numberOfLines={1}>Estimates</Text>
              <Btn label="New estimate" icon="add" onPress={() => setNewOpen(true)} testID="new-estimate-btn" style={ph.btn} />
            </View>
            <Text style={[k.pageSub, ph.sub]} testID="estimates-page-sub">{live.length} estimate{live.length === 1 ? '' : 's'} · {money(sum(open))} open pipeline across {open.length}</Text>
            <View style={ph.acts}>
              <Pressable onPress={() => setSetup((v) => v || 'pricing')} style={[ph.sq, setup && { backgroundColor: t.colors.accentBg, borderColor: t.colors.accent }]} testID="est-settings" accessibilityLabel="Quote setup"><Ionicons name="settings-outline" size={18} color={t.colors.accent} /></Pressable>
              <Pressable onPress={() => router.push('/admin/library' as any)} style={ph.sq} testID="estimates-open-library" accessibilityLabel="Library"><Ionicons name="book-outline" size={18} color={t.colors.accent} /></Pressable>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, zIndex: 20 }} testID="status-tabs">
            <AttentionTab tall count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <StatusSelect value={view} options={TABS.map(([kk, l]) => ({ k: kk, l, n: countFor(kk) }))} onPick={(kk) => { if (kk === 'archived') { router.push('/admin/archive?tab=estimates' as any); return; } pick(kk); }} />
          </View>
          <SearchBox value={q} onChange={(v) => { setQ(v); setShown(PAGE); }} placeholder="Search number, client, address, job, type, estimator…" testID="estimates-search-input" style={[ph.search, { marginTop: 18 }]} />
          <View style={[k.tableCard, { marginTop: 18 }]} testID="estimates-table">
            {!loading && list.length === 0 ? (
              <Empty icon={view === 'attention' ? 'checkmark-circle-outline' : 'document-text-outline'} title={emptyMsg[0]} sub={emptyMsg[1]} cta={filtered ? undefined : 'New estimate'} onCta={() => setNewOpen(true)} ctaTestID="estimates-empty-new" />
            ) : list.slice(0, shown).map((e, i) => { const d = D[e.id]; const num = e.estimate_number || e.id.slice(0, 8); const vr = e.status === 'accepted' && e.variations?.count > 0; return (
              <Pressable key={e.id} onPress={() => router.push(`/admin/estimate/${e.id}` as any)} testID={`estimate-row-${num}`} style={[ph.row, { paddingVertical: 16 }, i === 0 && { borderTopWidth: 0 }]}>
                <View style={ph.rb}>
                  <View style={ph.l1}><Text style={ph.nm} numberOfLines={1} testID={`estimate-client-${num}`}>{e.clientName || '—'}</Text><Text style={ph.amt} testID={`estimate-amount-${num}`}>{money(total(e))}</Text></View>
                  <View style={ph.l1}><Text style={ph.l2} numberOfLines={1}><Text style={{ fontFamily: t.fonts.monoMedium }}>{num}</Text>{[TYPE_SHORT[e.estimate_type] || e.estimate_type, e.jobTag, siteAddress(e)].filter(Boolean).map((x) => ` · ${x}`).join('')}</Text>{vr && <Text style={[ph.r, { color: t.colors.accent }]} numberOfLines={1} testID={`estimate-variations-${num}`}>+ {money(e.variations.amount)} · {e.variations.count} variation{e.variations.count === 1 ? '' : 's'}</Text>}</View>
                  <View style={{ minWidth: 0 }}><ActivityCell e={e} d={d} /></View>
                </View>
                <Pressable onPress={(ev: any) => { ev?.stopPropagation?.(); openDrawer(e.id); }} style={ph.more} testID={`estimate-row-menu-${num}`} accessibilityLabel="More"><Ionicons name="ellipsis-horizontal" size={18} color={t.colors.textSecondary} /></Pressable>
              </Pressable>
            ); })}
          </View>
        </> : <>
        <View style={k.pageTop} testID="estimates-page-top">
          <View style={{ flex: 1, minWidth: 220 }}>
            <Text style={k.pageTitle}>Estimates</Text>
            <Text style={k.pageSub} testID="estimates-page-sub">{live.length} estimate{live.length === 1 ? '' : 's'} · {money(sum(open))} open pipeline across {open.length}</Text>
          </View>
          <View style={k.pageActions}>
            <Pressable onPress={() => setSetup((v) => v || 'pricing')} style={[s.iconBtn, setup && { backgroundColor: t.colors.accentBg, borderColor: t.colors.accent }]} testID="est-settings" accessibilityLabel="Quote setup"><Ionicons name="settings-outline" size={18} color={t.colors.accent} /></Pressable>
            <Pressable onPress={() => router.push('/admin/library' as any)} style={s.iconBtn} testID="estimates-open-library"><Ionicons name="book-outline" size={18} color={t.colors.accent} /></Pressable>
            <Btn label="New estimate" icon="add" onPress={() => setNewOpen(true)} testID="new-estimate-btn" />
          </View>
        </View>

        <View style={k.toolbar}>
          <View style={k.tabs} testID="status-tabs">
            <AttentionTab count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <TabSep />
            {TABS.map(([kk, l]) => <StatusTab key={kk} label={l} count={countFor(kk)} active={view === kk} onPress={() => { if (kk === 'archived') { router.push('/admin/archive?tab=estimates' as any); return; } pick(kk); }} />)}
          </View>
          <SearchBox value={q} onChange={(v) => { setQ(v); setShown(PAGE); }} placeholder="Search number, client, address, job, type, estimator…" testID="estimates-search-input" />
        </View>

        <TableCard testID="estimates-table">
          <View style={k.thead}>
            <HeadCell label="Estimate #" w={92} /><HeadCell label="Client · job" flex={1.3} /><HeadCell label="Type" w={126} /><HeadCell label="Last activity" w={228} /><HeadCell label="Amount" w={96} right /><View style={k.cmenu} />
          </View>
          {!loading && list.length === 0 ? (
            <Empty icon={view === 'attention' ? 'checkmark-circle-outline' : 'document-text-outline'} title={emptyMsg[0]} sub={emptyMsg[1]} cta={filtered ? undefined : 'New estimate'} onCta={() => setNewOpen(true)} ctaTestID="estimates-empty-new" />
          ) : list.slice(0, shown).map((e, i) => { const d = D[e.id]; const num = e.estimate_number || e.id.slice(0, 8); return (
            <Row key={e.id} onPress={() => router.push(`/admin/estimate/${e.id}` as any)} testID={`estimate-row-${num}`} last={i === Math.min(shown, list.length) - 1}>
              <Cell w={92}><L1 style={k.mono}>{num}</L1></Cell>
              <Cell flex={1.3}><ClientLink name={e.clientName || '—'} onPress={() => openCustomer(e)} testID={`estimate-client-${num}`} /><L2>{[e.jobTag, siteAddress(e)].filter(Boolean).join(' · ') || '—'}</L2></Cell>
              <Cell w={126}><L1>{TYPE_SHORT[e.estimate_type] || e.estimate_type || '—'}</L1><L2>{e.estimator_name || ''}</L2></Cell>
              <Cell w={228}><ActivityCell e={e} d={d} /></Cell>
              <Cell w={96} right><L1 style={[k.mono, k.strong]}>{money(total(e))}</L1>{e.status === 'accepted' && e.variations?.count > 0 && <View testID={`estimate-variations-${num}`} style={{ alignItems: 'flex-end' }}><Text numberOfLines={1} style={[k.l2, k.mono, { textAlign: 'right', fontSize: 11, lineHeight: 14, color: '#4B3E86' }]}>+ {money(e.variations.amount)}</Text><Text numberOfLines={1} style={[k.l2, { textAlign: 'right', fontSize: 11, lineHeight: 14 }]}>{e.variations.count} variation{e.variations.count === 1 ? '' : 's'}</Text></View>}</Cell>
              <RowMenu onPress={() => openDrawer(e.id)} testID={`estimate-row-menu-${num}`} />
            </Row>
          ); })}
        </TableCard>
        </>}
        <Pager shown={shown} total={list.length} onMore={() => setShown(shown + PAGE)} testID="estimates-show-more" />
      </ScrollView>
      {setup && <QuoteSetupPanel initialTab={setup} say={saySetup} onClose={() => { setSetup(null); if (params.setup) router.setParams({ setup: '' } as any); }} />}
      {setupToast && <View style={{ position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center' }} pointerEvents="none"><Text testID="qs-toast" style={{ backgroundColor: t.colors.textPrimary, color: '#fff', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, fontSize: 13.5 }}>{setupToast}</Text></View>}

      {newOpen && <ChooserDialog onClose={() => setNewOpen(false)} onCreate={async (type, templateId) => { const r = await api.post('/estimates/from-chooser', { estimate_type: type, template_id: templateId || null }); setNewOpen(false); router.push(`/admin/estimate/${r.data.id}` as any); }} />}

      {est && dd && (
        <Drawer visible onClose={() => setDrawerId(null)} title={est.clientName || 'Estimate'} testID="estimate-drawer"
          above={fuAdding ? (
            <View style={{ gap: 10 }} testID="estimate-followup-form">
              <FormField label="Note"><TextInput value={fuNote} onChangeText={setFuNote} maxLength={300} placeholder="e.g. Call to check they got the quote" placeholderTextColor={t.colors.textMuted} style={k.finput} autoFocus={pointerFine()} testID="estimate-followup-note" /></FormField>
              <View style={k.fr}>
                <FormField label="Date"><DateBox value={fuDate} onChange={setFuDate} testID="estimate-followup-date" style={fuBox} /></FormField>
                <FormField label="Time"><select data-testid="estimate-followup-time" value={fuTime} onChange={(e) => setFuTime(e.target.value)} style={fuBox}>{TIMES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></FormField>
              </View>
              <View style={k.fa}><Btn ghost small label="Cancel" onPress={() => setFuAdding(false)} testID="estimate-followup-cancel" /><Btn small label="Save" onPress={() => saveFu(est)} testID="estimate-followup-save" /></View>
            </View>
          ) : undefined}
          sub={<>{est.estimate_type || 'Estimate'} · <Text style={k.dsubMono}>{est.estimate_number || est.id.slice(0, 8)}</Text>{est.jobTag ? ` · ${est.jobTag}` : ''}</>}
          footer={<>
            <FooterBtn label="Add follow-up" icon="notifications-outline" primary onPress={() => { setMarkOpen(false); setFuAdding((v) => !v); setFuNote(''); setFuDate(todayIso()); setFuTime('09:00'); }} testID="drawer-add-followup" />
            <FooterBtn label="Mark as" icon="swap-vertical-outline" onPress={() => setMarkOpen((v) => !v)} testID="drawer-mark-as-toggle" trailing={<Ionicons name={markOpen ? 'chevron-up' : 'chevron-down'} size={14} color={t.colors.textMuted} />} />
            {markOpen && <MarkAsList current={dd.st} onPick={(sv) => changeStatus(est, sv)} testIDPrefix="drawer-mark-as" options={[dd.st === 'accepted' ? { k: 'reset', l: 'Reset to draft', i: 'document-outline' } : { k: 'draft', l: 'Draft', i: 'document-outline' }, { k: 'sent', l: 'Sent', i: 'paper-plane-outline' }, { k: 'accepted', l: 'Accepted', i: 'checkmark-circle-outline' }, { k: 'declined', l: 'Declined', i: 'close-circle-outline' }, { k: 'on_hold', l: 'On hold', i: 'pause-circle-outline' }, { k: 'archived', l: 'Archived', i: 'archive-outline' }]} />}
          </>}>
          <Timeline testID="estimate-status-timeline" steps={[
            { label: 'Draft', at: est.createdAt, on: true, color: '#9B968A' },
            { label: 'Sent', at: est.sent_at, on: ['sent', 'viewed', 'accepted', 'declined', 'on_hold'].includes(dd.st), color: '#4B3E86' },
            { label: 'Viewed', at: est.last_viewed_at, on: ['viewed', 'accepted', 'declined'].includes(dd.st) || (est.view_count || 0) > 0, color: '#B45309', extra: (est.view_count || 0) > 1 ? `${est.view_count}× opens` : undefined },
            dd.st === 'declined' ? { label: 'Declined', at: est.declined_at, on: true, color: '#C6382E' } : { label: 'Accepted', at: est.accepted_at, on: dd.st === 'accepted', color: '#1C8A4B' },
          ]} />
          {dd.quiet > 0 && (
            <View style={k.quiet} testID="drawer-quiet-banner">
              <Ionicons name="time-outline" size={16} color={t.colors.warning} style={{ marginTop: 1 }} />
              <View style={{ flex: 1 }}><Text style={k.quietB}>No reply for {dd.quiet} days</Text><Text style={k.quietS}>Sent {fmtDay(est.sent_at)}{est.view_count ? ` · last opened ${ago(est.last_viewed_at)}` : ' · never opened'}</Text></View>
            </View>
          )}
          {(() => { const tiles: React.ReactElement<any>[] = [
            <ATile key="pl" icon="folder-open-outline" label={est.photos_link ? 'Photos link' : 'Add photos link'} onPress={() => { if (est.photos_link) { if (typeof window !== 'undefined') window.open(est.photos_link, '_blank'); } else setPlOpen(true); }} onEdit={est.photos_link ? () => setPlOpen((v) => !v) : undefined} editTestID="drawer-photos-link-edit" testID={`drawer-action-photos-link-${est.id}`} />,
            <ATile key="rs" icon="paper-plane-outline" label={dd.st === 'draft' ? 'Send estimate' : 'Resend email'} onPress={() => resend(est)} testID={`drawer-action-resend-${est.id}`} />,
            <ATile key="pdf" icon="download-outline" label="Download PDF" onPress={() => pdf(est)} testID={`drawer-action-pdf-${est.id}`} />,
            ...(dd.st === 'accepted' ? [<ATile key="inv" icon="receipt-outline" kind="accentf" label={inv.length ? 'Create another invoice' : 'Create invoice'} onPress={() => { setDrawerId(null); router.push(`/admin/invoices?convert=${est.id}` as any); }} testID={`drawer-action-invoice-${est.id}`} />] : []),
            ...(est.project_id ? [<ATile key="proj" icon="rocket-outline" kind="success" label="Open live project" onPress={() => project(est)} testID={`drawer-action-create-project-${est.id}`} />] : []),
          ]; return <View style={k.agrid}>{tiles.map((x, i) => (tiles.length % 2 === 1 && i === tiles.length - 1 ? React.cloneElement(x, { wide: true }) : x))}</View>; })()}
          <PhotosLinkRow estimate={est} open={plOpen} onClose={() => setPlOpen(false)} onSaved={(p: any) => setRows((prev) => prev.map((x) => x.id === p.id ? { ...x, photos_link: p.photos_link } : x))} />
          <DSection title="Follow-ups">
            {fus.length ? fus.map((f: any) => { const dn = f.due_at ? daysUntil(f.due_at) : 99; const w: [string, Tone] = f.done ? ['Done', 'muted'] : dn < 0 ? [`Overdue ${-dn} day${-dn === 1 ? '' : 's'}`, 'danger'] : dn === 0 ? ['Due today', 'warning'] : [`Due ${fmtDay(f.due_at)}`, 'muted']; return (
              <Pressable key={f.id} onPress={() => toggleFu(est, f)} style={[k.fu, !f.done && dn <= 0 && k.fuDue]} testID={`estimate-followup-${f.id}`}>
                <View style={[k.check, f.done && { backgroundColor: t.colors.accent, borderColor: t.colors.accent }]}>{f.done ? <Ionicons name="checkmark" size={11} color="#fff" /> : null}</View>
                <View style={{ flex: 1 }}><Text style={[k.fuN, f.done && { textDecorationLine: 'line-through', color: t.colors.textMuted }]}>{f.note}</Text><Text style={[k.fuW, { color: w[1] === 'danger' ? t.colors.danger : w[1] === 'warning' ? t.colors.warning : t.colors.textMuted }, w[1] === 'muted' && { fontFamily: t.fonts.bodyMedium }]}>{w[0]}</Text></View>
              </Pressable>
            ); }) : <Text style={k.dempty}>No follow-ups yet.</Text>}
          </DSection>
          <DRow label="Address" icon="location-outline" value={est.clientAddress || '—'} />
          <DRow label="Phone" icon="call-outline" value={est.clientPhone || '—'} />
          <DRow label="Customer" icon="person-outline" value="Open customer record" link onPress={() => openCustomer(est)} testID="drawer-open-customer" />
          <View style={s.totalRow} testID="drawer-totals">
            {(() => { const tx = est.tax || {}; const sub = Number(est.subtotal ?? 0); const disc = Number(est.discount_amount ?? 0); const taxAmt = Number(est.tax_amount ?? 0); const taxOn = tx.enabled !== false && (taxAmt > 0 || Number(tx.rate) > 0); return (<>
              <View style={s.sumLine}><Text style={s.sumK}>{tx.inclusive && taxOn ? `Subtotal incl. ${tx.label || 'GST'}` : 'Subtotal'}</Text><Text style={s.sumV} testID="drawer-subtotal">{money(sub)}</Text></View>
              {disc > 0 && <View style={s.sumLine}><Text style={s.sumK}>Discount{est.discount?.type === 'percent' && est.discount?.value ? ` ${est.discount.value}%` : ''}</Text><Text style={s.sumV} testID="drawer-discount">−{money(disc)}</Text></View>}
              {taxOn && !tx.inclusive && <View style={s.sumLine}><Text style={s.sumK}>{tx.label || 'GST'} {Number(tx.rate ?? 10)}%</Text><Text style={s.sumV} testID="drawer-tax">{money(taxAmt)}</Text></View>}
              <View style={s.grand}><Text style={k.dk}>{tx.inclusive && taxOn ? 'Total' : `Total${taxOn ? ` incl. ${tx.label || 'GST'}` : ''}`}</Text><Text style={s.totalValue} testID="drawer-total">{money(total(est))}</Text></View>
              {taxOn && tx.inclusive && <View style={s.sumLine}><Text style={s.sumK}>Includes {tx.label || 'GST'} {Number(tx.rate ?? 10)}%</Text><Text style={s.sumV} testID="drawer-tax">{money(taxAmt)}</Text></View>}
            </>); })()}
          </View>
          {!!est.notes && <DRow label="Notes" icon="reader-outline" value={est.notes} />}
          {!!drawerError && <View style={s.err} testID="drawer-error"><Ionicons name="alert-circle-outline" size={15} color={t.colors.danger} /><Text style={s.errText}>{drawerError}</Text></View>}
          {resetFor && <ResetToDraftConfirm id={resetFor.id} inline onKeep={(why) => { setResetFor(null); if (why) setDrawerError(why); }} onReset={() => doReset(resetFor)} />}
          {arch && <ConfirmModal visible inline destructive={false} title={`Archive ${arch?.e.estimate_number || 'this estimate'}?`} message={`It moves to the Archive and leaves your figures. Restore brings it back as it was.${arch?.more || ''}`} confirmText="Archive" cancelText="Keep it" onCancel={() => setArch(null)} onConfirm={() => arch && changeStatus(arch.e, 'archived', true)} />}
        </Drawer>
      )}
      <Toast msg={toast} />
      {toast ? <View style={{ position: 'absolute', width: 0, height: 0 }} testID="estimates-toast" /> : null}
    </View>
  );
}

const s = StyleSheet.create({
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: t.colors.borderStrong, backgroundColor: t.colors.surface },
  totalRow: { paddingTop: 10, paddingBottom: 2, borderTopWidth: 1, borderTopColor: t.colors.border, gap: 4 },
  sumLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sumK: { fontSize: 13, color: t.colors.textSecondary, fontFamily: t.fonts.body },
  sumV: { fontFamily: t.fonts.monoMedium, fontSize: 13, color: t.colors.textPrimary },
  grand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  totalValue: { fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: 19, color: t.colors.textPrimary },
  err: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, backgroundColor: t.colors.dangerBg, borderWidth: 1, borderColor: '#F3D2CF' },
  errText: { flex: 1, color: t.colors.danger, fontFamily: t.fonts.bodyMedium, fontSize: 13 },
});
