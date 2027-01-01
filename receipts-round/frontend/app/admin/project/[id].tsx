/**
 * /admin/project/[id] — Project detail redesign (memory/specs/projects/detail.html).
 * page-top · strip · cols (Job site & client · Crew | Linked records · Job money · Variations · Equipment · Expenses · Labour · Products · Comms · Delete).
 */
import { matchesProduct } from '../../../utils/productSearch';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DateBox } from '../../../components/DateBox';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, ActivityIndicator, useWindowDimensions, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../utils/api';
import { invoiceForJob } from '../../../utils/jobInvoice';
import { LoadProblem, LoadErr, loadErrOf } from '../../../components/LoadProblem';
import { t, PAGE_CONTENT } from '../../../theme/tokens';
import { Pill } from '../../../components/design-system';
import { k, ago, daysUntil, daysAgo, longDate, Btn, Toast } from '../../../components/lists/ListKit';
import { Card, CardHead, Chip, LinkBtn, Sum, RowItem, XBtn, Field, Select, Empty, d, pd, initials, toneFg } from '../../../components/project/detail/ui';
import { usePhone } from '../../../components/phone/phoneKit';
import { ph } from '../../../components/phone/phoneRN';
import { PhoneFullDialogs } from '../../../components/estimate/v2/ui';
import { JobSiteCard } from '../../../components/project/detail/JobSiteCard';
import { OnJobEquipment } from '../../../components/project/detail/OnJobEquipment';
import { JobMoneyCard, jobMoney } from '../../../components/project/detail/JobMoneyCard';
import { JobPaintCard } from '../../../components/project/detail/JobPaintCard';
import { ExpensesCard } from '../../../components/project/detail/ExpensesCard';
import { VariationModal } from '../../../components/project/detail/VariationModal';
import { ReviewSend } from '../../../components/estimate/v2/ReviewSend';
import { VariationApproval } from '../../../components/project/detail/VariationApproval';
import { greetingName } from '../../../utils/greeting';
import { variationChecks, variationPrice, variationWords } from '../../../utils/sendWords';
import { ConfirmModal } from '../../../components/ConfirmModal';
import { MoveJobConfirm, MoveAsk, movedFinish } from '../../../components/calendar/CalDrawer';
import { ProjectPhotos, scrollToPhotos, PhotoStats } from '../../../components/project/photos/ProjectPhotos';
import { AttachmentsCard } from '../../../components/files/AttachmentHomes';
import { DoneHint, ReportModal } from '../../../components/project/photos/ReportModal';
import { ProjectDrawer } from '../../../components/project/ProjectDrawer';
import { CommsTimeline } from '../../../components/crm/CommsTimeline';

import { fmtDate, fmtDay, money } from '../../../utils/format';
import { DepositAsk } from '../../../components/projects/DepositAsk';
import { PlanCard, usePlan, hasFeature } from '../../../components/PlanCard';
const STATUS: Record<string, [string, 'neutral' | 'info' | 'warning' | 'success']> = { quoted: ['Not started', 'neutral'], in_progress: ['In progress', 'info'], on_hold: ['On hold', 'warning'], done: ['Done', 'success'], invoiced: ['Invoiced', 'neutral'], archived: ['Archived', 'neutral'] };
const toD = (s?: string | null) => s ? String(s).slice(0, 10) : '';
const today = () => new Date().toISOString().slice(0, 10);
const DateIn = ({ value, onSave, testID, phone }: { value: string; onSave: (v: string) => void; testID: string; phone?: boolean }) => <DateBox value={value || ''} onChange={(v) => { if (v !== value) onSave(v); }} testID={testID} style={{ ...(phone ? { height: 44, width: '100%', minWidth: 0, boxSizing: 'border-box', fontSize: 16 } : { height: 30, width: 150, fontSize: 13 }), border: `1px solid ${t.colors.border}`, borderRadius: 8, padding: '0 8px', fontFamily: t.fonts.body, color: t.colors.textPrimary, background: t.colors.surface, outline: 'none' }} />;

const quoteLine = (est: any, p: any, amount: string, day: (v: any) => string) => {
  const st = est?.status; const first = String(est?.clientName || '').split(' ')[0] || 'the client';
  if (est?.revising && st === 'draft') return 'Being revised · not sent again yet';
  if (est?.revising && (st === 'sent' || st === 'viewed')) return `Revised · sent ${day(est.sent_at)}, waiting for ${first} to accept`;
  if (est?.revising && st === 'declined') return `Revised quote declined ${day(est.declined_at)}`;
  return `Accepted ${day(est?.accepted_at || p.accepted_at)}${est?.revision > 1 ? ` · revision ${est.revision}` : ''} · ${amount}`;
};

