// Two-way calendar + the builder's "Private" note label — the app's own Calendar setup panel and quote builder at GitHub main,
// Today and New (make_calsync.py writes the New copies by exact edits). Sample data; nothing is sent anywhere.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CalendarSettings } from '@pthq/components/calendar/CalendarSettings';
import { CalendarSettings as CalendarSettingsNew } from '@pthq/components/calendar/CalendarSettings.new';
import BuilderToday from '@pthq/components/estimate/v2/Builder';
import BuilderNew from '@pthq/components/estimate/v2/Builder.new';
import { t } from '@pthq/theme/tokens';
import { SAMPLE_EST } from './stubs/variation-sample';

// a draft copy of the sample quote with notes: one line note ticked for the quote, one not, and a private room note
const EST: any = JSON.parse(JSON.stringify(SAMPLE_EST));
EST.status = 'draft'; delete EST.variation_block; delete EST.accepted_at; delete EST.signer_name; EST.events = [];
EST.lines[0] = { ...EST.lines[0], notes: 'Ground floor, about 48 m². All floors fully covered until the final clean-up.', note_show_on_quote: true };
EST.lines[1] = { ...EST.lines[1], notes: 'Check the cornice crack near the window before we start.', note_show_on_quote: false };
EST.areas[0] = { ...EST.areas[0], notes: 'Client away 10–14 Jan — keys in the lockbox.', note_show_on_quote: false };

const ago = (m: number) => new Date(Date.now() - m * 60000).toISOString();
const G: any = { connected: true, email: 'you@example.com', connected_at: '2026-11-20T00:00:00Z', overlay_enabled: true, can_write: true,
  sync: { on: true, calendar_id: 'main', items: { events: true, jobs: true, reminders: true, followups: true }, last_sync_at: ago(2), error: null },
  calendars: [{ id: 'main', name: 'you@example.com', primary: true }, { id: 'c-family', name: 'Family' }, { id: 'c-work', name: 'Work jobs' }] };
const O: any = { configured: true, connected: true, email: 'you@outlook.example', connected_at: '2026-12-02T00:00:00Z', overlay_enabled: true, can_write: false, sync: { on: false } };
(globalThis as any).__get = (url: string) => {
  if (url === '/estimates/est-sample') return JSON.parse(JSON.stringify(EST));
  if (url === '/integrations/google-calendar/status') return JSON.parse(JSON.stringify(G));
  if (url === '/integrations/outlook-calendar/status') return JSON.parse(JSON.stringify(O));
  if (url === '/integrations/apple-calendar/status') return { connected: false };
  if (url === '/billing/overview') return { state: 'owner', plan: 'pro' };
  if (url === '/billing/plans') return { feature_plan: {} };
  return undefined;
};
let sayFn: (m: string) => void = () => {};
(globalThis as any).__post = (url: string, body: any) => {
  const who = url.includes('google') ? G : url.includes('outlook') ? O : null;
  if (who && url.endsWith('/sync')) { who.sync = { ...who.sync, ...body, last_sync_at: body.on === false ? null : ago(0) }; return who.sync; }
  if (url.endsWith('/overlay-toggle')) return { ok: true };
  if (url.endsWith('/disconnect')) { sayFn('Preview: disconnects'); return { ok: true }; }
  return undefined;
};
const SETTINGS: any = { timezone: 'Australia/Melbourne', time_format: '12', feed_token: 'sample-link-token', zones: ['Australia/Melbourne', 'Australia/Sydney', 'Australia/Brisbane', 'Australia/Perth'] };

const WHAT = {
  cal: {
    neu: 'New: under Google, "Add Paint Trade HQ to my Google calendar" — into your main calendar (you can pick another), with Events, Jobs, Reminders and Quote follow-ups. Outlook here is connected read-only, so it shows "Reconnect Microsoft" — the one-time step that lets the app add to it.',
    today: 'Today: Google and Outlook are read-only — their events show in the app, and nothing goes back.',
  },
  note: {
    neu: 'New: a note the client sees has no label. A note only you see says PRIVATE — the first line’s note is on the quote; the second line’s note and the room note are private.',
    today: 'Today: a note on the quote says ON THE QUOTE, and a private note has no label.',
  },
};
const chip = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'Arial, sans-serif' });
const sep = <span style={{ width: 1, alignSelf: 'stretch', background: '#4A463F', margin: '2px 4px', flexShrink: 0 }} />;

function App() {
  const [pg, setPg] = useState<'cal' | 'note'>('cal');
  const [v, setV] = useState<'new' | 'today'>('new');
  const [open, setOpen] = useState(true);
  const [settings, setSettings] = useState(SETTINGS);
  const [toast, setToast] = useState<string | null>(null); const timer = React.useRef<any>(null);
  const say = (m: string) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 2600); }; sayFn = say;
  (globalThis as any).__pthqPath = pg === 'note' ? '/admin/estimate/est-sample' : '/admin/calendar';
  const Panel = v === 'new' ? CalendarSettingsNew : CalendarSettings;
  return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '10px 16px', fontFamily: 'Arial, sans-serif', flexShrink: 0, position: 'relative', zIndex: 100000 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><div style={{ fontFamily: t.fonts.display, fontSize: 16 }}>Two-way calendar and note label — preview</div><div style={{ fontSize: 12, color: '#B9B4A8' }}>The app's own code · sample data</div></div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto', alignItems: 'center' }}>
        <button type="button" data-testid="pg-cal" style={chip(pg === 'cal')} onClick={() => { setPg('cal'); setOpen(true); }}>Calendar setup</button>
        <button type="button" data-testid="pg-note" style={chip(pg === 'note')} onClick={() => setPg('note')}>Quote builder notes</button>
        {sep}
        <button type="button" data-testid="v-new" style={chip(v === 'new')} onClick={() => { setV('new'); setOpen(true); }}>New</button>
        <button type="button" data-testid="v-today" style={chip(v === 'today')} onClick={() => { setV('today'); setOpen(true); }}>Today</button>
      </div>
      <div data-testid="what" style={{ fontSize: 12, color: '#B9B4A8', marginTop: 6 }}>{v === 'new' ? WHAT[pg].neu : WHAT[pg].today}</div>
    </div>
    <div data-testid="page-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: t.colors.bg }}>
      {pg === 'note'
        ? (v === 'new' ? <BuilderNew key="bn" id="est-sample" /> : <BuilderToday key="bt" id="est-sample" />)
        : <div style={{ padding: 24, fontFamily: 'Arial, sans-serif', color: '#6B655C', fontSize: 13 }}>The calendar page sits behind this panel. {!open && <button type="button" data-testid="reopen" onClick={() => setOpen(true)} style={{ ...chip(true), border: '1px solid #ccc' }}>Open Calendar setup</button>}</div>}
    </div>
    {pg === 'cal' && open && <Panel key={v} settings={settings} onSettings={setSettings} googleOff={false} onGoogleOff={() => {}} onClose={() => setOpen(false)} say={say} onOverlayChanged={() => {}} />}
    {toast !== null && <div data-testid="toast" style={{ position: 'fixed', left: '50%', bottom: 18, transform: 'translateX(-50%)', background: '#1E1C1A', color: '#fff', borderRadius: 999, padding: '9px 16px', fontSize: 13, fontFamily: 'Arial, sans-serif', zIndex: 200000, maxWidth: 'calc(100vw - 32px)', textAlign: 'center' }}>{toast}</div>}
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
