#!/usr/bin/env python3
"""Round C19, part 2 (prototype) — the crew's Calendar tab, Team events folded into it, the crew's "What's new" pages.
The look is the owner's phone calendar (frontend/components/calendar/CalPhone.tsx + DesktopCalendar's phone header); the crew get
Month / Week / Day, Today and the arrows, and one button: Day off. No search, no filter, no settings, no money, no other people's days off.
Run once, after patch_c19_moves.py; every replacement is asserted."""
import io, re
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = io.open(P, encoding='utf-8').read()
def swap(a, b, count=1):
    global s
    assert s.count(a) == count, f'expected {count}, got {s.count(a)}: {a[:90]!r}'
    s = s.replace(a, b)
def cut(start, end, new=''):
    """replace from `start` up to (not including) `end`"""
    global s
    assert s.count(start) == 1, (s.count(start), start[:80])
    a = s.index(start); b = s.index(end, a + len(start)); s = s[:a] + new + s[b:]

# ---------------- CSS
swap('''.ev{padding:14px 16px;border-top:1px solid var(--border)}
.ev:first-child{border-top:0}
''', '')
s, n = re.subn(r'^\.ev-title\{[^\n]*\n', '', s, flags=re.M); assert n == 1
s, n = re.subn(r'^\.bdays\{[^\n]*\n\.bday\{[^\n]*\n', '', s, flags=re.M); assert n == 1
swap('/* ---- C10: the crew demo —', '''/* ---- C19: the crew's calendar — the owner's phone calendar (CalPhone.tsx), without his tools ---- */
.cal-add{height:40px;padding:0 16px 0 12px;border-radius:10px;background:var(--accent);color:#fff;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:7px;flex:none;margin-bottom:1px}
.cal-add:active{background:var(--accent-hover)}
.cal-add i{font-style:normal;font-size:19px;font-weight:400;line-height:1;margin-top:-2px}
.cal-title{font-family:var(--font-display);font-size:20px;line-height:26px;font-weight:600;margin:6px 4px 10px}
.cal-title span{font-family:var(--font-mono);font-size:12px;font-weight:500;color:var(--text-muted);margin-left:6px}
.cal-nav{display:flex;align-items:center;gap:8px}
.cal-nav button{height:44px;border-radius:10px;border:1px solid var(--border);background:var(--surface);font-size:13.5px;font-weight:600;padding:0 16px;display:inline-flex;align-items:center;justify-content:center}
.cal-nav button:active{background:var(--surface-sunken)}
.cal-nav button.ar{width:44px;padding:0}
.cal-nav svg{width:17px;height:17px}
#t-cal .seg{margin:10px 0 12px}
.cal-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden}
.cal-grid{padding:6px 4px 8px}
.cal-wd,.cal-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.cal-wd span{padding:6px 0;font-size:10.5px;letter-spacing:.06em;font-weight:600;color:var(--text-muted);text-align:center}
.cal-d{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:48px;padding:4px 0 5px;margin:1px;border-radius:10px;min-width:0}
.cal-d.other{opacity:.45}
.cal-d.off{background:var(--warning-bg)}
.cal-d.sel{background:var(--accent-bg)}
.cal-d.off.sel{box-shadow:inset 0 0 0 1.5px var(--accent)}
.cal-d.off.sel{background:var(--warning-bg)}
.cal-d b{width:26px;height:26px;border-radius:13px;display:inline-flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:13px;font-weight:600}
.cal-d.today b{background:var(--accent);color:#fff}
.cal-dots{display:flex;align-items:center;justify-content:center;gap:2px;height:8px}
.cal-dots i{width:5px;height:5px;border-radius:3px}
.cal-list{margin-top:12px}
.cal-band{display:flex;align-items:baseline;gap:8px;padding:8px 14px;background:var(--surface-sunken);border-bottom:1px solid var(--border);font-size:13px}
.cal-day + .cal-day .cal-band{border-top:1px solid var(--border)}
.cal-band b{font-weight:600}
.cal-band.today b{color:var(--accent)}
.cal-band span{font-family:var(--font-mono);font-size:12px;color:var(--text-muted)}
.cal-row{display:flex;align-items:stretch;gap:10px;width:100%;text-align:left;padding:10px 12px 10px 10px;border-top:1px solid var(--border);min-height:58px;min-width:0}
.cal-row.first{border-top:0}
button.cal-row:active{background:var(--surface-sunken)}
.cal-row .st{width:4px;border-radius:2px;flex:none}
.cal-row .tm{width:52px;flex:none;font-family:var(--font-mono);font-size:11.5px;line-height:20px;color:var(--text-muted)}
.cal-row .tx{flex:1;min-width:0;align-self:center}
.cal-row .tx b{display:block;font-size:14.5px;line-height:20px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cal-row .tx span{display:block;font-size:12.5px;line-height:18px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cal-none{padding:12px 14px;font-size:13.5px;color:var(--text-muted)}
.cal-dates{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.cal-in{width:100%;height:50px;border:1px solid var(--border-strong);border-radius:12px;background:var(--surface);padding:0 12px;font:inherit;font-size:16px;color:var(--text-primary);min-width:0;-webkit-appearance:none;appearance:none}
.cal-in:focus{outline:2px solid var(--accent);outline-offset:-1px;border-color:var(--accent)}
.cal-sheet-when{font-size:15px;color:var(--text-secondary);line-height:1.45}
.cal-sheet-note{font-size:15px;line-height:1.5;margin-top:10px}
.btn-outline.remove{color:var(--danger)}

/* ---- C10: the crew demo —''')
swap('''  --radius-sm:10px;''', '''  --font-mono:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  --cal-job:#2E9E5B; --cal-event:#3E86C7; --cal-bday:#C4699A; --cal-off:#B45309;   /* the owner's calendar colours; amber is the crew's own day off */
  --radius-sm:10px;''')
