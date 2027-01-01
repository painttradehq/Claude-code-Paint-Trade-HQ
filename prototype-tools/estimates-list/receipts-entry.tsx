// Receipts + variation preview — the job page's Expenses card today and with receipts (New), and the variation
// "Preview & send" window exactly as the app has it today. The card parts (Card, CardHead, RowItem, Field, Select, LinkBtn,
// XBtn) and the send window (ReviewSend + VariationApproval) are the app's own code at GitHub main; sample data only.
import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, CardHead, LinkBtn, Sum, RowItem, XBtn, Field, Select, Empty, d, pd } from '@pthq/components/project/detail/ui';
import { Btn } from '@pthq/components/lists/ListKit';
import { ReviewSend } from '@pthq/components/estimate/v2/ReviewSend';
import { VariationApproval } from '@pthq/components/project/detail/VariationApproval';
import { variationChecks, variationPrice, variationWords } from '@pthq/utils/sendWords';
import { greetingName } from '@pthq/utils/greeting';
import { usePhone } from '@pthq/components/phone/phoneKit';
import { t } from '@pthq/theme/tokens';
import { fmtDay, money } from '@pthq/utils/format';

// ---------------------------------------------------------------- sample job
const FOLDER = 'EST-0083 Jo Rossi Interior';
const TODAY = '2027-01-06';
type R = { id: string; name: string; size: number; kind: 'img' | 'pdf' };
type E = { id: string; label: string; amount: number; category: string; date: string; by?: string; receipts: R[] };
const START: E[] = [
  { id: 'e1', label: 'Sundries — tape, filler, sandpaper', amount: 86.4, category: 'materials', date: '2027-01-04', receipts: [{ id: 'r1', name: 'Bunnings 4 Jan.jpg', size: 1245000, kind: 'img' }] },
  { id: 'e2', label: 'Extra undercoat — 2 × 10 L', amount: 238, category: 'materials', date: '2027-01-05', receipts: [{ id: 'r2', name: 'Trade centre INV 20931.pdf', size: 184000, kind: 'pdf' }, { id: 'r3', name: 'Docket photo.jpg', size: 980000, kind: 'img' }] },
  { id: 'e3', label: 'Skip bin — 4 m³', amount: 420, category: 'other', date: '2027-01-06', receipts: [] },
];
const VLINES = [
  { name: 'Cornice — fill cracks and sand', qty: 18, unit: 'lm', rate: 12 },
  { name: 'Cornice — prime and two coats', qty: 18, unit: 'lm', rate: 14 },
  { name: 'Living ceiling — spot prime and recoat', qty: 1, unit: 'item', rate: 172 },
];
const VAR = { id: 'v-sample', token: 'tok-sample', title: 'Living & dining — repair and repaint the cornice', status: 'draft', price: 640, gst_mode: 'exclusive', gst_rate: 10, total: 704, timeframe: '1 day', lines: VLINES };
const BIZ = { business_name: 'Sample Painting Co', abn: '12 345 678 901', address: 'Unit 3, 20 Sample Rd, Preston VIC 3072', phone: '03 9000 0000', email: 'hello@samplepainting.example', logo_url: '' };
const PROFILE = { business_profile: BIZ, business_name: BIZ.business_name, comms: { email_signature: 'Alex Owner\nSample Painting Co · 03 9000 0000' } };
const CLIENT = { name: 'Jo Rossi', email: 'jo.rossi@example.com', phone: '0415 555 404' };
(globalThis as any).__get = (url: string) => {
  if (url === '/public/variation/tok-sample') return { business: BIZ, business_name: BIZ.business_name, quote_number: 'EST-0083', date: TODAY, client_name: CLIENT.name, client_address: '14 Banksia St, Heidelberg VIC 3084', job_type: 'Interior repaint', job_address: '14 Banksia St, Heidelberg VIC 3084', project_name: 'Jo Rossi — Interior', lines: VLINES, title: VAR.title, description: null, notes: null, price: 640, gst_mode: 'exclusive', gst_rate: 10, total: 704, timeframe: '1 day', status: 'draft' };
  if (url === '/customers/c5') return { id: 'c5', ...CLIENT, contacts: [] };
  if (url === '/billing/overview') return { state: 'owner', plan: 'pro' };
  if (url === '/billing/plans') return { feature_plan: {} };
  return undefined;
};

