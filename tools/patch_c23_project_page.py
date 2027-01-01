"""C23 — the project page in Josh's order: client card (opens details and directions), access & notes, the quote, dates & crew, paints, files, reports (with the button), content."""
import re
P='c1-crew-shell.html'; s=open(P,encoding='utf-8').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# header: the name only
sub('''        <div class="job-title" id="jobTitle"></div>
        <div class="job-addr" id="jobAddr"></div>
      </div>
      <div class="job-acts">
        <button class="btn btn-outline btn-sm" data-testid="crew-job-directions" id="jobDirections">Directions</button>
        <button class="btn btn-primary btn-sm" data-testid="crew-job-report-btn" id="jobReport">Daily report</button>
      </div>''','''        <div class="job-title" id="jobTitle"></div>
      </div>''')
# styles
a=s.index('#s-job .job-addr{margin-top:6px'); b=s.index('/* ---- C12 — must reads */',a)
s=s[:a]+'''#jobBody > .sect{margin-top:28px;margin-bottom:10px}
#jobBody .card.note{padding:16px 18px}
/* ---- C23 — the project page in order: client, notes, quote, dates, paints, files, reports, content */
#jobBody > .list:first-child{margin-top:4px}
#jobBody .client .row-title{font-size:16.5px;overflow-wrap:anywhere}
#jobBody .client .row-sub{font-size:14px}
.qsum{padding:16px 18px;font-size:15px;line-height:1.5}
.qsum + .row{border-top:1px solid var(--border)}
.in-btn{padding:14px 16px}
.in-btn + .row,.in-btn + .empty{border-top:1px solid var(--border)}
.more-row{width:100%;min-height:52px;border-top:1px solid var(--border);font-size:15px;font-weight:600;color:var(--accent);text-align:center}
.chips{display:flex;gap:6px;padding:0 16px 12px}
.chips span{font-size:12.5px;font-weight:600;border:1px solid var(--border);border-radius:9px;padding:7px 11px;background:var(--surface);white-space:nowrap}
.chips span.on{border-color:var(--accent);background:var(--accent-bg);color:var(--accent)}
.shots{display:grid;gap:12px;padding:0 16px 16px}
.shot{border:1px solid var(--border);border-radius:10px;overflow:hidden}
.shot .ph{aspect-ratio:auto;height:140px;border-radius:0}
.shot p{margin:0;padding:8px 10px;font-size:12px;color:var(--text-secondary)} .shot b{display:block;font-size:13px;color:var(--text-primary)}
'''+s[b:]
# the client sheet
sub('''  <div class="scrim hide" id="calSheet" data-testid="crew-cal-sheet">''','''  <!-- C23 — the client card opened: who, where, directions, the site contact -->
  <div class="scrim hide" id="clientSheet" data-testid="crew-client-sheet">
    <div class="sheet" role="dialog" aria-label="Client">
      <div class="sheet-grab"></div>
      <h2 id="clientName" data-testid="crew-client-name"></h2>
      <div class="sheet-scroll" id="clientBody"></div>
      <div id="clientFoot" style="display:flex;gap:10px;margin-top:16px"></div>
    </div>
  </div>
  <div class="scrim hide" id="calSheet" data-testid="crew-cal-sheet">''')