swap('''family=Inter:wght@400..700&display=swap''', '''family=Inter:wght@400..700&family=IBM+Plex+Mono:wght@500;600&display=swap''')

# the demo's second picture (the work, line by line) goes; three new pictures come
cut('/* 2 — the work, line by line */', '@media (prefers-reduced-motion: reduce){.dm-phone', '''/* C19 — 1: the calendar, a day tapped · 2: a day off · 3: where Jobs and Training went */
.dm-cal{background:var(--surface);border:1px solid var(--border);border-radius:9px;padding:6px 5px;margin-top:7px;display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.dm-cal div{height:15px;border-radius:4px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:3px;position:relative}
.dm-cal div::before{content:'';position:absolute;top:3px;width:7px;height:3px;border-radius:2px;background:var(--border-strong)}
.dm-cal i{width:3.5px;height:3.5px;border-radius:2px;margin:0 .5px}
.dm-cal .hit{animation:dmHit 5.2s infinite}
.dm-cal .offd{animation:dmOffd 5.2s infinite}
.dm-lrow{display:flex;align-items:center;gap:5px;padding:5px 0}
.dm-lrow + .dm-lrow{border-top:1px solid var(--border)}
.dm-lrow s{width:3px;height:16px;border-radius:2px;flex:none;text-decoration:none}
.dm-lrow .dm-bar{margin:0}
.dm-list{margin-top:7px;padding:4px 7px;animation:dmList 5.2s infinite}
.dm-top{display:flex;align-items:center;justify-content:space-between}
.dm-pill{height:16px;border-radius:5px;background:var(--accent);color:#fff;font-size:7px;font-weight:700;display:flex;align-items:center;padding:0 7px}
.dm-sheet{position:absolute;left:0;right:0;bottom:0;background:var(--surface);border-top:1px solid var(--border);border-radius:12px 12px 0 0;padding:9px 12px 12px;transform:translateY(105%);animation:dmSheet 5.2s infinite;z-index:3}
.dm-sheet .t{font-size:9px;font-weight:700;color:var(--text-primary);margin-bottom:6px}
.dm-sheet .f{display:flex;gap:6px}.dm-sheet .f div{flex:1;height:18px;border:1px solid var(--border-strong);border-radius:5px;font-size:7px;font-weight:600;color:var(--text-secondary);display:flex;align-items:center;padding-left:6px}
.dm-dim{position:absolute;inset:0;background:rgba(31,27,46,.35);opacity:0;animation:dmDim 5.2s infinite;z-index:2}
.dm-c1{left:86px;top:88px;animation:dmC1 5.2s infinite}
.dm-c2{animation:dmC2 5.2s infinite}
.dm-btn{height:20px;border-radius:6px;background:var(--accent);margin-top:9px;color:#fff;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center}
.dm-tabs{position:absolute;left:0;right:0;bottom:0;height:34px;border-top:1px solid var(--border);background:var(--surface);display:flex}
.dm-tabs div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:5.4px;font-weight:600;color:var(--text-muted)}
.dm-tabs svg{width:11px;height:11px}
.dm-tabs .ta{animation:dmTa 5.2s infinite}.dm-tabs .tb{animation:dmTb 5.2s infinite}
.dm-page{position:absolute;left:0;right:0;top:0;bottom:34px;padding:16px 13px 0 17px;background:var(--bg)}
.dm-page .h{font-family:var(--font-display);font-size:14px;font-weight:600;color:var(--text-primary);margin-bottom:8px}
.dm-page .r{display:flex;align-items:center;gap:6px;height:27px;font-size:8.5px;font-weight:600;color:var(--text-primary)}
.dm-page .r + .r{border-top:1px solid var(--border)}
.dm-page .r svg{width:12px;height:12px;color:var(--accent)}
.dm-page .r.new{background:var(--accent-bg);margin:0 -9px;padding:0 9px;border-radius:7px}
.dm-page.pb{animation:dmPb 5.2s infinite}
@keyframes dmHit{0%,24%{background:transparent;box-shadow:inset 0 0 0 1px transparent}30%,92%{background:var(--accent-bg);box-shadow:inset 0 0 0 1px var(--accent)}100%{background:transparent}}
@keyframes dmList{0%,28%{opacity:0;transform:translateY(5px)}38%,92%{opacity:1;transform:none}100%{opacity:0}}
@keyframes dmC1{0%,8%{opacity:0}14%,26%{opacity:.42}32%,100%{opacity:0}}
@keyframes dmSheet{0%,20%{transform:translateY(105%)}32%,58%{transform:none}68%,100%{transform:translateY(105%)}}
@keyframes dmDim{0%,20%{opacity:0}32%,58%{opacity:1}68%,100%{opacity:0}}
@keyframes dmOffd{0%,66%{background:transparent;box-shadow:inset 0 0 0 1px transparent}72%,96%{background:var(--warning-bg);box-shadow:inset 0 0 0 1px var(--cal-off)}100%{background:transparent}}
@keyframes dmC2{0%,4%{opacity:0;left:134px;top:12px}9%,17%{opacity:.42;left:134px;top:12px}22%{opacity:0;left:134px;top:12px}44%{opacity:0;left:76px;top:203px}49%,57%{opacity:.42;left:76px;top:203px}62%,100%{opacity:0;left:76px;top:203px}}
@keyframes dmTa{0%,46%{color:var(--accent)}52%,94%{color:var(--text-muted)}100%{color:var(--accent)}}
@keyframes dmTb{0%,46%{color:var(--text-muted)}52%,94%{color:var(--accent)}100%{color:var(--text-muted)}}
@keyframes dmPb{0%,46%{opacity:0}52%,94%{opacity:1}100%{opacity:0}}
''')
m = re.search(r'^@media \(prefers-reduced-motion: reduce\)\{\.dm-phone[^\n]*\n', s, flags=re.M); assert m
s = s[:m.start()] + '''@media (prefers-reduced-motion: reduce){.dm-phone *{animation:none !important}.dm-finger{display:none}.dm-cal .hit{background:var(--accent-bg);box-shadow:inset 0 0 0 1px var(--accent)}.dm-cal .offd{background:var(--warning-bg);box-shadow:inset 0 0 0 1px var(--cal-off)}.dm-tabs .ta{color:var(--accent)}.dm-page.pb{opacity:0}}
''' + s[m.end():]
# the edge-clock picture's own CSS goes with its page
cut('/* 1 — the edge time clock */', '/* C19 — 1: the calendar, a day tapped')
swap('''the crew demo — two short moving pictures of what changed (the edge time clock, the work line by line)''', '''the crew demo — short moving pictures of what changed (C19: the calendar, a day off, where Jobs and Training went)''')

