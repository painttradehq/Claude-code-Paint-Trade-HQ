/** Two-way calendar round (Jan 2027): a connected Google or Outlook account can also take a copy of Paint Trade HQ's calendar — `SyncBlock`.
 *  Round 9 · ⚙ Calendar setup — Connected calendars (Google · Apple · Outlook · phone ICS link) · Time zone · Time format. Saves on change. Round 29: lives on the shared right-side SetupPanel. Round 54 (A23): Outlook / Microsoft 365 row. */
import React, { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';
import { C, FONT } from './categories';
import { Btn, Toggle, Input, Seg } from '../crm/v2/kit';
import { SetupPanel } from '../shared/SetupPanel';
import { inp } from './CalRail';
import { readConnectFlag, forgetConnectFlag, connectReason, ReasonLine } from '../settings/connectReason';

const ZONE_LABEL: Record<string, string> = { 'Australia/Melbourne': 'Melbourne (AEST/AEDT)', 'Australia/Sydney': 'Sydney (AEST/AEDT)', 'Australia/Brisbane': 'Brisbane (AEST, no daylight saving)', 'Australia/Hobart': 'Hobart (AEST/AEDT)', 'Australia/Adelaide': 'Adelaide (ACST/ACDT)', 'Australia/Darwin': 'Darwin (ACST)', 'Australia/Perth': 'Perth (AWST)', 'Pacific/Auckland': 'Auckland (NZST/NZDT)' };
export const zoneCity = (z: string) => (ZONE_LABEL[z] || z).split(' (')[0];
export type CalSettings = { timezone: string; time_format: '12' | '24'; feed_token: string; zones?: string[] };

const Sec = ({ icon, t, children }: { icon: any; t: string; children: React.ReactNode }) => <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 11, letterSpacing: .7, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi }}><Ionicons name={icon} size={12} color={C.textMuted} />{t}</div>{children}</div>;
const PILL_LABEL = { on: 'CONNECTED', off: 'NOT CONNECTED', na: 'NOT SET UP' } as const;
const Row = ({ mark, title, pill, sub, right, children, testID }: { mark: React.ReactNode; title: string; pill?: 'on' | 'off' | 'na'; sub: string; right?: React.ReactNode; children?: React.ReactNode; testID: string }) => (
  <div data-testid={testID} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: C.sunken, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{mark}</div>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ display: 'flex', gap: 8, alignItems: 'center', fontFamily: FONT.bodySemi, fontSize: 13.5, color: C.text }}>{title}{pill && <span style={{ fontSize: 10, letterSpacing: .5, padding: '2px 7px', borderRadius: 999, fontFamily: FONT.bodySemi, background: pill === 'on' ? '#E7F5EC' : C.sunken, color: pill === 'on' ? '#1E7A43' : C.textMuted }}>{PILL_LABEL[pill]}</span>}</div><div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '18px', marginTop: 2 }}>{sub}</div></div>
      {right}
    </div>
    {children}
  </div>
);

/** Two-way calendar round — what Paint Trade HQ copies into the connected account, into which calendar, and where it stands.
 *  Status carries `can_write`, `sync: {on, calendar_id, items, last_sync_at, error}` and `calendars` (the ones it may write to); POST …/sync saves. */
