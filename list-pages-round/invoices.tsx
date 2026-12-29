/**
 * /admin/invoices — list redesign (memory/specs/lists/invoices.html).
 * page-top · stats · toolbar · table-card · pager (+ row drawer, convert picker).
 */
import { pointerFine } from '../../hooks/useAutoFocus';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DateBox } from '../../components/DateBox';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, useWindowDimensions, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { InvoiceSetupPanel, type InvoiceSetupTab } from '../../components/invoices/InvoiceSetupPanel';
import api from '../../utils/api';
import { t, PAGE_CONTENT } from '../../theme/tokens';
import { Pill, Modal } from '../../components/design-system';
import { QuotePicker } from '../../components/invoice/v2/InvDialogs';
import { k, ago, daysUntil, daysAgo, dueWords, SOON_DAYS, PAGE, Tone, AttentionTab, StatusTab, TabSep, SearchBox, TableCard, HeadCell, Row, Cell, L1, L2, ClientLink, Act, Flag, RowMenu, Empty, Pager, Btn, Drawer, Timeline, ATile, DRow, DSection, FooterBtn, MarkAsList, FormField, Toast } from '../../components/lists/ListKit';
import { fmtDate, fmtDay, money } from '../../utils/format';
import { ConfirmModal } from '../../components/ConfirmModal';
import { StatusSelect } from '../../components/lists/StatusSelect';
import { DESKTOP_BREAKPOINT } from '../../components/AdminShell';
type Inv = any;
const STATUS: Record<string, [string, 'neutral' | 'info' | 'success' | 'warning' | 'danger']> = { draft: ['Draft', 'neutral'], sent: ['Sent', 'info'], viewed: ['Viewed', 'info'], partial: ['Partial', 'warning'], paid: ['Paid', 'success'], overdue: ['Overdue', 'danger'], archived: ['Archived', 'neutral'] };
const TABS: [string, string][] = [['all', 'All'], ['draft', 'Draft'], ['sent', 'Sent'], ['viewed', 'Viewed'], ['partial', 'Partial'], ['paid', 'Paid'], ['overdue', 'Overdue'], ['credited', 'Credited'], ['archived', 'Archived']];
const VIEWS = new Set(['attention', 'outstanding', 'overdue_v', 'collected']);
const UNPAID = new Set(['sent', 'viewed', 'partial', 'overdue']);
const METHODS = ['Bank transfer', 'Cash', 'Card (in person)', 'Cheque'];
const norm = (s?: string) => (s || 'draft').toLowerCase();
const total = (i: Inv) => Number(i.total ?? i.totalPrice ?? 0);
const paidAmt = (i: Inv) => Number(i.amount_paid || 0);
const balance = (i: Inv) => Math.max(0, Math.round((total(i) - paidAmt(i) - Number(i.amount_credited || 0)) * 100) / 100); // B-143 — credit notes come off, the same figure the invoice itself shows
const payAt = (p: any) => p?.at || p?.recorded_at || (p?.date ? `${p.date}T12:00:00` : null);
const pays = (i: Inv): any[] => (i.payments || []).filter((p: any) => Number(p.amount) > 0);
const lastPay = (i: Inv) => pays(i).slice().sort((a, b) => String(payAt(a)).localeCompare(String(payAt(b)))).pop();
const shownStatus = (i: Inv) => { const st = norm(i.status); return (['sent', 'viewed', 'partial'].includes(st) && i.sent_at && i.due_date && daysUntil(i.due_date) < 0 && balance(i) > 0) ? 'overdue' : st; };

function derive(i: Inv) {
  const s = shownStatus(i);
  const acts = [i.issue_date, i.createdAt, i.sent_at, i.last_sent_at, i.last_viewed_at, i.paid_at, i.archived_at, ...pays(i).map(payAt)].filter(Boolean).map((x: string) => new Date(x).getTime()).filter((n) => !Number.isNaN(n));
  const lastAt = acts.length ? new Date(Math.max(...acts)).toISOString() : new Date(0).toISOString();
  const dueIn = UNPAID.has(s) && i.due_date && i.sent_at ? daysUntil(i.due_date) : null;
  const overdue = s === 'overdue';
  const soon = !overdue && dueIn !== null && dueIn >= 0 && dueIn <= SOON_DAYS;
  return { s, lastAt, bal: balance(i), dueIn, overdue, soon, attention: overdue || soon };
}
type D = ReturnType<typeof derive>;

