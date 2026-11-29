import re
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = open(P, encoding='utf-8').read()
n = 0
def rep(old, new, count=1):
    global s, n
    c = s.count(old)
    assert c == count, (c, old[:90])
    s = s.replace(old, new); n += 1
def rex(pat, new):
    global s, n
    m = re.findall(pat, s, flags=re.S)
    assert len(m) == 1, (len(m), pat[:90])
    s = re.sub(pat, lambda _: new, s, count=1, flags=re.S); n += 1

# ---------- CSS ----------
rep('</style>', '''/* ---- C12 — must reads */
.must-t{font-family:var(--font-display);font-size:18px;font-weight:600;line-height:1.25;flex:1;min-width:0}
.must-x{font-size:15.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.must-lead{font-size:14.5px;line-height:1.45;color:var(--text-secondary);margin:0 4px 12px}
</style>''')

# ---------- HTML: the Dashboard card (above the alerts card) ----------
rep('''        <div class="card alerts" id="alertsCard" data-testid="crew-alerts-card">''',
'''        <div class="card alerts hide" id="mustCard" data-testid="crew-must-card">
          <div class="alerts-h"><span class="ico"><svg><use href="#i-file"/></svg></span><div class="alerts-t" id="mustCardT" data-testid="crew-must-card-title"></div></div>
          <div class="alerts-s" id="mustCardS" data-testid="crew-must-card-sub"></div>
          <button class="btn btn-primary btn-sm" id="mustCardGo" data-testid="crew-must-card-open">Read now</button>
        </div>
        <div class="card alerts" id="alertsCard" data-testid="crew-alerts-card">''')

# ---------- HTML: the Must reads screen ----------
rep('''  <!-- ================= C6: HOW I'M GOING (stack) ================= -->''',
'''  <!-- ================= C12: MUST READS (stack) ================= -->
  <section id="s-must" class="hide" data-testid="crew-must" style="flex:1;display:flex;flex-direction:column;min-height:0">
    <div class="jobhdr">
      <div class="row2"><button class="back" id="mustBack" data-testid="crew-must-back"><svg><use href="#i-back"/></svg><span id="mustBackT">Me</span></button></div>
      <div class="job-title">Must reads</div>
      <div class="meta" id="mustIntro" data-testid="crew-must-intro"></div>
    </div>
    <div class="form-body" id="mustBody" style="padding-top:12px"></div>
  </section>

  <!-- ================= C6: HOW I'M GOING (stack) ================= -->''')
rep("'#s-coaching', '#s-going'", "'#s-coaching', '#s-must', '#s-going'")

# ---------- JS: the Me row, the notification, the icon ----------
rep('''      { tid: 'crew-me-contracts', go: '/employee/contracts',         icon: 'i-sign',  title: 'My documents', sub: 'Contracts and policies to read and sign', count: 1 },
    ],''',
'''      { tid: 'crew-me-contracts', go: '/employee/contracts',         icon: 'i-sign',  title: 'My documents', sub: 'Contracts and policies to read and sign', count: 1 },
      ...(q.get('must') && q.get('must') !== '0' ? [{ tid: 'crew-me-must', go: '/employee/must-reads', icon: 'i-file', title: 'Must reads', sub: 'All read', count: 1 }] : []),   // C12 — only when the business has some
    ],''')
rep("const icon = { contract: 'i-sign', equipment: 'i-gear', report: 'i-chat', star: 'i-coach' };",
    "const icon = { contract: 'i-sign', equipment: 'i-gear', report: 'i-chat', star: 'i-coach', must: 'i-file' };")
rep('''    if (row.dataset.testid === 'crew-me-events') { openEvents(); return; }''',
'''    if (row.dataset.testid === 'crew-me-events') { openEvents(); return; }
    if (row.dataset.go === '/employee/must-reads') { const nn = state.notifs.find(x => x.id === row.dataset.id); if (nn) { nn.read = true; renderNotifs(); } openMust(row.dataset.testid === 'crew-me-must' ? 'me' : (document.querySelector('.pane.on') || {}).id === 't-inbox' ? 'inbox' : 'today'); return; }''')