export default function ProjectDetailPage() {
  const planSnap = usePlan(); const statsOk = hasFeature(planSnap, 'project_stats'); const aiOk = hasFeature(planSnap, 'ai_summaries');  // Round 80 §6
  const { id, details, day: focusDay, report: focusReport, photo: focusPhoto } = useLocalSearchParams<{ id: string; details?: string; photos?: string; day?: string; report?: string; photo?: string }>();
  const router = useRouter(); const { width } = useWindowDimensions(); const phone = usePhone();
  const [p, setP] = useState<any>(null); const [est, setEst] = useState<any>(null); const [labor, setLabor] = useState<any>(null); const [mats, setMats] = useState<any[]>([]); const [emps, setEmps] = useState<any[]>([]); const [comms, setComms] = useState<any[]>([]);
  const [drawer, setDrawer] = useState<{ open: boolean; tab?: string }>({ open: !!details, tab: details || 'activity' });
  const [delOpen, setDelOpen] = useState(false);  // Fix Round K B-077
  const [move, setMove] = useState<MoveAsk | null>(null); const [startKey, setStartKey] = useState(0);  // changing Start asks first, as the calendar does
  const [varOpen, setVarOpen] = useState(false); const [profile, setProfile] = useState<any>({}); useEffect(() => { api.get('/admin/profile').then((r) => setProfile(r.data || {})).catch(() => {}); }, []); const [varSend, setVarSend] = useState<any>(null); const [varEdit, setVarEdit] = useState<any>(null);  // Fix Round K B-085 — the draft variation being edited (null = a new one)
  const [eqForm, setEqForm] = useState(false); const [crewPick, setCrewPick] = useState(false); const [paintPick, setPaintPick] = useState(false); const [catalog, setCatalog] = useState<any[]>([]); const [pq, setPq] = useState('');
  const [eq, setEq] = useState({ name: '', status: 'on_site', details: '', supplier: '', from: today(), to: today(), cost: '' }); const [eqEdit, setEqEdit] = useState<string | null>(null);  // Fix Round J B-058 — the hire row being edited (null = adding)
  const [reportOpen, setReportOpen] = useState(false); const [doneHint, setDoneHint] = useState(false); const [photoStats, setPhotoStats] = useState<PhotoStats>({ total: 0, before: 0, after: 0, pairs: 0 });
  const [toast, setToast] = useState<string | null>(null); const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2400); };

  const [loadErr, setLoadErr] = useState<LoadErr>(null); // B-142
  const load = useCallback(async () => { try { const r = await api.get(`/projects/${id}`); setP(r.data); setLoadErr(null); } catch (e) { setLoadErr(loadErrOf(e)); } }, [id]);
  useEffect(() => { load(); api.get(`/projects/${id}/labor`).then((r) => setLabor(r.data)).catch(() => {}); api.get(`/projects/${id}/materials`).then((r) => setMats(r.data?.items || [])).catch(() => {}); api.get('/employees').then((r) => setEmps(r.data || [])).catch(() => {}); }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));  // Fix Round I §4 — back from the invoice page in the same tab: the money card re-reads
  // Round 40 §2.7 — re-fetch when the tab regains focus so a client approval shows without a manual reload
  useEffect(() => { if (typeof document === 'undefined') return; const f = () => { if (document.visibilityState === 'visible') load(); }; document.addEventListener('visibilitychange', f); window.addEventListener('focus', f); return () => { document.removeEventListener('visibilitychange', f); window.removeEventListener('focus', f); }; }, [load]);
  useEffect(() => { if (p?.estimate_id) api.get(`/estimates/${p.estimate_id}`).then((r) => setEst(r.data)).catch(() => {}); }, [p?.estimate_id]);
  useEffect(() => { if (p?.customer_id) api.get(`/customers/${p.customer_id}/timeline`, { params: { project_id: id } }).then((r) => setComms(r.data?.rows || [])).catch(() => setComms([])); }, [p?.customer_id, p?.updated_at]);
  const [aiSum, setAiSum] = useState<any>(null); const [aiBusy, setAiBusy] = useState(false);
  useEffect(() => { if (!p?.customer_id || aiBusy || !aiOk) return; setAiBusy(true); api.post(`/customers/${p.customer_id}/ai-summary`, { project_id: id }).then((r) => setAiSum(r.data)).catch(() => {}).finally(() => setAiBusy(false)); }, [p?.customer_id, comms.length]);
  useEffect(() => { if (details) setDrawer({ open: true, tab: details }); }, [details]);
  const reloadMats = () => api.get(`/projects/${id}/materials`).then((r) => setMats(r.data?.items || [])).catch(() => {});
  const summary = { summary: aiSum?.text || null, updating: aiBusy, generatedAt: aiSum?.generated_at || null };

  const log = async (message: string, type = 'note') => { try { await api.post(`/projects/${id}/activity`, { message, type }); await load(); } catch { say('Could not log activity'); } };
  const put = async (patch: any, msg?: string) => { try { const r = await api.put(`/projects/${id}`, patch); setP(r.data); if (msg) await log(msg, 'date'); return true; } catch (e: any) { const d = e?.response?.data?.detail; say((typeof d === 'string' ? d : d?.message) || 'Could not save'); return false; } };
  const setStatus = async (s: string, reason?: string) => {
    if (!p) return;
    if (s === 'invoiced' && !(p.invoices || []).length) { if (window.confirm(p.estimate_id ? 'No invoice exists for this job yet. Create one from the estimate instead?' : 'No invoice exists for this job yet. Create one now?')) await invoiceForJob(p, router, say); return; }
    const ok = await put({ status: s, ...(reason ? { on_hold_reason: reason } : {}) });
    if (ok) { await log(`Status changed to ${STATUS[s]?.[0] || s}${reason ? ` — ${reason}` : ''}`, 'status'); say(`Marked ${STATUS[s]?.[0] || s}`); }
    if (ok && s === 'done' && !p.completion_report?.sent_at) setDoneHint(true);
  };

  const commsItems = useMemo(() => [...comms].sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))), [comms]);
  if (loadErr && !p) return <LoadProblem what="job" kind={loadErr} backLabel="Back to Live Projects" onBack={() => router.replace('/admin/projects' as any)} onRetry={() => { setLoadErr(null); load(); }} />;
  if (!p) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.colors.bg }}><ActivityIndicator color={t.colors.accent} /></View>;
  const m = jobMoney(p); const [sl, sv] = STATUS[p.status] || [p.status, 'neutral']; const cs = p.client_snapshot || {};
  const areas: string[] = (est?.areas || []).map((a: any) => a.name).filter(Boolean);
  let sched: { cls: string; icon: any; text: string };
  const dU = (x: string) => daysUntil(x), dA = (x: string) => { const n = daysAgo(x); return Number.isNaN(n) ? 0 : n; };  // Fix Round I §9 — never NaN in the strip
  if (p.status === 'quoted') sched = p.start_date ? (Number.isNaN(dU(p.start_date)) ? { cls: '', icon: 'calendar-outline', text: `Starts ${longDate(p.start_date)}` } : dU(p.start_date) < 0 ? { cls: 'warning', icon: 'play-circle-outline', text: `Start date was ${longDate(p.start_date)} — start this job?` } : { cls: dU(p.start_date) <= 1 ? 'warning' : '', icon: 'calendar-outline', text: `Starts in ${dU(p.start_date)} day${dU(p.start_date) === 1 ? '' : 's'}` }) : { cls: 'warning', icon: 'calendar-outline', text: 'No start date' };
  else if (p.status === 'in_progress') { const du0 = p.target_end_date ? daysUntil(p.target_end_date) : null; const du = du0 !== null && Number.isNaN(du0) ? null : du0; sched = du === null ? { cls: '', icon: 'time-outline', text: `Day ${p.start_date ? dA(p.start_date) + 1 : 1} · no target` } : du < 0 ? { cls: 'danger', icon: 'warning-outline', text: `${-du} day${-du === 1 ? '' : 's'} over target` } : { cls: du <= 1 ? 'warning' : 'success', icon: 'time-outline', text: `Day ${p.start_date ? dA(p.start_date) + 1 : 1} · ${du} day${du === 1 ? '' : 's'} left` }; }
  else if (p.status === 'on_hold') sched = { cls: 'warning', icon: 'pause-circle-outline', text: `On hold ${p.on_hold_at ? dA(p.on_hold_at) : 0} days` };
  else { const late = p.target_end_date && p.completed_date ? daysUntil(p.completed_date) - daysUntil(p.target_end_date) : 0; sched = { cls: 'success', icon: 'checkmark-circle-outline', text: `Finished ${late > 0 ? `${late}d late` : 'on time'}` }; }
  const invState = (i: any) => { const bal = Number(i.balance ?? Math.max(0, i.total - i.paid)); return (i.status || 'draft') === 'draft' ? 'draft' : bal <= 0.005 ? 'paid' : bal < i.total - 0.005 ? `${money(bal)} owed` : 'unpaid'; }; // B-145 — from the invoice's own status and balance
  const inv: any[] = p.invoices || []; const vars: any[] = p.variations || []; const equip: any[] = p.equipment || []; const exps: any[] = p.expenses || [];
  const crew: any[] = (p.assigned_employee_ids || []).map((eid: string) => emps.find((e) => (e.id || e._id) === eid)).filter(Boolean);
  const labRows: any[] = labor?.per_employee || []; const labReps = Number(labor?.reports_count || 0); const labRepsText = `${labReps} daily report${labReps === 1 ? '' : 's'}`; const labHrs = Math.round(labRows.reduce((a, l) => a + Number(l.hours || 0), 0) * 10) / 10; const labTot = labRows.reduce((a, l) => a + Number(l.cost || 0), 0);
  const VCHIP: Record<string, [string, string]> = { draft: ['Draft', 'neutral'], sent: ['Sent · awaiting approval', 'info'], approved: ['Approved', 'success'], declined: ['Declined', 'danger'] };
  const ECHIP: Record<string, [string, string]> = { booked: ['Booked', 'info'], on_site: ['On site', 'success'], returned: ['Returned', 'neutral'] };
  const two = width >= 1100;

  const saveVar = async (v: any, send: boolean) => {
    try { const r = varEdit?.id ? await api.patch(`/projects/${id}/variations/${varEdit.id}`, v) : await api.post(`/projects/${id}/variations`, v); const created = r.data?.variation || (r.data?.variations || []).slice(-1)[0]; say('Variation saved as draft'); await load(); if (send && created?.id) setVarSend(created); }
    catch (e: any) { say(e?.response?.data?.detail || 'Could not save variation'); }
  };
  const closeEq = () => { setEqForm(false); setEqEdit(null); setEq({ name: '', status: 'on_site', details: '', supplier: '', from: today(), to: today(), cost: '' }); };
  const editEq = (e: any) => { setEq({ name: e.name || '', status: e.status || 'on_site', details: e.details || '', supplier: e.supplier || '', from: e.from || today(), to: e.to || today(), cost: e.cost ? String(e.cost) : '' }); setEqEdit(e.id); setEqForm(true); };  // Fix Round J B-058 — a hire row opens in the same form
  const saveEq = async () => {
    if (!eq.name.trim()) return;
    const body = { name: eq.name, status: eq.status, details: eq.details, supplier: eq.supplier, cost: Number(eq.cost) || 0 };
    try {
      const r = eqEdit ? await api.patch(`/projects/${id}/equipment/${eqEdit}`, { ...body, from: eq.from, to: eq.to }) : await api.post(`/projects/${id}/equipment`, { ...body, from_date: eq.from, to_date: eq.to });
      setP(r.data); say(eqEdit ? 'Equipment updated' : 'Equipment added'); closeEq();
    } catch { say(eqEdit ? 'Could not update equipment' : 'Could not add equipment'); }
  };
  const setCrew = async (ids: string[]) => { try { const r = await api.put(`/projects/${id}/crew`, { assigned_employee_ids: ids }); setP(r.data?.project || r.data); await load(); } catch { say('Could not update crew'); } };
  const openCustomer = () => p.customer_id ? router.push({ pathname: '/admin/customer-detail', params: { id: p.customer_id } } as any) : say('No customer record linked');
  const openVars: any[] = p.margin?.open_variations || [];
  const addToInvoice = async (v: any) => {
    if (v.draft_invoice_id) { router.push(`/admin/invoice/${v.draft_invoice_id}` as any); return; }
    const draft = inv.find((i) => i.status === 'draft');
    if (draft) { router.push(`/admin/invoice/${draft.id}?addVariation=${v.id}` as any); return; }
    try { const r = await api.post(`/invoices/from-estimate/${p.estimate_id}`, {}); router.push(`/admin/invoice/${r.data.id}` as any); }
    catch (e: any) { say(e?.response?.data?.detail || 'Could not create the invoice'); }
  };

  return (
    <PhoneFullDialogs.Provider value={true}><View style={{ flex: 1, backgroundColor: t.colors.bg }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={phone ? ph.page : [PAGE_CONTENT, { maxWidth: 1240 }]} testID="project-page">
        {phone ? <View style={{ marginBottom: 16 }} testID="project-page-top">
          <Pressable onPress={() => router.push('/admin/projects' as any)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 40, alignSelf: 'flex-start', paddingRight: 12 }} testID="project-back"><Ionicons name="chevron-back" size={14} color={t.colors.textSecondary} /><Text style={{ fontSize: 13.5, color: t.colors.textSecondary, fontFamily: t.fonts.bodyMedium }}>Live Projects</Text></Pressable>
          <Text style={[k.pageTitle, { fontSize: 24, lineHeight: 30, letterSpacing: -0.24 }]} testID="project-title">{p.name}</Text>
          <View style={{ alignSelf: 'flex-start', marginTop: 8 }} testID="project-status-pill"><Pill label={sl} variant={sv} /></View>
          <Text style={[k.pageSub, { marginTop: 8 }]}>{p.estimate_type || 'Project'} · <Text style={{ fontFamily: t.fonts.monoMedium }}>{p.estimate_number || ''}</Text></Text>
          <Pressable onPress={() => setDrawer({ open: true, tab: 'activity' })} style={{ minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' }} testID="project-status-link"><Text style={{ fontSize: 13.5, color: t.colors.accent, fontFamily: t.fonts.bodyMedium }}>Status: <Text style={{ fontFamily: t.fonts.bodySemi }}>{sl}</Text>{p.status === 'archived' ? '' : ' — change in Details'}</Text></Pressable>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}><Btn ghost icon="document-text-outline" label="Completion report" onPress={() => setReportOpen(true)} testID="report-btn" style={[ph.btn, pd.half]} /><Btn ghost icon="information-circle-outline" label="Details" onPress={() => setDrawer({ open: true, tab: drawer.tab })} testID="project-drawer-toggle" style={[ph.btn, pd.half]} /></View>
        </View> : <View style={{ marginBottom: 22 }} testID="project-page-top">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}><Pressable onPress={() => router.push('/admin/projects' as any)} testID="project-back"><Text style={{ fontSize: 12.5, color: t.colors.textSecondary, fontFamily: t.fonts.bodyMedium }}>Live Projects</Text></Pressable><Ionicons name="chevron-forward" size={12} color={t.colors.textMuted} /><Text style={{ fontSize: 12.5, color: t.colors.textMuted, fontFamily: t.fonts.body }} numberOfLines={1}>{p.name}</Text></View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 260 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}><Text style={k.pageTitle} testID="project-title">{p.name}</Text><View testID="project-status-pill"><Pill label={sl} variant={sv} /></View></View>
              <Text style={[k.pageSub, { marginTop: 6 }]}>{p.estimate_type || 'Project'} · <Text style={{ fontFamily: t.fonts.monoMedium }}>{p.estimate_number || ''}</Text> · <Text onPress={() => setDrawer({ open: true, tab: 'activity' })} style={{ color: t.colors.accent, fontFamily: t.fonts.bodyMedium }} testID="project-status-link">Status: <Text style={{ fontFamily: t.fonts.bodySemi }}>{sl}</Text>{p.status === 'archived' ? '' : ' — change in Details'}</Text></Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}><Btn ghost icon="document-text-outline" label="Completion report" onPress={() => setReportOpen(true)} testID="report-btn" /><Btn ghost icon="information-circle-outline" label="Details" onPress={() => setDrawer({ open: true, tab: drawer.tab })} testID="project-drawer-toggle" /></View>
          </View>
        </View>}

        <View style={[s.strip, phone && s.stripP]} testID="project-strip">
          <View style={[s.sk, phone && s.skP]}><Text style={d.k}>Start</Text><View style={s.sv}>{!phone && <Ionicons name="calendar-outline" size={14} color={t.colors.textMuted} />}<DateIn key={`start-${startKey}`} value={toD(p.start_date)} onSave={(v) => { if (!v) { put({ start_date: null }, `Start date set to ${fmtDay(v)}`); return; } setMove({ s: v, en: movedFinish(toD(p.start_date), toD(p.target_end_date), v), wasEn: toD(p.target_end_date), title: p.name || 'this job', startMoves: true, was: toD(p.start_date), quote: p.quote_start_follows ? (p.estimate_number || '') : null }); }} testID="project-start-date" phone={phone} /></View></View>
          <View style={[s.sk, phone && s.skP]}><Text style={d.k}>Target finish</Text><View style={s.sv}>{!phone && <Ionicons name="flag-outline" size={14} color={t.colors.textMuted} />}<DateIn value={toD(p.target_end_date)} onSave={(v) => { if (v && p.start_date && v < String(p.start_date).slice(0, 10)) { say("The target finish can't be before the start date."); return; } put({ target_end_date: v ? `${v}T17:00:00` : null }, `Target finish set to ${fmtDay(v)}`); }} testID="project-target-date" phone={phone} /></View></View>
          <View style={[s.sk, phone && s.skP]}><Text style={d.k}>Schedule</Text><View style={[s.sv, phone && { flexWrap: 'wrap' }]}><Ionicons name={sched.icon} size={14} color={sched.cls ? toneFg(sched.cls) : t.colors.textMuted} /><Text style={[s.svText, sched.cls ? { color: toneFg(sched.cls) } : null]} testID="project-schedule">{sched.text}</Text>{p.status === 'quoted' && p.start_date && dU(p.start_date) < 0 && <Btn small label="Start job" icon="play-outline" onPress={async () => { try { await api.post(`/projects/${id}/start`); say('Job started'); await load(); } catch (e: any) { const dd = e?.response?.data?.detail; say((typeof dd === 'string' ? dd : dd?.message) || 'Could not start'); } }} testID="project-start-btn" style={phone ? [pd.btn, { flexBasis: '100%' }] : undefined} />}</View></View>
          <View style={[s.sk, phone && s.skP]}><Text style={d.k}>Projected profit</Text><View style={s.sv}><Text style={[s.svText, { fontFamily: t.fonts.monoMedium, fontWeight: '700' }, m.projectedProfit < 0 && { color: t.colors.danger }]} testID="project-projected-profit">{money(m.projectedProfit)} <Text style={{ fontSize: 12, color: t.colors.textMuted, fontWeight: '400' }}>{m.revenue ? (m.projectedProfit / m.revenue * 100).toFixed(0) : 0}%</Text></Text></View></View>
        </View>

        <View style={{ gap: 22 }} testID="project-cols">
          <JobSiteCard p={p} estimate={est} onSaved={setP} say={say} />
          <View style={{ flexDirection: two ? 'row' : 'column', gap: 22 }}>
            <Card style={phone ? undefined : { flex: 1 }} testID="project-crew-card">
              <CardHead keep title="Crew" n={crew.length} right={<LinkBtn icon={crewPick ? 'chevron-up' : 'add'} label={crewPick ? 'Done' : 'Assign'} onPress={() => setCrewPick((v) => !v)} testID="project-crew-toggle" />} />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{crew.length ? crew.map((e) => <View key={e.id || e._id} style={{ width: phone ? '100%' : '48%', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.colors.surfaceSunken, borderRadius: 10, padding: 10 }} testID={`crew-tile-${e.id || e._id}`}><View style={d.av}><Text style={d.avText}>{initials(e.name)}</Text></View><View style={{ flex: 1 }}><Text style={d.rowTitle} numberOfLines={1}>{e.name}</Text><Text style={d.rowSub}>{e.role_label || e.role || 'Painter'}{e.hourly_rate ? ` · $${e.hourly_rate}/h` : ''}</Text></View><XBtn icon="close" onPress={() => setCrew(crew.filter((x) => x !== e).map((x) => x.id || x._id))} testID={`crew-remove-${e.id || e._id}`} /></View>) : <Empty text="No crew assigned yet." />}</View>
              {crewPick && <View style={{ gap: 4 }} testID="project-crew-picker">{emps.filter((e) => !e.admin_id && !String(e.role_label || '').toLowerCase().startsWith('owner')).map((e) => { const eid = e.id || e._id; const on = (p.assigned_employee_ids || []).includes(eid); return <Pressable key={eid} onPress={() => setCrew(on ? (p.assigned_employee_ids || []).filter((x: string) => x !== eid) : [...(p.assigned_employee_ids || []), eid])} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, minHeight: phone ? 44 : undefined }} testID={`crew-pick-${eid}`}><View style={[k.check, on && { backgroundColor: t.colors.accent, borderColor: t.colors.accent }]}>{on && <Ionicons name="checkmark" size={11} color="#fff" />}</View><Text style={{ fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body, flex: 1 }}>{e.name}</Text><Text style={d.rowSub}>{e.role_label || e.role || ''}</Text></Pressable>; })}</View>}
            </Card>
            <OnJobEquipment projectId={String(id)} say={say} />
            <Card style={phone ? undefined : { flex: 1 }} testID="project-links-card">
              <CardHead title="Linked records" />
              {p.deposit_ask && <DepositAsk p={p} phone={phone} say={say} onDone={load} />}
              {[...(p.estimate_id ? [{ icon: 'document-text-outline', b: p.estimate_number || 'Estimate', s: quoteLine(est, p, `${money(m.saleQuote)}`, fmtDay), go: () => router.push(`/admin/estimate/${p.estimate_id}` as any), id: 'estimate' }] : []),
                ...inv.map((i) => ({ icon: 'receipt-outline', b: i.number, s: `${i.note || 'Invoice'} · ${money(i.total)} · ${invState(i)}`, go: () => router.push(`/admin/invoices?q=${i.number}` as any), id: i.number })),
                ...(!inv.length && !p.deposit_ask ? [{ icon: 'receipt-outline', b: 'No invoice yet', s: p.estimate_id ? 'Create one from this estimate' : 'Create one for this job', go: () => invoiceForJob(p, router, say), id: 'new-invoice' }] : []),
                { icon: 'person-outline', b: cs.name || 'Customer', s: 'Customer record · CRM timeline', go: openCustomer, id: 'customer' },
                { icon: 'time-outline', b: labRepsText, s: `${labHrs}h logged by the crew`, go: () => router.push(`/admin/daily-reports?project=${p.id}` as any), id: 'reports' }].map((l) => (
                <Pressable key={l.id} onPress={l.go} style={({ hovered }: any) => [{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderTopWidth: 1, borderTopColor: t.colors.border }, phone && { minHeight: 48 }, hovered && { backgroundColor: t.colors.accentBg }]} testID={`project-link-${l.id}`}><Ionicons name={l.icon as any} size={16} color={t.colors.accent} /><View style={{ flex: 1 }}><Text style={d.rowTitle}>{l.b}</Text><Text style={d.rowSub} numberOfLines={1}>{l.s}</Text></View><Ionicons name="open-outline" size={14} color={t.colors.textMuted} /></Pressable>))}
            </Card>
          </View>
          {statsOk ? <JobMoneyCard p={p} say={say} /> : <Card testID="project-money-locked"><CardHead title="Job money" sub="Budget, quoted vs actual and invoiced for this job." /><PlanCard feature="project_stats" compact /></Card>}

          {openVars.length > 0 && <View style={{ backgroundColor: '#E8F5EC', borderLeftWidth: 3, borderLeftColor: '#1C8A4B', borderRadius: 10, padding: 14, gap: 10 }} testID="project-variation-nudge">
            {openVars.map((v) => <View key={v.id} style={{ flexDirection: 'row', alignItems: phone ? 'flex-start' : 'center', gap: 12, flexWrap: 'wrap' }} testID={`variation-nudge-${v.id}`}>
              <Ionicons name="checkmark-circle" size={18} color="#1C8A4B" />
              <View style={{ flex: 1, minWidth: phone ? 0 : 200 }}>
                <Text style={{ fontFamily: t.fonts.bodySemi, fontSize: 14, color: t.colors.textPrimary }}>Variation approved · {v.title} · <Text style={{ fontFamily: t.fonts.monoMedium }}>{money(v.amount)}</Text></Text>
                <Text style={{ fontSize: 12.5, color: t.colors.textSecondary, marginTop: 2 }}>{v.draft_invoice_id ? 'Sitting on a draft invoice — send it when you are ready.' : `Approved ${fmtDay(v.approved_at)} · not on an invoice yet. It goes onto the next invoice pre-ticked.`}</Text>
              </View>
              <Btn small icon="receipt-outline" label={v.draft_invoice_id ? 'Open draft invoice' : 'Add to invoice'} onPress={() => addToInvoice(v)} testID={`variation-nudge-add-${v.id}`} style={phone ? [pd.btn, { flexBasis: '100%' }] : undefined} />
            </View>)}
          </View>}

          <Card testID="project-variations-card">
            <CardHead title="Variations" n={vars.length} sub="Extra work priced from the Library, sent to the client, approved before you lift a brush." right={<>{vars.length > 0 && <Sum v={money(vars.reduce((a, v) => a + Number(v.price || 0), 0))} />}<Btn small icon="add" label="New variation" onPress={() => { setVarEdit(null); setVarOpen(true); }} testID="new-variation-btn" style={phone ? pd.btn : undefined} /></>} />
            {vars.length ? vars.map((v) => <RowItem key={v.id} title={v.title} chip={<Chip label={VCHIP[v.status]?.[0] || v.status} tone={VCHIP[v.status]?.[1] || 'neutral'} />} sub={v.status === 'approved' ? `Approved by ${v.responded_by || 'client'} · ${fmtDay(v.responded_at)}` : v.status === 'declined' ? `Declined · ${fmtDay(v.responded_at)}` : `${v.area || 'Whole job'} · ${(v.lines || []).length} line${(v.lines || []).length === 1 ? '' : 's'}${v.timeframe ? ` · ${v.timeframe}` : ''}`} amt={`${money(v.price)}${v.gst_mode === 'exclusive' ? ' + GST' : ''}`} testID={`variation-row-${v.id}`}
              right={<>{v.status === 'draft' && <Pressable onPress={() => { setVarEdit(v); setVarOpen(true); }} hitSlop={8} style={phone ? pd.x : undefined} accessibilityLabel={`Edit variation ${v.title}`} testID={`variation-edit-${v.id}`}><Ionicons name="create-outline" size={17} color={t.colors.textMuted} /></Pressable>}{(v.status === 'draft' || v.status === 'sent') && <Btn ghost small icon="paper-plane-outline" label={v.status === 'sent' ? 'Resend' : 'Preview & send'} onPress={() => setVarSend(v)} testID={`variation-send-${v.id}`} style={phone ? pd.btn : undefined} />}{v.status !== 'approved' && <XBtn onPress={async () => { if (!window.confirm(`Delete variation "${v.title}"?`)) return; await api.delete(`/projects/${id}/variations/${v.id}`); await load(); }} testID={`variation-delete-${v.id}`} />}</>} />) : <Empty text="No variations yet." />}
          </Card>

          <Card testID="project-equipment-card">
            <CardHead title="Equipment hire" n={equip.length} sub="Scaffold, boom lifts, sprayers — anything hired or brought to site. Costs roll into Actual to date." right={<><Sum v={money(m.equipment)} testID="equipment-total" /><LinkBtn icon={eqForm ? 'chevron-up' : 'add'} label={eqForm ? 'Close' : 'Add equipment'} onPress={() => (eqForm ? closeEq() : setEqForm(true))} testID="equipment-add" /></>} />
            {eqForm && <View style={d.form} testID="equipment-form">{eqEdit ? <Text style={d.k} testID="equipment-form-editing">Editing {eq.name || 'this item'}</Text> : null}<View style={d.fr}><Field w2 label="Equipment" value={eq.name} onChange={(v) => setEq({ ...eq, name: v })} placeholder="e.g. Scaffold — rear elevation" testID="equipment-name" /><Select label="Status" value={eq.status} options={[['booked', 'Booked'], ['on_site', 'On site'], ['returned', 'Returned']]} onChange={(v) => setEq({ ...eq, status: v })} testID="equipment-status" /></View><View style={d.fr}><Field w2 label="Details" value={eq.details} onChange={(v) => setEq({ ...eq, details: v })} placeholder="Size, model, what it's for" testID="equipment-details" /><Field label="Source / supplier" value={eq.supplier} onChange={(v) => setEq({ ...eq, supplier: v })} placeholder="e.g. Kennards Hire, Rozelle" testID="equipment-supplier" /></View><View style={d.fr}><Field label="From" value={eq.from} onChange={(v) => setEq({ ...eq, from: v })} type="date" testID="equipment-from" /><Field label="To" value={eq.to} onChange={(v) => setEq({ ...eq, to: v })} type="date" testID="equipment-to" /><Field label="Cost ($, total)" value={eq.cost} onChange={(v) => setEq({ ...eq, cost: v })} placeholder="0" kb="decimal-pad" testID="equipment-cost" /></View><View style={[d.fa, phone && pd.fa]}><Btn ghost small label="Cancel" onPress={closeEq} style={phone ? pd.btn : undefined} /><Btn small label={eqEdit ? 'Save changes' : 'Add'} onPress={saveEq} testID="equipment-save" style={phone ? pd.btn : undefined} /></View></View>}
            {equip.length ? equip.map((e) => { const days = e.from && e.to ? Math.max(1, Math.round((new Date(e.to).getTime() - new Date(e.from).getTime()) / 86400000) + 1) : null; return <RowItem key={e.id} title={e.name} chip={<Chip label={ECHIP[e.status]?.[0] || e.status} tone={ECHIP[e.status]?.[1] || 'neutral'} />} sub={[e.details, e.supplier].filter(Boolean).join(' · ')} when={e.from ? `${fmtDay(e.from)} → ${fmtDay(e.to)}${days ? ` · ${days}d` : ''}` : undefined} amt={e.cost ? money(e.cost) : 'Own'} right={<View style={{ flexDirection: 'row', gap: 2 }}><XBtn icon="create-outline" onPress={() => editEq(e)} testID={`equipment-edit-${e.id}`} /><XBtn onPress={async () => { const r = await api.delete(`/projects/${id}/equipment/${e.id}`); setP(r.data); }} testID={`equipment-delete-${e.id}`} /></View>} testID={`equipment-row-${e.id}`} />; }) : <Empty text="Nothing hired for this job yet." />}
          </Card>

          {/* Receipts round — receipts on each expense */}
          <ExpensesCard projectId={id} expenses={exps} total={m.expenses} onChanged={load} say={say} />

          <Card testID="project-labor-card">
            <CardHead title="Labour from time clock & daily reports" sub={labRows.length ? `${labHrs}h${labReps > 0 ? ` · ${labRepsText}` : ''} · rate from each employee's profile` : 'Hours land here when crew clock on or submit a daily report ticked to this job.'} right={<><Sum v={money(labTot)} testID="project-labor-total" /><LinkBtn icon="open-outline" label="Reports" onPress={() => router.push(`/admin/daily-reports?project=${p.id}` as any)} testID="project-labor-reports" /></>} />
            {labRows.length ? labRows.map((l) => <RowItem key={l.employee_id} avatar={l.name} title={l.name || 'Crew'} sub={`${l.daily ? `${l.days_worked} day${l.days_worked === 1 ? '' : 's'} @ $${l.rate}/day` : `${Math.round(Number(l.hours || 0) * 10) / 10}h @ $${l.rate}/h`}${l.rate_estimated ? ' (est.)' : ''}`} amt={money(l.cost)} testID={`labor-row-${l.employee_id}`} />) : <Empty text="No hours logged yet." />}
          </Card>

          <JobPaintCard rows={mats} catalog={catalog} open={paintPick} onToggle={() => { setPaintPick((v) => !v); if (!catalog.length) api.get('/materials').then((r) => setCatalog(r.data || [])).catch(() => {}); }}
            onAdd={async (material_id, litres) => { try { await api.post(`/projects/${id}/materials`, { material_id, litres }); setPaintPick(false); reloadMats(); } catch (e: any) { say(e?.response?.data?.detail || 'Could not add'); } }}
            onLitres={async (r, litres) => { try { await api.patch(`/projects/${id}/materials/${r.id}`, { litres }); reloadMats(); } catch (e: any) { say(e?.response?.data?.detail || 'Could not change the litres'); } }}
            onTins={async (r, body) => { await api.patch(`/projects/${id}/materials/${r.id}`, body); await reloadMats(); }}
            onNeedCatalog={() => { if (!catalog.length) api.get('/materials').then((r) => setCatalog(r.data || [])).catch(() => {}); }}
            onRemove={async (r) => { await api.delete(`/projects/${id}/materials/${r.id}`); reloadMats(); }}
            onFromQuote={p.estimate_id ? async () => { try { const r = await api.post(`/projects/${id}/materials/from-quote`); say(r.data.message); reloadMats(); } catch (e: any) { say(e?.response?.data?.detail || 'Could not bring the paint from the quote'); } } : undefined}
            renderColour={(r) => <View style={{ gap: 4, minWidth: 0 }}><View style={{ gap: 4, minWidth: 0 }} testID={`pm-colour-${r.id}`}><Swatch code={r.colour_code} /><ColourIn row={r} onSave={async (v) => { await api.patch(`/projects/${id}/materials/${r.id}`, { colour: v }); reloadMats(); }} /><ColourIn row={{ ...r, colour: r.colour_code || '', id: `${r.id}-code` }} field="code" onSave={async (v) => { await api.patch(`/projects/${id}/materials/${r.id}`, { colour_code: v }); reloadMats(); }} /></View>{r.colour_from === 'estimate' && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }} testID={`product-colour-from-${r.id}`}><Ionicons name="checkmark" size={11} color={t.colors.success} /><Text style={{ fontSize: 11, fontFamily: t.fonts.bodySemi, color: t.colors.success }}>from the estimate</Text></View>}</View>} />

          <Card testID="project-comms-card">
            <CardHead title="Client communication" sub={`Everything said to and by ${cs.name || 'the client'} across this job.`} right={<LinkBtn icon="open-outline" label="Open in CRM" onPress={openCustomer} testID="project-open-crm" />} />
            {!aiOk ? <PlanCard feature="ai_summaries" compact /> : <View style={{ backgroundColor: t.colors.accentBg, borderLeftWidth: 3, borderLeftColor: t.colors.accent, borderRadius: 10, padding: 14, gap: 8 }} testID="project-ai-summary">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Ionicons name="sparkles-outline" size={15} color={t.colors.accent} /><Text style={{ fontSize: 13, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary }}>AI summary</Text><Text style={d.rowSub}>Written by Claude from the sources below{summary.generatedAt ? ` · updated ${ago(summary.generatedAt)}` : summary.updating ? ' · writing…' : ''}</Text></View>
              <Text style={{ fontSize: 13.5, color: t.colors.textPrimary, fontFamily: t.fonts.body, lineHeight: 20 }} testID="project-ai-summary-body">{summary.summary ? gapsToText(summary.summary) : (summary.updating ? 'Reading the estimate, invoices and CRM timeline…' : 'No client activity to summarise yet.')}</Text>
              <Text style={d.rowSub}><Text style={{ fontFamily: t.fonts.bodySemi }}>Sources:</Text> Estimate {p.estimate_number || ''}{inv.map((i) => ` · ${i.number}`).join('')} · CRM timeline · this project</Text>
            </View>}
            <View testID="project-comms-timeline"><CommsTimeline items={commsItems} loading={false} /></View>
            <View style={{ flexDirection: 'row', gap: 8, borderWidth: 1, borderStyle: 'dashed', borderColor: t.colors.borderStrong, borderRadius: 10, padding: 10 }}><Ionicons name="mail-open-outline" size={14} color={t.colors.textMuted} /><Text style={{ flex: 1, fontSize: 12.5, color: t.colors.textMuted, fontFamily: t.fonts.body }}>Emails and website enquiries from {(cs.name || 'the client').split(' ')[0]} will appear here once the CRM inbox is connected to your business email. The AI summary reads those too.</Text></View>
          </Card>

          <Card testID="project-photos-card"><ProjectPhotos projectId={String(id)} est={est} photosLink={p.photos_link} say={say} onStats={setPhotoStats} focus={focusDay || focusReport ? { day: focusDay, reportId: focusReport, index: focusPhoto !== undefined ? Number(focusPhoto) : undefined } : undefined} /></Card>

          <Card testID="project-attachments-card"><AttachmentsCard projectId={String(id)} say={say} /></Card>

          {p.status !== 'archived' && <Pressable onPress={() => setDelOpen(true)} style={[{ alignSelf: 'center', paddingVertical: 6 }, phone && { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 }]} testID="project-archive"><Text style={{ fontSize: 13, fontFamily: t.fonts.bodySemi, color: t.colors.textMuted }}>Archive project</Text></Pressable>}
        </View>
      </ScrollView>

      {/* Archive anything — the project is archived here; Delete forever is on the Archive page only */}
      <MoveJobConfirm ask={move} onKeep={() => { setMove(null); setStartKey((k) => k + 1); }} onMove={async () => { const m = move!; setMove(null); if (!(await put({ start_date: `${m.s}T09:00:00`, ...(m.en ? { target_end_date: `${m.en}T17:00:00` } : {}) }, `Start date set to ${fmtDay(m.s)}${m.en ? ` · target finish ${fmtDay(m.en)}` : ''}`))) setStartKey((k) => k + 1); }} />
      <ConfirmModal phoneFull visible={delOpen} destructive={false} title="Archive this project?" message={`“${p.name}” moves to the Archive. It leaves Live projects, the calendar, the crew app and your figures. Its quote and invoices stay where they are, and hours already clocked stay on the timesheets. Restore brings it back as it was.`} confirmText="Archive project" cancelText="Keep it"
        onCancel={() => setDelOpen(false)} onConfirm={async () => { setDelOpen(false); try { await api.post(`/projects/${id}/archive`); router.push('/admin/projects?toast=archived' as any); } catch { say('Could not archive'); } }} />
      {varSend && (() => { const v = varSend; const n = (v.lines || []).length; const pt = variationPrice(v); const biz = profile.business_profile?.business_name || profile.business_name || 'us'; const first = greetingName(cs.name); const where = p.name || 'your job'; const edit = () => { setVarEdit(v); setVarSend(null); setVarOpen(true); };
        return <ReviewSend est={{ id: v.id, clientName: cs.name, clientEmail: cs.email, clientPhone: cs.phone, customer_id: p.customer_id, status: v.status, lines: v.lines || [] } as any} tot={{ total: v.total ?? v.price, hours: 0 }} settings={profile}
          checks={variationChecks(v)}
          preview={<div style={{ pointerEvents: 'none' }}><VariationApproval token={v.token} preview /></div>}
          onFix={(c: any) => { if (c.fix?.kind === 'client') openCustomer(); else if (v.status === 'draft') edit(); }} onSent={() => {}} beforeSend={async () => {}} onClose={() => { setVarSend(null); load(); }}
          variation={{ resend: v.status === 'sent', ...variationWords(v, where, first),
            smsText: `Hi ${first}, ${biz} needs your approval for extra work at ${where}: ${v.title} — ${pt}. Tap to approve: {link}`,
            aiPrompt: `Cover note asking ${cs.name || 'the client'} to approve extra work on their painting job at ${where}: ${v.title} (${pt}${v.timeframe ? `, ${v.timeframe}` : ''}). Warm, short; say they can approve or decline at the link and that work won't start until they approve. No sign-off and no signature — it is added automatically.`,
            summary: <>Variation: <b style={{ color: '#1E1C1A' }}>{pt}</b> · {n} line{n === 1 ? '' : 's'}{v.timeframe ? ` · ${v.timeframe}` : ''}{v.status === 'draft' && <> · <button data-testid="rs-edit" onClick={edit} style={{ border: 'none', background: 'none', color: '#4B3E86', fontWeight: 600, fontSize: 12.5, cursor: 'pointer', padding: 0 }}>Edit the variation</button></>}</>,
            send: async (x) => { const r = await api.post(`/projects/${id}/variations/${v.id}/send`, { via: [...(x.to.length ? ['email'] : []), ...(x.sms ? ['sms'] : [])], to: x.to, cc: x.cc, subject: x.subject, body: x.body, to_phone: x.sms?.to, sms_body: x.sms?.body }); if (!r.data?.sent) throw { response: { data: { detail: r.data?.results?.email?.error || r.data?.results?.sms?.error || 'Could not send' } } }; load(); return r.data.public_url; } }} />; })()}
      <VariationModal phoneFull visible={varOpen} onClose={() => { setVarOpen(false); setVarEdit(null); }} areas={areas} onSave={saveVar} initial={varEdit} projectId={String(id)} />
      <ProjectDrawer phoneFull project={p} estimate={est} visible={drawer.open} tab={drawer.tab} photoStats={photoStats} say={say} onJumpPhotos={() => setTimeout(scrollToPhotos, 450)} onClose={() => setDrawer({ open: false, tab: drawer.tab })} onStatus={setStatus} onLog={log} onEstimatePatched={(patch) => { setEst((e: any) => ({ ...(e || {}), ...patch })); if (patch.photos_link !== undefined) setP((x: any) => ({ ...x, photos_link: patch.photos_link })); }} />
      {reportOpen && <ReportModal project={p} onClose={() => setReportOpen(false)} onSent={() => { setDoneHint(false); load(); }} say={say} />}
      {doneHint && !reportOpen && <DoneHint onOpen={() => { setDrawer({ open: false, tab: drawer.tab }); setReportOpen(true); }} onClose={() => setDoneHint(false)} />}
      <Toast msg={toast} />
    </View></PhoneFullDialogs.Provider>
  );
}

