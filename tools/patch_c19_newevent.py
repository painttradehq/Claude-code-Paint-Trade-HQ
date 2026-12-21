#!/usr/bin/env python3
"""Round C19, part 4 (prototype) — "New event" in place of "Day off": Day off or Other, all day or from a time to a time. Run once, after patch_c19_tidy.py and the bigger squares."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = io.open(P, encoding='utf-8').read()
def swap(a, b, count=1):
    global s
    assert s.count(a) == count, f'expected {count}, got {s.count(a)}: {a[:90]!r}'
    s = s.replace(a, b)
def cut(start, end, new=''):
    global s
    assert s.count(start) == 1, (s.count(start), start[:80])
    a = s.index(start); b = s.index(end, a + len(start)); s = s[:a] + new + s[b:]

# ---- CSS
swap('''.cal-sheet-when{''', '''.cal-all{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;padding:0 4px;font-size:16px;font-weight:600;margin:2px 0 6px}
.cal-sw{width:50px;height:30px;border-radius:15px;background:var(--border-strong);position:relative;flex:none;transition:background .15s}
.cal-sw::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:12px;background:#fff;box-shadow:0 1px 3px rgba(30,28,26,.25);transition:transform .15s}
.cal-all[aria-checked="true"] .cal-sw{background:var(--accent)}
.cal-all[aria-checked="true"] .cal-sw::after{transform:translateX(20px)}
#newSheet .seg{margin:0 0 10px}
#newSheet .fld{margin-bottom:10px}
.cal-sheet-when{''')
swap('''.dm-sheet .f{display:flex;gap:6px}''', '''.dm-sheet .c{display:flex;gap:3px;background:var(--surface-sunken);border-radius:6px;padding:2px;margin-bottom:6px}.dm-sheet .c div{flex:1;height:14px;border-radius:4px;font-size:7px;font-weight:700;color:var(--text-secondary);display:flex;align-items:center;justify-content:center}.dm-sheet .c .on{background:var(--surface);color:var(--text-primary);box-shadow:var(--shadow-card)}
.dm-sheet .f{display:flex;gap:6px}''')

# ---- HTML
swap('''<button class="cal-add" id="calAdd" data-testid="crew-cal-dayoff"><i>+</i>Day off</button>''', '''<button class="cal-add" id="calAdd" data-testid="crew-cal-new"><i>+</i>New event</button>''')
cut('  <!-- C19 — a day off (new), and one thing on the calendar opened', '  <div class="scrim hide" id="calSheet"', '''  <!-- C19 — New event (my own: a day off or something else, all day or a few hours), and one thing on the calendar opened -->
  <div class="scrim hide" id="newSheet" data-testid="crew-new-sheet">
    <div class="sheet" role="dialog" aria-label="New event" style="max-height:92%">
      <div class="sheet-grab"></div>
      <h2>New event</h2>
      <div class="sheet-scroll">
        <div class="seg" id="newType"><button data-type="off" data-testid="crew-new-type-off">Day off</button><button data-type="other" data-testid="crew-new-type-other">Other</button></div>
        <div class="fld" id="newNameFld"><label for="newName">What is it?</label><input class="cal-in" type="text" id="newName" maxlength="60" placeholder="e.g. Dentist" data-testid="crew-new-name"></div>
        <button class="cal-all" id="newAll" role="switch" data-testid="crew-new-allday"><span>All day</span><span class="cal-sw"></span></button>
        <div class="cal-dates">
          <div class="fld"><label for="newFrom" id="newFromLbl"></label><div class="cal-pick"><span id="newFromTxt" data-testid="crew-new-from-text"></span><svg><use href="#i-cal"/></svg><input type="date" id="newFrom" data-testid="crew-new-from"></div></div>
          <div class="fld" data-timed="1"><label for="newT1">Start time</label><div class="cal-pick"><span id="newT1Txt" data-testid="crew-new-start-text"></span><svg><use href="#i-clock"/></svg><input type="time" id="newT1" step="900" data-testid="crew-new-start"></div></div>
          <div class="fld"><label for="newTo" id="newToLbl"></label><div class="cal-pick"><span id="newToTxt" data-testid="crew-new-to-text"></span><svg><use href="#i-cal"/></svg><input type="date" id="newTo" data-testid="crew-new-to"></div></div>
          <div class="fld" data-timed="1"><label for="newT2">End time</label><div class="cal-pick"><span id="newT2Txt" data-testid="crew-new-end-text"></span><svg><use href="#i-clock"/></svg><input type="time" id="newT2" step="900" data-testid="crew-new-end"></div></div>
        </div>
        <div class="fld"><label for="newNote">Note (optional)</label><input class="cal-in" type="text" id="newNote" maxlength="80" data-testid="crew-new-note"></div>
        <div class="fld" style="margin:0"><div class="err hide" id="newErr" data-testid="crew-new-error"></div></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:12px"><button class="btn btn-outline" id="newCancel" data-testid="crew-new-cancel" style="flex:1;margin:0">Cancel</button><button class="btn btn-primary" id="newSave" data-testid="crew-new-save" style="flex:1;margin:0">Save</button></div>
    </div>
  </div>
''')
swap('''$('#calAdd').addEventListener('click', () => openOff());''', '''$('#calAdd').addEventListener('click', () => openNew());''')

# ---- JS: my own entries carry a kind, and times when they are not all day
swap('''off: q.get('off') === '0' ? [] : [{ id: 'd1', from: '2025-10-31', to: '2025-10-31', note: 'Long weekend' }] };''',
     '''off: q.get('off') === '0' ? [] : [{ id: 'd1', kind: 'off', from: '2025-10-31', to: '2025-10-31', note: 'Long weekend' }, { id: 'd2', kind: 'other', name: 'Dentist', from: '2025-10-30', to: '2025-10-30', t1: '09:00', t2: '11:00', note: '' }] };''')
swap('''cal.off.push({ id: 'lv', from: '2025-10-27', to: '2025-10-28', note: '', owner: true, type: 'annual' });''', '''cal.off.push({ id: 'lv', kind: 'off', from: '2025-10-27', to: '2025-10-28', note: '', owner: true, type: 'annual' });''')
swap('''  const CATC = {''', '''  // "9:00 am"; my own entry: "Day off" for whole days, "Time off" for a few hours, or the name typed for Other
  const tmLong = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const mineName = (o) => o.owner ? 'Annual leave' : o.kind === 'other' ? o.name : o.t1 ? 'Time off' : 'Day off';
  const mineSpan = (o) => o.t1 ? (o.from === o.to ? `${tmTxt(o.t1)} – ${tmTxt(o.t2)}` : `${dayTxt(o.from)} ${tmTxt(o.t1)} – ${dayTxt(o.to)} ${tmTxt(o.t2)}`) : o.from !== o.to ? spanTxt(o.from, o.to) : '';
  const wholeDay = (o, k) => !o.t1 || (o.from < k && k < o.to);   // this day is off from morning to night → the square is shaded; a few hours → the dot only
  const CATC = {''')
swap('''out.push({ cat: 'off', id: o.id, time: '', title: o.owner ? 'Annual leave' : 'Day off', sub: [o.from !== o.to ? spanTxt(o.from, o.to) : '', o.note].filter(Boolean).join(' · '), tap: !o.owner }));''',
     '''out.push({ cat: 'off', id: o.id, time: o.t1 && o.from === k ? o.t1 : '', whole: wholeDay(o, k), title: mineName(o), sub: [mineSpan(o), o.note].filter(Boolean).join(' · '), tap: !o.owner }));''')
swap('''${cats.includes('off') ? 'off' : ''}" data-day''', '''${L.some(e => e.whole) ? 'off' : ''}" data-day''')
swap('''$('#calSheetTitle').textContent = 'Day off';''', '''$('#calSheetTitle').textContent = mineName(o);''')
swap('''data-testid="crew-dayoff-when">${o.from === o.to ? dayTxt(o.from) : dayTxt(o.from) + ' – ' + dayTxt(o.to)}</div>''', '''data-testid="crew-mine-when">${o.t1 ? (o.from === o.to ? `${dayTxt(o.from)} · ${tmLong(o.t1)} – ${tmLong(o.t2)}` : `${dayTxt(o.from)}, ${tmLong(o.t1)} – ${dayTxt(o.to)}, ${tmLong(o.t2)}`) : o.from === o.to ? dayTxt(o.from) + ' · All day' : dayTxt(o.from) + ' – ' + dayTxt(o.to)}</div>''')
swap('''data-testid="crew-dayoff-remove"''', '''data-testid="crew-mine-remove"''')
swap("'DELETE /employees/me/days-off/'", "'DELETE /employees/me/time-off/'")
cut('  // a day off: today or later, one day or a run of days', '  // ---- The work on the job page (C18', r'''  // New event: my own only — a day off, or something else that takes me away (Other, with a name). All day, or from a time to a time. Today or later.
  // Saved straight away (no approval step); the owner sees it on their calendar as this person away. It never makes a team event.
  const nw = { type: 'off', all: true, touched: false };
  function drawNew(){
    document.querySelectorAll('#newType button').forEach(b => { const on = b.dataset.type === nw.type; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#newNameFld').classList.toggle('hide', nw.type !== 'other'); $('#newAll').setAttribute('aria-checked', nw.all);
    document.querySelectorAll('#newSheet [data-timed]').forEach(x => x.classList.toggle('hide', nw.all));
    $('#newFromLbl').textContent = nw.all ? 'First day' : 'Starts'; $('#newToLbl').textContent = nw.all ? 'Last day' : 'Ends';
    ['From', 'To'].forEach(x => { const v = $('#new' + x).value; $(`#new${x}Txt`).textContent = v ? dayTxt(v) : 'Choose'; }); ['T1', 'T2'].forEach(x => { const v = $('#new' + x).value; $(`#new${x}Txt`).textContent = v ? tmLong(v) : 'Choose'; });
    $('#newErr').classList.add('hide');
  }
  function openNew(){ const k = cal.day < CAL_TODAY ? CAL_TODAY : cal.day; Object.assign(nw, { type: 'off', all: true, touched: false });
    ['#newFrom', '#newTo'].forEach(x => { $(x).value = k; $(x).min = CAL_TODAY; }); $('#newT1').value = '09:00'; $('#newT2').value = '12:00'; $('#newName').value = ''; $('#newNote').value = ''; drawNew(); $('#newSheet').classList.remove('hide'); }
  const closeNew = () => $('#newSheet').classList.add('hide');
  $('#newType').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (!b) return; nw.type = b.dataset.type; if (!nw.touched) nw.all = nw.type === 'off'; drawNew(); });   // a day off starts as all day, Other as a few hours; a choice made by hand stays
  $('#newAll').addEventListener('click', () => { nw.all = !nw.all; nw.touched = true; drawNew(); });
  // the end never sits before the start: it moves along with it
  const keepEnd = () => { if ($('#newTo').value < $('#newFrom').value) $('#newTo').value = $('#newFrom').value; if (!nw.all && $('#newTo').value === $('#newFrom').value && $('#newT2').value <= $('#newT1').value) { const [h, m] = $('#newT1').value.split(':').map(Number); $('#newT2').value = h >= 23 ? '23:59' : `${String(h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`; } drawNew(); };
  $('#newFrom').addEventListener('change', keepEnd); $('#newT1').addEventListener('change', keepEnd); $('#newTo').addEventListener('change', drawNew); $('#newT2').addEventListener('change', drawNew);
  ['#newFrom', '#newTo', '#newT1', '#newT2'].forEach(x => $(x).addEventListener('click', () => { try { $(x).showPicker(); } catch (_) { /* the phone opens its own */ } }));
  $('#newCancel').addEventListener('click', closeNew); $('#newSheet').addEventListener('click', (e) => { if (e.target === $('#newSheet')) closeNew(); });
  $('#newSave').addEventListener('click', () => {
    const a = $('#newFrom').value, b = $('#newTo').value || a, t1 = nw.all ? '' : $('#newT1').value, t2 = nw.all ? '' : $('#newT2').value, name = $('#newName').value.trim();
    const err = (m) => { $('#newErr').textContent = m; $('#newErr').classList.remove('hide'); };
    if (nw.type === 'other' && !name) return err('Say what it is.');
    if (!a) return err('Choose the day.'); if (a < CAL_TODAY) return err('Choose today or a later day.'); if (!nw.all && (!t1 || !t2)) return err('Choose the start and end time.');
    const S = a + (t1 || '00:00'), E = b + (t2 || '24:00'); if (E <= S) return err('The end is before the start.');
    if (nw.type === 'off' && cal.off.some(o => o.kind === 'off' && o.from + (o.t1 || '00:00') < E && o.to + (o.t2 || '24:00') > S)) return err('You already have this time off.');
    cal.off.push({ id: 'n' + Date.now(), kind: nw.type, name, from: a, to: b, t1, t2, note: $('#newNote').value.trim() }); cal.day = a; closeNew(); renderCal(); document.body.dataset.lastGo = 'POST /employees/me/time-off';
  });

''')
swap('''if (q.get('sheet') === 'off') openOff();''', '''if (q.get('sheet') === 'new') openNew();''')

# ---- What's new, page 2
swap('''    { title: 'Put in a day off',
      body: 'Tap Day off, choose the day or days, and save. Your employer sees it on their calendar. To take it off again, tap the day and then Remove.',''',
     '''    { title: 'Put in your time off',
      body: 'Tap New event. Take whole days, or just a few hours. Your employer sees it on their calendar. To take it off again, tap it and then Remove.',''')
swap('''<div class="dm-pill">+ Day off</div>''', '''<div class="dm-pill">+ New event</div>''')
swap('''<div class="dm-sheet"><div class="t">Day off</div>''', '''<div class="dm-sheet"><div class="t">New event</div><div class="c"><div class="on">Day off</div><div>Other</div></div>''')
for gone in ['openOff', 'offSheet', 'offFrom', 'crew-dayoff', 'crew-cal-dayoff', 'days-off']: assert gone not in s, 'still there: ' + gone
io.open(P, 'w', encoding='utf-8').write(s)
io.open('/home/user/Claude-code-Paint-Trade-HQ/uploads/crew-calendar-TRY-IT.html', 'w', encoding='utf-8').write(s.replace("const q = new URLSearchParams(location.search);", "const q = new URLSearchParams(location.search || '?screen=app&tab=cal');   // preview copy: opens on the Calendar"))
print('ok', len(s))