# ---------------- HTML
cut('  <!-- ================= C6b: TEAM EVENTS (Me › Team events) ================= -->', '  <!-- ================= Follow-up G: TERMS UPDATED')
swap('''    <!-- JOBS -->
''', '''    <!-- CALENDAR (C19) -->
    <div class="pane" id="t-cal" data-testid="crew-pane-calendar">
      <div class="hdr"><div class="hdr-row"><h1>Calendar</h1><button class="cal-add" id="calAdd" data-testid="crew-cal-dayoff"><i>+</i>Day off</button></div></div>
      <div class="body">
        <div class="cal-title" id="calTitle" data-testid="crew-cal-title"></div>
        <div class="cal-nav">
          <button id="calToday" data-testid="crew-cal-today">Today</button>
          <button class="ar" id="calPrev" data-testid="crew-cal-prev" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
          <button class="ar" id="calNext" data-testid="crew-cal-next" aria-label="Forward"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
        <div class="seg" id="calSeg" data-testid="crew-cal-views">
          <button data-view="month" data-testid="crew-cal-view-month">Month</button>
          <button data-view="week" data-testid="crew-cal-view-week">Week</button>
          <button data-view="day" data-testid="crew-cal-view-day">Day</button>
        </div>
        <div id="calView" data-testid="crew-cal-body"></div>
      </div>
    </div>

    <!-- JOBS -->
''')
swap('''        <div class="sect">Team</div>
        <div class="list" id="teamList"></div>
''', '')
swap('''    teamList: [
      { tid: 'crew-me-events', go: '/employee/team-events', icon: 'i-cal', title: 'Team events', sub: 'Upcoming events and your RSVPs' },
    ],
''', '')
swap('''    if (row.dataset.testid === 'crew-me-events') { openEvents(); return; }
''', '')
swap('''  <!-- C10 — the crew demo: once after the update (and from Me › What's new in the app), two short moving pictures -->''', '''  <!-- C19 — a day off (new), and one thing on the calendar opened (a team event or my day off) -->
  <div class="scrim hide" id="offSheet" data-testid="crew-dayoff-sheet">
    <div class="sheet" role="dialog" aria-label="Day off">
      <div class="sheet-grab"></div>
      <h2>Day off</h2>
      <div class="sheet-scroll">
        <div class="cal-dates">
          <div class="fld"><label for="offFrom">First day</label><input class="cal-in" type="date" id="offFrom" data-testid="crew-dayoff-from"></div>
          <div class="fld"><label for="offTo">Last day</label><input class="cal-in" type="date" id="offTo" data-testid="crew-dayoff-to"></div>
        </div>
        <div class="fld" style="margin-top:8px"><label for="offNote">Note (optional)</label><input class="cal-in" type="text" id="offNote" maxlength="80" data-testid="crew-dayoff-note"></div>
        <div class="fld"><div class="err hide" id="offErr" data-testid="crew-dayoff-error"></div></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" id="offCancel" data-testid="crew-dayoff-cancel" style="flex:1;margin:0">Cancel</button><button class="btn btn-primary" id="offSave" data-testid="crew-dayoff-save" style="flex:1;margin:0">Save</button></div>
    </div>
  </div>
  <div class="scrim hide" id="calSheet" data-testid="crew-cal-sheet">
    <div class="sheet" role="dialog" aria-label="On the calendar">
      <div class="sheet-grab"></div>
      <h2 id="calSheetTitle" data-testid="crew-cal-sheet-title"></h2>
      <div class="sheet-scroll" id="calSheetBody"></div>
      <div id="calSheetFoot"></div>
    </div>
  </div>
  <!-- C10 — the crew demo: once after the update (and from Me › What's new in the app), short moving pictures (C19: three) -->''')
