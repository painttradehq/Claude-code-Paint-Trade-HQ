import re
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = open(P, encoding='utf-8').read(); n = 0
def rep(old, new, count=1):
    global s, n
    c = s.count(old); assert c == count, (c, old[:100]); s = s.replace(old, new); n += 1
def rex(pat, fn):
    global s, n
    m = re.findall(pat, s, flags=re.S); assert len(m) == 1, (len(m), pat[:80]); s = re.sub(pat, fn, s, count=1, flags=re.S); n += 1

# ---------- CSS ----------
rep('/* ---- C12 — must reads */', '''/* ---- C13 — tick-off on the job page */
.scope-row{padding:0;gap:0;align-items:stretch}
.scope-row .scope-line{flex:1;min-width:0;display:flex;align-items:center;gap:14px;padding:14px 16px;text-align:left;min-height:64px}
.scope-row.tickable .scope-line{padding-left:0}
.tick{flex:none;width:54px;min-height:64px;display:flex;align-items:center;justify-content:center}
.tick-o{width:26px;height:26px;border-radius:50%;border:2px solid var(--border-strong);background:var(--surface);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;line-height:1;color:transparent}
.tick.on .tick-o{background:var(--success);border-color:var(--success);color:#fff}
.scope-row.done .row-title{color:var(--text-secondary)}
.row-done{display:block;font-size:12.5px;font-weight:600;color:var(--success);margin-top:3px}
.scope-prog{padding:0 4px 6px}
.scope-prog.all .bar i{background:var(--success)}
.scope-prog.all span{color:var(--success)}
.area-done{float:right;text-transform:none;letter-spacing:0;font-weight:600;color:var(--text-muted)}
.area-done.all{color:var(--success)}
/* ---- C12 — must reads */''')

# ---------- JS: the tick state ----------
rep("  const sc = { job: null, open: new Set(), hours: q.get('hours') === '1', summary: q.get('summary') !== '0' };",
'''  const sc = { job: null, open: new Set(), hours: q.get('hours') === '1', summary: q.get('summary') !== '0' };
  // ---- C13: tick-off — the crew tick each quoted line as done; one tick per line for the whole crew on the job, with who and when ----
  // live: GET /projects/mine/{id}/scope carries each line's `done`; POST /projects/mine/{id}/scope/lines/{line_id}/done {done}
  // &ticks=0 → a quote whose lines cannot be keyed (old format): the page as before · &ticks=mine → two of mine today · &ticks=all → every line done
  const TICKS_ON = q.get('ticks') !== '0';
  const tickStore = {};
  function tickState(j){
    if (!tickStore[j.id]) { const T = {}, S = scopeOf(j);
      if (q.get('ticks') === 'all') S.areas.forEach((a, ai) => a.lines.forEach((_, li) => { T[ai + '-' + li] = { by: 'Tom', me: false, when: 'Fri 10 Oct' }; }));
      else if (j.id === 'j1') { T['0-0'] = { by: 'Tom', me: false, when: 'Fri 10 Oct' }; if (q.get('ticks') === 'mine') { T['0-1'] = { by: 'you', me: true, when: 'today' }; T['1-0'] = { by: 'you', me: true, when: 'today' }; } }
      tickStore[j.id] = T; }
    return tickStore[j.id];
  }
  function myTicksToday(jid){
    const j = jobs.find(x => x.id === jid); if (!j || !TICKS_ON) return [];
    const T = tickState(j), out = [];
    scopeOf(j).areas.forEach((a, ai) => a.lines.forEach((l, li) => { const d = T[ai + '-' + li]; if (d && d.me && d.when === 'today') out.push(`${a.name}: ${l.name}`); }));
    return out;
  }''')

# ---------- JS: scopeHtml ----------
rep("    const hasDetail = (l) => !!(l.note || l.product || (showPhotos && l.photos && l.photos.length));",
    "    const hasDetail = (l) => !!(l.note || l.product || (showPhotos && l.photos && l.photos.length));\n    const tk = TICKS_ON, T = tk ? tickState(j) : {}; const nDone = Object.keys(T).length;")
rep("${sc.hours && a.hours ? ' · ' + hrs(a.hours) : ''}</span></div>\n      ${a.note ?",
    "${sc.hours && a.hours ? ' · ' + hrs(a.hours) : ''}</span>${tk ? (() => { const ad = a.lines.filter((_, li) => T[ai + '-' + li]).length; return `<span class=\"area-done ${ad === a.lines.length ? 'all' : ''}\" data-testid=\"crew-scope-area-done\">${ad} of ${a.lines.length}</span>`; })() : ''}</div>\n      ${a.note ?")
