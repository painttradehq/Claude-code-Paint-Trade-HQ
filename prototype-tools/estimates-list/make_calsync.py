"""Two-way calendar round + the builder's "Private" note label — writes the New files by exact edits to the app's own code.
usage: python3 make_calsync.py <frontend dir> [--final <out dir>]
  writes <frontend>/components/calendar/CalendarSettings.new.tsx and <frontend>/components/estimate/v2/Builder.new.tsx (the preview),
  and with --final the same two files under their real names in <out dir>/frontend/... (what goes to Emergent)."""
import os, sys

FE = sys.argv[1]
FINAL = sys.argv[sys.argv.index('--final') + 1] if '--final' in sys.argv else None


def edit(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:100])
    return s.replace(a, b)


# ---------------------------------------------------------------- the builder: "Private" on a note the client doesn't see; nothing on one they do
b = open(f'{FE}/components/estimate/v2/Builder.tsx').read()
b = edit(b, "{l.note_show_on_quote ? <span data-testid={`line-note-onquote-${l.id}`} style={{ fontSize: 9.5, letterSpacing: 0.8, fontFamily: FONT.bodySemi, color: C.accent, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>on the quote</span> : null}",
         "{!l.note_show_on_quote ? <span data-testid={`line-note-private-${l.id}`} title=\"Only you see this note — tick “Show the note on the quote” to put it on the quote\" style={{ fontSize: 9.5, letterSpacing: 0.8, fontFamily: FONT.bodySemi, color: C.textMuted, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>private</span> : null}")
b = edit(b, "{a.note_show_on_quote && <Tag t=\"on quote\" tone=\"accent\" />}", "{!a.note_show_on_quote && <Tag t=\"private\" testID={`area-note-private-${a.id}`} />}", 2)

# ---------------------------------------------------------------- the calendar setup panel: add to Google / Outlook
c = open(f'{FE}/components/calendar/CalendarSettings.tsx').read()
c = edit(c, "/** Round 9 · ⚙ Calendar setup", "/** Two-way calendar round (Jan 2027): a connected Google or Outlook account can also take a copy of Paint Trade HQ's calendar — `SyncBlock`.\n *  Round 9 · ⚙ Calendar setup")
c = edit(c, "/** The four Microsoft squares. */", '''/** Two-way calendar round — what Paint Trade HQ copies into the connected account, into which calendar, and where it stands.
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

/** The four Microsoft squares. */''')
c = edit(c, "<span>Calendar connections live here now (they used to sit under Settings › Integrations). Connected calendars show as dashed grey chips — read-only, nothing is written back.</span>",
         "<span>Connected calendars show here as dashed grey chips. Switch on “Add Paint Trade HQ” under Google or Outlook and your jobs, events, reminders and quote follow-ups are copied into that calendar too.</span>")
# Google: reconnect = the same sign-in, now asking to add events; Disconnect names the copies
gconnect = "async () => { setGNote(null); forgetConnectFlag('gcal'); try { const r = await api.get('/integrations/google-calendar/authorize-url'); if (r.data?.authorization_url) window.location.href = r.data.authorization_url; } catch (e: any) { say(e?.response?.data?.detail || 'Google OAuth isn’t configured'); } }"
c = edit(c, f"<Btn small testID=\"cs-google-connect\" label=\"Connect Google\" onClick={{{gconnect}}} />", "<Btn small testID=\"cs-google-connect\" label=\"Connect Google\" onClick={connectGoogle} />")
c = edit(c, "  const since = (iso?: string) =>", f"  const connectGoogle = {gconnect};\n  const connectMicrosoft = async () => {{ try {{ const r = await api.get('/integrations/outlook-calendar/authorize-url'); window.location.href = r.data.authorization_url; }} catch (e: any) {{ say(e?.response?.data?.detail || 'Microsoft sign-in isn’t configured'); }} }};\n  const since = (iso?: string) =>")
c = edit(c, "'Connect your Google account and every calendar you can see in Google shows here, read-only.'", "'Connect your Google account: every calendar you can see in Google shows here, and Paint Trade HQ can add your jobs and events to it.'")
c = edit(c, "if (!window.confirm('Disconnect Google Calendar? Its events disappear from the calendar.')) return;", "if (!window.confirm(g?.sync?.on ? 'Disconnect Google Calendar? Its events disappear from this calendar, and Paint Trade HQ’s copies are taken out of Google.' : 'Disconnect Google Calendar? Its events disappear from the calendar.')) return;")
c = edit(c, "onGoogleOff(!v); onOverlayChanged(); }} />Show Google events on the calendar</label>}",
         "onGoogleOff(!v); onOverlayChanged(); }} />Show Google events on the calendar</label>}\n            {g?.connected && <SyncBlock who=\"Google\" path=\"google-calendar\" s={g} reload={loadG} reconnect={connectGoogle} say={say} />}")
# Outlook
c = edit(c, "Your Outlook calendars show here the same way Google's do — read-only, nothing is written back.`", "Your Outlook calendars show here the same way Google's do.`")
c = edit(c, "'Sign in with your Microsoft work or personal account. Your Outlook calendars then show here, read-only, like Google and Apple.'", "'Sign in with your Microsoft work or personal account. Your Outlook calendars then show here, and Paint Trade HQ can add your jobs and events to Outlook.'")
c = edit(c, "if (!window.confirm('Disconnect Outlook? Its events stop showing here. You can reconnect any time.')) return;", "if (!window.confirm(o?.sync?.on ? 'Disconnect Outlook? Its events stop showing here, and Paint Trade HQ’s copies are taken out of Outlook. You can reconnect any time.' : 'Disconnect Outlook? Its events stop showing here. You can reconnect any time.')) return;")
c = edit(c, "<Btn small testID=\"cs-outlook-connect\" label=\"Connect Microsoft\" onClick={async () => { try { const r = await api.get('/integrations/outlook-calendar/authorize-url'); window.location.href = r.data.authorization_url; } catch (e: any) { say(e?.response?.data?.detail || 'Microsoft sign-in isn’t configured'); } }} />",
         "<Btn small testID=\"cs-outlook-connect\" label=\"Connect Microsoft\" onClick={connectMicrosoft} />")
c = edit(c, "onOverlayChanged(); }} />Show Outlook events on the calendar</label>}",
         "onOverlayChanged(); }} />Show Outlook events on the calendar</label>}\n            {o?.connected && <SyncBlock who=\"Outlook\" path=\"outlook-calendar\" s={o} reload={loadO} reconnect={connectMicrosoft} say={say} />}")
# the phone link: not both
c = edit(c, "Anyone with the link can read it — reset it if it leaks.\">", "Anyone with the link can read it — reset it if it leaks.\">\n            {(g?.sync?.on || o?.sync?.on) && <div data-testid=\"cs-feed-twice\" style={{ fontSize: 12, color: C.textSecondary }}>You're already adding Paint Trade HQ to {g?.sync?.on && o?.sync?.on ? 'Google and Outlook' : g?.sync?.on ? 'Google' : 'Outlook'}. If you also subscribed to this link there, remove that subscription, or everything shows twice.</div>}")

outs = {'components/calendar/CalendarSettings': c, 'components/estimate/v2/Builder': b}
for rel, txt in outs.items():
    open(f'{FE}/{rel}.new.tsx', 'w').write(txt)
    if FINAL:
        os.makedirs(os.path.dirname(f'{FINAL}/frontend/{rel}.tsx'), exist_ok=True)
        open(f'{FINAL}/frontend/{rel}.tsx', 'w').write(txt)
print('ok')