let say: (m: string) => void = () => {};
let n = 100; const uid = () => `x${n++}`;
const sumOf = (xs: E[]) => xs.reduce((a, e) => a + e.amount, 0);

// ---------------------------------------------------------------- Today — the card as it is at GitHub main (frontend/app/admin/project/[id].tsx, the Expenses card)
function ExpensesToday() {
  const phone = usePhone();
  const [exps, setExps] = useState<E[]>(START.map((e) => ({ ...e, receipts: [] })));
  const [exForm, setExForm] = useState(true);
  const [ex, setEx] = useState({ label: '', amount: '', category: 'materials', date: TODAY });
  const addEx = () => { if (!ex.label.trim() || !(Number(ex.amount) > 0)) return; setExps((xs) => [...xs, { id: uid(), label: ex.label, amount: Number(ex.amount), category: ex.category, date: ex.date, receipts: [] }]); setExForm(false); setEx({ label: '', amount: '', category: 'materials', date: TODAY }); };
  return <Card testID="project-expenses-card">
    <CardHead title="Expenses" n={exps.length} sub="One-off costs logged against the job. Equipment hire has its own section above." right={<><Sum v={money(sumOf(exps))} /><LinkBtn icon={exForm ? 'chevron-up' : 'add'} label={exForm ? 'Close' : 'Add expense'} onPress={() => setExForm((v) => !v)} testID="expense-toggle" /></>} />
    {exForm && <View style={d.form} testID="expense-form"><View style={d.fr}><Field w2 label="What was it" value={ex.label} onChange={(v) => setEx({ ...ex, label: v })} placeholder="e.g. Sundries — tape, filler" testID="expense-label" /><Field label="Amount ($)" value={ex.amount} onChange={(v) => setEx({ ...ex, amount: v })} placeholder="0" kb="decimal-pad" testID="expense-amount" /></View><View style={d.fr}><Select label="Category" value={ex.category} options={[['materials', 'Materials'], ['labor', 'Labour'], ['subcontractor', 'Subcontractor'], ['other', 'Other']]} onChange={(v) => setEx({ ...ex, category: v })} testID="expense-category" /><Field label="Date" value={ex.date} onChange={(v) => setEx({ ...ex, date: v })} type="date" testID="expense-date" /></View><View style={[d.fa, phone && pd.fa]}><Btn ghost small label="Cancel" onPress={() => setExForm(false)} style={phone ? pd.btn : undefined} /><Btn small label="Add" onPress={addEx} testID="expense-add" style={phone ? pd.btn : undefined} /></View></View>}
    {exps.length ? exps.map((e) => <RowItem key={e.id} title={e.label} sub={`${e.category || 'other'} · ${fmtDay(e.date)}${e.by ? ` · ${e.by}` : ''}`} amt={money(e.amount)} right={<XBtn onPress={() => setExps((xs) => xs.filter((x) => x.id !== e.id))} testID={`expense-delete-${e.id}`} />} testID={`expense-row-${e.id}`} />) : <Empty text="No expenses logged yet." />}
  </Card>;
}

// ---------------------------------------------------------------- New — receipts on an expense
const KIND: Record<string, [string, string, string]> = { pdf: ['PDF', '#FBE9E7', '#B3261E'], img: ['IMG', '#E3F4F1', '#0F6E5C'] };
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const kindOf = (f: File): 'img' | 'pdf' => (f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? 'pdf' : 'img');

