/** Round 8 · CRM home — Clients view (tiles · tabs · table · drawer · New client · Merge). */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import api from '../../../utils/api';
import { AMBER, Avatar, Btn, C, Dialog, Drawer, Empty, FONT, Field, I, Input, KINDS, KIND_LABEL, Menu, Pill, S, SOURCES, SOURCE_LABEL, Sec, Search, Select, Tab, ago, daysUntil, errMsg, fmtLong } from './kit';
import { AddressField, singleLine, toLocation } from '../../shared/AddressField';
import { Composer } from './Composer';
import { Contact, ContactsBlock, ContactsFormSection } from './Contacts';
import { ClientFilesCard } from '../../files/AttachmentHomes';

import { fmtDate, money } from '../../../utils/format';
import { PH, usePhone } from '../../phone/phoneKit';
type Cust = any;
const TABS = [['all', 'All'], ['lead', 'Leads'], ['quoting', 'Quoting'], ['active', 'Active jobs'], ['owes', 'Owes money'], ['past', 'Past clients'], ['archived', 'Archived']];
const inTab = (c: Cust, tab: string) => { const s = c.stats || {}; if (tab === 'archived') return !!c.archived; if (c.archived) return false; if (tab === 'all') return true; if (tab === 'attention') return (s.flags || []).length > 0; if (tab === 'owes') return s.owed > 0; return s.segment === tab; };
const matches = (c: Cust, q: string) => { if (!q) return true; const hay = [c.name, c.company, c.email, c.phone, c.address, c.suburb, ...(c.tags || []), ...((c.stats?.chips || []).map((x: any) => x.text))].filter(Boolean).join(' ').toLowerCase(); return hay.includes(q.toLowerCase()) || !!viaContact(c, q); };
// Round 45 — a hit on one of the client's contacts returns the client; the row says "via {name}" (same rule as GET /customers?q=)
const viaContact = (c: any, q: string) => { const k = q.trim().toLowerCase(); if (!k) return null; return ((c.contacts || []) as any[]).find((x) => [x.name, x.email, x.phone].filter(Boolean).some((v: string) => v.toLowerCase().includes(k))) || null; };
const touchIcon = (k?: string) => ({ email: 'envelope', sms: 'comment-sms', call: 'phone', note: 'note-sticky', quote: 'file-lines', invoice: 'file-invoice-dollar', payment: 'dollar-sign', email_sent: 'envelope' } as any)[k || ''] || 'clock';
const nextIcon = (k?: string) => ({ followup: 'reply', reminder: 'bell', automation: 'bolt' } as any)[k || ''] || 'calendar';

