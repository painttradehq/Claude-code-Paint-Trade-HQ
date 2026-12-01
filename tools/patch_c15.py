import sys
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
T = '/home/user/Claude-code-Paint-Trade-HQ/tools/test_c1.js'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:80], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)

s = open(P).read()
i = s.index('    <symbol id="i-clock"')
bell = '    <symbol id="i-bell" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z"/><path d="M10 20a2 2 0 0 0 4 0"/></symbol>\n'
s = s[:i] + bell + s[i:]
open(P, 'w').write(s)

edit(P, [
 # the two reminders, with the live words (services/pay.py) — C15
 ("""    notifs: q.get('notifs') === '0' ? [] : [
      { id: 'n1', kind: 'contract',""",
  """    notifs: q.get('notifs') === '0' ? [] : [
      // C15 — the owner's two reminders (the live words). A tap opens the Dashboard with the time clock open, never My hours.
      ...(q.get('remind') === 'in'  ? [{ id: 'nr', kind: 'bell', title: 'Time to sign in', sub: 'Sign in on the Wattle St repaint job when you reach the site.', when: '7:00 am', link: '/employee/dashboard?clock=1', read: false }] : []),
      ...(q.get('remind') === 'out' ? [{ id: 'nr', kind: 'bell', title: 'Don\\'t forget to sign out', sub: 'It\\'s 4:00 pm — sign out when you leave Wattle St repaint.', when: '4:00 pm', link: '/employee/dashboard?clock=1', read: false }] : []),
      { id: 'n1', kind: 'contract',"""),
 ("  const icon = { contract: 'i-sign', equipment: 'i-gear', report: 'i-chat', star: 'i-coach' };",
  "  const icon = { contract: 'i-sign', equipment: 'i-gear', report: 'i-chat', star: 'i-coach', bell: 'i-bell' };"),
 # the tap: Dashboard + the time clock open
 ("""    if (row.dataset.id) { const n = state.notifs.find(x => x.id === row.dataset.id); if (n) { n.read = true; renderNotifs(); } }
    document.body.dataset.lastGo = row.dataset.go;""",
  """    if (row.dataset.id) { const n = state.notifs.find(x => x.id === row.dataset.id); if (n) { n.read = true; renderNotifs(); } }
    if (row.dataset.go === '/employee/dashboard?clock=1') { showTab('today'); openEdge(); }   // C15 — a sign-in or sign-out reminder: the Dashboard, the time clock already open
    document.body.dataset.lastGo = row.dataset.go;"""),
 # arriving from the phone's alert
 ("""  if (q.get('edge') === '1' && !$('#edgeHandle').classList.contains('hide')) openEdge();   // C7 — the panel open over whatever the link showed""",
  """  if (q.get('edge') === '1' && !$('#edgeHandle').classList.contains('hide')) openEdge();   // C7 — the panel open over whatever the link showed
  if (q.get('clock') === '1' && !$('#edgeHandle').classList.contains('hide')) { showTab('today'); openEdge(); }   // C15 — the phone's alert was tapped: /employee/dashboard?clock=1"""),
])

edit(T, [
 ("""  ok('no page errors' + full, errs.length === 0); if (errs.length) console.log(errs);
  await p.close();""",
  """  // ---- C15: a sign-in or sign-out reminder opens the Dashboard with the time clock open (never My hours) ----
  const paneOn = (id) => p.evaluate((x) => document.getElementById(x).classList.contains('on'), id);
  await p.goto(U + '?screen=app&tab=today&remind=in'); await p.waitForTimeout(300);
  ok('C15 Dashboard: the reminder is the first unread row, with the live words' + full, (await txt('#notifHead')) === 'Unread · 4' && (await txt('#notifList ' + T('crew-notif-row') + ' .row-title')) === 'Time to sign in' && (await txt('#notifList ' + T('crew-notif-row') + ' .row-sub')) === 'Sign in on the Wattle St repaint job when you reach the site.' && !(await edgeVisible()));
  await p.locator('#notifList ' + T('crew-notif-row')).first().click(); await p.waitForTimeout(400);
  ok('C15 Dashboard: a tap on it opens the time clock over the Dashboard, with Sign in ready; the row is read' + full, (await edgeVisible()) && (await paneOn('t-today')) && (await txt(T('crew-today-clock-btn'))) === 'Sign in' && (await go()) === '/employee/dashboard?clock=1' && (await txt('#notifHead')) === 'Unread · 3' && (await p.locator('#s-hours').evaluate(e => e.classList.contains('hide'))));
  await p.screenshot({ path: OUT + `c15-signin-${tag}.png` });
  await closeEdge();
  ok('C15: closing the panel leaves the Dashboard as it was' + full, !(await edgeVisible()) && (await paneOn('t-today')) && await noHScroll());
  await p.goto(U + '?screen=app&tab=inbox&remind=out&state=in'); await p.waitForTimeout(300);
  ok('C15 Inbox: the sign-out reminder is listed first, with the live words' + full, (await paneOn('t-inbox')) && (await txt('#inboxList ' + T('crew-notif-row') + ' .row-title')) === 'Don\\'t forget to sign out' && (await txt('#inboxList ' + T('crew-notif-row') + ' .row-sub')) === 'It\\'s 4:00 pm — sign out when you leave Wattle St repaint.');
  await p.locator('#inboxList ' + T('crew-notif-row')).first().click(); await p.waitForTimeout(400);
  ok('C15 Inbox: a tap on it goes to the Dashboard with the time clock open and Sign out ready' + full, (await edgeVisible()) && (await paneOn('t-today')) && !(await paneOn('t-inbox')) && (await txt(T('crew-today-clock-btn'))) === 'Sign out' && (await go()) === '/employee/dashboard?clock=1');
  await p.screenshot({ path: OUT + `c15-signout-${tag}.png` });
  await p.goto(U + '?screen=app&tab=ops&clock=1'); await p.waitForTimeout(400);
  ok('C15 the phone\\'s alert (?clock=1): the Dashboard, the time clock open, not My hours' + full, (await edgeVisible()) && (await paneOn('t-today')) && (await p.locator('#s-hours').evaluate(e => e.classList.contains('hide'))));
  await p.goto(U + '?screen=app&tab=ops'); await p.waitForTimeout(300);
  await p.click(T('crew-ops-hours')); await p.waitForTimeout(300);
  ok('C15: My hours still opens from Operations, as before' + full, !(await p.locator('#s-hours').evaluate(e => e.classList.contains('hide'))) && (await go()) === '/employee/time-clock');
  await p.goto(U + '?screen=app&tab=today'); await p.waitForTimeout(300);
  ok('C15: without a reminder nothing changes (three unread, the panel shut)' + full, (await txt('#notifHead')) === 'Unread · 3' && !(await edgeVisible()));

  ok('no page errors' + full, errs.length === 0); if (errs.length) console.log(errs);
  await p.close();"""),
])
print('patched')
