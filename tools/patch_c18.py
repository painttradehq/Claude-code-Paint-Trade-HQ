#!/usr/bin/env python3
"""Round C18 — the task list comes off the crew job page (prototype patch).

Takes out of c1-crew-shell.html: each area with its tasks, the ticks, the "n of N done" bar,
the opened task detail and its photo viewer, and the daily report's fill from ticks.
Keeps: "The work · N areas · M lines", the "what was quoted" card, Added work, Open the quote.
Run once on the C16 shell; every replacement is asserted.
"""
import io, re, sys
P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
s = io.open(P, encoding='utf-8').read()
n0 = len(s)

def drop_line(start, must_end=None):
    """remove the single line that starts with `start` (after leading spaces)"""
    global s
    m = re.search(r'^[ \t]*' + re.escape(start) + r'[^\n]*\n', s, flags=re.M)
    assert m, 'line not found: ' + start[:60]
    assert len(re.findall(r'^[ \t]*' + re.escape(start), s, flags=re.M)) == 1, 'not unique: ' + start[:60]
    s = s[:m.start()] + s[m.end():]

def swap(a, b, count=1):
    global s
    assert s.count(a) == count, f'expected {count} of: {a[:70]!r} got {s.count(a)}'
    s = s.replace(a, b)

# ---- CSS: the task rows, ticks, bar, area counts, opened detail, photo marks, viewer
for start in [
    '.scope-line .row-sub{', '.scope-line .chev{', '.scope-line[aria-expanded="true"] .chev{',
    '.scope-detail{', '.scope-detail .fact{', '.scope-detail .fact b{', '.scope-detail .grid{',
    '.ph svg.marks{', '.ph svg.marks *{',
    '.lb{', '.lb .ph{', '.lb .lb-cap{', '.lb .lb-x{',
    '#jobBody > .sect[data-testid="crew-scope-area"]{', '#jobBody .card.note + .list{',
    '#jobBody .scope-prog{', '#jobBody .scope-row .scope-line{', '#jobBody .scope-detail{',
    '/* ---- C13 — tick-off on the job page */',
    '.scope-row{', '.scope-row .scope-line{', '.scope-row.tickable .scope-line{',
    '.tick{', '.tick-o{', '.tick.on .tick-o{', '.scope-row.done .row-title{', '.row-done{',
    '.scope-prog{', '.scope-prog.all .bar i{', '.scope-prog.all span{', '.area-done{', '.area-done.all{',
]:
    drop_line(start)

# ---- HTML: the task photo viewer
drop_line('<div id="scopeLb" class="lb hide"')

# ---- the daily report: "What was done" no longer starts from ticks
swap(" if (!form.editing && (form.doneFrom || form.done.every(x => !String(x).trim()))) { const m = myTicksToday(jobId); form.done = m.length ? m : ['']; form.doneFrom = m.length > 0; } renderReportForm(); return; }",
     " renderReportForm(); return; }")
swap(", editing: r.id, tried: false, doneFrom: false }", ", editing: r.id, tried: false }")
swap("done: (myTicksToday(jid).length ? myTicksToday(jid) : ['']), doneFrom: myTicksToday(jid).length > 0, photos: 0,", "done: [''], photos: 0,")
swap("${form.doneFrom ? '<div class=\"hint\" data-testid=\"crew-report-done-from\">From the lines you ticked today. Change them if you need to.</div>' : ''}", "")

# ---- the job page
swap("    if (sc.job !== id) { sc.job = id; sc.open = new Set(); }   // C7 — the scope renders on the job page itself\n", "")
swap("$('#jobBody').scrollTop = keepScroll || 0; keepScroll = 0;", "$('#jobBody').scrollTop = 0;")
drop_line('let keepScroll = 0;')
# the quote row: 20 px under a card or a list; straight under the label when nothing is drawn between them
swap('${scopeHtml(j)}\n      <div class="list" style="margin-top:12px"><button class="row" data-testid="crew-job-quote"',
     '${scopeHtml(j)}\n      <div class="list" style="margin-top:${workBare(j) ? 0 : 20}px"><button class="row" data-testid="crew-job-quote"')

# ---- the scope block: state, tick store, renderer, handlers
a = s.index('  // ---- Follow-up E: the Scope screen')
b = s.index('  // ---- C7: the quote = the client\'s PDF')
old = s[a:b]
assert 'tickState' in old and 'scopeHtml' in old and "addEventListener('click'" in old
keep_hrs = re.search(r"^  const hrs = [^\n]*\n", old, flags=re.M).group(0)
keep_plural = re.search(r"^  const plural = [^\n]*\n", old, flags=re.M).group(0)
keep_scopeOf = re.search(r"^  const scopeOf = [^\n]*\n", old, flags=re.M).group(0)
added_line = re.search(r"^    const added = [^\n]*\n", old, flags=re.M).group(0)
new = (
"  // ---- The work on the job page (C18: the task list is gone — no areas, no tasks, no ticks, no bar; the quote row below shows the work) ----\n"
"  // GET /projects/mine/{id}/scope → the page uses only {summary, planned_hours, hours, areas[].lines.length, added_work[]}; nothing is ticked or posted\n"
"  const sc = { hours: q.get('hours') === '1', summary: q.get('summary') !== '0' };\n"
+ keep_hrs + keep_plural + keep_scopeOf +
"  // true when nothing is drawn between the label and the quote row (no summary card, no added work)\n"
"  const workBare = (j) => { const S = scopeOf(j); return !(sc.summary && S.summary) && !(S.added && S.added.length); };\n"
"  function scopeHtml(j){\n"
"    const S = scopeOf(j);\n"
"    const nLines = S.areas.reduce((n, a) => n + a.lines.length, 0);\n"
+ added_line +
"    return `<div class=\"sect\" data-testid=\"crew-job-work\">The work<span class=\"sect-sub\"> · ${plural(S.areas.length, 'area')} · ${plural(nLines, 'line')}${sc.hours && S.hours ? ` · about ${hrs(S.hours)} planned` : ''}</span></div>${sc.summary && S.summary ? `<div class=\"card note\" data-testid=\"crew-scope-summary\">${esc(S.summary)}</div>` : ''}${added}`;\n"
"  }\n"
"  $('#jobBody').addEventListener('click', (e) => { const qb = e.target.closest('[data-quote]'); if (qb) openQuote(qb.dataset.quote); });\n"
"\n"
)
s = s[:a] + new + s[b:]

for gone in ['tickState', 'myTicksToday', 'TICKS_ON', 'data-tick', 'crew-scope-tick', 'crew-scope-area', 'crew-scope-line', 'crew-scope-progress',
             'crew-scope-detail', 'crew-scope-photo', 'crew-scope-lightbox', 'scopeLb', 'doneFrom', 'crew-report-done-from', 'keepScroll', 'marksSvg', 'sc.open', 'sc.job', 'scope-row', 'scope-prog', 'area-done']:
    assert gone not in s, 'still there: ' + gone
for kept in ['crew-job-work', 'crew-scope-summary', 'crew-scope-added', 'crew-job-quote', 'openQuote(', 'workBare(']:
    assert kept in s, 'lost: ' + kept
io.open(P, 'w', encoding='utf-8').write(s)
print('ok', n0, '->', len(s))