old_row = re.search(r"return `<button class=\"row scope-line\" data-testid=\"crew-scope-line\".*?</button>\$\{open && det \?", s, flags=re.S)
assert old_row
new_row = ("const d = T[k]; return `<div class=\"row scope-row ${tk ? 'tickable' : ''} ${d ? 'done' : ''}\">${tk ? `<button class=\"tick ${d ? 'on' : ''}\" data-testid=\"crew-scope-tick\" data-tick=\"${k}\" role=\"checkbox\" aria-checked=\"${!!d}\" aria-label=\"${esc(l.name)}, ${d ? 'done' : 'not done'}\"><span class=\"tick-o\">✓</span></button>` : ''}"
           "<button class=\"scope-line\" data-testid=\"crew-scope-line\" data-line=\"${k}\" aria-expanded=\"${open}\" ${det ? '' : 'data-plain=\"1\"'}><span class=\"row-t\"><span class=\"row-title\">${esc(l.name)}${l.qty ? ' · ' + esc(l.qty) + (l.unit ? ' ' + esc(l.unit) : '') : ''}</span><span class=\"row-sub\">${esc(l.sub)}${sc.hours && l.hours ? ' · ' + hrs(l.hours) : ''}</span>"
           "${d ? `<span class=\"row-done\" data-testid=\"crew-scope-done\">Done by ${esc(d.by)} · ${esc(d.when)}</span>` : ''}</span>${det ? '<svg class=\"chev\"><use href=\"#i-chev\"/></svg>' : ''}</button></div>${open && det ?")
s = s.replace(old_row.group(0), new_row); n += 1
rep("${sc.hours && S.hours ? ` · about ${hrs(S.hours)} planned` : ''}</span></div>${sc.summary && S.summary ?",
    "${sc.hours && S.hours ? ` · about ${hrs(S.hours)} planned` : ''}</span></div>${tk && nLines ? `<div class=\"prog scope-prog ${nDone === nLines ? 'all' : ''}\" data-testid=\"crew-scope-progress\"><div class=\"bar\"><i style=\"width:${Math.round(nDone / nLines * 100)}%\"></i></div><span>${nDone} of ${nLines} done</span></div>` : ''}${sc.summary && S.summary ?")
rep("    const row = e.target.closest('[data-line]'); if (!row || row.dataset.plain) return; const k = row.dataset.line; if (sc.open.has(k)) sc.open.delete(k); else sc.open.add(k); keepScroll = $('#jobBody').scrollTop; openJob(sc.job);",
    "    const tb = e.target.closest('[data-tick]'); if (tb) { const T = tickState(jobs.find(x => x.id === sc.job)), k = tb.dataset.tick; const on = !T[k]; if (on) T[k] = { by: 'you', me: true, when: 'today' }; else delete T[k]; document.body.dataset.lastGo = `POST /projects/mine/${sc.job}/scope/lines/${k}/done ${on}`; keepScroll = $('#jobBody').scrollTop; openJob(sc.job); return; }\n"
    "    const row = e.target.closest('[data-line]'); if (!row || row.dataset.plain) return; const k = row.dataset.line; if (sc.open.has(k)) sc.open.delete(k); else sc.open.add(k); keepScroll = $('#jobBody').scrollTop; openJob(sc.job);")

# ---------- JS: the daily report starts from today's ticks ----------
rep("checklist: Object.assign({}, r.checklist), notes: r.notes, editing: r.id, tried: false }", "checklist: Object.assign({}, r.checklist), notes: r.notes, editing: r.id, tried: false, doneFrom: false }")
rep(": { job: jid, site: '', hours: state.signedIn ? '2.6' : '7.5', done: [''], photos: 0,", ": { job: jid, site: '', hours: state.signedIn ? '2.6' : '7.5', done: (myTicksToday(jid).length ? myTicksToday(jid) : ['']), doneFrom: myTicksToday(jid).length > 0, photos: 0,")
rep("${linesHtml(form.done, 'done', 'e.g. Living room walls second coat')}${doneBad ? '<div class=\"err\">Add at least one line.</div>' : ''}</div>",
    "${linesHtml(form.done, 'done', 'e.g. Living room walls second coat')}${doneBad ? '<div class=\"err\">Add at least one line.</div>' : ''}${form.doneFrom ? '<div class=\"hint\" data-testid=\"crew-report-done-from\">From the lines you ticked today. Change them if you need to.</div>' : ''}</div>")
rep("if (forReport) { pickFor = 'clock'; form.job = jobId; const j = jobs.find(x => x.id === jobId); form.team = j ? j.crew.slice() : []; renderReportForm(); return; }",
    "if (forReport) { pickFor = 'clock'; form.job = jobId; const j = jobs.find(x => x.id === jobId); form.team = j ? j.crew.slice() : []; if (!form.editing && (form.doneFrom || form.done.every(x => !String(x).trim()))) { const m = myTicksToday(jobId); form.done = m.length ? m : ['']; form.doneFrom = m.length > 0; } renderReportForm(); return; }")
open(P, 'w', encoding='utf-8').write(s); print('edits', n, 'bytes', len(s.encode()))