rep('''    $('#alertsCard').classList.toggle('hide', state.alertsOn);
    if (q.get('demo')''', '''    $('#alertsCard').classList.toggle('hide', state.alertsOn);
    renderMustCard();
    if (q.get('demo')''')

# ---------- JS: the must-reads module (before the onboarding block) ----------
rep('''  // ---- onboarding (register mode: QR invite; finish mode: crew added by the owner with a temporary password) ----''',
'''  // ---- C12: must reads — the owner's short rules; every crew member taps Got it on each one ----
  // live: GET /employee/must-reads → [{id, title, text, read_at, updated}], POST /employee/must-reads/{id}/got-it; &must=2 → two of three unread, &must=all → all read, no flag → the business has none
  const MUST_ON = !!q.get('must') && q.get('must') !== '0', MUST_ALL = q.get('must') === 'all';
  const must = !MUST_ON ? [] : [
    { id: 'm1', title: 'Start and finish', text: 'Be on site by 7:00 am, ready to work. Sign in on the app when you arrive and sign out when you leave.\\nRunning late? Call Josh before 6:45.', read: '12 Nov', was: false },
    { id: 'm2', title: 'In a client\\'s home', text: 'Boot covers on or shoes off. No smoking or vaping on the property. Ask before you use a bathroom or a power point. Leave every room as you found it.', read: MUST_ALL ? '20 Nov' : '', was: true },
    { id: 'm3', title: 'Safety on site', text: 'White card with you every day. Ladders footed or tied off. If you think you have found lead paint or asbestos, stop and call Josh.', read: MUST_ALL ? '20 Nov' : '', was: false },
  ];
  const mustUnread = () => must.filter(m => !m.read).length;
  if (mustUnread()) state.notifs.unshift({ id: 'n0', kind: 'must', title: `${BIZ} added something to read`, sub: 'Safety on site', when: '7:40 am', link: '/employee/must-reads', read: false });
  const mustCard = (m, read, tag, when, pre) => `
      <div class="card ncard" data-testid="${pre}-item" data-must="${m.id}">
        <div class="ncard-top"><span class="must-t" data-testid="${pre}-title">${esc(m.title)}</span>${tag ? `<span class="pill soon" data-testid="${pre}-tag">${tag}</span>` : ''}</div>
        <div class="must-x" data-testid="${pre}-text">${esc(m.text)}</div>
        <div class="ncard-foot"><span class="when" data-testid="${pre}-when">${when}</span>${read ? `<span class="gotit done" data-testid="${pre}-gotit">✓ Got it</span>` : `<button class="gotit" data-testid="${pre}-gotit" data-mustgot="${m.id}">Got it</button>`}</div>
      </div>`;
  function renderMust(){
    $('#mustIntro').textContent = `${BIZ} asks every crew member to read these.`;
    $('#mustBody').innerHTML = must.length ? must.map(m => mustCard(m, !!m.read, m.read ? '' : (m.was ? 'Updated' : 'New'), m.read ? 'Read ' + m.read : '', 'crew-must')).join('')
      : '<div class="card"><div class="empty" data-testid="crew-must-empty">Nothing to read yet.</div></div>';
  }
  function renderMustCard(){
    const k = mustUnread();
    $('#mustCard').classList.toggle('hide', k === 0);
    $('#mustCardT').textContent = k === 1 ? '1 thing to read' : `${k} things to read`;
    $('#mustCardS').textContent = `${BIZ} asks every crew member to read ${k === 1 ? 'it' : 'them'} and tap Got it.`;
    const row = $('[data-testid="crew-me-must"]');
    if (row) { row.querySelector('.row-sub').textContent = k ? `${k} to read` : 'All read'; const c = row.querySelector('.count'); c.textContent = k; c.style.display = k ? '' : 'none'; }
  }
  let mustFrom = 'me';
  function openMust(from){ mustFrom = from || 'me'; $('#mustBackT').textContent = mustFrom === 'today' ? 'Dashboard' : mustFrom === 'inbox' ? 'Inbox' : 'Me'; stackOpen('#s-must'); renderMust(); document.body.dataset.lastGo = '/employee/must-reads'; }
  $('#mustBack').addEventListener('click', () => { closeTo(mustFrom); renderMustCard(); });
  $('#mustCardGo').addEventListener('click', () => openMust('today'));
  $('#mustBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mustgot]'); if (!b) return;
    const m = must.find(x => x.id === b.dataset.mustgot); if (!m) return;
    m.read = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });   // live: the server's stamp
    document.body.dataset.lastGo = `POST /employee/must-reads/${m.id}/got-it`;
    const top = $('#mustBody').scrollTop; renderMust(); $('#mustBody').scrollTop = top; renderMustCard();
  });

  // ---- onboarding (register mode: QR invite; finish mode: crew added by the owner with a temporary password) ----''')