swap(", '#s-events'", '')

# ---------------- JS: the tab renders on show; the job page's Back says where it goes
swap('''    document.querySelectorAll('.pane.on .body').forEach(b => b.scrollTop = 0);
  }''', '''    document.querySelectorAll('.pane.on .body').forEach(b => b.scrollTop = 0);
    if (name === 'cal') renderCal();
  }''')
swap('''data-testid="crew-job-back"><svg><use href="#i-back"/></svg>Jobs</button>''', '''data-testid="crew-job-back"><svg><use href="#i-back"/></svg><span id="jobBackTxt">Jobs</span></button>''')
swap('''    $('#jobTitle').textContent = j.name;
''', '''    $('#jobTitle').textContent = j.name;
    $('#jobBackTxt').textContent = $('#t-cal').classList.contains('on') ? 'Calendar' : 'Jobs';   // C19
''')
swap('''  $('#jobsBack').addEventListener''', '''  $('#calAdd').addEventListener('click', () => openOff());
  $('#jobsBack').addEventListener''')
# an alert about a team event opens the calendar on its day
swap('''    notifs: q.get('notifs') === '0' ? [] : [
''', '''    notifs: q.get('notifs') === '0' ? [] : [
      ...(q.get('evalert') === '1' ? [{ id: 'nv', kind: 'cal', title: 'Team breakfast', sub: 'Thu 16 Oct · 6:30 – 7:30 am · The yard', when: '7:40 am', link: '/employee/calendar?event=e0', read: false }] : []),   // C19 — was /employee/team-events
''')
swap('''const icon = { contract: 'i-sign',''', '''const icon = { cal: 'i-cal', contract: 'i-sign',''')
swap('''    if (row.dataset.go === '/employee/dashboard?clock=1')''', '''    if (row.dataset.go.startsWith('/employee/calendar?event=')) { openCalEvent(row.dataset.go.split('=')[1]); }   // C19
    if (row.dataset.go === '/employee/dashboard?clock=1')''')

