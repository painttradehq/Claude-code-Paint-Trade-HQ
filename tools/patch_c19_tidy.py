#!/usr/bin/env python3
"""Round C19, part 3 (prototype) — tidy after the first look. Run once, after patch_c19_calendar.py."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = io.open(P, encoding='utf-8').read()
def swap(a, b, count=1):
    global s
    assert s.count(a) == count, f'expected {count}, got {s.count(a)}: {a[:90]!r}'
    s = s.replace(a, b)
# the two dates read as days ("Fri 24 Oct"); the phone's own date picker sits over the words
swap('''.cal-sheet-when{''', '''.cal-pick{position:relative;height:50px;border:1px solid var(--border-strong);border-radius:12px;background:var(--surface);display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:16px}
.cal-pick svg{width:18px;height:18px;color:var(--text-muted);flex:none}
.cal-pick input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0;padding:0;margin:0;cursor:pointer}
.cal-pick:focus-within{outline:2px solid var(--accent);outline-offset:-1px;border-color:var(--accent)}
.cal-sheet-when{''')
for i, t in (('offFrom', 'from'), ('offTo', 'to')):
    swap(f'''<input class="cal-in" type="date" id="{i}" data-testid="crew-dayoff-{t}">''',
         f'''<div class="cal-pick"><span id="{i}Txt" data-testid="crew-dayoff-{t}-text"></span><svg><use href="#i-cal"/></svg><input type="date" id="{i}" data-testid="crew-dayoff-{t}"></div>''')
swap('''  function openOff(){''', '''  const offTxt = () => ['#offFrom', '#offTo'].forEach(x => { $(x + 'Txt').textContent = $(x).value ? dayTxt($(x).value) : 'Choose'; });
  function openOff(){''')
swap('''$('#offNote').value = ''; $('#offErr').classList.add('hide');''', '''offTxt(); $('#offNote').value = ''; $('#offErr').classList.add('hide');''')
swap('''$('#offTo').value = $('#offFrom').value; });
''', '''$('#offTo').value = $('#offFrom').value; offTxt(); });
  $('#offTo').addEventListener('change', offTxt);
  ['#offFrom', '#offTo'].forEach(x => $(x).addEventListener('click', () => { try { $(x).showPicker(); } catch (_) { /* the phone opens its own */ } }));
''')
# a row with one line of words: the time sits level with it; a birthday (nothing to open) is a shorter row, as on the owner's
swap('''.cal-row.first{border-top:0}
''', '''.cal-row.first{border-top:0}
.cal-row.one .tm{align-self:center}
div.cal-row.one{min-height:44px}
''')
swap('''class="cal-row ${first ? 'first' : ''}"''', '''class="cal-row ${first ? 'first' : ''} ${e.sub ? '' : 'one'}"''')
swap('''.cal-title span{font-family:var(--font-mono);font-size:12px;font-weight:500;color:var(--text-muted);margin-left:6px}
''', '')
# What's new: the titles are one line now, so no second line is held open
swap('''.sheet.demo h2{font-size:22px;line-height:26px;min-height:52px;margin:0 0 6px}''', '''.sheet.demo h2{font-size:22px;line-height:26px;min-height:26px;margin:0 0 6px}''')
io.open(P, 'w', encoding='utf-8').write(s); print('ok', len(s))