# ---------- JS: onboarding — the old optional "Our team" step becomes Must reads ----------
rep("culture: q.get('culture') === '1', ", "")
rex(r", title: 'The Painting Family Mentality'.*?\] \} \] \};", " };")
rep("watched: false, open: {},", "watched: false, must: {},")
rep("const hasCulture = () => !!(onb.biz && onb.biz.welcome && onb.biz.welcome.culture);   // the team page: not in Round 79; kept as an option (&culture=1)",
    "const hasMust = () => !!onb.biz && must.length > 0;   // C12 — the step exists only when the business has must reads")
rep("// step ids: 0 welcome · 1 about you · 2 photo · 3 documents · 4 our team (only with content) · 5 agree · 6 done",
    "// step ids: 0 welcome · 1 about you · 2 photo · 3 documents · 4 must reads (only when the business has some) · 5 agree · 6 done")
assert s.count('hasCulture()') >= 4, s.count('hasCulture()')
s = s.replace('hasCulture()', 'hasMust()'); n += 1
rep("(hasMust() ? n - 0 : n - 1); // 4 → 4, 5 → 5 (or 4 without culture)", "(hasMust() ? n - 0 : n - 1); // 4 → 4, 5 → 5 (or 4 without must reads)")
rep("    if (onb.step === 5 && !onb.agree) e.agree = 'Tick the agreement to continue.';",
    "    if (onb.step === 4 && must.some(m => !onb.must[m.id])) e.must = 'Tap Got it on each one to continue.';\n    if (onb.step === 5 && !onb.agree) e.agree = 'Tick the agreement to continue.';")
rex(r"    \} else if \(n === 4\) \{\n.*?\n    \} else if \(n === 5\) \{",
'''    } else if (n === 4) {
      body = `<div class="sect">Must reads</div><div class="must-lead" data-testid="crew-onb-must-intro">${esc(biz.business_name)} asks every crew member to read these. Tap Got it on each one.</div>
        ${must.map(m => mustCard(m, !!onb.must[m.id], '', '', 'crew-onb-must')).join('')}${e.must ? `<div class="err" data-testid="crew-onb-must-err">${esc(e.must)}</div>` : ''}`;
      bar = `<button class="btn btn-primary" data-testid="crew-onb-next" data-onb="next">Continue</button>`;
    } else if (n === 5) {''')
rep("      else if (a === 'toggle') { onb.open[o.dataset.i] = !onb.open[o.dataset.i]; renderOnb(); }\n", "")
rep("    const o = t.closest('[data-onb]');\n    if (o) { e.preventDefault(); const a = o.dataset.onb;",
    "    const mg = t.closest('#onbBody [data-mustgot]');\n    if (mg) { onb.must[mg.dataset.mustgot] = true; const b = $('#onbBody'), top = b.scrollTop; renderOnb(); b.scrollTop = top; return; }   // C12 — sent with the join (or the finish) request\n    const o = t.closest('[data-onb]');\n    if (o) { e.preventDefault(); const a = o.dataset.onb;")

# ---------- JS: the deep link ----------
rep("  else if (q.get('screen') === 'coaching') { showApp('learn'); openCoaching(); }",
    "  else if (q.get('screen') === 'coaching') { showApp('learn'); openCoaching(); }\n  else if (q.get('screen') === 'must') { showApp(q.get('from') === 'today' ? 'today' : 'me'); openMust(q.get('from') || 'me'); }")
open(P, 'w', encoding='utf-8').write(s)
print('edits', n, 'bytes', len(s.encode()))