const KNOWN_CODES: Record<string, string> = { 'natural white': '#F2EFE6', 'lexicon quarter': '#F4F3EE', 'vivid white': '#FAFAF7', 'whisper white': '#F3F1EA', 'antique white usa': '#EFE9DA', 'surfmist': '#E4E2D5', 'monument': '#323233', 'shale grey': '#BDBFBA' }; // Round 42 C4 (B45)
function Swatch({ code }: { code?: string }) { const c = (code || '').trim(); const hex = /^#?[0-9a-f]{6}$/i.test(c) ? (c.startsWith('#') ? c : `#${c}`) : KNOWN_CODES[c.toLowerCase()]; if (!hex) return null; return <View testID="pm-colour-swatch" style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: hex, borderWidth: 1, borderColor: t.colors.border }} />; }
function ColourIn({ row, onSave, field = 'name' }: { row: any; onSave: (v: string) => void; field?: 'name' | 'code' }) { const [v, setV] = useState(row.colour || ''); useEffect(() => setV(row.colour || ''), [row.colour]); return <TextInput value={v} onChangeText={setV} onBlur={() => { if (v !== (row.colour || '')) onSave(v); }} placeholder={field === 'code' ? 'Code / hex' : 'Colour / shade · e.g. Natural White, Low sheen'} placeholderTextColor={t.colors.textMuted} style={[d.finput, { flex: 1, minWidth: 0, maxWidth: 360, paddingVertical: 4, fontSize: 12.5 }]} testID={field === 'code' ? `pm-colour-code-${row.id}` : `product-colour-${row.id}`} />; }

// Round 40 §2.13 (B46) — a model gap like [amount] renders as muted italic "not on record yet", never a literal bracket.
function gapsToText(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]\n]{1,40}\])/g);
  if (parts.length === 1) return text;
  return parts.map((s, i) => (/^\[[^\]]+\]$/.test(s) ? <Text key={i} style={{ fontStyle: 'italic', color: t.colors.textMuted }} {...({ title: "not on record yet" } as any)} testID="ai-summary-gap">{s.slice(1, -1)}</Text> : s));  // Fix Round I §10 — the bracket's own words read as a sentence
}

const s = StyleSheet.create({
  stripP: { gap: 12, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 16 },
  skP: { flexBasis: '45%', flexGrow: 1, minWidth: 0 },
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20, marginBottom: 26 },
  sk: { flex: 1, minWidth: 170, gap: 6 },
  sv: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 30 },
  svText: { fontSize: 14, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary },
});