const ITEMS: [string, string, string][] = [['events', 'Events', 'both ways — change or delete in either place'], ['jobs', 'Jobs', 'start to finish · moved only here'], ['reminders', 'Reminders', 'changed only here'], ['followups', 'Quote follow-ups', 'changed only here']];
const agoText = (iso?: string | null) => { if (!iso) return ''; const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }); };
function SyncBlock({ who, path, s, reload, reconnect, say }: { who: 'Google' | 'Outlook'; path: string; s: any; reload: () => Promise<any> | void; reconnect: () => void; say: (m: string) => void }) {
  const k = who.toLowerCase(); const sync = s.sync || {}; const cals: any[] = s.calendars || [];
  const items: Record<string, boolean> = { events: true, jobs: true, reminders: true, followups: true, ...(sync.items || {}) };
  const save = async (patch: any, toast?: string) => { try { await api.post(`/integrations/${path}/sync`, patch); await reload(); if (toast) say(toast); } catch (e: any) { say(e?.response?.data?.detail || 'Could not save'); } };
  return <div data-testid={`cs-${k}-sync`} style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
    {!s.can_write ? <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '18px', flex: '1 1 240px' }}>Paint Trade HQ can only read your {who} calendar. Reconnect once and it adds your jobs, events, reminders and quote follow-ups to it, and keeps them up to date.</div>
      <Btn small testID={`cs-${k}-reconnect`} label={who === 'Google' ? 'Reconnect Google' : 'Reconnect Microsoft'} onClick={reconnect} />
    </div> : <>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: C.text }}><Toggle testID={`cs-${k}-sync-on`} on={!!sync.on} onChange={(v) => save({ on: v }, v ? `Adding Paint Trade HQ to ${who}` : `Stopped — Paint Trade HQ's copies are taken out of ${who}`)} />Add Paint Trade HQ to my {who} calendar</label>
      {sync.on && <>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><span style={{ fontSize: 12.5, color: C.textSecondary, width: 96 }}>Write into</span>
          <select data-testid={`cs-${k}-calendar`} value={sync.calendar_id || (cals.find((x) => x.primary) || {}).id || ''} onChange={(e) => save({ calendar_id: e.target.value }, 'Calendar changed — the copies move across')} style={{ ...inp, padding: '8px 10px', flex: '1 1 200px', minWidth: 0 }}>{cals.map((x) => <option key={x.id} value={x.id}>{x.primary ? `Main calendar · ${x.name}` : x.name}</option>)}</select></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>{ITEMS.map(([key, l, h]) => <label key={key} style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 13, color: C.text, cursor: 'pointer', flexWrap: 'wrap' }}><input type="checkbox" data-testid={`cs-${k}-item-${key}`} checked={!!items[key]} onChange={(e) => save({ items: { ...items, [key]: e.target.checked } })} style={{ margin: 0, alignSelf: 'center' }} />{l}<span style={{ color: C.textMuted, fontSize: 12 }}>{h}</span></label>)}</div>
        <div style={{ fontSize: 12, color: C.textMuted }}>Events you add in {who} itself keep showing here as grey chips, as they do now.</div>
        <div data-testid={`cs-${k}-sync-status`} style={{ fontSize: 12, color: sync.error ? C.danger : C.textMuted }}>{sync.error ? sync.error : sync.last_sync_at ? `Up to date · last copied ${agoText(sync.last_sync_at)}` : 'Copying your calendar across…'}</div>
      </>}
    </>}
  </div>;
}

/** The four Microsoft squares. */
const MsMark = () => <span style={{ display: 'grid', gridTemplateColumns: '8px 8px', gap: 2 }}>{['#F25022', '#7FBA00', '#00A4EF', '#FFB900'].map((c) => <i key={c} style={{ width: 8, height: 8, background: c, display: 'block' }} />)}</span>;