function dueParts(i: Inv, d: D): [React.ReactNode, React.ReactNode] {
  let l1: React.ReactNode = null, flag: React.ReactNode = null; const lp = lastPay(i);
  switch (d.s) {
    case 'draft': l1 = <Act icon="create-outline" text="Draft" ago="· not sent" />; flag = i.from_acceptance ? <Flag icon="checkmark-circle-outline" text={`Deposit ${i.milestone_pct ?? ''}% · ${(i.clientName || 'Client').split(' ')[0]} accepted ${fmtDay(i.accepted_at)}`} tone="muted" testID={`inv-from-acceptance-${i.invoice_number}`} /> : <Flag text="Due date set when sent" tone="muted" />; break;
    case 'paid': l1 = <Act icon="checkmark-circle-outline" text="Paid" ago={fmtDay(i.paid_at || payAt(lp))} tone="success" />; flag = <Flag text={`${lp?.method || 'Paid'}${pays(i).length > 1 ? ` · ${pays(i).length} payments` : ''}`} tone="muted" />; break;
    case 'archived': l1 = <Act icon="archive-outline" text="Archived" ago={fmtDay(i.archived_at)} />; flag = <Flag text={paidAmt(i) >= total(i) && total(i) > 0 ? 'Paid in full' : i.sent_at ? `Was sent · ${money(d.bal)} never collected` : 'Never sent'} tone="muted" />; break;
    default: {
      if (!i.due_date || !i.sent_at) { l1 = <Act icon="calendar-outline" text="No due date" />; break; }
      const w = dueWords(i.due_date);
      l1 = <Act icon={w.cls === 'danger' ? 'warning-outline' : 'calendar-outline'} text={w.text} tone={w.cls} />;
      if (d.s === 'sent' && !i.view_count) flag = <Flag icon="paper-plane-outline" text={`Sent ${ago(i.sent_at)} · not opened`} tone="muted" />;
      else if (norm(i.status) === 'partial') flag = <Flag icon="card-outline" text={`${money(paidAmt(i))} paid · ${ago(payAt(lp))}`} tone="muted" />;
      else if (i.view_count) flag = <Flag icon="eye-outline" text={`Viewed ${i.view_count}× · ${ago(i.last_viewed_at)}`} tone="muted" />;
      if (i.last_sent_at && i.sent_at && i.last_sent_at !== i.sent_at) flag = <Flag icon="paper-plane-outline" text={`Reminder sent ${ago(i.last_sent_at)}`} tone="muted" />;
    }
  }
  return [l1, flag];
}
function DueCell({ i, d }: { i: Inv; d: D }) { const [l1, flag] = dueParts(i, d); return <>{l1}{flag}</>; }