function Receipt({ r, onDel, testID }: { r: R; onDel: () => void; testID: string }) {
  const phone = usePhone();
  return <View testID={testID} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: t.colors.border, borderRadius: 8, paddingVertical: 4, paddingLeft: 4, paddingRight: 2, backgroundColor: t.colors.surface, maxWidth: '100%' }}>
    <Pressable onPress={() => say(`Preview: opens “${r.name}” in a new tab`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0, flexShrink: 1, minHeight: phone ? 36 : undefined }} accessibilityLabel={`Open ${r.name}`} testID={`${testID}-open`}>
      <View style={{ width: 24, height: 28, borderRadius: 5, backgroundColor: KIND[r.kind][1], alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Text style={{ fontSize: 8.5, letterSpacing: 0.5, fontFamily: t.fonts.bodySemi, color: KIND[r.kind][2] }}>{KIND[r.kind][0]}</Text></View>
      <View style={{ minWidth: 0, flexShrink: 1 }}><Text numberOfLines={1} style={{ fontSize: 12.5, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary }}>{r.name}</Text><Text style={{ fontSize: 11, fontFamily: t.fonts.body, color: t.colors.textMuted }}>{size(r.size)}</Text></View>
    </Pressable>
    <XBtn icon="close" onPress={onDel} testID={`${testID}-delete`} />
  </View>;
}

function ExpensesNew() {
  const phone = usePhone();
  const blank = { label: '', amount: '', category: 'materials', date: TODAY };
  const [exps, setExps] = useState<E[]>(START);
  const [exForm, setExForm] = useState(true);
  const [ex, setEx] = useState(blank);
  const [picked, setPicked] = useState<R[]>([]);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null); const forRow = useRef<string | null>(null);
  const pick = (rowId: string | null) => { forRow.current = rowId; fileRef.current?.click(); };
  const take = (fl: FileList | File[], rowId: string | null) => {
    const rs: R[] = Array.from(fl).map((f) => ({ id: uid(), name: f.name, size: f.size, kind: kindOf(f) }));
    if (!rs.length) return;
    if (rowId) { setExps((xs) => xs.map((e) => (e.id === rowId ? { ...e, receipts: [...e.receipts, ...rs] } : e))); say(rs.length === 1 ? 'Receipt added' : `${rs.length} receipts added`); }
    else setPicked((p) => [...p, ...rs]);
  };
  const addEx = () => {
    if (!ex.label.trim() || !(Number(ex.amount) > 0)) { say('Preview: fill in “What was it” and the amount first'); return; }
    setExps((xs) => [...xs, { id: uid(), label: ex.label, amount: Number(ex.amount), category: ex.category, date: ex.date, receipts: picked }]);
    say(picked.length ? `Expense added with ${picked.length === 1 ? 'its receipt' : `${picked.length} receipts`}` : 'Expense added');
    setExForm(false); setEx(blank); setPicked([]);
  };
  const delEx = (e: E) => { setExps((xs) => xs.filter((x) => x.id !== e.id)); say(e.receipts.length ? `Expense and its receipt${e.receipts.length === 1 ? '' : 's'} deleted` : 'Expense deleted'); };
  const delR = (e: E, r: R) => { setExps((xs) => xs.map((x) => (x.id === e.id ? { ...x, receipts: x.receipts.filter((y) => y.id !== r.id) } : x))); say('Receipt deleted'); };
  const drop = (rowId: string | null) => ({ onDragOver: (ev: any) => { ev.preventDefault(); setOver(true); }, onDragLeave: () => setOver(false), onDrop: (ev: any) => { ev.preventDefault(); setOver(false); if (ev.dataTransfer?.files?.length) take(ev.dataTransfer.files, rowId); } });
  return <Card testID="project-expenses-card">
    <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" hidden data-testid="receipt-file" onChange={(ev) => { if (ev.target.files?.length) take(ev.target.files, forRow.current); ev.target.value = ''; }} />
    <CardHead title="Expenses" n={exps.length} sub="One-off costs logged against the job, with their receipts. Equipment hire has its own section above." right={<><Sum v={money(sumOf(exps))} /><LinkBtn icon={exForm ? 'chevron-up' : 'add'} label={exForm ? 'Close' : 'Add expense'} onPress={() => setExForm((v) => !v)} testID="expense-toggle" /></>} />
    {exForm && <View style={d.form} testID="expense-form">
      <View style={d.fr}><Field w2 label="What was it" value={ex.label} onChange={(v) => setEx({ ...ex, label: v })} placeholder="e.g. Sundries — tape, filler" testID="expense-label" /><Field label="Amount ($)" value={ex.amount} onChange={(v) => setEx({ ...ex, amount: v })} placeholder="0" kb="decimal-pad" testID="expense-amount" /></View>
      <View style={d.fr}><Select label="Category" value={ex.category} options={[['materials', 'Materials'], ['labor', 'Labour'], ['subcontractor', 'Subcontractor'], ['other', 'Other']]} onChange={(v) => setEx({ ...ex, category: v })} testID="expense-category" /><Field label="Date" value={ex.date} onChange={(v) => setEx({ ...ex, date: v })} type="date" testID="expense-date" /></View>
      <View style={{ gap: 6 }} testID="expense-receipts">
        <Text style={d.flabel}>Receipt</Text>
        <div {...drop(null)} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', outline: over ? `2px dashed ${t.colors.accent}` : '2px dashed transparent', outlineOffset: 4, borderRadius: 8 }}>
          {picked.map((r) => <Receipt key={r.id} r={r} onDel={() => setPicked((p) => p.filter((x) => x.id !== r.id))} testID={`expense-picked-${r.id}`} />)}
          <Pressable onPress={() => pick(null)} testID="expense-receipt-pick" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: t.colors.borderStrong, borderRadius: 8, paddingHorizontal: 12, minHeight: phone ? 44 : 38, backgroundColor: t.colors.surface, cursor: 'pointer' } as any}>
            <Ionicons name={phone ? 'camera-outline' : 'attach-outline'} size={15} color={t.colors.accent} />
            <Text style={{ fontSize: 12.5, fontFamily: t.fonts.bodySemi, color: t.colors.accent }}>{phone ? 'Take a photo or choose a file' : picked.length ? 'Add another' : 'Add a photo or PDF'}</Text>
          </Pressable>
          {!phone && !picked.length ? <Text style={{ fontSize: 12, fontFamily: t.fonts.body, color: t.colors.textMuted }}>or drop it here</Text> : null}
        </div>
      </View>
      <View style={[d.fa, phone && pd.fa]}><Btn ghost small label="Cancel" onPress={() => { setExForm(false); setPicked([]); }} style={phone ? pd.btn : undefined} /><Btn small label="Add" onPress={addEx} testID="expense-add" style={phone ? pd.btn : undefined} /></View>
    </View>}
    {exps.length ? exps.map((e) => <View key={e.id} testID={`expense-${e.id}`}>
      <RowItem title={e.label} sub={`${e.category || 'other'} · ${fmtDay(e.date)}${e.by ? ` · ${e.by}` : ''}`} amt={money(e.amount)}
        right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: phone ? 10 : 8 }}><LinkBtn icon="attach-outline" label="Add receipt" onPress={() => pick(e.id)} testID={`expense-receipt-add-${e.id}`} /><XBtn onPress={() => delEx(e)} testID={`expense-delete-${e.id}`} /></View>} testID={`expense-row-${e.id}`} />
      {e.receipts.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: -2, paddingBottom: 10 }} testID={`expense-receipts-${e.id}`}>{e.receipts.map((r) => <Receipt key={r.id} r={r} onDel={() => delR(e, r)} testID={`receipt-${r.id}`} />)}</View>}
    </View>) : <Empty text="No expenses logged yet." />}
    <Text style={[d.sub, { marginTop: 0 }]} testID="expense-foot">Receipts are photos or PDFs, 15 MB each, kept in Google Drive › Paint Trade HQ / Project-Portfolios / {FOLDER} / Receipts. The crew don't see them.</Text>
  </Card>;
}

