/** Receipts round (1 Jan 2027) — the job page's Expenses card, with receipts on each expense (a photo or a PDF, one or more).
 *  A receipt is an attachment row carrying `expense_id`: POST /attachments (project_id + expense_id), listed by
 *  GET /attachments?project_id=&receipts=1, kept in Paint Trade HQ / Project-Portfolios / <job folder> / Receipts.
 *  Receipts show only here (not in the Attachments card) and never to the crew. Deleting an expense deletes its receipts (server side).
 *  The file picker and the drop box are web DOM, as in components/files/Attachments.tsx. */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../../utils/api';
import { t } from '../../../theme/tokens';
import { Btn } from '../../lists/ListKit';
import { usePhone } from '../../phone/phoneKit';
import { fmtDay, money } from '../../../utils/format';
import { Card, CardHead, LinkBtn, Sum, RowItem, XBtn, Field, Select, Empty, d, pd } from './ui';

type Rc = { id: string; name: string; size: number; kind: string; expense_id?: string | null };
type Picked = { key: string; file: File };
const ACCEPT = 'image/*,application/pdf';
const MAX_FILE = 15 * 1024 * 1024;
const KIND: Record<string, [string, string, string]> = { pdf: ['PDF', '#FBE9E7', '#B3261E'], img: ['IMG', '#E3F4F1', '#0F6E5C'] };
const size = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round((b || 0) / 1024))} KB`);
const kindOf = (f: File) => (f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? 'pdf' : 'img');
const okFile = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name) || f.type.startsWith('image/');
const today = () => new Date().toISOString().slice(0, 10);
const blank = () => ({ label: '', amount: '', category: 'materials', date: today() });
const errText = (e: any, fb: string) => e?.response?.data?.detail || fb;
let seq = 0;

function ReceiptPill({ name, bytes, kind, onOpen, onDel, testID }: { name: string; bytes: number; kind: string; onOpen: () => void; onDel: () => void; testID: string }) {
  const phone = usePhone(); const k = KIND[kind] || KIND.img;
  return <View testID={testID} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: t.colors.border, borderRadius: 8, paddingVertical: 4, paddingLeft: 4, paddingRight: 2, backgroundColor: t.colors.surface, maxWidth: '100%' }}>
    <Pressable onPress={onOpen} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0, flexShrink: 1, minHeight: phone ? 36 : undefined }} accessibilityLabel={`Open ${name}`} testID={`${testID}-open`}>
      <View style={{ width: 24, height: 28, borderRadius: 5, backgroundColor: k[1], alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Text style={{ fontSize: 8.5, letterSpacing: 0.5, fontFamily: t.fonts.bodySemi, color: k[2] }}>{k[0]}</Text></View>
      <View style={{ minWidth: 0, flexShrink: 1 }}><Text numberOfLines={1} style={{ fontSize: 12.5, fontFamily: t.fonts.bodySemi, color: t.colors.textPrimary }}>{name}</Text><Text style={{ fontSize: 11, fontFamily: t.fonts.body, color: t.colors.textMuted }}>{size(bytes)}</Text></View>
    </Pressable>
    <XBtn icon="close" onPress={onDel} testID={`${testID}-delete`} />
  </View>;
}

export function ExpensesCard({ projectId, expenses, total, onChanged, say }: { projectId: string; expenses: any[]; total: number; onChanged: () => Promise<void> | void; say: (m: string) => void }) {
  const phone = usePhone();
  const [form, setForm] = useState(false);
  const [ex, setEx] = useState(blank);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [receipts, setReceipts] = useState<Rc[]>([]);
  const [storage, setStorage] = useState<{ provider: string; folder: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null); const forRow = useRef<string | null>(null);
  const ids = expenses.map((e) => e.id).join(',');
  const loadR = async () => { try { const r = await api.get('/attachments', { params: { project_id: projectId, receipts: 1 } }); setReceipts(r.data?.items || []); setStorage(r.data?.storage || null); } catch { /* the rows show without their receipts */ } };
  useEffect(() => { if (projectId) loadR(); }, [projectId, ids]);
  const of = (eid: string) => receipts.filter((r) => r.expense_id === eid);

  const upload = async (files: File[], expenseId: string) => {  // returns how many went in
    const bad: string[] = []; setBusy(true);
    for (const f of files) {
      const fd = new FormData(); fd.append('file', f); fd.append('project_id', projectId); fd.append('expense_id', expenseId);
      try { await api.post('/attachments', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); } catch (e: any) { bad.push(errText(e, `${f.name} could not be uploaded`)); }
    }
    setBusy(false); await loadR(); if (bad.length) say(bad.join(' · '));
    return files.length - bad.length;
  };
  const check = (fl: FileList | File[]) => {  // the same limits the server keeps: a photo or a PDF, 15 MB each
    const good: File[] = []; const bad: string[] = [];
    Array.from(fl).forEach((f) => { if (!okFile(f)) bad.push(`“${f.name}” is not a photo or PDF`); else if (f.size > MAX_FILE) bad.push(`“${f.name}” is ${size(f.size)} — the limit is 15 MB`); else good.push(f); });
    if (bad.length) say(bad.join(' · '));
    return good;
  };
  const take = async (fl: FileList | File[], rowId: string | null) => {
    const good = check(fl); if (!good.length) return;
    if (!rowId) { setPicked((p) => [...p, ...good.map((file) => ({ key: `p${seq++}`, file }))]); return; }
    const n = await upload(good, rowId); if (n) say(n === 1 ? 'Receipt added' : `${n} receipts added`);
  };
  const pick = (rowId: string | null) => { forRow.current = rowId; fileRef.current?.click(); };
  const openR = async (r: Rc) => { try { const x = await api.get(`/attachments/${r.id}/open`, { headers: { Accept: 'application/json' } }); window.open(x.data.url, '_blank', 'noopener'); } catch (e: any) { say(errText(e, 'Could not open the receipt')); } };
  const openPicked = (p: Picked) => { const u = URL.createObjectURL(p.file); window.open(u, '_blank', 'noopener'); setTimeout(() => URL.revokeObjectURL(u), 60000); };
  const delR = async (r: Rc) => { if (!window.confirm(`Delete the receipt “${r.name}”? It is removed from the job and from ${storage?.provider || 'storage'}. This cannot be undone.`)) return; try { await api.delete(`/attachments/${r.id}`); say('Receipt deleted'); } catch (e: any) { say(errText(e, 'Could not delete the receipt')); } await loadR(); };
  const delEx = async (e: any) => {
    const n = of(e.id).length;
    if (!window.confirm(`Delete this expense${e.label ? ` "${e.label}"` : ''}${n ? ` and its ${n === 1 ? 'receipt' : `${n} receipts`}` : ''}?`)) return;
    try { await api.delete(`/projects/${projectId}/expenses/${e.id}`); } catch (err: any) { say(errText(err, 'Could not delete expense')); }
    await onChanged(); await loadR();
  };
  const close = () => { setForm(false); setPicked([]); };
  const addEx = async () => {
    if (!ex.label.trim() || !(Number(ex.amount) > 0) || busy) return;
    let eid: string | undefined;
    try { const r = await api.post(`/projects/${projectId}/expenses`, { label: ex.label, amount: Number(ex.amount), category: ex.category, date: ex.date }); eid = r.data?.expense?.id; }
    catch { say('Could not add expense'); return; }
    const files = picked.map((p) => p.file); setForm(false); setEx(blank()); setPicked([]);
    if (eid && files.length) { const n = await upload(files, eid); if (n === files.length) say(n === 1 ? 'Expense added with its receipt' : `Expense added with ${n} receipts`); }
    await onChanged();
  };
  const drop = { onDragOver: (ev: any) => { ev.preventDefault(); setOver(true); }, onDragLeave: () => setOver(false), onDrop: (ev: any) => { ev.preventDefault(); setOver(false); if (ev.dataTransfer?.files?.length) take(ev.dataTransfer.files, null); } };

  return <Card testID="project-expenses-card">
    <input ref={fileRef} type="file" multiple accept={ACCEPT} hidden data-testid="receipt-file" onChange={(ev) => { if (ev.target.files?.length) take(ev.target.files, forRow.current); ev.target.value = ''; }} />
    <CardHead title="Expenses" n={expenses.length} sub="One-off costs logged against the job, with their receipts. Equipment hire has its own section above." right={<><Sum v={money(total)} /><LinkBtn icon={form ? 'chevron-up' : 'add'} label={form ? 'Close' : 'Add expense'} onPress={() => (form ? close() : setForm(true))} testID="expense-toggle" /></>} />
    {form && <View style={d.form} testID="expense-form">
      <View style={d.fr}><Field w2 label="What was it" value={ex.label} onChange={(v) => setEx({ ...ex, label: v })} placeholder="e.g. Sundries — tape, filler" testID="expense-label" /><Field label="Amount ($)" value={ex.amount} onChange={(v) => setEx({ ...ex, amount: v })} placeholder="0" kb="decimal-pad" testID="expense-amount" /></View>
      <View style={d.fr}><Select label="Category" value={ex.category} options={[['materials', 'Materials'], ['labor', 'Labour'], ['subcontractor', 'Subcontractor'], ['other', 'Other']]} onChange={(v) => setEx({ ...ex, category: v })} testID="expense-category" /><Field label="Date" value={ex.date} onChange={(v) => setEx({ ...ex, date: v })} type="date" testID="expense-date" /></View>
      <View style={{ gap: 6 }} testID="expense-receipts">
        <Text style={d.flabel}>Receipt</Text>
        <div {...drop} data-testid="expense-receipt-drop" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', outline: over ? `2px dashed ${t.colors.accent}` : '2px dashed transparent', outlineOffset: 4, borderRadius: 8 }}>
          {picked.map((p) => <ReceiptPill key={p.key} name={p.file.name} bytes={p.file.size} kind={kindOf(p.file)} onOpen={() => openPicked(p)} onDel={() => setPicked((xs) => xs.filter((x) => x.key !== p.key))} testID={`expense-picked-${p.key}`} />)}
          <Pressable onPress={() => pick(null)} disabled={busy} testID="expense-receipt-pick" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: t.colors.borderStrong, borderRadius: 8, paddingHorizontal: 12, minHeight: phone ? 44 : 38, backgroundColor: t.colors.surface, cursor: 'pointer' } as any}>
            <Ionicons name={phone ? 'camera-outline' : 'attach-outline'} size={15} color={t.colors.accent} />
            <Text style={{ fontSize: 12.5, fontFamily: t.fonts.bodySemi, color: t.colors.accent }}>{phone ? 'Take a photo or choose a file' : picked.length ? 'Add another' : 'Add a photo or PDF'}</Text>
          </Pressable>
          {!phone && !picked.length ? <Text style={{ fontSize: 12, fontFamily: t.fonts.body, color: t.colors.textMuted }}>or drop it here</Text> : null}
        </div>
      </View>
      <View style={[d.fa, phone && pd.fa]}><Btn ghost small label="Cancel" onPress={close} style={phone ? pd.btn : undefined} /><Btn small label={busy ? 'Uploading…' : 'Add'} onPress={addEx} disabled={busy} testID="expense-add" style={phone ? pd.btn : undefined} /></View>
    </View>}
    {expenses.length ? expenses.map((e) => { const rs = of(e.id); return <View key={e.id} testID={`expense-${e.id}`}>
      <RowItem title={e.label} sub={`${e.category || 'other'} · ${fmtDay(e.date || e.created_at)}${e.by ? ` · ${e.by}` : ''}`} amt={money(e.amount)}
        right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: phone ? 10 : 8 }}><LinkBtn icon="attach-outline" label={busy && forRow.current === e.id ? 'Uploading…' : 'Add receipt'} onPress={() => pick(e.id)} testID={`expense-receipt-add-${e.id}`} /><XBtn onPress={() => delEx(e)} testID={`expense-delete-${e.id}`} /></View>} testID={`expense-row-${e.id}`} />
      {rs.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: -2, paddingBottom: 10 }} testID={`expense-receipts-${e.id}`}>{rs.map((r) => <ReceiptPill key={r.id} name={r.name} bytes={r.size} kind={r.kind} onOpen={() => openR(r)} onDel={() => delR(r)} testID={`receipt-${r.id}`} />)}</View>}
    </View>; }) : <Empty text="No expenses logged yet." />}
    <Text style={[d.sub, { marginTop: 0 }]} testID="expense-foot">Receipts are photos or PDFs, 15 MB each, kept in {storage ? `${storage.provider} › ${storage.folder}` : 'the job’s Receipts folder'}. The crew don't see them.</Text>
  </Card>;
}