export function ClientsView({ initialTab = 'all', initialQ = '', summary, onCounts, say, openId, onOpened }: { initialTab?: string; initialQ?: string; summary: any; onCounts: (n: number) => void; say: (m: string) => void; openId?: string | null; onOpened?: () => void }) {
  const router = useRouter(); const phone = usePhone();  // Round 6 — the phone layout
  const [rows, setRows] = useState<Cust[]>([]); const [loading, setLoading] = useState(true); const [tab, setTab] = useState(initialTab); const [q, setQ] = useState(initialQ); const [sort, setSort] = useState('touch'); const [shown, setShown] = useState(15);
  const [sel, setSel] = useState<Cust | null>(null); const [form, setForm] = useState<Cust | null | 'new'>(null); const [merge, setMerge] = useState<Cust | null>(null);
  const load = async () => { setLoading(true); try { const r = await api.get('/customers?with=stats&include_archived=1'); const list = (Array.isArray(r.data) ? r.data : r.data.items || []); setRows(list); onCounts(list.filter((c: Cust) => !c.archived).length); if (sel) setSel(list.find((c: Cust) => c.id === sel.id) || null); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (openId && rows.length) { const c = rows.find((x) => x.id === openId); if (c) { open(c); onOpened?.(); } } }, [openId, rows.length]);
  const filtered = useMemo(() => rows.filter((c) => matches(c, q)), [rows, q]);
  const list = useMemo(() => { const l = filtered.filter((c) => inTab(c, tab)); const s = (c: Cust) => c.stats || {}; l.sort((a, b) => sort === 'name' ? (a.name || '').localeCompare(b.name || '') : sort === 'owed' ? (s(b).owed || 0) - (s(a).owed || 0) : sort === 'lifetime' ? (s(b).lifetime || 0) - (s(a).lifetime || 0) : sort === 'next' ? (new Date(s(a).next_action?.at || '2999').getTime() - new Date(s(b).next_action?.at || '2999').getTime()) : (new Date(s(b).last_touch?.at || b.created_at || 0).getTime() - new Date(s(a).last_touch?.at || a.created_at || 0).getTime())); return l; }, [filtered, tab, sort]);
  const count = (t: string) => filtered.filter((c) => inTab(c, t)).length;
  const exportCsv = () => { const head = ['Name', 'Company', 'Relationship', 'Mobile', 'Email', 'Address', 'Tags', 'Segment', 'Lifetime', 'Owed', 'Open quotes']; const lines = list.map((c) => [c.name, c.company, KIND_LABEL[c.kind] || c.kind, c.phone, c.email, c.address, (c.tags || []).join('|'), c.stats?.segment, c.stats?.lifetime, c.stats?.owed, c.stats?.open_quotes].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')); const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent([head.join(','), ...lines].join('\n')); a.download = `clients-${tab}.csv`; a.click(); };
  const open = (c: Cust) => router.push({ pathname: '/admin/customer-detail', params: { id: c.id } } as any);
  return (
    <div data-testid="crm-view-clients" style={{ display: 'flex', flexDirection: 'column', gap: phone ? 0 : 22 }}>
      {phone ? <div data-testid="clients-toolbar">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Tab testID="tab-attention" attention label="Needs attention" n={count('attention')} active={tab === 'attention'} onClick={() => setTab('attention')} />
          <Select testID="clients-status-select" value={TABS.some(([k]) => k === tab) ? tab : ''} onChange={(k) => { if (k) { setTab(k); setShown(15); } }} style={{ flex: 1, minWidth: 0, height: 40 }} opts={[...(TABS.some(([k]) => k === tab) ? [] : [{ k: '', l: 'All statuses' }]), ...TABS.map(([k, l]) => ({ k, l: `${l} · ${count(k)}` }))]} />
        </div>
        <div style={{ marginTop: 18 }}><Search testID="customers-search-input" value={q} onChange={(v) => { setQ(v); setShown(15); }} placeholder="Search name, phone, email, address, tags, quote or invoice #" width="100%" h={44} /></div>
        <div style={{ ...PH.fgrid, marginTop: 12 }}><Select testID="customers-sort" value={sort} onChange={setSort} style={PH.sel} opts={[{ k: 'touch', l: 'Sort: Last touch' }, { k: 'name', l: 'Sort: Name' }, { k: 'owed', l: 'Sort: Owed' }, { k: 'lifetime', l: 'Sort: Lifetime' }, { k: 'next', l: 'Sort: Next action' }]} /></div>
      </div> : (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }} data-testid="clients-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          <Tab testID="tab-attention" attention label="Needs attention" n={count('attention')} active={tab === 'attention'} onClick={() => setTab('attention')} />
          <span style={{ width: 1, height: 20, background: C.border, margin: '0 6px' }} />
          {TABS.map(([k, l]) => <Tab key={k} testID={`tab-${k}`} label={l} n={count(k)} active={tab === k} onClick={() => { setTab(k); setShown(15); }} />)}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Select testID="customers-sort" value={sort} onChange={setSort} style={{ width: 'auto', padding: '7px 10px', fontSize: 13 }} opts={[{ k: 'touch', l: 'Sort: Last touch' }, { k: 'name', l: 'Sort: Name' }, { k: 'owed', l: 'Sort: Owed' }, { k: 'lifetime', l: 'Sort: Lifetime' }, { k: 'next', l: 'Sort: Next action' }]} />
          <Search testID="customers-search-input" value={q} onChange={(v) => { setQ(v); setShown(15); }} placeholder="Search name, phone, email, address, tags, quote or invoice #" width={300} />
        </div>
      </div>
      )}
      <div style={{ ...S.card, overflow: 'hidden', ...(phone ? { marginTop: 12 } : {}) }} data-testid="customers-table">
        <div style={{ display: phone ? 'none' : 'grid', gridTemplateColumns: 'minmax(220px,2.2fr) minmax(150px,1.4fr) minmax(130px,1.3fr) minmax(130px,1.3fr) minmax(170px,1.8fr) 92px 92px 36px', gap: 10, padding: '12px 14px', borderBottom: `1px solid ${C.border}`, background: C.sunken, ...S.label, fontSize: 10.5 }}>
          <span>Client</span><span>Contact</span><span>Last touch</span><span>Next action</span><span>Open items</span><span style={{ textAlign: 'right' }}>Lifetime</span><span style={{ textAlign: 'right' }}>Owed</span><span />
        </div>
        {loading ? <div style={{ padding: 30, color: C.textMuted, fontSize: 13 }}>Loading clients…</div> : list.length === 0 ? <Empty testID="customers-empty" icon="users" title={tab === 'attention' ? 'Nothing needs attention' : 'No clients here'} sub={q ? 'Try a different search' : tab === 'all' ? 'Add your first client with + New client' : undefined} /> :
          list.slice(0, shown).map((c) => phone ? <ClientRowPhone key={c.id} c={c} q={q} onClick={() => open(c)} onOpen={() => open(c)} /> : <ClientRow key={c.id} c={c} q={q} onClick={() => open(c)} onOpen={() => open(c)} />)}
        {list.length > shown ? <div style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `1px solid ${C.border}` }}><span style={{ fontSize: 12.5, color: C.textMuted }}>Showing {shown} of {list.length}</span><Btn kind="ghost" small testID="customers-more" label={`Show ${Math.min(15, list.length - shown)} more`} onClick={() => setShown(shown + 15)} /></div> : list.length ? <div style={{ padding: '8px 14px', fontSize: 12.5, color: C.textMuted, borderTop: `1px solid ${C.border}` }}>Showing {list.length} of {list.length}</div> : null}
        {tab === 'archived' && <div data-testid="clients-archived-footer" style={{ padding: '10px 14px', borderTop: `1px solid ${C.border}`, fontSize: 12.5, color: C.textMuted }}>Also in the <a data-testid="clients-archive-link" onClick={() => router.push('/admin/archive?tab=client' as any)} style={{ color: C.accent, fontFamily: FONT.bodySemi, cursor: 'pointer' }}>Archive</a>.</div>}
      </div>
      <div style={{ display: 'none' }}><button data-testid="customers-export-btn" onClick={exportCsv} /><button data-testid="customers-add-btn" onClick={() => setForm('new')} /></div>
      {form ? <ClientForm c={form === 'new' ? null : form} onClose={() => setForm(null)} say={say} onSaved={async (row, created) => { setForm(null); await load(); if (created) open(row); }} /> : null}
      {merge ? <MergeDialog keep={merge} onClose={() => setMerge(null)} say={say} onDone={async () => { setMerge(null); setSel(null); await load(); }} /> : null}
      <ExposeActions onExport={exportCsv} onNew={() => setForm('new')} />
    </div>
  );
}
// page-top buttons live in CrmHome; they call these via window events so the view owns its state
function ExposeActions({ onExport, onNew }: { onExport: () => void; onNew: () => void }) { useEffect(() => { const a = () => onNew(); const b = () => onExport(); window.addEventListener('crm:new-client', a); window.addEventListener('crm:export', b); return () => { window.removeEventListener('crm:new-client', a); window.removeEventListener('crm:export', b); }; }, [onExport, onNew]); return null; }