// ---------------------------------------------------------------- the variation "Preview & send" window, as the job page opens it today (frontend/app/admin/project/[id].tsx, `varSend`)
function VariationSendToday({ onClose }: { onClose: () => void }) {
  const v = VAR; const n = v.lines.length; const pt = variationPrice(v); const biz = BIZ.business_name; const cs = CLIENT; const first = greetingName(cs.name); const where = 'Jo Rossi — Interior';
  const edit = () => say('Preview: opens the variation form to edit it');
  return <ReviewSend est={{ id: v.id, clientName: cs.name, clientEmail: cs.email, clientPhone: cs.phone, customer_id: 'c5', status: v.status, lines: v.lines } as any} tot={{ total: v.total ?? v.price, hours: 0 }} settings={PROFILE}
    checks={variationChecks(v) as any}
    preview={<div style={{ pointerEvents: 'none' }}><VariationApproval token={v.token} preview /></div>}
    onFix={() => edit()} onSent={() => {}} beforeSend={async () => {}} onClose={onClose}
    variation={{ resend: false, ...variationWords(v, where, first),
      smsText: `Hi ${first}, ${biz} needs your approval for extra work at ${where}: ${v.title} — ${pt}. Tap to approve: {link}`,
      aiPrompt: '',
      summary: <>Variation: <b style={{ color: '#1E1C1A' }}>{pt}</b> · {n} line{n === 1 ? '' : 's'}{v.timeframe ? ` · ${v.timeframe}` : ''} · <button data-testid="rs-edit" onClick={edit} style={{ border: 'none', background: 'none', color: '#4B3E86', fontWeight: 600, fontSize: 12.5, cursor: 'pointer', padding: 0 }}>Edit the variation</button></>,
      send: async () => { say('Preview: nothing is sent from here'); throw new Error('Preview — nothing is sent from here'); } }} />;
}