# ---------------- JS: Team events → the calendar
cut('  // ---- C6b: Team events ----', '  // ---- The work on the job page (C18', r'''  // ---- C19: the Calendar (Team events, C6b, lives here now) ----
  // What the crew see: the jobs they are on (first to last day), team events shared with them, birthdays, their own days off. Never money, clients' money dates,
  // documents, reminders, or another person's day off. Data: GET /projects/mine, /events/mine, /employees/team-birthdays (all there today) + the crew member's own days off (new).
  const ev = { on: q.get('evoff') !== '1', items: q.get('events') === '0' ? [] : [
      { id: 'e0', title: 'Team breakfast', from: '2025-10-16', to: '2025-10-16', time: '06:30', when: 'Thu 16 Oct · 6:30 – 7:30 am', where: 'The yard', note: 'Bacon and egg rolls before we head out.', invited: false, going: false, count: 4 },
      { id: 'e1', title: 'Toolbox talk · working at heights', from: '2025-11-07', to: '2025-11-07', time: '07:00', when: 'Fri 7 Nov · 7:00 – 7:30 am', where: 'The yard', note: 'Short one before we head out. Harness check for everyone on the Lygon St job.', invited: true, going: true, count: 5 },
      { id: 'e2', title: 'End of year BBQ', from: '2025-12-13', to: '2025-12-13', time: '16:00', when: 'Sat 13 Dec · from 4 pm', where: 'Josh\'s place, 9 Hope St Brunswick', note: 'Partners and kids welcome. Bring a plate if you like; drinks sorted.', invited: false, going: false, count: 3 },
      { id: 'e3', title: 'Christmas shutdown', from: '2025-12-22', to: '2026-01-09', time: '', when: 'Mon 22 Dec – Fri 9 Jan', where: '', note: 'Last day Friday 19 Dec. Back Monday 12 Jan.', invited: false, going: null, count: 0 },
    ], bdays: q.get('birthdays') === '0' ? [] : [{ name: 'Tom', md: '10-23' }, { name: 'Lee', md: '12-02' }, { name: 'Mia', md: '12-28', me: true }] };
  const JOB_DATES = { j1: ['2025-10-06', '2025-10-17'], j2: ['2025-10-20', '2025-10-29'], j3: ['2025-09-29', '2025-10-03'] };   // start_date, target_end_date (completed_date when done)
  const CAL_TODAY = '2025-10-11';
  const cal = { view: ['week', 'day'].includes(q.get('view')) ? q.get('view') : 'month', day: q.get('day') || CAL_TODAY, open: null,
    off: q.get('off') === '0' ? [] : [{ id: 'd1', from: '2025-10-31', to: '2025-10-31', note: 'Long weekend' }] };
  if (q.get('leave') === '1') cal.off.push({ id: 'lv', from: '2025-10-27', to: '2025-10-28', note: '', owner: true, type: 'annual' });   // one the owner put in: shown, never removable here
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const pd = (k) => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
  const kd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addD = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return kd(d); };
  const monOf = (k) => addD(k, -((pd(k).getDay() + 6) % 7));
  const dayTxt = (k) => `${WD[pd(k).getDay()]} ${pd(k).getDate()} ${MO[pd(k).getMonth()]}`;
  const spanTxt = (a, b) => a === b ? dayTxt(a) : a.slice(0, 7) === b.slice(0, 7) ? `${pd(a).getDate()}–${pd(b).getDate()} ${MO[pd(b).getMonth()]}` : `${pd(a).getDate()} ${MO[pd(a).getMonth()]} – ${pd(b).getDate()} ${MO[pd(b).getMonth()]}`;
  const tmTxt = (t) => { if (!t) return 'All day'; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''}${h < 12 ? 'am' : 'pm'}`; };
  const CATC = { job: 'var(--cal-job)', event: 'var(--cal-event)', bday: 'var(--cal-bday)', off: 'var(--cal-off)' };
  function onDay(k){
    const out = [];
    cal.off.filter(o => o.from <= k && o.to >= k).forEach(o => out.push({ cat: 'off', id: o.id, time: '', title: o.owner ? 'Annual leave' : 'Day off', sub: [o.from !== o.to ? spanTxt(o.from, o.to) : '', o.note].filter(Boolean).join(' · '), tap: !o.owner }));
    jobs.forEach(j => { const d = JOB_DATES[j.id]; if (d && d[0] <= k && d[1] >= k) out.push({ cat: 'job', id: j.id, time: '', title: j.name, sub: 'Job · ' + spanTxt(d[0], d[1]), tap: true }); });
    if (ev.on) {
      ev.items.filter(e => e.from <= k && e.to >= k).forEach(e => out.push({ cat: 'event', id: e.id, time: e.time, title: e.title, sub: ['Team event', e.from !== e.to ? spanTxt(e.from, e.to) : e.where].filter(Boolean).join(' · '), tap: true }));
      ev.bdays.filter(b => b.md === k.slice(5)).forEach(b => out.push({ cat: 'bday', id: 'b-' + b.name, time: '', title: b.me ? 'Your birthday' : `${b.name}'s birthday`, sub: '', tap: false }));
    }
    return out.sort((a, b) => (a.time ? 1 : 0) - (b.time ? 1 : 0) || a.time.localeCompare(b.time));   // all-day first, then by the clock — as the owner's
  }
  const calRow = (e, first) => { const tag = e.tap ? 'button' : 'div'; return `<${tag} class="cal-row ${first ? 'first' : ''}" data-testid="crew-cal-row" data-cat="${e.cat}" ${e.tap ? `data-cal="${e.cat}:${e.id}"` : ''}><span class="st" style="background:${CATC[e.cat]}"></span><span class="tm">${tmTxt(e.time)}</span><span class="tx"><b>${esc(e.title)}</b>${e.sub ? `<span>${esc(e.sub)}</span>` : ''}</span></${tag}>`; };
  const dayList = (k) => { const L = onDay(k), t = k === CAL_TODAY; return `<div class="cal-day" data-testid="crew-cal-day" data-k="${k}"><div class="cal-band ${t ? 'today' : ''}" data-testid="crew-cal-band"><b>${dayTxt(k)}${t ? ' · Today' : ''}</b>${L.length ? `<span>${L.length}</span>` : ''}</div>${L.length ? L.map((e, i) => calRow(e, i === 0)).join('') : '<div class="cal-none" data-testid="crew-cal-none">Nothing on.</div>'}</div>`; };
  function renderCal(){
    const a = cal.day, w0 = monOf(a), w6 = addD(w0, 6);
    document.querySelectorAll('#calSeg button').forEach(b => { const on = b.dataset.view === cal.view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#calTitle').textContent = cal.view === 'month' ? `${MONTHS[pd(a).getMonth()]} ${a.slice(0, 4)}` : cal.view === 'week' ? `${pd(w0).getDate()}${w0.slice(0, 7) !== w6.slice(0, 7) ? ' ' + MO[pd(w0).getMonth()] : ''} – ${pd(w6).getDate()} ${MO[pd(w6).getMonth()]} ${w6.slice(0, 4)}` : `${dayTxt(a)} ${a.slice(0, 4)}`;
    if (cal.view !== 'month') { $('#calView').innerHTML = `<div class="cal-card">${(cal.view === 'day' ? [a] : Array.from({ length: 7 }, (_, i) => addD(w0, i))).map(dayList).join('')}</div>`; return; }
    const mk = a.slice(0, 7), weeks = []; for (let w = monOf(mk + '-01'); w.slice(0, 7) <= mk && weeks.length < 6; w = addD(w, 7)) weeks.push(w);
    $('#calView').innerHTML = `<div class="cal-card cal-grid" data-testid="crew-cal-grid"><div class="cal-wd">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span>${d}</span>`).join('')}</div>${weeks.map(w => `<div class="cal-wk">${Array.from({ length: 7 }, (_, i) => addD(w, i)).map(k => { const L = onDay(k), cats = [...new Set(L.map(e => e.cat))]; return `<button class="cal-d ${k.slice(0, 7) !== mk ? 'other' : ''} ${k === CAL_TODAY ? 'today' : ''} ${k === a ? 'sel' : ''} ${cats.includes('off') ? 'off' : ''}" data-day="${k}" data-testid="crew-cal-cell" aria-pressed="${k === a}" aria-label="${dayTxt(k)}, ${L.length ? L.length + ' on' : 'nothing on'}"><b>${pd(k).getDate()}</b><span class="cal-dots">${cats.map(c => `<i data-cat="${c}" style="background:${CATC[c]}"></i>`).join('')}</span></button>`; }).join('')}</div>`).join('')}</div><div class="cal-card cal-list" data-testid="crew-cal-list">${dayList(a)}</div>`;
  }
  const calNav = (n) => { const d = pd(cal.day); cal.day = cal.view === 'month' ? kd(new Date(d.getFullYear(), d.getMonth() + n, 1)) : addD(cal.day, n * (cal.view === 'week' ? 7 : 1)); renderCal(); };
  $('#calToday').addEventListener('click', () => { cal.day = CAL_TODAY; renderCal(); });
  $('#calPrev').addEventListener('click', () => calNav(-1)); $('#calNext').addEventListener('click', () => calNav(1));
  $('#calSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) { cal.view = b.dataset.view; renderCal(); } });
  $('#calView').addEventListener('click', (e) => {
    const d = e.target.closest('[data-day]'); if (d) { cal.day = d.dataset.day; renderCal(); return; }
    const r = e.target.closest('[data-cal]'); if (!r) return; const [cat, id] = r.dataset.cal.split(':');
    if (cat === 'job') openJob(id); else openCalSheet(cat, id);
  });
  // one thing opened: a team event (with I'm going) or my own day off (with Remove)
  function openCalSheet(cat, id){
    cal.open = { cat, id }; const foot = (x) => `<div style="display:flex;gap:10px;margin-top:16px">${x}<button class="btn btn-outline" data-x="1" data-testid="crew-cal-sheet-close" style="flex:1;margin:0">Close</button></div>`;
    if (cat === 'event') { const x = ev.items.find(i => i.id === id); if (!x) return;
      $('#calSheetTitle').textContent = x.title;
      $('#calSheetBody').innerHTML = `<div class="cal-sheet-when" data-testid="crew-event-when">${esc(x.when)}${x.where ? '<br>' + esc(x.where) : ''}</div>${x.note ? `<div class="cal-sheet-note" data-testid="crew-event-note">${esc(x.note)}</div>` : ''}${x.going === null ? '' : `<div class="ev-foot" style="margin-top:14px"><span class="ev-count" data-testid="crew-event-count">${x.count === 0 ? 'No one has said yet' : x.count === 1 ? '1 going' : x.count + ' going'}</span><button class="ev-btn ${x.going ? 'on' : ''}" data-testid="crew-event-rsvp" data-rsvp="${x.id}" aria-pressed="${x.going}">${x.going ? "I'm going ✓" : "I'm going"}</button></div>`}`;
      $('#calSheetFoot').innerHTML = foot('');
    } else { const o = cal.off.find(i => i.id === id); if (!o) return;
      $('#calSheetTitle').textContent = 'Day off';
      $('#calSheetBody').innerHTML = `<div class="cal-sheet-when" data-testid="crew-dayoff-when">${o.from === o.to ? dayTxt(o.from) : dayTxt(o.from) + ' – ' + dayTxt(o.to)}</div>${o.note ? `<div class="cal-sheet-note">${esc(o.note)}</div>` : ''}`;
      $('#calSheetFoot').innerHTML = foot(o.to >= CAL_TODAY ? '<button class="btn btn-outline remove" data-remove="1" data-testid="crew-dayoff-remove" style="flex:1;margin:0">Remove</button>' : '');
    }
    $('#calSheet').classList.remove('hide');
  }
  const closeCalSheet = () => { $('#calSheet').classList.add('hide'); cal.open = null; };
  $('#calSheet').addEventListener('click', (e) => {
    if (e.target === $('#calSheet') || e.target.closest('[data-x]')) { closeCalSheet(); return; }
    const b = e.target.closest('[data-rsvp]'); if (b) { const x = ev.items.find(i => i.id === b.dataset.rsvp); x.going = !x.going; x.count += x.going ? 1 : -1; openCalSheet('event', x.id); document.body.dataset.lastGo = 'POST /events/' + x.id + '/rsvp'; return; }
    if (e.target.closest('[data-remove]')) { const id = cal.open.id; cal.off = cal.off.filter(o => o.id !== id); closeCalSheet(); renderCal(); document.body.dataset.lastGo = 'DELETE /employees/me/days-off/' + id; }
  });
  function openCalEvent(id){ const x = ev.items.find(i => i.id === id); if (x) { cal.view = 'month'; cal.day = x.from; } showTab('cal'); if (x) openCalSheet('event', id); }
  // a day off: today or later, one day or a run of days, saved straight away (no approval step); the owner's calendar shows it as this person away
  function openOff(){ const k = cal.day < CAL_TODAY ? CAL_TODAY : cal.day; ['#offFrom', '#offTo'].forEach(x => { $(x).value = k; $(x).min = CAL_TODAY; }); $('#offNote').value = ''; $('#offErr').classList.add('hide'); $('#offSheet').classList.remove('hide'); }
  const closeOff = () => $('#offSheet').classList.add('hide');
  $('#offFrom').addEventListener('change', () => { if ($('#offFrom').value && $('#offTo').value < $('#offFrom').value) $('#offTo').value = $('#offFrom').value; });
  $('#offCancel').addEventListener('click', closeOff); $('#offSheet').addEventListener('click', (e) => { if (e.target === $('#offSheet')) closeOff(); });
  $('#offSave').addEventListener('click', () => {
    const a = $('#offFrom').value, b = $('#offTo').value || a; const err = (m) => { $('#offErr').textContent = m; $('#offErr').classList.remove('hide'); };
    if (!a) return err('Choose the first day.'); if (a < CAL_TODAY) return err('Choose today or a later day.'); if (b < a) return err('The last day is before the first day.');
    if (cal.off.some(o => o.from <= b && o.to >= a)) return err(a === b ? 'You already have this day off.' : 'You already have one of these days off.');
    cal.off.push({ id: 'n' + (cal.off.length + 1), from: a, to: b, note: $('#offNote').value.trim() }); cal.day = a; closeOff(); renderCal(); document.body.dataset.lastGo = 'POST /employees/me/days-off';
  });

''')

