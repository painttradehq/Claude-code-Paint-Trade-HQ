#!/usr/bin/env python3
"""Round C19, part 1 (prototype) — the bottom bar and the moves.
- The Jobs tab leaves the bottom bar; a Calendar tab takes its place (the calendar itself is part 2).
- The Jobs page sits under Operations (as the Inbox sits under Dashboard): a row "Jobs" at the top of Operations, a "‹ Operations" link on the page.
- Training moves from Operations to Learn.
Run once on the C18 shell; every replacement is asserted."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = io.open(P, encoding='utf-8').read()
def swap(a, b, count=1):
    global s
    assert s.count(a) == count, f'expected {count}, got {s.count(a)}: {a[:80]!r}'
    s = s.replace(a, b)

# the bottom bar: Calendar where Jobs was
swap('''<button class="tab" data-tab="jobs" data-testid="crew-tab-jobs"><span class="tico"><svg><use href="#i-jobs"/></svg></span>Jobs</button>''',
     '''<button class="tab" data-tab="cal" data-testid="crew-tab-calendar"><span class="tico"><svg><use href="#i-cal"/></svg></span>Calendar</button>''')
# the Jobs page: a page under Operations
swap('''<div class="hdr"><h1>Jobs</h1></div>''',
     '''<div class="hdr"><a href="#" class="hdr-link" id="jobsBack" data-testid="crew-jobs-back" style="margin-left:-4px">‹ Operations</a><h1 style="margin-top:2px">Jobs</h1></div>''')
swap('''t.classList.toggle('on', t.dataset.tab === (name === 'inbox' ? 'today' : name)));   // C7 — the Inbox sits under Dashboard''',
     '''t.classList.toggle('on', t.dataset.tab === (name === 'inbox' ? 'today' : name === 'jobs' ? 'ops' : name)));   // C7 — the Inbox sits under Dashboard · C19 — Jobs sits under Operations''')
swap('''  $('#inboxBack').addEventListener('click', (e) => { e.preventDefault(); showTab('today'); });''',
     '''  $('#inboxBack').addEventListener('click', (e) => { e.preventDefault(); showTab('today'); });
  $('#jobsBack').addEventListener('click', (e) => { e.preventDefault(); showTab('ops'); });   // C19''')
# Operations: Jobs, My hours, My equipment · Learn: Training, Coaching, How I'm going
swap('''    opsList: [   // C7 — Operations: what the day runs on
''', '''    opsList: [   // C7 — Operations: what the day runs on · C19 — Jobs first, Training gone to Learn
      { tid: 'crew-ops-jobs',      go: '/employee/jobs',              icon: 'i-jobs',  title: 'Jobs',         sub: jobsSub() },
''')
swap('''      { tid: 'crew-ops-training',  go: '/employee/training',          icon: 'i-play',  title: 'Training',     sub: 'Videos, required ones first, and your progress' },
    ],
    learnList: [
''', '''    ],
    learnList: [
      { tid: 'crew-learn-training',    go: '/employee/training',       icon: 'i-play',  title: 'Training',       sub: 'Videos, required ones first, and your progress' },
''')
swap('''  const hubs = {''', '''  // C19 — the Jobs row's second line: what is on now and what is booked ("1 on the go · 1 coming up"); live from useCrewJobs
  function jobsSub(){ const n = jobs.filter(j => j.status === 'now').length, u = jobs.filter(j => j.status === 'up').length; const parts = []; if (n) parts.push(`${n} on the go`); if (u) parts.push(`${u} coming up`); return parts.length ? parts.join(' · ') : 'Now, coming up and done'; }
  const hubs = {''')
swap('''    if (row.dataset.testid === 'crew-ops-training') { openTraining(); return; }''',
     '''    if (row.dataset.testid === 'crew-learn-training') { openTraining(); return; }
    if (row.dataset.testid === 'crew-ops-jobs') { showTab('jobs'); document.body.dataset.lastGo = '/employee/jobs'; return; }''')
# Training's Back goes to Learn
swap('''id="trainingBack" data-testid="crew-training-back"><svg><use href="#i-back"/></svg>Operations</button>''',
     '''id="trainingBack" data-testid="crew-training-back"><svg><use href="#i-back"/></svg>Learn</button>''')
swap('''$('#trainingBack').addEventListener('click', () => closeTo('ops'));''', '''$('#trainingBack').addEventListener('click', () => closeTo('learn'));''')
swap('''else if (q.get('screen') === 'training') { showApp('ops'); openTraining(); }''', '''else if (q.get('screen') === 'training') { showApp('learn'); openTraining(); }''')
swap('''<!-- OPERATIONS (C7: my hours, my equipment and training in one place) -->''', '''<!-- OPERATIONS (C19: jobs, my hours and my equipment) -->''')
io.open(P, 'w', encoding='utf-8').write(s)
print('ok', len(s))