// ---------------------------------------------------------------- frame
const WHAT = {
  receipts: {
    neu: 'New: an expense can carry its receipts — photos or PDFs. Add them in the Add expense form, or later with "Add receipt" on the row. They show under the expense; tap one to open it. Saved in the job’s Drive folder under Receipts.',
    today: 'Today: an expense has a name, an amount, a category and a date. There is nowhere to keep its receipt.',
  },
  variation: 'Already in the app (built in December): on the job page a draft variation has "Preview & send" (and the variation form has "Save & preview"). It opens this window: the email on the left, the client’s approval page on the right. Nothing is sent from this preview.',
};
const chip = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'Arial, sans-serif' });
const sep = <span style={{ width: 1, alignSelf: 'stretch', background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />;

function App() {
  const { width } = useWindowDimensions(); const phone = width < 768;
  const [pg, setPg] = useState<'receipts' | 'variation'>('receipts');
  const [v, setV] = useState<'new' | 'today'>('new');
  const [open, setOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<any>(null);
  say = (m: string) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 2600); };
  return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '10px 16px', fontFamily: 'Arial, sans-serif', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><div style={{ fontFamily: t.fonts.display, fontSize: 16 }}>Receipts and variation preview</div><div style={{ fontSize: 12, color: '#B9B4A8' }}>The app's own code · a sample job, EST-0083</div></div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', alignItems: 'center' }}>
        <button type="button" data-testid="pg-receipts" style={chip(pg === 'receipts')} onClick={() => setPg('receipts')}>Receipts</button>
        <button type="button" data-testid="pg-variation" style={chip(pg === 'variation')} onClick={() => { setPg('variation'); setOpen(true); }}>Variation preview</button>
        {pg === 'receipts' && <>{sep}
          <button type="button" data-testid="v-new" style={chip(v === 'new')} onClick={() => setV('new')}>New</button>
          <button type="button" data-testid="v-today" style={chip(v === 'today')} onClick={() => setV('today')}>Today</button></>}
      </div>
      <div data-testid="what" style={{ fontSize: 12, color: '#B9B4A8', marginTop: 6 }}>{pg === 'variation' ? WHAT.variation : v === 'new' ? WHAT.receipts.neu : WHAT.receipts.today}</div>
    </div>
    <div data-testid="page-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: t.colors.bg }}>
      {pg === 'receipts'
        ? <View style={{ width: '100%', maxWidth: 820, alignSelf: 'center', paddingHorizontal: phone ? 12 : 24, paddingVertical: phone ? 12 : 24 }}>{v === 'new' ? <ExpensesNew key="n" /> : <ExpensesToday key="t" />}</View>
        : <View style={{ padding: 24, alignItems: 'center' }}>{open ? <VariationSendToday onClose={() => setOpen(false)} /> : <Btn small icon="paper-plane-outline" label="Preview & send" onPress={() => setOpen(true)} testID="variation-send-reopen" />}</View>}
    </div>
    {toast !== null && <div data-testid="toast" style={{ position: 'fixed', left: '50%', bottom: 18, transform: 'translateX(-50%)', background: '#1E1C1A', color: '#fff', borderRadius: 999, padding: '9px 16px', fontSize: 13, fontFamily: 'Arial, sans-serif', zIndex: 99999, maxWidth: 'calc(100vw - 32px)', textAlign: 'center' }}>{toast}</div>}
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