function ClientRow({ c, onClick, onOpen, q = '' }: { c: Cust; onClick: () => void; onOpen: () => void; q?: string }) {
  const s = c.stats || {}; const worst = s.worst; const na = s.next_action; const nd = na ? daysUntil(na.at) : null; const naTone = nd === null ? undefined : nd < 0 ? C.danger : nd === 0 ? AMBER : undefined;
  const [menu, setMenu] = useState(false);
  return (
    <div data-testid={`customer-row-${c.id}`} className="crm-row" onClick={onClick} style={{ display: 'grid', gridTemplateColumns: 'minmax(220px,2.2fr) minmax(150px,1.4fr) minmax(130px,1.3fr) minmax(130px,1.3fr) minmax(170px,1.8fr) 92px 92px 36px', gap: 10, padding: '15px 14px', borderBottom: `1px solid ${C.border}`, cursor: 'pointer', alignItems: 'center', borderLeft: `3px solid ${worst === 'red' ? C.danger : worst === 'amber' ? AMBER : 'transparent'}`, fontSize: 13 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', minWidth: 0 }}><Avatar name={c.name} tone={worst} /><div style={{ minWidth: 0 }}><div style={{ display: 'flex', gap: 6, alignItems: 'center', minWidth: 0 }}><span style={{ fontFamily: FONT.bodySemi, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span><Pill t={KIND_LABEL[c.kind] || 'Owner'} /></div>{q && viaContact(c, q) ? <div data-testid={`client-via-${c.id}`} style={{ fontSize: 11.5, color: C.textMuted, whiteSpace: 'nowrap' }}>via {viaContact(c, q).name}</div> : null}<div style={{ fontSize: 12, color: C.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{[c.company, ...(c.tags || [])].filter(Boolean).join(' · ') || c.suburb || ''}</div></div></div>
      <div style={{ minWidth: 0, fontSize: 12.5 }}>{c.phone || c.email ? <>{c.phone ? <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}><I n={(c.preferred || c.preferred_contact_method) === 'sms' ? 'comment-sms' : 'phone'} size={11} color={C.textMuted} />{c.phone}</div> : null}{c.email ? <div style={{ color: C.textSecondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.email}</div> : null}</> : <span style={{ color: AMBER, fontFamily: FONT.bodyMed }} data-testid={`customer-missing-contact-${c.id}`}><I n="triangle-exclamation" size={11} color={AMBER} /> No contact details</span>}</div>
      <div style={{ minWidth: 0, fontSize: 12.5 }}>{s.last_touch ? <><div style={{ display: 'flex', gap: 5, alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}><I n={touchIcon(s.last_touch.kind)} size={11} color={C.textMuted} />{s.last_touch.text}</div><div style={{ color: C.textMuted }}>{ago(s.last_touch.at)}{s.last_touch.dir === 'in' ? ' · from client' : ''}</div></> : <span style={{ color: C.textMuted }}>—</span>}</div>
      <div style={{ minWidth: 0, fontSize: 12.5 }}>{na ? <><div style={{ display: 'flex', gap: 5, alignItems: 'center', color: naTone || C.text, fontFamily: naTone ? FONT.bodySemi : FONT.body, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><I n={nextIcon(na.kind)} size={11} color={naTone || C.textMuted} />{na.text}</div><div style={{ color: naTone || C.textMuted }}>{nd! < 0 ? `${-nd!}d late` : nd === 0 ? 'today' : fmtDate(na.at)}{na.automated ? ' · automated' : ''}</div></> : <span style={{ color: C.textMuted }}>—</span>}</div>
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{(s.chips || []).slice(0, 4).map((ch: any, i: number) => <Pill key={i} t={ch.text} tone={ch.tone === 'red' ? 'red' : ch.tone === 'amber' ? 'amber' : ch.tone === 'green' ? 'green' : ch.tone === 'muted' ? 'muted' : 'accent'} />)}</div>{(s.flags || []).slice(0, 2).map((f: any, i: number) => <div key={i} style={{ fontSize: 11.5, color: f.tone === 'red' ? C.danger : AMBER, fontFamily: FONT.bodyMed, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.text}</div>)}</div>
      <div style={{ ...S.mono, textAlign: 'right', fontSize: 13 }}>{money(s.lifetime)}</div>
      <div style={{ ...S.mono, textAlign: 'right', fontSize: 13, color: s.owed > 0 ? (s.overdue ? C.danger : C.text) : C.textMuted, fontWeight: s.overdue ? 700 : 400 }}>{s.owed > 0 ? money(s.owed) : '—'}</div>
      <div />
    </div>
  );
}

/** Round 6 — the client row at phone size: name · Owed; next action (or last touch); open-item pills. */
function ClientRowPhone({ c, onClick, onOpen, q = '' }: { c: Cust; onClick: () => void; onOpen: () => void; q?: string }) {
  const s = c.stats || {}; const worst = s.worst; const na = s.next_action; const nd = na ? daysUntil(na.at) : null; const naTone = nd === null ? undefined : nd < 0 ? C.danger : nd === 0 ? AMBER : undefined;
  const [menu, setMenu] = useState(false); const via = q ? viaContact(c, q) : null;
  return (
    <div data-testid={`customer-row-${c.id}`} className="crm-row" onClick={onClick} style={{ ...PH.row, padding: '16px 6px 16px 14px', borderTop: 0, borderBottom: `1px solid ${C.border}`, background: undefined, boxShadow: worst === 'red' ? `inset 3px 0 0 ${C.danger}` : worst === 'amber' ? `inset 3px 0 0 ${AMBER}` : undefined }}>
      <Avatar name={c.name} size={30} tone={worst} />
      <div style={PH.rb}>
        <div style={PH.l1}><span style={{ flex: 1, minWidth: 0, display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ ...PH.nm, flex: '0 1 auto' }}>{c.name}</span><Pill t={KIND_LABEL[c.kind] || 'Owner'} /></span><span style={{ ...S.mono, flex: 'none', fontSize: 14, color: s.owed > 0 ? (s.overdue ? C.danger : C.text) : C.textMuted, fontWeight: s.owed > 0 ? 700 : 500 }}>{s.owed > 0 ? money(s.owed) : '—'}</span></div>
        {via ? <div data-testid={`client-via-${c.id}`} style={{ fontSize: 11.5, color: C.textMuted }}>via {via.name}</div> : null}
        {na ? <div style={PH.l2}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, minWidth: 0, color: naTone || C.text, fontFamily: naTone ? FONT.bodySemi : FONT.body }}><I n={nextIcon(na.kind)} size={11} color={naTone || C.textMuted} />{na.text}</span><span style={{ color: naTone || C.textMuted }}>· {nd! < 0 ? `${-nd!}d late` : nd === 0 ? 'today' : fmtDate(na.at)}{na.automated ? ' · automated' : ''}</span></div>
          : s.last_touch ? <div style={PH.l2}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, minWidth: 0 }}><I n={touchIcon(s.last_touch.kind)} size={11} color={C.textMuted} />{s.last_touch.text}</span><span style={{ color: C.textMuted }}>· {ago(s.last_touch.at)}{s.last_touch.dir === 'in' ? ' · from client' : ''}</span></div> : null}
        {(s.chips || []).length ? <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{(s.chips || []).slice(0, 4).map((ch: any, i: number) => <Pill key={i} t={ch.text} tone={ch.tone === 'red' ? 'red' : ch.tone === 'amber' ? 'amber' : ch.tone === 'green' ? 'green' : ch.tone === 'muted' ? 'muted' : 'accent'} />)}</div> : null}
      </div>
    </div>
  );
}

export function ClientDrawer({ c, onClose, onOpen, onEdit, onMerge, reload, say }: { c: Cust; onClose: () => void; onOpen: () => void; onEdit: () => void; onMerge: () => void; reload: () => Promise<void>; say: (m: string) => void }) {
  const router = useRouter(); const s = c.stats || {}; const [menu, setMenu] = useState(false); const [compose, setCompose] = useState<'email' | 'sms' | null>(null); const [tl, setTl] = useState<any[]>([]); const [recs, setRecs] = useState<any>(null);
  useEffect(() => { api.get(`/customers/${c.id}/timeline`).then((r) => setTl(r.data.rows.filter((x: any) => !x.upcoming).slice(0, 5))).catch(() => {}); api.get(`/customers/${c.id}`).then((r) => setRecs(r.data)).catch(() => {}); }, [c.id]);
  const hasRecords = (recs?.estimates?.length || 0) + (recs?.invoices?.length || 0) + (recs?.projects?.length || 0) > 0 || (s.chips || []).length > 0 || s.jobs > 0 || s.accepted_count > 0 || s.invoiced > 0;
  const archive = async () => { await api.patch(`/customers/${c.id}`, { archived: true }); say(`${c.name} archived`); await reload(); onClose(); };
  const restore = async () => { await api.post(`/customers/${c.id}/restore`); say(`${c.name} restored`); await reload(); onClose(); };
  const del = async () => { if (!window.confirm(`Delete ${c.name} forever? This can't be undone.`)) return; try { await api.delete(`/customers/${c.id}/hard`); say('Client deleted'); await reload(); onClose(); } catch (e) { say(errMsg(e)); } };
  const recRows = [...(recs?.estimates || []).map((e: any) => ({ k: 'q', id: e.id, n: e.estimate_number, st: e.status, amt: e.total ?? e.totalPrice, go: () => router.push(`/admin/estimate/${e.id}` as any) })), ...(recs?.invoices || []).map((i: any) => ({ k: 'i', id: i.id, n: i.invoice_number, st: i.status, amt: i.total, go: () => router.push(`/admin/invoice/${i.id}` as any) })), ...(recs?.projects || []).map((p: any) => ({ k: 'j', id: p.id, n: p.name || 'Job', st: p.status, amt: null, go: () => router.push({ pathname: '/admin/project/[id]', params: { id: p.id } } as any) }))];
  return (
    <Drawer testID="customer-drawer" onClose={onClose} header={<div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Avatar name={c.name} size={44} tone={s.worst} /><div style={{ minWidth: 0 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontFamily: FONT.display, fontSize: 19 }}>{c.name}</span><Pill t={KIND_LABEL[c.kind] || 'Owner'} /></div><div style={{ fontSize: 12.5, color: C.textSecondary }}>{[c.company, c.suburb || c.city, c.created_at ? `client since ${fmtDate(c.created_at)}` : null].filter(Boolean).join(' · ')}</div></div></div>}
      footer={<>
        <div style={{ position: 'relative' }}><Btn kind="ghost" testID="drawer-menu" label={<I n="ellipsis" />} onClick={() => setMenu(true)} />{menu ? <Menu testID="drawer-menu-list" onClose={() => setMenu(false)} right={undefined} items={[{ label: 'Edit details', onClick: onEdit, testID: 'drawer-edit' }, { label: 'Merge duplicates…', onClick: onMerge, testID: 'drawer-merge' }, ...(c.archived ? [] : [{ label: 'Archive', onClick: archive, danger: true, testID: 'drawer-archive' }])]} /> : null}</div>
        {c.archived ? <><Btn kind="ghost" testID="drawer-restore" label="Restore" onClick={restore} icon="rotate-left" /><Btn kind="danger" testID="drawer-delete" label="Delete forever" disabled={hasRecords} onClick={del} /></> : null}
        <div style={{ flex: 1 }} /><Btn testID="drawer-open-client" label="Open client" onClick={onOpen} icon="arrow-up-right-from-square" />
      </>}>
      {c.archived ? <div data-testid="drawer-archived-banner" style={{ background: C.sunken, borderRadius: 9, padding: '9px 12px', fontSize: 12.5, color: C.textSecondary }}>Archived {fmtDate(c.archived_at)}. {hasRecords ? 'Has quotes, invoices or jobs — can be restored but not deleted.' : 'No records — can be deleted forever.'}</div> : null}
      {(s.flags || []).length ? <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>{s.flags.map((f: any, i: number) => <div key={i} style={{ fontSize: 12.5, color: f.tone === 'red' ? C.danger : AMBER, fontFamily: FONT.bodyMed, display: 'flex', gap: 6, alignItems: 'center' }}><I n={f.tone === 'red' ? 'circle-exclamation' : 'triangle-exclamation'} size={12} />{f.text}</div>)}</div> : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {[['call', 'Call', 'phone', () => { if (c.phone) window.location.href = `tel:${c.phone}`; else say('No mobile on file'); }], ['sms', 'SMS', 'comment-sms', () => setCompose('sms')], ['email', 'Email', 'envelope', () => setCompose('email')], ['quote', 'New quote', 'plus', () => router.push(`/admin/estimate/new?prefill_customer_id=${c.id}` as any)]].map(([k, l, ic, fn]: any) => <button key={k} data-testid={`drawer-${k}`} onClick={fn} style={{ ...S.card, padding: '12px 6px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', background: k === 'quote' ? C.accent : '#fff', color: k === 'quote' ? '#fff' : C.text, borderColor: k === 'quote' ? C.accent : C.border, fontFamily: FONT.bodySemi, fontSize: 12.5 }}><I n={ic} size={16} color={k === 'quote' ? '#fff' : C.accent} />{l}</button>)}
      </div>
      {compose ? <div style={{ ...S.card, padding: 14 }}><Composer compact customer={c} channels={[compose, 'note']} initial={compose} say={say} onDone={() => { setCompose(null); reload(); }} /></div> : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>{[['Lifetime', money(s.lifetime), undefined], ['Owed', s.owed > 0 ? money(s.owed) : '—', s.overdue ? C.danger : undefined], ['Open quotes', s.open_quotes > 0 ? money(s.open_quotes) : '—', undefined]].map(([l, v, col]: any) => <div key={l} style={{ background: C.sunken, borderRadius: 10, padding: '10px 12px' }}><div style={S.label}>{l}</div><div style={{ ...S.mono, fontSize: 17, fontWeight: 700, color: col || C.text }}>{v}</div></div>)}</div>
      <Sec title="Contact" action={<button data-testid="drawer-edit-contact" onClick={onEdit} style={{ ...S.link, border: 0, background: 'transparent', fontSize: 12.5 }}>Edit</button>}>
        {[['Mobile', c.phone, 'phone'], ['Email', c.email, 'envelope'], ['Address', c.address, 'location-dot'], ['Company', c.company, 'building']].filter(([, v]) => v).map(([l, v, ic]: any) => <div key={l} style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'flex-start' }}><span style={{ width: 80, color: C.textMuted, flexShrink: 0 }}>{l}</span><span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><I n={ic} size={11} color={C.textMuted} />{v}</span></div>)}
        {!c.phone && !c.email ? <div data-testid="customer-missing-contact" style={{ background: '#FBF3E4', borderRadius: 8, padding: '8px 10px', fontSize: 12.5, color: '#6B3F0A' }}>No way to reach them — <button onClick={onEdit} style={{ ...S.link, border: 0, background: 'transparent', fontSize: 12.5 }}>Add a mobile or email</button></div> : null}
        <ContactsBlock compact client={c} say={say} onChanged={() => { reload(); }} />
      </Sec>
      <Sec title="Records" testID="drawer-records">{recRows.length ? recRows.map((r) => <div key={r.k + r.id} onClick={r.go} data-testid={`drawer-record-${r.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, cursor: 'pointer', padding: '6px 0', borderBottom: `1px solid ${C.border}` }}><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><I n={r.k === 'q' ? 'file-lines' : r.k === 'i' ? 'file-invoice-dollar' : 'briefcase'} size={12} color={C.textMuted} /><span style={{ ...S.mono, fontSize: 12.5, color: C.accent }}>{r.n}</span><Pill t={String(r.st || '').replace('_', ' ')} tone={['overdue', 'declined'].includes(r.st) ? 'red' : ['accepted', 'paid', 'done'].includes(r.st) ? 'green' : ['sent', 'viewed', 'in_progress', 'partial'].includes(r.st) ? 'accent' : 'muted'} /></span>{r.amt !== null && r.amt !== undefined ? <span style={{ ...S.mono, fontSize: 12.5 }}>{money(r.amt)}</span> : null}</div>) : <span style={{ fontSize: 12.5, color: C.textMuted }}>No quotes, invoices or jobs yet.</span>}</Sec>
      <ClientFilesCard compact customerId={c.id} say={say} />
      <Sec title="Latest activity" testID="drawer-activity">{tl.length ? tl.map((r) => <div key={r.id} style={{ fontSize: 12.5, display: 'flex', gap: 8, padding: '5px 0', borderBottom: `1px solid ${C.border}` }}><span style={{ color: C.textMuted, width: 78, flexShrink: 0 }}>{ago(r.at)}</span><span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}{r.unread ? <Pill t="unread" tone="red" style={{ marginLeft: 6 }} /> : null}</span></div>) : <span style={{ fontSize: 12.5, color: C.textMuted }}>No activity yet.</span>}</Sec>
    </Drawer>
  );
}

export function ClientForm({ c, onClose, onSaved, say, initialName }: { c: Cust | null; onClose: () => void; onSaved: (row: Cust, created: boolean) => void; say: (m: string) => void; initialName?: string }) {
  const router = useRouter();
  const [f, setF] = useState<any>({ name: c?.name || initialName || '', phone: c?.phone || '', email: c?.email || '', address: c?.address || '', location: c?.location || null, kind: c?.kind || 'owner', source: c?.source || 'manual', preferred: c?.preferred || c?.preferred_contact_method || 'phone', company: c?.company || '', tags: (c?.tags || []).join(', '), notes: c?.notes || '' });
  const [more, setMore] = useState(!!(c?.company || c?.notes || (c?.tags || []).length)); const [contacts, setContacts] = useState<Contact[]>((c?.contacts || []).map((x: any) => ({ ...x }))); const narrow = typeof window !== 'undefined' && window.innerWidth <= 1100; const [dupes, setDupes] = useState<any[]>([]); const [busy, setBusy] = useState(false); const timer = useRef<any>(null);
  const set = (k: string, v: any) => setF((p: any) => ({ ...p, [k]: v }));
  useEffect(() => { clearTimeout(timer.current); if (!f.name && !f.phone && !f.email) { setDupes([]); return; } timer.current = setTimeout(async () => { try { const r = await api.get('/customers/duplicates', { params: { name: f.name, phone: f.phone, email: f.email, exclude: c?.id } }); setDupes(r.data || []); } catch { setDupes([]); } }, 350); return () => clearTimeout(timer.current); }, [f.name, f.phone, f.email]);
  const save = async () => {
    if (!f.name.trim()) { say('Name is required'); return; } setBusy(true);
    const body = { ...f, tags: f.tags.split(',').map((x: string) => x.trim()).filter(Boolean), preferred_contact_method: f.preferred, contacts: contacts.filter((x) => (x.name || '').trim()) };
    try { const r = c ? await api.patch(`/customers/${c.id}`, body) : await api.post('/customers', body); const row = r.data; if (!c && row.auto_reply?.sent) say(`${row.name} added · rule 1 sent the new-lead reply`); else say(c ? 'Details saved' : `${row.name} added`); onSaved(row, !c); }
    catch (e) { say(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <Dialog testID="customer-form" title={c ? 'Edit client' : 'New client'} sub={c ? undefined : 'Basics first — you can add more later'} onClose={onClose} width={narrow ? 820 : 640} footer={<><Btn kind="ghost" testID="customer-form-close" label="Cancel" onClick={onClose} /><Btn testID="customer-save-btn" label={c ? 'Save changes' : 'Create client'} onClick={save} disabled={busy} /></>}>
      <Field label="Full name"><Input testID="customer-name-input" value={f.name} onChange={(v) => set('name', v)} placeholder="e.g. Sarah Thorne" /></Field>
      <div style={{ display: 'flex', gap: 10 }}><Field label="Mobile"><Input testID="customer-phone-input" value={f.phone} onChange={(v) => set('phone', v)} placeholder="04xx xxx xxx" /></Field><Field label="Email"><Input testID="customer-email-input" value={f.email} onChange={(v) => set('email', v)} placeholder="name@example.com" /></Field></div>
      {dupes.length ? <div data-testid="customer-dupe-warning" style={{ background: '#FBF3E4', border: '1px solid #F1D9B8', borderRadius: 9, padding: '9px 12px', fontSize: 12.5, color: '#6B3F0A', display: 'flex', flexDirection: 'column', gap: 4 }}><b>Looks like a duplicate</b>{dupes.slice(0, 3).map((d) => <div key={d.id}>{d.name}{d.phone ? ` · ${d.phone}` : ''}{d.email ? ` · ${d.email}` : ''} matches by {d.match} — <a data-testid={`customer-dupe-open-${d.id}`} className="crm-link" style={{ ...S.link, color: '#6B3F0A' }} onClick={() => { onClose(); router.push({ pathname: '/admin/customer-detail', params: { id: d.id } } as any); }}>open them instead</a></div>)}</div> : null}
      <Field label="Address"><AddressField testID="customer-address-input" value={f.address} style={S.inp} location={f.location} onChange={(v) => setF((b: any) => ({ ...b, address: v, location: null }))} onPick={(p) => setF((b: any) => ({ ...b, address: singleLine(p), location: toLocation(p) }))} /></Field>
      <Field label="Relationship"><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{KINDS.map((k) => <button key={k} data-testid={`customer-kind-${k}`} onClick={() => set('kind', k)} style={{ ...S.inp, width: 'auto', cursor: 'pointer', borderRadius: 999, padding: '6px 12px', fontSize: 12.5, background: f.kind === k ? C.accentBg : '#fff', borderColor: f.kind === k ? C.accent : C.border, color: f.kind === k ? C.accent : C.text, fontFamily: FONT.bodyMed }}>{KIND_LABEL[k]}</button>)}</div></Field>
      <div style={{ display: 'flex', gap: 10 }}>
        <Field label="Source"><div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{SOURCES.map((k) => <button key={k} data-testid={`customer-source-${k}`} onClick={() => set('source', k)} style={{ ...S.inp, width: 'auto', cursor: 'pointer', borderRadius: 999, padding: '5px 10px', fontSize: 12, background: f.source === k ? C.accentBg : '#fff', borderColor: f.source === k ? C.accent : C.border, color: f.source === k ? C.accent : C.text }}>{SOURCE_LABEL[k]}</button>)}</div></Field>
        <Field label="Preferred contact" style={{ maxWidth: 170 }}><Select testID="customer-preferred" value={f.preferred} onChange={(v) => set('preferred', v)} opts={[{ k: 'phone', l: 'Phone' }, { k: 'sms', l: 'SMS' }, { k: 'email', l: 'Email' }]} /></Field>
      </div>
      <ContactsFormSection clientName={f.name} rows={contacts} onChange={setContacts} narrow={narrow} />
      <button data-testid="customer-more-details" onClick={() => setMore(!more)} style={{ ...S.link, border: 0, background: 'transparent', textAlign: 'left', fontSize: 13, padding: 0 }}><I n={more ? 'chevron-up' : 'chevron-down'} size={11} /> More details</button>
      {more ? <>
        <div style={{ display: 'flex', gap: 10 }}><Field label="Company / strata / agency"><Input testID="customer-company-input" value={f.company} onChange={(v) => set('company', v)} /></Field><Field label="Tags" hint="Comma separated"><Input testID="customer-tags-input" value={f.tags} onChange={(v) => set('tags', v)} placeholder="repeat, heritage, strata" /></Field></div>
        <Field label="Notes"><Input area testID="customer-notes-input" value={f.notes} onChange={(v) => set('notes', v)} /></Field>
      </> : null}
    </Dialog>
  );
}

export function MergeDialog({ keep, onClose, onDone, say }: { keep: Cust; onClose: () => void; onDone: () => void; say: (m: string) => void }) {
  const [cands, setCands] = useState<any[]>([]); const [pick, setPick] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [q, setQ] = useState(''); const [all, setAll] = useState<any[]>([]);
  useEffect(() => { api.get(`/customers/${keep.id}/merge-candidates`).then((r) => setCands(r.data || [])); api.get('/customers').then((r) => setAll((Array.isArray(r.data) ? r.data : []).filter((c: any) => c.id !== keep.id))); }, [keep.id]);
  const extra = q ? all.filter((c) => (c.name || '').toLowerCase().includes(q.toLowerCase()) && !cands.some((x) => x.id === c.id)).slice(0, 5) : [];
  const go = async () => { if (!pick) return; setBusy(true); try { const r = await api.post(`/customers/${keep.id}/merge`, { merge_id: pick }); const m = r.data.moved || {}; say(`Merged · ${Object.entries(m).filter(([, v]: any) => v > 0).map(([k, v]) => `${v} ${k}`).join(', ') || 'no records to move'}`); onDone(); } catch (e) { say(errMsg(e)); } finally { setBusy(false); } };
  const row = (d: any) => <label key={d.id} data-testid={`merge-pick-${d.id}`} onClick={() => setPick(d.id)} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 12px', border: `1px solid ${pick === d.id ? C.accent : C.border}`, borderRadius: 10, cursor: 'pointer', background: pick === d.id ? C.accentBg : '#fff' }}><input type="radio" checked={pick === d.id} readOnly /><Avatar name={d.name} size={30} /><div style={{ flex: 1, minWidth: 0, fontSize: 13 }}><div style={{ fontFamily: FONT.bodySemi }}>{d.name}{d.archived ? <Pill t="archived" style={{ marginLeft: 6 }} /> : null}</div><div style={{ color: C.textSecondary, fontSize: 12 }}>{[d.phone, d.email, d.suburb].filter(Boolean).join(' · ') || 'no contact details'}</div></div>{d.rank ? <Pill t={d.rank === 'likely' ? 'Likely match' : 'Possible'} tone={d.rank === 'likely' ? 'amber' : 'muted'} /> : null}</label>;
  return (
    <Dialog testID="merge-modal" title="Merge duplicates" sub={`Everything moves onto ${keep.name}; the duplicate is deleted.`} onClose={onClose} width={560} footer={<><Btn kind="ghost" label="Cancel" onClick={onClose} /><Btn testID="merge-confirm" label="Merge into this client" onClick={go} disabled={!pick || busy} /></>}>
      {cands.length ? cands.map(row) : <div style={{ fontSize: 13, color: C.textMuted }}>No likely duplicates by surname, mobile, email or suburb.</div>}
      <Field label="Or search another client"><Input testID="merge-search" value={q} onChange={setQ} placeholder="Type a name…" /></Field>
      {extra.map(row)}
      <div style={{ fontSize: 12, color: C.textMuted }}>Re-points quotes, invoices, jobs, messages, calls, notes, reminders, leads and scheduled automations; fills empty contact fields; unions tags and notes.</div>
    </Dialog>
  );
}