export function CalendarSettings({ settings, onSettings, googleOff, onGoogleOff, onClose, say, onOverlayChanged }: { settings: CalSettings; onSettings: (s: CalSettings) => void; googleOff: boolean; onGoogleOff: (off: boolean) => void; onClose: () => void; say: (m: string) => void; onOverlayChanged: () => void }) {
  const [g, setG] = useState<any>(null); const [gNote, setGNote] = useState<string | null>(null); const [ap, setAp] = useState<any>(null); const [o, setO] = useState<any>(null); const [form, setForm] = useState<{ id: string; pw: string; err: string } | null>(null); const [busy, setBusy] = useState(false); const [now, setNow] = useState('');
  const loadG = () => api.get('/integrations/google-calendar/status').then((r) => setG(r.data)).catch(() => setG({}));
  const loadA = () => api.get('/integrations/apple-calendar/status').then((r) => setAp(r.data)).catch(() => setAp({}));
  const loadO = () => api.get('/integrations/outlook-calendar/status').then((r) => setO(r.data)).catch(() => setO({}));
  useEffect(() => { loadG(); loadA(); loadO(); const f = readConnectFlag('gcal'); if (f) { if (f.flag === 'connected') { if (f.fresh) say('Google Calendar connected'); } else setGNote(connectReason('Google', f)); } }, []); // Esc / scrim / × are the shell's
  useEffect(() => { const tick = () => setNow(new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: settings.timezone }).toLowerCase().replace(' ', ' ')); tick(); const id = setInterval(tick, 15000); return () => clearInterval(id); }, [settings.timezone]);
  const put = async (patch: Partial<CalSettings>, toast?: string) => { try { const r = await api.put('/calendar/settings', patch); onSettings(r.data); if (toast) say(toast); } catch { say('Could not save'); } };
  const feedUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/api/calendar/feed.ics?token=${settings.feed_token}`;
  const connectApple = async () => {
    if (!form) return; const id = form.id.trim(), pw = form.pw.trim();
    if (!id.includes('@')) { setForm({ ...form, err: 'Enter the email address you use as your Apple ID' }); return; }
    if (!/^[a-z]{4}-[a-z]{4}-[a-z]{4}-[a-z]{4}$/i.test(pw)) { setForm({ ...form, err: 'App-specific passwords are 16 letters in four groups (xxxx-xxxx-xxxx-xxxx)' }); return; }
    setBusy(true); try { await api.post('/integrations/apple-calendar/connect', { apple_id: id, app_password: pw }); setForm(null); await loadA(); say(`Connected as ${id}`); onOverlayChanged(); } catch (e: any) { setForm({ ...form, err: e?.response?.data?.detail || 'Could not connect' }); } finally { setBusy(false); }
  };
  const connectGoogle = async () => { setGNote(null); forgetConnectFlag('gcal'); try { const r = await api.get('/integrations/google-calendar/authorize-url'); if (r.data?.authorization_url) window.location.href = r.data.authorization_url; } catch (e: any) { say(e?.response?.data?.detail || 'Google OAuth isn’t configured'); } };
  const connectMicrosoft = async () => { try { const r = await api.get('/integrations/outlook-calendar/authorize-url'); window.location.href = r.data.authorization_url; } catch (e: any) { say(e?.response?.data?.detail || 'Microsoft sign-in isn’t configured'); } };
  const since = (iso?: string) => iso ? new Date(iso).toLocaleDateString('en-AU', { month: 'short', year: 'numeric' }) : '';
  return (
    <SetupPanel prefix="calendar-settings" panelTestId="calendar-settings" title="Calendar setup" sub="Only for this page. Connected calendars, time zone and how times are shown. Changes save as you go." tabs={[]} notes={{ main: 'Changes save as you go — PUT /calendar/settings' }} initialTab="main" previewDoc="estimate" previewTab="" showSave={() => false} footerClose={{ testId: 'calendar-settings-done', label: 'Done', primary: true }} onClose={onClose} say={say}>
      {() => <div style={{ display: 'flex', flexDirection: 'column', gap: 22, paddingTop: 14 }}>
        <Sec icon="link-outline" t="Connected calendars">
          <div style={{ background: C.sunken, borderRadius: 10, padding: '9px 12px', fontSize: 12.5, color: C.textSecondary, display: 'flex', gap: 8 }}><Ionicons name="information-circle-outline" size={14} color={C.textSecondary} /><span>Connected calendars show here as dashed grey chips. Switch on “Add Paint Trade HQ” under Google or Outlook and your jobs, events, reminders and quote follow-ups are copied into that calendar too.</span></div>
          <Row testID="cs-google" mark={<span style={{ fontFamily: FONT.display, fontWeight: 700, color: '#4285F4', fontSize: 16 }}>G</span>} title="Google Calendar" pill={g?.connected ? 'on' : 'off'}
            sub={g?.connected ? `Connected as ${g.email || 'your Google account'}${g.connected_at ? ` since ${since(g.connected_at)}` : ''}. Every calendar you can see in Google shows here.` : 'Connect your Google account: every calendar you can see in Google shows here, and Paint Trade HQ can add your jobs and events to it.'}
            right={g?.connected ? <Btn kind="ghost" small testID="cs-google-disconnect" label="Disconnect" onClick={async () => { if (!window.confirm(g?.sync?.on ? 'Disconnect Google Calendar? Its events disappear from this calendar, and Paint Trade HQ’s copies are taken out of Google.' : 'Disconnect Google Calendar? Its events disappear from the calendar.')) return; await api.post('/integrations/google-calendar/disconnect'); await loadG(); onOverlayChanged(); say('Google Calendar disconnected'); }} />
              : <Btn small testID="cs-google-connect" label="Connect Google" onClick={connectGoogle} />}>
            {!g?.connected && (gNote || g?.last_error?.message) && <ReasonLine testID="gcal-connect-reason" color={C.danger} text={gNote || g.last_error.message} />}
            {g?.connected && <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: C.text }}><Toggle testID="cs-google-show" on={!!g.overlay_enabled && !googleOff} onChange={async (v) => { await api.post('/integrations/google-calendar/overlay-toggle', { enabled: v }); setG({ ...g, overlay_enabled: v }); onGoogleOff(!v); onOverlayChanged(); }} />Show Google events on the calendar</label>}
            {g?.connected && <SyncBlock who="Google" path="google-calendar" s={g} reload={loadG} reconnect={connectGoogle} say={say} />}
          </Row>
          <Row testID="cs-apple" mark={<Ionicons name="logo-apple" size={18} color={C.text} />} title="Apple Calendar (iCloud)" pill={ap?.connected ? 'on' : 'off'}
            sub={ap?.connected ? `Connected as ${ap.apple_id}. Your iCloud calendars show here the same way Google's do.` : 'Sign in with your Apple ID and an app-specific password. Your iCloud calendars then show here, read-only, like Google.'}
            right={ap?.connected ? <Btn kind="ghost" small testID="cs-apple-disconnect" label="Disconnect" onClick={async () => { if (!window.confirm('Disconnect Apple Calendar?')) return; await api.post('/integrations/apple-calendar/disconnect'); await loadA(); onOverlayChanged(); say('Apple Calendar disconnected'); }} />
              : !form ? <Btn small testID="cs-apple-connect" label="Connect Apple" onClick={() => setForm({ id: '', pw: '', err: '' })} /> : null}>
            {ap?.connected && <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: C.text }}><Toggle testID="cs-apple-show" on={!!ap.overlay_enabled} onChange={async (v) => { await api.post('/integrations/apple-calendar/overlay-toggle', { enabled: v }); setAp({ ...ap, overlay_enabled: v }); onOverlayChanged(); }} />Show Apple events</label>}
            {form && <div style={{ display: 'flex', flexDirection: 'column', gap: 8, background: C.sunken, borderRadius: 10, padding: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}><Input testID="cs-apple-id" value={form.id} onChange={(v) => setForm({ ...form, id: v, err: '' })} placeholder="Apple ID (email)" /><Input testID="cs-apple-password" value={form.pw} onChange={(v) => setForm({ ...form, pw: v, err: '' })} placeholder="App-specific password xxxx-xxxx-xxxx-xxxx" /></div>
              <div style={{ fontSize: 12, color: C.textMuted }}>Create one at appleid.apple.com → Sign-In and Security → App-Specific Passwords. Your Apple ID password is never stored.</div>
              {form.err && <div data-testid="cs-apple-error" style={{ fontSize: 12.5, color: '#C6382E', fontFamily: FONT.bodyMed }}>{form.err}</div>}
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}><Btn kind="ghost" small label="Cancel" onClick={() => setForm(null)} /><Btn small testID="cs-apple-save" label={busy ? 'Connecting…' : 'Connect'} disabled={busy} onClick={connectApple} /></div>
            </div>}
          </Row>
          <Row testID="cs-outlook" mark={<MsMark />} title="Outlook / Microsoft 365" pill={o?.configured === false ? 'na' : o?.connected ? 'on' : 'off'}
            sub={o?.configured === false ? 'Not set up on this server yet — the Microsoft app registration is still to come. Once it is in, Connect Microsoft appears here.'
              : o?.connected ? `Connected as ${o.email || 'your Microsoft account'}${o.connected_at ? ` since ${since(o.connected_at)}` : ''}. Your Outlook calendars show here the same way Google's do.`
              : 'Sign in with your Microsoft work or personal account. Your Outlook calendars then show here, and Paint Trade HQ can add your jobs and events to Outlook.'}
            right={o?.configured === false ? null : o?.connected ? <Btn kind="ghost" small testID="cs-outlook-disconnect" label="Disconnect" onClick={async () => { if (!window.confirm(o?.sync?.on ? 'Disconnect Outlook? Its events stop showing here, and Paint Trade HQ’s copies are taken out of Outlook. You can reconnect any time.' : 'Disconnect Outlook? Its events stop showing here. You can reconnect any time.')) return; await api.post('/integrations/outlook-calendar/disconnect'); await loadO(); onOverlayChanged(); say('Outlook disconnected'); }} />
              : <Btn small testID="cs-outlook-connect" label="Connect Microsoft" onClick={connectMicrosoft} />}>
            {o?.connected && <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: C.text }}><Toggle testID="cs-outlook-show" on={!!o.overlay_enabled} onChange={async (v) => { await api.post('/integrations/outlook-calendar/overlay-toggle', { enabled: v }); setO({ ...o, overlay_enabled: v }); onOverlayChanged(); }} />Show Outlook events on the calendar</label>}
            {o?.connected && <SyncBlock who="Outlook" path="outlook-calendar" s={o} reload={loadO} reconnect={connectMicrosoft} say={say} />}
          </Row>
          <Row testID="cs-feed" mark={<Ionicons name="calendar-outline" size={17} color={C.text} />} title="Your phone's calendar" sub="Subscribe to this link in Apple Calendar, Google Calendar or Outlook and your jobs, site visits and money due appear there too (one-way, updates every few hours). Anyone with the link can read it — reset it if it leaks.">
            {(g?.sync?.on || o?.sync?.on) && <div data-testid="cs-feed-twice" style={{ fontSize: 12, color: C.textSecondary }}>You're already adding Paint Trade HQ to {g?.sync?.on && o?.sync?.on ? 'Google and Outlook' : g?.sync?.on ? 'Google' : 'Outlook'}. If you also subscribed to this link there, remove that subscription, or everything shows twice.</div>}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input data-testid="cs-feed-url" readOnly value={feedUrl} onFocus={(e) => e.currentTarget.select()} style={{ ...inp, flex: 1, fontFamily: FONT.mono, fontSize: 11.5, color: C.textSecondary }} />
              <Btn kind="ghost" small testID="cs-feed-copy" label="Copy" icon="copy" onClick={async () => { try { await navigator.clipboard.writeText(feedUrl); say('Link copied'); } catch { say('Select the link and copy it'); } }} />
              <Btn kind="ghost" small testID="cs-feed-reset" label="Reset link" onClick={async () => { if (!window.confirm('Reset the link? Anyone subscribed to the old link stops getting updates.')) return; const r = await api.post('/calendar/feed/reset'); onSettings({ ...settings, feed_token: r.data.feed_token }); say('New link issued — re-subscribe on your phone'); }} />
            </div>
          </Row>
        </Sec>
        <Sec icon="globe-outline" t="Time zone">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 250px', gap: 16, alignItems: 'start' }}>
            <div><div style={{ fontFamily: FONT.bodySemi, fontSize: 13.5, color: C.text }}>Business time zone</div><div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '18px', marginTop: 3 }}>Every time on the calendar, in reminders and in crew texts uses this zone. It does not follow the device, so a phone in Perth still sees the job in Melbourne time.</div><div data-testid="cs-timezone-now" style={{ fontSize: 12.5, color: C.text, marginTop: 8 }}>Right now it is <b style={{ fontFamily: FONT.mono }}>{now}</b> in {zoneCity(settings.timezone)}.</div></div>
            <select data-testid="cs-timezone" value={settings.timezone} onChange={(e) => put({ timezone: e.target.value }, `Time zone set to ${zoneCity(e.target.value)}`)} style={{ ...inp, padding: '9px 10px' }}>{(settings.zones || Object.keys(ZONE_LABEL)).map((z) => <option key={z} value={z}>{ZONE_LABEL[z] || z}</option>)}</select>
          </div>
        </Sec>
        <Sec icon="time-outline" t="Time format">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
            <div><div style={{ fontFamily: FONT.bodySemi, fontSize: 13.5, color: C.text }}>Show times as</div><div style={{ fontSize: 12.5, color: C.textSecondary }}>Applies to the week and day grids, chips, the Needs attention list and the drawer.</div></div>
            <Seg testID="cs-time-format" value={settings.time_format} onChange={(k) => put({ time_format: k as '12' | '24' }, k === '24' ? 'Times now show as 14:30' : 'Times now show as 2:30pm')} opts={[{ k: '12', l: '12-hour · 2:30pm' }, { k: '24', l: '24-hour · 14:30' }]} />
          </div>
        </Sec>
      </div>}
    </SetupPanel>
  );
}
