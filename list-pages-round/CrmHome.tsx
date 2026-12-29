/** Round 8 · CRM home — page-top · view switcher · Clients | Leads | Inbox. `main > * = page-top | vseg | view ×3`. */
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../../../utils/api';
import { Btn, C, FONT, I, S, Style, Toast, btn, useToast } from './kit';
import { ClientsView } from './ClientsView';
import { LeadsView } from './LeadsView';
import { InboxView } from './InboxView';
import { PH, PhoneCss, PhoneHead, usePhone } from '../../phone/phoneKit';

export default function CrmHome() {
  const p = useLocalSearchParams<{ view?: string; tab?: string; q?: string; mode?: string; open?: string; thread?: string; reply?: string }>();
  const router = useRouter(); const { msg, say } = useToast(); const phone = usePhone();  // Round 6 — the phone layout
  const view = (p.view === 'leads' || p.view === 'inbox') ? p.view : 'clients';
  useEffect(() => { if (p.view === 'automations') router.replace('/admin/crm/setup?from=clients#s_auto' as any); }, [p.view]); // Round 39 §1.9 (B10/B68)
  const [summary, setSummary] = useState<any>(null); const [counts, setCounts] = useState({ clients: 0, leads: 0, unread: 0 }); const [openId, setOpenId] = useState<string | null>(p.open || null);
  const refresh = () => api.get('/crm/summary').then((r) => { setSummary(r.data); setCounts((c) => ({ ...c, unread: r.data.unread || 0 })); }).catch(() => {});
  useEffect(() => { refresh(); }, [view]);
  const go = (v: string) => router.replace(`/admin/crm?view=${v}` as any);
  const fire = (ev: string) => window.dispatchEvent(new Event(ev));
  return (
    <><Style />
    <main data-testid="crm-hub" style={{ ...S.page, display: 'flex', flexDirection: 'column', gap: 24, flex: 1, minHeight: 0, overflowY: 'auto', ...(phone ? { padding: PH.page.padding, gap: 20 } : {}) }}>
      {phone ? <><PhoneCss /><PhoneHead testID="crm-page-top" title="CRM" primary={<Btn testID="crm-new-client-btn" label="New client" icon="plus" style={{ height: 40, borderRadius: 10, boxSizing: 'border-box', flexShrink: 0 }} onClick={() => { if (view !== 'clients') router.replace('/admin/crm' as any); setTimeout(() => fire('crm:new-client'), view === 'clients' ? 0 : 400); }} />} sub={<span data-testid="crm-page-sub">{summary ? `${summary.clients} client${summary.clients === 1 ? '' : 's'} · ${summary.new_leads} new lead${summary.new_leads === 1 ? '' : 's'} · ${summary.unread} unread` : 'Clients, leads and every conversation in one place'}</span>} acts={<><button data-testid="crm-settings" aria-label="Messages setup" title="Messages setup" onClick={() => router.push(`/admin/crm/setup?from=${view}` as any)} style={{ ...btn('ghost'), width: 40, height: 40, padding: 0, justifyContent: 'center', color: C.accent, borderRadius: 10, boxSizing: 'border-box' }}><I n="gear" size={18} color={C.accent} /></button>{view === 'clients' ? <Btn kind="ghost" testID="crm-export-btn" label="CSV" icon="download" style={{ height: 40, borderRadius: 10, boxSizing: 'border-box' }} onClick={() => fire('crm:export')} /> : null}</>} /></> : (
      <div style={{ ...S.pageTop, marginBottom: 0 }} data-testid="crm-page-top">
        <div><h1 style={S.h1}>CRM</h1><div style={S.sub} data-testid="crm-page-sub">{summary ? `${summary.clients} client${summary.clients === 1 ? '' : 's'} · ${summary.new_leads} new lead${summary.new_leads === 1 ? '' : 's'} · ${summary.unread} unread` : 'Clients, leads and every conversation in one place'}</div></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button data-testid="crm-settings" aria-label="Messages setup" title="Messages setup" onClick={() => router.push(`/admin/crm/setup?from=${view}` as any)} style={{ ...btn('ghost'), width: 40, height: 40, padding: 0, justifyContent: 'center', color: C.accent }}><I n="gear" size={18} color={C.accent} /></button>
          {view === 'clients' ? <Btn kind="ghost" testID="crm-export-btn" label="CSV" icon="download" onClick={() => fire('crm:export')} /> : null}
          <Btn testID="crm-new-client-btn" label="New client" icon="plus" onClick={() => { if (view !== 'clients') router.replace('/admin/crm' as any); setTimeout(() => fire('crm:new-client'), view === 'clients' ? 0 : 400); }} />
        </div>
      </div>
      )}
      <div data-testid="crm-vseg" style={{ display: phone ? 'flex' : 'inline-flex', alignSelf: phone ? 'stretch' : 'flex-start', background: C.sunken, borderRadius: 10, padding: 3, gap: 2, ...(phone ? { flexShrink: 0 } : {}) }}>
        {[['clients', 'Clients', 'users', summary?.clients], ['leads', 'Leads', 'inbox', summary?.open_leads ?? summary?.new_leads], ['inbox', 'Inbox', 'envelope', counts.unread]].map(([k, l, ic, n]: any) => (
          <button key={k} data-testid={`crm-view-${k}-btn`} onClick={() => go(k)} style={{ padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13.5, fontFamily: FONT.bodySemi, background: view === k ? '#fff' : 'transparent', color: view === k ? C.text : C.textSecondary, boxShadow: view === k ? '0 1px 3px rgba(0,0,0,0.12)' : 'none', display: 'inline-flex', alignItems: 'center', gap: 8, ...(phone ? { flex: 1, minWidth: 0, justifyContent: 'center', height: 38, padding: 0, gap: 6, whiteSpace: 'nowrap' } : {}) }}>
            <I n={ic} size={12} color={view === k ? C.accent : C.textMuted} />{l}{n !== undefined && n !== null ? <span data-testid={`crm-badge-${k}`} style={{ ...S.mono, fontSize: 11, padding: '1px 6px', borderRadius: 999, background: k === 'inbox' && n > 0 ? C.danger : view === k ? C.accentBg : '#fff', color: k === 'inbox' && n > 0 ? '#fff' : view === k ? C.accent : C.textMuted }}>{n}</span> : null}
          </button>))}
      </div>
      {view === 'clients' ? <ClientsView key="clients" initialTab={p.tab || 'all'} initialQ={p.q || ''} summary={summary} onCounts={(n) => setCounts((c) => ({ ...c, clients: n }))} say={say} openId={openId} onOpened={() => setOpenId(null)} /> : null}
      {view === 'leads' ? <LeadsView key="leads" initialMode={p.mode || 'list'} initialTab={p.tab || (summary ? (summary.new_leads > 0 ? 'new' : 'inplay') : undefined)} onCounts={(n) => setCounts((c) => ({ ...c, leads: n }))} say={(m) => { say(m); refresh(); }} openId={p.open} /> : null}
      {view === 'inbox' ? <InboxView key="inbox" say={say} onUnread={(n) => setCounts((c) => ({ ...c, unread: n }))} openKey={p.thread} reply={p.reply === '1'} /> : null}
      <Toast msg={msg} />
    </main></>
  );
}