export default function InvoicesPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ view?: string; status?: string; q?: string; convert?: string; tab?: string; setup?: string }>();
  const setupTabOf = (v?: string): InvoiceSetupTab | null => (v === 'numbering' || v === 'pdf' ? v : null);
  const [setup, setSetup] = useState<InvoiceSetupTab | null>(() => setupTabOf(params.setup));
  const [setupToast, setSetupToast] = useState<string | null>(null);
  const saySetup = useCallback((m: string) => { setSetupToast(m); setTimeout(() => setSetupToast(null), 3000); }, []);
  useEffect(() => { const tb = setupTabOf(params.setup); if (tb) setSetup(tb); }, [params.setup]);
  const TAB_VIEW: Record<string, string> = { owed: 'outstanding', sent: 'sent' }; // dashboard: owed = sent + viewed + partial
  const { width } = useWindowDimensions();
  const phone = width < DESKTOP_BREAKPOINT;  // Round 6 — the phone layout, under the shell's own breakpoint
  const [rows, setRows] = useState<Inv[]>([]);
  const [archived, setArchived] = useState<Inv[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<string>(() => TAB_VIEW[params.tab || ''] || (VIEWS.has(params.view || '') ? params.view! : (params.status && STATUS[params.status]) ? params.status : 'all'));
  const [q, setQ] = useState(params.q || '');
  const [shown, setShown] = useState(PAGE);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [markOpen, setMarkOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [pay, setPay] = useState({ amount: '', method: METHODS[0], date: new Date().toISOString().slice(0, 10), note: '' });
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const [converting, setConverting] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [arch, setArch] = useState<Inv | null>(null);  // Archive anything — the app's own confirm
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2400); };

  const loadArchived = useCallback(async () => { try { const r = await api.get('/invoices?status=archived'); setArchived(Array.isArray(r.data) ? r.data : []); } catch { setArchived([]); } }, []);
  const load = useCallback(async () => {
    try { const r = await api.get('/invoices'); const d = r.data; setRows(Array.isArray(d) ? d : (d?.items || [])); } catch { /* keep */ } finally { setLoading(false); }
    if (archived !== null) loadArchived();
  }, [archived !== null, loadArchived]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { if (archived === null) loadArchived(); }, [archived, loadArchived]);  // B-016 — the Archived count is right from the first paint
  useEffect(() => { if (params.tab && TAB_VIEW[params.tab]) setView(TAB_VIEW[params.tab]); else if (params.view && VIEWS.has(params.view)) setView(params.view); else if (params.status && STATUS[params.status]) setView(params.status); }, [params.view, params.status, params.tab]);
  useEffect(() => { if (params.q !== undefined) setQ(params.q || ''); }, [params.q]);
  useEffect(() => { if (params.convert) { if (params.convert === '1') setPicker(true); else if (/^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(String(params.convert)) || /^[0-9a-f]{24,32}$/i.test(String(params.convert))) convertNow(String(params.convert)); } }, [params.convert]); // B-139 — a convert that is not an id (null, undefined) is ignored

  const I = useMemo(() => [...rows, ...(archived || [])], [rows, archived]);
  const D = useMemo(() => Object.fromEntries(I.map((i) => [i.id, derive(i)])) as Record<string, D>, [I]);
  const live = rows;
  const out = live.filter((i) => UNPAID.has(D[i.id].s)), od = live.filter((i) => D[i.id].overdue), soon = live.filter((i) => D[i.id].soon);
  const col = live.flatMap((i) => pays(i).map((p) => ({ ...p, inv: i }))).filter((p) => payAt(p) && daysAgo(payAt(p)) <= 30);
  const colInv = new Set(col.map((p) => p.inv.id)).size;
  const sumBal = (xs: Inv[]) => xs.reduce((a, i) => a + D[i.id].bal, 0);
  const attn = live.filter((i) => D[i.id].attention).length;
  const inView = (i: Inv) => { const d = D[i.id]; switch (view) { case 'all': return norm(i.status) !== 'archived'; case 'attention': return d.attention; case 'outstanding': return UNPAID.has(d.s); case 'overdue_v': return d.overdue; case 'collected': return pays(i).some((p) => payAt(p) && daysAgo(payAt(p)) <= 30) && norm(i.status) !== 'archived'; default: return d.s === view; } };
  const matches = (i: Inv) => { const s = q.trim().toLowerCase(); if (!s) return true; return [i.invoice_number, i.clientName, i.clientAddress, i.estimate_number, i.project_name, i.clientPhone, i.reference].filter(Boolean).join(' ').toLowerCase().includes(s); };
  const list = useMemo(() => I.filter((i) => inView(i) && matches(i)).sort((a, b) => { const da = D[a.id], db = D[b.id]; const ra = da.overdue ? 0 : da.soon ? 1 : 2, rb = db.overdue ? 0 : db.soon ? 1 : 2; if (view === 'attention' && ra !== rb) return ra - rb; return db.lastAt.localeCompare(da.lastAt); }), [I, D, view, q]);
  const pick = (v: string) => { setView(view === v && VIEWS.has(v) ? 'all' : v); setShown(PAGE); };
  const countFor = (kk: string) => kk === 'all' ? live.length : kk === 'archived' ? (archived || []).length : live.filter((i) => D[i.id].s === kk).length;
  const inv = drawerId ? I.find((i) => i.id === drawerId) : null;
  const dd = inv ? D[inv.id] : null;

  const openDrawer = (id: string) => { setDrawerId(id); setMarkOpen(false); setPaying(false); setDrawerError(null); };
  const openCustomer = (i: Inv) => { if (i.customer_id) router.push({ pathname: '/admin/customer-detail', params: { id: i.customer_id } } as any); else say('No customer record linked to this invoice.'); };
  const patchStatus = async (i: Inv, s: string, okMsg?: string) => {
    setDrawerError(null); setMarkOpen(false);
    try { const r = await api.patch(`/invoices/${i.id}/status`, { status: s }); await load(); if (archived !== null || s === 'archived') await loadArchived(); say(okMsg || `Marked ${STATUS[s]?.[0] || s}`); return r.data; }
    catch (er: any) { setDrawerError(er?.response?.data?.detail || 'Could not change status.'); return null; }
  };
  const recordPayment = async (i: Inv) => {
    const amt = parseFloat(pay.amount); if (!(amt > 0)) { say('Amount must be a positive number'); return; }
    try { const r = await api.post(`/invoices/${i.id}/payments`, { amount: amt, method: pay.method, date: pay.date, notes: pay.note }); setPaying(false); await load(); const b = balance(r.data); say(b <= 0 ? 'Payment recorded · invoice paid in full' : `Payment recorded · ${money(b)} still due`); }
    catch (er: any) { say(er?.response?.data?.detail || 'Could not record payment.'); }
  };
  const remind = async (i: Inv) => {
    if (!i.sent_to) { say('Send the invoice first before sending a reminder.'); return; }
    try { await api.post(`/invoices/${i.id}/send-email`, { to: i.sent_to, subject: `Reminder: invoice ${i.invoice_number} is ${dd?.overdue ? 'overdue' : 'due soon'}`, body: `Just a friendly reminder that invoice ${i.invoice_number} for ${money(dd?.bal)} is ${dd?.overdue ? 'now overdue' : 'coming up for payment'}. The link below has the details and payment options.` }); say(`Reminder sent to ${i.sent_to}.`); await load(); }
    catch (er: any) { say(er?.response?.data?.detail || 'Reminder failed.'); }
  };
  const copyLink = (i: Inv) => { if (!i.share_token) { say('Send the invoice first to generate a shareable link.'); return; } (navigator as any)?.clipboard?.writeText(`${typeof window !== 'undefined' ? window.location.origin : ''}/invoice/${i.share_token}`); say('Public link copied to clipboard.'); };
  const pdf = async (i: Inv) => {
    try { const res = await api.get(`/invoices/${i.id}/pdf`, { responseType: 'blob' }); const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' })); const a = document.createElement('a'); a.href = url; a.download = `Invoice-${i.invoice_number || i.id.slice(0, 8)}.pdf`; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1500); }
    catch { say('PDF download failed.'); }
  };
  const archiveInv = async (i: Inv) => { setArch(null); const r = await patchStatus(i, 'archived', 'Invoice archived.'); if (r) setDrawerId(null); };
  const restore = async (i: Inv) => { const back = (i as any).archived_from && STATUS[(i as any).archived_from] ? (i as any).archived_from : paidAmt(i) >= total(i) && total(i) > 0 ? 'paid' : paidAmt(i) > 0 ? 'partial' : i.sent_at ? 'sent' : 'draft'; await patchStatus(i, back, `Restored as ${STATUS[back][0]}`); };
  const openPicker = () => setPicker(true);
  // Estimate entry points (?convert=<id>) go straight into a linked draft — no chooser.
  const convertNow = async (estimateId: string) => {
    if (converting) return;
    setConverting(estimateId);
    try { const r = await api.post(`/invoices/from-estimate/${estimateId}`, {}); router.replace(`/admin/invoice/${r.data.id}` as any); }
    catch (er: any) { say(er?.response?.data?.detail || 'Could not create the invoice from that estimate.'); setConverting(null); }
  };
  const newBlank = async () => {
    if (converting) return;
    setConverting('blank');
    try { const r = await api.post('/invoices', {}); router.push(`/admin/invoice/${r.data.id}` as any); }
    catch (er: any) { say(er?.response?.data?.detail || 'Could not create the invoice.'); } finally { setConverting(null); }
  };

  const filtered = !!q.trim() || view !== 'all';
  const emptyMsg = view === 'attention' ? ['Nothing needs chasing', `No overdue invoices and nothing due in the next ${SOON_DAYS} days.`] : filtered ? ['No invoices match this view', 'Try clearing the search or switching tabs.'] : ['No invoices yet', 'Convert an accepted estimate or create one directly.'];
  const w = inv && dd && UNPAID.has(dd.s) && inv.due_date && inv.sent_at ? dueWords(inv.due_date) : null;
  const tiles: React.ReactNode[] = [];
  if (inv && dd) {
    const unpaid = UNPAID.has(dd.s);
    if (unpaid) tiles.push(<ATile key="pay" icon="card-outline" kind="accentf" label="Record payment" onPress={() => { setPay({ amount: String(dd.bal), method: METHODS[0], date: new Date().toISOString().slice(0, 10), note: '' }); setPaying(true); }} testID="invoice-record-payment" />, <ATile key="rem" icon="notifications-outline" label="Send reminder" onPress={() => remind(inv)} testID="invoice-send-reminder" />);
    if (dd.s === 'draft') tiles.push(<ATile key="send" icon="paper-plane-outline" kind="accentf" label="Send invoice" onPress={() => { setDrawerId(null); router.push(`/admin/invoice/${inv.id}?send=1` as any); }} testID="invoice-send" />);
    tiles.push(<ATile key="link" icon="copy-outline" label="Copy invoice link" onPress={() => copyLink(inv)} testID="invoice-copy-link" />, <ATile key="pdf" icon="download-outline" label="Download PDF" onPress={() => pdf(inv)} testID="invoice-download-pdf" />);
    if (dd.s === 'archived') tiles.push(<ATile key="restore" icon="archive-outline" label="Restore invoice" onPress={() => restore(inv)} testID="invoice-restore" />);  // Archive anything — Delete forever is on the Archive page only
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={phone ? ph.page : [PAGE_CONTENT, { maxWidth: 1360 }]} testID="invoices-page">
        {phone ? <>
          <View testID="invoices-page-top">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Text style={[k.pageTitle, ph.title]} numberOfLines={1}>Invoices</Text>
              <Btn label="New invoice" icon="add" onPress={newBlank} testID="new-invoice-btn" style={ph.btn} />
            </View>
            <Text style={[k.pageSub, ph.sub]} testID="invoices-page-sub">{live.length} invoice{live.length === 1 ? '' : 's'} · {money(sumBal(out))} outstanding across {out.length}</Text>
            <View style={ph.acts}>
              <Pressable onPress={() => setSetup((v) => v || 'numbering')} style={[{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: t.colors.border, backgroundColor: t.colors.surface }, setup && { backgroundColor: t.colors.accentBg, borderColor: t.colors.accent }]} testID="inv-settings" accessibilityLabel="Invoice setup"><Ionicons name="settings-outline" size={18} color={t.colors.accent} /></Pressable>
              <Btn ghost label="Convert from estimate" icon="cube-outline" onPress={() => openPicker()} testID="convert-from-estimate-btn" style={ph.btn} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, zIndex: 20 }} testID="status-tabs">
            <AttentionTab tall count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <StatusSelect value={view} options={TABS.map(([kk, l]) => ({ k: kk, l, n: countFor(kk) }))} onPick={(kk) => pick(kk)} />
          </View>
          <SearchBox value={q} onChange={(v) => { setQ(v); setShown(PAGE); }} placeholder="Search number, client, address, estimate #, project…" testID="invoices-search-input" style={[ph.search, { marginTop: 18 }]} />
          <View style={[k.tableCard, { marginTop: 18 }]} testID="invoices-table">
            {!loading && list.length === 0 ? (
              <Empty icon={view === 'attention' ? 'checkmark-circle-outline' : 'receipt-outline'} title={emptyMsg[0]} sub={emptyMsg[1]} cta={filtered ? undefined : 'Convert from estimate'} onCta={() => openPicker()} ctaTestID="invoices-empty-convert" />
            ) : list.slice(0, shown).map((i, idx) => { const d = D[i.id]; const [sl, sv] = STATUS[d.s] || [d.s, 'neutral']; const num = i.invoice_number || i.id.slice(0, 8); const [due, flag] = dueParts(i, d); return (
              <Pressable key={i.id} onPress={() => router.push(`/admin/invoice/${i.id}` as any)} testID={`invoice-row-${num}`} style={[ph.row, { paddingVertical: 16 }, idx === 0 && { borderTopWidth: 0 }]}>
                <View style={ph.rb}>
                  <View style={ph.l1}><Text style={ph.nm} numberOfLines={1} testID={`invoice-client-${num}`}>{i.clientName || '—'}</Text><Text style={[ph.amt, d.overdue && { color: t.colors.danger }, (d.s === 'draft' || d.bal === 0) && ph.amtMut]} testID={`invoice-balance-${num}`}>{d.s === 'draft' ? '—' : money(d.bal)}</Text></View>
                  <View style={ph.l1}><Text style={ph.l2} numberOfLines={1}><Text style={{ fontFamily: t.fonts.monoMedium }}>{num}</Text> · {i.from_acceptance && i.estimate_number ? `from ${i.estimate_number} · on acceptance` : i.estimate_number ? `from ${i.estimate_number}${i.project_name ? ` · ${i.project_name}` : ''}` : 'manual invoice'}</Text>{paidAmt(i) > 0 && d.bal > 0 && <Text style={ph.of}>of {money(total(i))}</Text>}</View>
                  <View style={ph.l3}><Pill label={sl} variant={sv} small /><View style={{ flexShrink: 1, minWidth: 0 }}>{due}</View></View>
                  {flag ? <View style={{ minWidth: 0 }}>{flag}</View> : null}
                </View>
                <Pressable onPress={(e: any) => { e?.stopPropagation?.(); openDrawer(i.id); }} style={ph.more} testID={`invoice-row-menu-${num}`} accessibilityLabel="More"><Ionicons name="ellipsis-horizontal" size={18} color={t.colors.textSecondary} /></Pressable>
              </Pressable>
            ); })}
          </View>
        </> : <>
        <View style={[k.pageTop, { marginBottom: 22 }]} testID="invoices-page-top">
          <View style={{ flex: 1, minWidth: 220 }}>
            <Text style={k.pageTitle}>Invoices</Text>
            <Text style={k.pageSub} testID="invoices-page-sub">{live.length} invoice{live.length === 1 ? '' : 's'} · {money(sumBal(out))} outstanding across {out.length}</Text>
          </View>
          <View style={k.pageActions}>
            <Pressable onPress={() => setSetup((v) => v || 'numbering')} style={[{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: t.colors.border, backgroundColor: t.colors.surface }, setup && { backgroundColor: t.colors.accentBg, borderColor: t.colors.accent }]} testID="inv-settings" accessibilityLabel="Invoice setup"><Ionicons name="settings-outline" size={18} color={t.colors.accent} /></Pressable>
            <Btn ghost label="Convert from estimate" icon="cube-outline" onPress={() => openPicker()} testID="convert-from-estimate-btn" />
            <Btn label="New invoice" icon="add" onPress={newBlank} testID="new-invoice-btn" />
          </View>
        </View>


        <View style={[k.toolbar, { marginBottom: 22, rowGap: 18 }]}>
          <View style={k.tabs} testID="status-tabs">
            <AttentionTab count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <TabSep />
            {TABS.map(([kk, l]) => <StatusTab key={kk} label={l} count={countFor(kk)} active={view === kk} onPress={() => pick(kk)} />)}
          </View>
          <SearchBox value={q} onChange={(v) => { setQ(v); setShown(PAGE); }} placeholder="Search number, client, address, estimate #, project…" testID="invoices-search-input" />
        </View>

        <TableCard testID="invoices-table">
          <View style={[k.thead, { paddingVertical: 12 }]}>
            <HeadCell label="Status" w={92} /><HeadCell label="Invoice #" w={118} /><HeadCell label="Client" flex={1.3} /><HeadCell label="Issued" w={96} /><HeadCell label="Due · activity" w={208} /><HeadCell label="Total" w={96} right /><HeadCell label="Balance" w={96} right /><View style={k.cmenu} />
          </View>
          {!loading && list.length === 0 ? (
            <Empty icon={view === 'attention' ? 'checkmark-circle-outline' : 'receipt-outline'} title={emptyMsg[0]} sub={emptyMsg[1]} cta={filtered ? undefined : 'Convert from estimate'} onCta={() => openPicker()} ctaTestID="invoices-empty-convert" />
          ) : list.slice(0, shown).map((i, idx) => { const d = D[i.id]; const [sl, sv] = STATUS[d.s] || [d.s, 'neutral']; const num = i.invoice_number || i.id.slice(0, 8); return (
            <Row key={i.id} onPress={() => router.push(`/admin/invoice/${i.id}` as any)} testID={`invoice-row-${num}`} last={idx === Math.min(shown, list.length) - 1} style={{ paddingVertical: 15 }}>
              <Cell w={92}><Pill label={sl} variant={sv} small /></Cell>
              <Cell w={118}><L1 style={k.mono}>{num}</L1><L2>{i.from_acceptance && i.estimate_number ? `from ${i.estimate_number} · on acceptance` : i.estimate_number ? `from ${i.estimate_number}${i.project_name ? ` · ${i.project_name}` : ''}` : 'manual invoice'}</L2></Cell>
              <Cell flex={1.3}><ClientLink name={i.clientName || '—'} onPress={() => openCustomer(i)} testID={`invoice-client-${num}`} /><L2>{i.clientAddress || '—'}</L2></Cell>
              <Cell w={96}><L1 style={d.s === 'draft' && { color: t.colors.textMuted }}>{fmtDay(i.issue_date || i.createdAt)}</L1>{d.s === 'draft' && <L2>created</L2>}</Cell>
              <Cell w={208}><DueCell i={i} d={d} /></Cell>
              <Cell w={96} right><L1 style={k.mono}>{money(total(i))}</L1>{paidAmt(i) > 0 && d.bal > 0 && <L2>{money(paidAmt(i))} paid</L2>}</Cell>
              <Cell w={96} right><L1 style={[k.mono, k.strong, d.overdue && { color: t.colors.danger }, d.bal === 0 && d.s !== 'draft' && { color: t.colors.textMuted, fontFamily: t.fonts.monoMedium }]} testID={`invoice-balance-${num}`}>{d.s === 'draft' ? '—' : money(d.bal)}</L1></Cell>
              <RowMenu onPress={() => openDrawer(i.id)} testID={`invoice-row-menu-${num}`} />
            </Row>
          ); })}
        </TableCard>
        </>}
        <Pager shown={shown} total={list.length} onMore={() => setShown(shown + PAGE)} testID="invoices-show-more" />
      </ScrollView>

      {picker && <QuotePicker onClose={() => setPicker(false)} />}

      {inv && dd && (
        <Drawer visible onClose={() => setDrawerId(null)} title={inv.clientName || 'Invoice'} testID="invoice-drawer"
          sub={<><Text style={k.dsubMono}>{inv.invoice_number}</Text>{inv.estimate_number ? <> · from <Text style={k.dsubMono}>{inv.estimate_number}</Text></> : ' · manual invoice'}{inv.project_name ? ` · ${inv.project_name}` : ''}</>}
          footer={<>
            <FooterBtn label="Open invoice" icon="create-outline" primary onPress={() => { const id = inv.id; setDrawerId(null); router.push(`/admin/invoice/${id}` as any); }} testID="invoice-drawer-open" />
            <FooterBtn label="Mark as" icon="swap-vertical-outline" onPress={() => setMarkOpen((v) => !v)} testID="invoice-mark-as-toggle" trailing={<Ionicons name={markOpen ? 'chevron-up' : 'chevron-down'} size={14} color={t.colors.textMuted} />} />
            {markOpen && <MarkAsList current={norm(inv.status)} onPick={(sv) => patchStatus(inv, sv)} testIDPrefix="invoice-mark-as" options={[{ k: 'draft', l: 'Draft', i: 'document-outline' }, { k: 'sent', l: 'Sent', i: 'paper-plane-outline' }, { k: 'partial', l: 'Partial', i: 'card-outline' }, { k: 'paid', l: 'Paid', i: 'checkmark-circle-outline' }, { k: 'archived', l: 'Archived', i: 'archive-outline' }]} />}
          </>}>
          <Timeline testID="invoice-status-timeline" steps={[
            { label: 'Draft', at: inv.issue_date || inv.createdAt, on: true, color: '#9B968A' },
            { label: 'Sent', at: inv.sent_at, on: !!inv.sent_at, color: '#4B3E86' },
            { label: 'Viewed', at: inv.last_viewed_at, on: (inv.view_count || 0) > 0, color: '#B45309', extra: (inv.view_count || 0) > 1 ? `${inv.view_count}× opens` : undefined },
            dd.overdue ? { label: 'Overdue', at: inv.due_date, on: true, color: '#C6382E' } : { label: 'Paid', at: inv.paid_at, on: dd.s === 'paid', color: '#1C8A4B', extra: dd.s === 'partial' ? 'part paid' : undefined },
          ]} />
          <View style={k.bigmoney} testID="invoice-balance-block">
            {dd.s === 'paid' ? <View><Text style={k.bmK}>Paid in full</Text><Text style={[k.bmV, { color: t.colors.success }]}>{money(total(inv))}</Text><Text style={k.bmOf}>Last payment {fmtDate(inv.paid_at || payAt(lastPay(inv)))}</Text></View>
            : dd.s === 'draft' ? <View style={{ flex: 1, minWidth: 0 }}><Text style={k.bmK}>Invoice total</Text><Text style={k.bmV}>{money(total(inv))}</Text><Text style={k.bmOf}>{inv.from_acceptance ? `Deposit ${inv.milestone_pct ?? ''}% of ${money(inv.quote_total || 0)} · created when ${inv.clientName || 'the client'} accepted ${inv.estimate_number} on ${fmtDay(inv.accepted_at)} · ` : ''}Not sent yet · due date will be set when you send it</Text></View>
            : dd.s === 'archived' ? <View><Text style={k.bmK}>Archived {fmtDate(inv.archived_at)}</Text><Text style={[k.bmV, { color: t.colors.textMuted }]}>{money(total(inv))}</Text><Text style={k.bmOf}>{paidAmt(inv) ? `${money(paidAmt(inv))} paid` : 'Nothing collected'} · hidden from every other tab</Text></View>
            : <><View><Text style={k.bmK}>Balance due</Text><Text style={[k.bmV, dd.overdue && { color: t.colors.danger }]}>{money(dd.bal)}</Text><Text style={k.bmOf}>of {money(total(inv))}{paidAmt(inv) ? ` · ${money(paidAmt(inv))} paid` : ''}</Text></View>
              {w && <View style={k.bmDue}><Text style={[k.bmDueB, w.cls === 'danger' && { color: t.colors.danger }, w.cls === 'warning' && { color: t.colors.warning }]}>{w.text}</Text><Text style={k.bmDueS}>{fmtDate(inv.due_date)}</Text></View>}</>}
          </View>
          <View style={k.agrid}>{tiles}</View>
          {paying && (
            <View style={k.form} testID="invoice-payment-form">
              <View style={k.fr}>
                <FormField label="Amount"><TextInput value={pay.amount} onChangeText={(v) => setPay({ ...pay, amount: v })} keyboardType="decimal-pad" style={k.finput} autoFocus={pointerFine()} testID="invoice-payment-amount" /></FormField>
                <FormField label="Method"><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>{METHODS.map((m) => <Pressable key={m} onPress={() => setPay({ ...pay, method: m })} style={[s.mchip, pay.method === m && s.mchipOn]} testID={`invoice-payment-method-${m.split(' ')[0].toLowerCase()}`}><Text style={[s.mchipText, pay.method === m && { color: t.colors.accentInk }]}>{m}</Text></Pressable>)}</View></FormField>
              </View>
              <View style={k.fr}>
                <FormField label="Date"><DateBox value={pay.date} onChange={(v) => setPay({ ...pay, date: v })} testID="invoice-payment-date" style={{ height: 40, border: `1px solid ${t.colors.border}`, borderRadius: 10, padding: '0 10px', fontSize: 14, fontFamily: t.fonts.body, color: t.colors.textPrimary, background: t.colors.surface, outline: 'none' }} /></FormField>
                <FormField label="Note"><TextInput value={pay.note} onChangeText={(v) => setPay({ ...pay, note: v })} placeholder="e.g. Deposit" placeholderTextColor={t.colors.textMuted} style={k.finput} testID="invoice-payment-note" /></FormField>
              </View>
              <View style={k.fa}><Btn ghost small label="Cancel" onPress={() => setPaying(false)} testID="invoice-payment-cancel" /><Btn small label="Save payment" onPress={() => recordPayment(inv)} testID="invoice-payment-save" /></View>
            </View>
          )}
          <DSection title="Payments">
            {pays(inv).length ? pays(inv).slice().sort((a, b) => String(payAt(b)).localeCompare(String(payAt(a)))).map((p, idx) => (
              <View key={p.id || idx} style={k.pay} testID={`invoice-payment-${p.id || idx}`}><Ionicons name="checkmark-circle-outline" size={15} color={t.colors.success} /><Text style={k.payText} numberOfLines={1}>{p.method || 'Payment'}{(p.notes || p.note) ? ` · ${p.notes || p.note}` : ''}</Text><Text style={k.payD}>{fmtDay(payAt(p))}</Text><Text style={k.payM}>{money(Number(p.amount))}</Text></View>
            )) : <Text style={k.dempty}>No payments recorded yet.</Text>}
          </DSection>
          <DRow label="Address" icon="location-outline" value={inv.clientAddress || '—'} />
          <DRow label="Phone" icon="call-outline" value={inv.clientPhone || '—'} />
          <DRow label="Customer" icon="person-outline" value="Open customer record" link onPress={() => openCustomer(inv)} testID="invoice-drawer-customer" />
          {!!inv.estimate_number && <DRow label="Source" icon="document-text-outline" value={inv.estimate_number} link onPress={() => { setDrawerId(null); router.push(`/admin/estimates?q=${encodeURIComponent(inv.estimate_number)}` as any); }} testID="invoice-drawer-source" />}
          {!!inv.sent_to && <DRow label="Sent to" icon="paper-plane-outline" value={Array.isArray(inv.sent_to) ? inv.sent_to.join(', ') : inv.sent_to} />}
          {dd.s !== 'archived' && <Pressable onPress={() => setArch(inv)} style={k.alink} testID="invoice-archive"><Ionicons name="archive-outline" size={13} color={t.colors.textMuted} /><Text style={k.alinkText}>Archive invoice</Text></Pressable>}
          {arch && <ConfirmModal visible inline destructive={false} title={`Archive ${arch?.invoice_number || 'this invoice'}?`} confirmText="Archive" cancelText="Keep it" onCancel={() => setArch(null)} onConfirm={() => arch && archiveInv(arch)}
        message={arch && paidAmt(arch) > 0 ? <>It moves to the Archive. <Text style={{ fontWeight: '700' }}>{money(paidAmt(arch))} recorded as paid</Text> leaves your figures until you restore it.</> : 'It moves to the Archive and leaves your lists and figures. Restore brings it back as it was.'} />}
          {!!drawerError && <View style={s.err} testID="invoice-drawer-error"><Ionicons name="alert-circle-outline" size={15} color={t.colors.danger} /><Text style={s.errText}>{drawerError}</Text></View>}
        </Drawer>
      )}
      <Toast msg={toast} />
      {toast ? <View style={{ position: 'absolute', width: 0, height: 0 }} testID="invoices-toast" /> : null}
      {setup && <InvoiceSetupPanel initialTab={setup} say={saySetup} onClose={() => { setSetup(null); if (params.setup) router.setParams({ setup: '' } as any); }} />}
      {setupToast && <View style={{ position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center' }} pointerEvents="none"><Text testID="is-toast" style={{ backgroundColor: t.colors.textPrimary, color: '#fff', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 10, fontSize: 13.5 }}>{setupToast}</Text></View>}
    </View>
  );
}


const ph = StyleSheet.create({
  page: { paddingTop: 18, paddingHorizontal: 16, paddingBottom: 96, width: '100%' },
  title: { flex: 1, minWidth: 0, fontSize: 26, lineHeight: 32, letterSpacing: -0.26 },
  sub: { fontSize: 13, lineHeight: 19 },
  btn: { height: 40, paddingVertical: 0, flexShrink: 0 },
  acts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 },
  tile: { flexGrow: 1, flexShrink: 1, flexBasis: '40%', minWidth: 0, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 13, gap: 2 },
  tileK: { fontSize: 10.5, fontFamily: t.fonts.bodySemi, letterSpacing: 0.7, textTransform: 'uppercase', color: t.colors.textMuted, flexShrink: 1 },
  tileV: { fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: t.colors.textPrimary },
  tileS: { fontSize: 12, lineHeight: 16, color: t.colors.textSecondary, fontFamily: t.fonts.body },
  trow: { marginHorizontal: -16, marginTop: 16, flexGrow: 0 },
  trowIn: { paddingHorizontal: 16, gap: 4, alignItems: 'center', paddingBottom: 2 },
  search: { marginLeft: 0, maxWidth: '100%', minWidth: 0, width: '100%', flexGrow: 0, height: 44, paddingVertical: 0, marginTop: 14, borderRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 12, paddingLeft: 14, paddingRight: 6, borderTopWidth: 1, borderTopColor: t.colors.border },
  rb: { flex: 1, minWidth: 0, gap: 3 },
  l1: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0 },
  nm: { flex: 1, minWidth: 0, fontFamily: t.fonts.bodySemi, fontSize: 14, lineHeight: 20, color: t.colors.textPrimary },
  amt: { flexShrink: 0, fontFamily: t.fonts.monoMedium, fontWeight: '700', fontSize: 14, color: t.colors.textPrimary },
  amtMut: { color: t.colors.textMuted, fontWeight: '500' },
  l2: { flex: 1, minWidth: 0, fontSize: 12.5, lineHeight: 18, color: t.colors.textSecondary, fontFamily: t.fonts.body },
  of: { flexShrink: 0, fontFamily: t.fonts.monoMedium, fontSize: 12, color: t.colors.textMuted },
  l3: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 0 },
  more: { width: 36, height: 36, marginVertical: -6, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});

const s = StyleSheet.create({
  pTitle: { fontSize: 14, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary },
  pSub: { fontSize: 12.5, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 2 },
  pAmt: { fontFamily: t.fonts.monoMedium, fontWeight: '600', minWidth: 80, textAlign: 'right', color: t.colors.textPrimary, fontSize: 13.5 },
  pErr: { color: t.colors.danger, fontSize: 13, fontFamily: t.fonts.bodyMedium, marginTop: 10 },
  mchip: { paddingVertical: 5, paddingHorizontal: 9, borderRadius: 999, borderWidth: 1, borderColor: t.colors.borderStrong, backgroundColor: t.colors.surfaceSunken },
  mchipOn: { backgroundColor: t.colors.accentBg, borderColor: t.colors.accent },
  mchipText: { fontSize: 12, fontFamily: t.fonts.bodyMedium, color: t.colors.textSecondary },
  err: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, backgroundColor: t.colors.dangerBg, borderWidth: 1, borderColor: '#F3D2CF' },
  errText: { flex: 1, color: t.colors.danger, fontFamily: t.fonts.bodyMedium, fontSize: 13 },
});