# the page
a=s.index("    $('#jobAddr').textContent = subOf(j);\n"); s=s.replace("    $('#jobAddr').textContent = subOf(j);\n",'')
a=s.index("    const photos = `<div class=\"grid\" data-testid=\"crew-job-photos\">"); b=s.index("    $('#s-app').classList.add('hide'); $('#s-job').classList.remove('hide'); $('#jobBody').scrollTop = 0;",a)
s=s[:a]+r'''    const shots = Array.from({ length: Math.min(j.photos, 3) }, (_, i) => `<div class="shot"><div class="ph ${i % 2 ? 'after' : ''}"><span>${i ? 'Before' : 'Process'}</span></div><p><b>Site · ${j.photos - i}</b>${esc(j.crew[i % j.crew.length])} · ${esc(j.dates.split(' → ')[0])}</p></div>`).join('');
    const nB = Math.max(0, Math.min(j.photos, 3) - 1);
    const content = `<div class="in-btn" style="padding-bottom:12px"><button class="btn btn-outline btn-sm" data-testid="crew-job-photo-add">Add photo or video</button></div><div class="chips" data-testid="crew-job-content-filter"><span class="on">All</span><span>Before · ${nB}</span><span>Process · ${j.photos - nB}</span><span>After · 0</span></div><div class="shots">${shots || '<div class="empty" style="padding:6px 0 10px">No photos here yet.</div>'}</div>`;
    const repRow = (r) => `<div class="row" style="min-height:60px" data-testid="crew-job-report"><span class="ico ${r[2] ? 'ok' : ''}"><svg><use href="#i-report"/></svg></span><span class="row-t"><span class="row-title">${esc(r[0])}</span><span class="row-sub">${esc(r[1])}</span></span>${r[2] ? '<span class="pill done">Replied</span>' : ''}</div>`;
    const reps = q.get('reports') === 'many' ? j.reports.concat(Array.from({ length: 6 }, (_, i) => [`${['Wed', 'Tue', 'Mon', 'Fri', 'Thu', 'Wed'][i]} ${[8, 7, 6, 3, 2, 1][i]} Oct`, '8 h · Prep and first coat', false])) : j.reports;
    const REP_TOP = 3;   // the latest three; the rest open in place, so Content is never pushed far down
    const reports = `<div class="in-btn"><button class="btn btn-primary btn-sm" data-testid="crew-job-report-btn" data-newreport="${j.id}">New daily report</button></div>${reps.length ? reps.slice(0, job.allReports ? 999 : REP_TOP).map(repRow).join('') + (!job.allReports && reps.length > REP_TOP ? `<button class="more-row" data-allreports="1" data-testid="crew-job-reports-all">Show all ${reps.length}</button>` : '') : '<div class="empty">No reports for this project yet.</div>'}`;
    const sub = clientSub(j), S = scopeOf(j);
    const size = `${plural(S.areas.length, 'area')} · ${plural(S.areas.reduce((n, a) => n + a.lines.length, 0), 'line')}${sc.hours && S.hours ? ` · about ${hrs(S.hours)} planned` : ''}`;
    const added = (S.added || []).map(w => `<div class="row" style="min-height:60px" data-testid="crew-scope-added"><span class="row-t"><span class="row-title">${esc(w.title)}</span><span class="row-sub wrap">Added work · ${esc(w.sub)}${w.timeframe ? ' · ' + esc(w.timeframe) : ''}</span></span><span class="pill added">${esc(w.approved.replace(/^a/, 'A'))}</span></div>`).join('');
    $('#jobBody').innerHTML = `
      <div class="list client"><button class="row" data-client="${j.id}" data-testid="crew-job-client"><span class="ico"><svg><use href="#i-me"/></svg></span><span class="row-t"><span class="row-title">${esc(j.client)}</span><span class="row-sub wrap">${esc(sub)}</span></span><svg class="chev"><use href="#i-chev"/></svg></button></div>
      ${j.access ? `<div class="sect">Access &amp; notes</div><div class="card note access" data-testid="crew-job-notes"><b>From Josh:</b> ${esc(j.access)}</div>` : ''}
      <div class="sect" data-testid="crew-job-work">The quote</div>
      <div class="list" data-testid="crew-job-quote-card">${sc.summary && S.summary ? `<div class="qsum" data-testid="crew-scope-summary">${esc(S.summary)}</div>` : ''}<button class="row" data-testid="crew-job-quote" data-quote="${j.id}"><span class="ico"><svg><use href="#i-file"/></svg></span><span class="row-t"><span class="row-title">Open the quote</span><span class="row-sub wrap">${size}</span></span><svg class="chev"><use href="#i-chev"/></svg></button>${added}</div>
      <div class="sect">Dates &amp; crew</div>
      <div class="card note" data-testid="crew-job-crew">${esc(j.dates)}<br><span style="color:var(--text-secondary)">${esc(j.crew.join(', '))}</span></div>
      <div class="sect">Paints &amp; colours</div>
      <div class="list" data-testid="crew-job-paints">${paints}</div>
      <div class="sect">Files</div>
      <div class="list" data-testid="crew-job-files">${files}</div>
      <div class="sect">My reports</div>
      <div class="list" data-testid="crew-job-reports">${reports}</div>
      <div class="sect">Content · ${j.photos}</div>
      <div class="list" data-testid="crew-job-photos">${content}</div>`;
'''+s[b:]
sub("  function openJob(id){\n","""  // C23 — the card's second line: the address, or what is inside when the project is already named after the address
  const job = { allReports: false };
  const clientSub = (j) => (j.addr && j.addr !== j.name && !addrInName(j) ? j.addr : 'Details and directions');
  function openClient(id){
    const j = jobs.find(x => x.id === id); if (!j) return;
    $('#clientName').textContent = j.client;
    $('#clientBody').innerHTML = `<div class="cal-sheet-when" data-testid="crew-client-address">${esc(j.addr)}</div>${j.site ? `<div class="list" style="margin-top:14px"><a class="row" data-testid="crew-job-site-contact" href="tel:${j.site.phone.replace(/\\s/g, '')}" style="text-decoration:none;color:inherit"><span class="ico"><svg><use href="#i-phone"/></svg></span><span class="row-t"><span class="row-title">${esc(j.site.name)}</span><span class="row-sub">Site contact · ${esc(j.site.phone)}</span></span><span class="pill soon">Call</span></a></div>` : ''}`;
    $('#clientFoot').innerHTML = `<button class="btn btn-outline" data-x="1" data-testid="crew-client-close" style="flex:1;margin:0">Close</button><button class="btn btn-primary" data-maps="1" data-testid="crew-job-directions" style="flex:1;margin:0">Directions</button>`;
    $('#clientSheet').classList.remove('hide');
  }
  const closeClient = () => $('#clientSheet').classList.add('hide');
  function openJob(id, keep){ if (!keep) job.allReports = false;
""")
# the old work block goes; the quote row's click handler gains the rest
a=s.index("  // true when nothing is drawn between the label and the quote row"); b=s.index("  $('#jobBody').addEventListener('click', (e) => { const qb",a); e=s.index('\n',b)+1
s=s[:a]+"""  $('#jobBody').addEventListener('click', (e) => {
    const qb = e.target.closest('[data-quote]'); if (qb) { openQuote(qb.dataset.quote); return; }
    const c = e.target.closest('[data-client]'); if (c) { openClient(c.dataset.client); return; }
    const r = e.target.closest('[data-newreport]'); if (r) { openReportNew(r.dataset.newreport); return; }
    if (e.target.closest('[data-allreports]')) { job.allReports = true; const y = $('#jobBody').scrollTop; openJob($('[data-client]').dataset.client, true); $('#jobBody').scrollTop = y; }
  });
"""+s[e:]
sub("""  $('#jobReport').addEventListener('click', () => { const id = document.body.dataset.lastGo.split('/').pop(); openReportNew(id); });
  $('#jobDirections').addEventListener('click', () => { document.body.dataset.lastGo = 'maps'; });
""","""  $('#clientSheet').addEventListener('click', (e) => { if (e.target === $('#clientSheet') || e.target.closest('[data-x]')) { closeClient(); return; } if (e.target.closest('[data-maps]')) document.body.dataset.lastGo = 'maps'; });
""")
open(P,'w',encoding='utf-8').write(s)
