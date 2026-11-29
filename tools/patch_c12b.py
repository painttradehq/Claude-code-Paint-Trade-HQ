P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = open(P, encoding='utf-8').read(); n = 0
def rep(old, new, count=1):
    global s, n
    c = s.count(old); assert c == count, (c, old[:90]); s = s.replace(old, new); n += 1
# (a) the Dashboard prompt is one row, not a card with a button
rep('''        <div class="card alerts hide" id="mustCard" data-testid="crew-must-card">
          <div class="alerts-h"><span class="ico"><svg><use href="#i-file"/></svg></span><div class="alerts-t" id="mustCardT" data-testid="crew-must-card-title"></div></div>
          <div class="alerts-s" id="mustCardS" data-testid="crew-must-card-sub"></div>
          <button class="btn btn-primary btn-sm" id="mustCardGo" data-testid="crew-must-card-open">Read now</button>
        </div>
''', '''        <div class="list hide" id="mustCard" style="margin-bottom:12px">
          <button class="row" id="mustCardGo" data-testid="crew-must-card">
            <span class="ico"><svg><use href="#i-file"/></svg></span>
            <span class="row-t"><span class="row-title" id="mustCardT" data-testid="crew-must-card-title"></span><span class="row-sub" id="mustCardS" data-testid="crew-must-card-sub"></span></span>
            <svg class="chev"><use href="#i-chev"/></svg>
          </button>
        </div>
''')
rep("    $('#mustCardS').textContent = `${BIZ} asks every crew member to read ${k === 1 ? 'it' : 'them'} and tap Got it.`;\n", "    $('#mustCardS').textContent = `From ${BIZ}`;\n")
# (b) the Me row: one constant sub, the count is the badge
rep("title: 'Must reads', sub: 'All read', count: 1 }", "title: 'Must reads', sub: 'From ' + BIZ, count: 1 }")
rep("    if (row) { row.querySelector('.row-sub').textContent = k ? `${k} to read` : 'All read'; const c = row.querySelector('.count'); c.textContent = k; c.style.display = k ? '' : 'none'; }",
    "    if (row) { const c = row.querySelector('.count'); c.textContent = k; c.style.display = k ? '' : 'none'; }")
# (c) no Inbox row: the phone is buzzed once (push only); the Dashboard row is what stays
rep("  if (mustUnread()) state.notifs.unshift({ id: 'n0', kind: 'must', title: `${BIZ} added something to read`, sub: 'Safety on site', when: '7:40 am', link: '/employee/must-reads', read: false });\n", "")
rep("const icon = { contract: 'i-sign', equipment: 'i-gear', report: 'i-chat', star: 'i-coach', must: 'i-file' };", "const icon = { contract: 'i-sign', equipment: 'i-gear', report: 'i-chat', star: 'i-coach' };")
rep("    if (row.dataset.go === '/employee/must-reads') { const nn = state.notifs.find(x => x.id === row.dataset.id); if (nn) { nn.read = true; renderNotifs(); } openMust(row.dataset.testid === 'crew-me-must' ? 'me' : (document.querySelector('.pane.on') || {}).id === 't-inbox' ? 'inbox' : 'today'); return; }",
    "    if (row.dataset.testid === 'crew-me-must') { openMust('me'); return; }")
rep("$('#mustBackT').textContent = mustFrom === 'today' ? 'Dashboard' : mustFrom === 'inbox' ? 'Inbox' : 'Me';", "$('#mustBackT').textContent = mustFrom === 'today' ? 'Dashboard' : 'Me';")
rep("// live: GET /employee/must-reads → [{id, title, text, read_at, updated}], POST /employee/must-reads/{id}/got-it;", "// live: GET /employee/must-reads → [{id, title, text, read_at, updated}], POST /employee/must-reads/{id}/got-it; a new or changed one buzzes the phone once (no Inbox row);")
# (d) onboarding: the first one not tapped is outlined and carries the line, so Continue scrolls to it
rep('''  const mustCard = (m, read, tag, when, pre) => `
      <div class="card ncard" data-testid="${pre}-item" data-must="${m.id}">''', '''  const mustCard = (m, read, tag, when, pre, bad) => `
      <div class="card ncard ${bad ? 'bad' : ''}" data-testid="${pre}-item" data-must="${m.id}">''')
rep('''        ${must.map(m => mustCard(m, !!onb.must[m.id], '', '', 'crew-onb-must')).join('')}${e.must ? `<div class="err" data-testid="crew-onb-must-err">${esc(e.must)}</div>` : ''}`;''',
    '''        ${(() => { const firstBad = e.must ? (must.find(m => !onb.must[m.id]) || {}).id : null; return must.map(m => mustCard(m, !!onb.must[m.id], '', '', 'crew-onb-must', m.id === firstBad) + (m.id === firstBad ? `<div class="err" style="margin:-4px 4px 12px" data-testid="crew-onb-must-err">${esc(e.must)}</div>` : '')).join(''); })()}`;''')
rep(".must-lead{", ".ncard.bad{border-color:var(--danger)}\n.must-lead{")
rep("  else if (q.get('screen') === 'must') { showApp(q.get('from') === 'today' ? 'today' : 'me'); openMust(q.get('from') || 'me'); }",
    "  else if (q.get('screen') === 'must') { showApp(q.get('from') === 'today' ? 'today' : 'me'); openMust(q.get('from') === 'today' ? 'today' : 'me'); }")
open(P, 'w', encoding='utf-8').write(s); print('edits', n, 'bytes', len(s.encode()))