# ---------------- JS: What's new — three pages about this change
cut('  const DEMO = [', '  const demo = { i: 0, seen: false };', r'''  const dmGrid = (hit, off) => `<div class="dm-cal">${Array.from({ length: 28 }, (_, i) => { const wk = i % 7, d = []; if (i >= 7 && i <= 18) d.push('var(--cal-job)'); if (i === 10) d.push('var(--cal-event)'); if (i === 24) d.push('var(--cal-bday)'); return `<div class="${i === hit ? 'hit' : ''} ${i === off ? 'offd' : ''}">${d.map(c => `<i style="background:${c}"></i>`).join('')}</div>`; }).join('')}</div>`;
  const dmI = (n) => `<svg><use href="#i-${n}"/></svg>`;
  const DEMO = [
    { title: 'Your calendar is here',
      body: 'Your jobs, team events and birthdays are on one calendar. Tap a day to see what is on. Tap a job to open it, or an event to say you are going.',
      stage: `<div class="dm-phone" data-testid="crew-demo-pic-calendar"><div class="dm-pad"><div class="dm-top"><div class="dm-bar dark" style="width:52%;margin:0"></div></div>${dmGrid(10, -1)}
        <div class="dm-card dm-list"><div class="dm-lrow"><s style="background:var(--cal-job)"></s><div class="dm-bar dark" style="width:62%;height:6px"></div></div><div class="dm-lrow"><s style="background:var(--cal-event)"></s><div class="dm-bar dark" style="width:46%;height:6px"></div></div></div></div>
        <div class="dm-finger dm-c1"></div></div>` },
    { title: 'Put in a day off',
      body: 'Tap Day off, choose the day or days, and save. Your employer sees it on their calendar. To take it off again, tap the day and then Remove.',
      stage: `<div class="dm-phone" data-testid="crew-demo-pic-dayoff"><div class="dm-pad"><div class="dm-top"><div class="dm-bar dark" style="width:46%;margin:0"></div><div class="dm-pill">+ Day off</div></div>${dmGrid(-1, 25)}</div>
        <div class="dm-dim"></div><div class="dm-sheet"><div class="t">Day off</div><div class="f"><div>Fri 31 Oct</div><div>Fri 31 Oct</div></div><div class="dm-btn">Save</div></div>
        <div class="dm-finger dm-c2"></div></div>` },
    { title: 'Jobs and Training have moved',
      body: 'Jobs is now in Operations, with your hours and your equipment. Training is now in Learn, with your coaching.',
      stage: `<div class="dm-phone" data-testid="crew-demo-pic-moved"><div class="dm-page"><div class="h">Operations</div><div class="dm-card" style="padding:2px 9px"><div class="r new">${dmI('jobs')}Jobs</div><div class="r">${dmI('clock')}My hours</div><div class="r">${dmI('gear')}My equipment</div></div></div>
        <div class="dm-page pb"><div class="h">Learn</div><div class="dm-card" style="padding:2px 9px"><div class="r new">${dmI('play')}Training</div><div class="r">${dmI('coach')}Coaching</div><div class="r">${dmI('check')}How I'm going</div></div></div>
        <div class="dm-tabs"><div>${dmI('dash')}Dashboard</div><div>${dmI('cal')}Calendar</div><div class="ta">${dmI('ops')}Operations</div><div class="tb">${dmI('learn')}Learn</div><div>${dmI('me')}Me</div></div></div>` },
  ];
''')
# routes
swap('''  else if (q.get('screen') === 'events') { showApp('me'); openEvents(); }''', '''  else if (q.get('screen') === 'events') { showApp('cal'); }   // C19 — Team events is the calendar now
  else if (q.get('screen') === 'calendar') { showApp('cal'); if (q.get('sheet') === 'off') openOff(); if (q.get('event')) openCalEvent(q.get('event')); if (q.get('dayoff')) openCalSheet('off', q.get('dayoff')); }''')
for gone in ['openEvents', 's-events', 'evBody', 'crew-me-events', 'teamList', 'crew-ops-training', 'crew-tab-jobs', 'dm-panel', 'dm-edge', 'dm-detail', 'crew-demo-pic-work', 'crew-demo-pic-clock']:
    assert gone not in s, 'still there: ' + gone
io.open(P, 'w', encoding='utf-8').write(s)
print('ok', len(s))
