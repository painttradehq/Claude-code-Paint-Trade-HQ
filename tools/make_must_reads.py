#!/usr/bin/env python3
"""Settings › Crew app › Must reads (the owner's side of the crew chat's Round C12) — patches settings-crew-app.html into
settings-crew-must-reads.html: the list editor under Onboarding, "Read by n of total" with who has not, the line beside Save,
and the joining step on a phone. Every rep() asserts the exact count."""
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
s = open('settings-crew-app.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, f'expected {n} of {a[:70]!r}, found {c}'
    s = s.replace(a, b)

CSS = """
  /* ---- Settings › Crew app › Must reads ---- */
  .mr-item{ display:flex; gap:12px; align-items:flex-start; padding:14px 16px; border:1px solid var(--border-strong); border-radius:10px; background:var(--surface); margin-top:10px; }
  .mr-move{ display:flex; flex-direction:column; gap:2px; flex:0 0 26px; }
  .mr-move button{ border:1px solid var(--border); background:var(--surface); border-radius:6px; width:26px; height:22px; cursor:pointer; color:var(--text-secondary); display:flex; align-items:center; justify-content:center; padding:0; }
  .mr-move button svg{ width:13px; height:13px; } .mr-move button:disabled{ opacity:.3; cursor:default; }
  .mr-main{ flex:1 1 0; min-width:0; }
  .mr-title{ font-size:14.5px; font-weight:600; overflow-wrap:anywhere; }
  .mr-text{ font-size:13px; color:var(--text-secondary); margin-top:3px; line-height:1.45; white-space:pre-line; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; overflow-wrap:anywhere; }
  .mr-side{ flex:0 0 auto; display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end; max-width:46%; }
  .mr-lnk{ border:none; background:none; color:var(--accent); font:inherit; font-size:12.5px; font-weight:600; cursor:pointer; padding:0; text-decoration:underline; text-underline-offset:2px; white-space:nowrap; }
  .mr-tag{ font-size:11.5px; font-weight:600; color:var(--text-muted); background:var(--surface-sunken); border-radius:999px; padding:2px 8px; white-space:nowrap; }
  .mr-tag.chg{ color:var(--warning); }
  .mr-icon{ border:1px solid var(--border-strong); background:var(--surface); border-radius:8px; width:32px; height:32px; cursor:pointer; color:var(--text-secondary); display:flex; align-items:center; justify-content:center; padding:0; }
  .mr-icon svg{ width:15px; height:15px; } .mr-icon.del:hover{ color:var(--danger); border-color:var(--danger); }
  .mr-item.editing{ display:block; border-color:var(--accent); }
  .mr-f{ margin-top:10px; } .mr-f:first-child{ margin-top:0; }
  .mr-f label{ display:flex; justify-content:space-between; font-size:12.5px; font-weight:600; color:var(--text-secondary); margin-bottom:5px; }
  .mr-f label span{ font-family:var(--font-mono); font-weight:500; color:var(--text-muted); }
  .mr-f input, .mr-f textarea{ width:100%; box-sizing:border-box; font:inherit; font-size:14px; border:1px solid var(--border-strong); border-radius:8px; padding:9px 11px; background:var(--surface); color:var(--text-primary); }
  .mr-f textarea{ min-height:112px; resize:vertical; line-height:1.5; }
  .mr-err{ color:var(--danger); font-size:12.5px; font-weight:600; margin-top:8px; }
  .mr-acts{ display:flex; gap:8px; margin-top:12px; }
  .mr-foot{ display:flex; align-items:center; gap:12px; margin-top:14px; flex-wrap:wrap; }
  .mr-foot .mr-n{ font-size:12.5px; color:var(--text-muted); } .mr-foot .mr-sp{ flex:1; }
  .mr-empty{ border:1px dashed var(--border-strong); border-radius:10px; padding:18px; font-size:13.5px; color:var(--text-secondary); margin-top:10px; line-height:1.5; }
  .mr-empty b{ color:var(--text-primary); display:block; margin-bottom:2px; }
  .mr-empty .mr-acts{ flex-wrap:wrap; }
  .savebar .mr-line{ font-size:12.5px; color:var(--text-secondary); margin-right:6px; max-width:330px; line-height:1.35; text-align:right; }
  .mr-who{ width:100%; align-self:stretch; }
  .mr-who h5{ font-size:11.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:var(--text-muted); margin:0 0 8px; }
  .mr-who .p{ display:flex; align-items:center; gap:10px; padding:9px 0; border-bottom:1px solid var(--border); font-size:14px; }
  .mr-who .p i{ width:30px; height:30px; border-radius:99px; background:var(--accent-bg); color:var(--accent); font-style:normal; font-weight:700; font-size:12px; display:flex; align-items:center; justify-content:center; }
  .mr-who .all{ font-size:14px; color:var(--text-secondary); padding:6px 0; }
  .mr-who .fine{ font-size:12.5px; color:var(--text-muted); margin-top:14px; line-height:1.45; }
  .mr-ph{ padding:0 14px 14px; display:flex; flex-direction:column; gap:10px; min-height:520px; }
  .mr-ph .back{ color:var(--accent); font-weight:600; font-size:13px; } .mr-ph .prog{ display:flex; align-items:center; gap:8px; font-size:10.5px; color:var(--text-muted); }
  .mr-ph .prog u{ flex:1; height:3px; border-radius:9px; background:var(--border); position:relative; text-decoration:none; } .mr-ph .prog u::after{ content:''; position:absolute; left:0; top:0; bottom:0; width:75%; background:var(--accent); border-radius:9px; }
  .mr-ph .k{ font-size:10.5px; font-weight:700; letter-spacing:.08em; color:var(--text-muted); } .mr-ph .lead{ font-size:12.5px; color:var(--text-secondary); line-height:1.4; }
  .mr-ph .c{ border:1px solid var(--border); border-radius:14px; padding:12px; } .mr-ph .c b{ font-family:var(--font-display); font-size:15px; display:block; }
  .mr-ph .c p{ font-size:12.5px; line-height:1.45; margin:6px 0 0; white-space:pre-line; overflow-wrap:anywhere; } .mr-ph .c .g{ display:flex; justify-content:flex-end; margin-top:8px; }
  .mr-ph .c .g span{ border:1px solid var(--border-strong); border-radius:10px; padding:7px 12px; font-size:12.5px; font-weight:600; }
  .mr-ph .cta{ margin-top:auto; background:var(--accent); color:#fff; border-radius:12px; padding:13px; text-align:center; font-weight:600; font-size:14px; }
  .mr-ph .none{ font-size:12.5px; color:var(--text-muted); text-align:center; padding:40px 10px; line-height:1.5; }
  .mr-proto{ position:fixed; left:12px; bottom:12px; z-index:60; background:#1E1C1A; color:#fff; border-radius:10px; padding:7px 9px; font-size:11.5px; display:flex; gap:6px; align-items:center; box-shadow:0 6px 18px rgba(0,0,0,.25); }
  .mr-proto b{ font-weight:600; opacity:.75; } .mr-proto button{ font:inherit; font-size:11.5px; font-weight:600; border:1px solid rgba(255,255,255,.25); background:none; color:#fff; border-radius:6px; padding:4px 8px; cursor:pointer; } .mr-proto button.on{ background:#fff; color:#1E1C1A; }
"""
rep("  /* ---- Settings › Crew app ---- */", CSS + "  /* ---- Settings › Crew app ---- */")

SEC = """
    <section class="sec" data-testid="sec-must-reads">
      <h3>Must reads</h3>
      <p class="sd">The few things every crew member has to know — start and finish times, the rules in a client's home, safety on site. Each person reads them in the crew app and taps Got it: when they join, and again whenever you change the words.</p>
      <div id="mrList" data-testid="mr-list"></div>
    </section>
"""
i = s.index('data-testid="sec-onboarding"'); j = s.index("</section>", i) + len("</section>")
s = s[:j] + "\n" + SEC + s[j:]

rep("""  <button class="btn btn-ghost" id="cancelBtn" data-testid="set-cancel">Cancel</button>""",
    """  <div class="mr-line" id="mrLine" data-testid="mr-save-line" hidden>Changing the words asks every crew member to read it again.</div>
  <button class="btn btn-ghost" id="cancelBtn" data-testid="set-cancel">Cancel</button>""")

DRAWER = """
<div class="dscrim" id="mrScrim" hidden><div class="drawer" data-testid="mr-drawer">
  <div class="dhead"><div class="t"><h2 id="mrDT"></h2><div class="s" id="mrDS"></div></div><button class="dclose" id="mrClose" data-testid="mr-drawer-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
  <div class="dbody" id="mrDB"></div>
</div></div>
<div class="mr-proto" data-testid="mr-proto"><b>Prototype only:</b><button data-mrproto="some" class="on">With must reads</button><button data-mrproto="none">None yet</button></div>
"""
rep('<div class="dscrim" id="crScrim" hidden>', DRAWER + '<div class="dscrim" id="crScrim" hidden>')

# dirty tracking, cancel and save take the must reads with them
rep("function dirty(){ return fields.some(f => f.value !== saved[f.dataset.k]); }",
    "function dirty(){ return fields.some(f => f.value !== saved[f.dataset.k]) || mrDirty(); }")
rep("function refresh(){ const d = dirty(); bar.classList.toggle('show', d); saveBtn.disabled = !d; }",
    "function refresh(){ const d = dirty(); bar.classList.toggle('show', d); saveBtn.disabled = !d; $('#mrLine').hidden = !mrWordsChanged(); }\n  window.__refresh = refresh;")
rep("$('#cancelBtn').addEventListener('click', () => { fields.forEach(f => f.value = saved[f.dataset.k]); refresh(); });",
    "$('#cancelBtn').addEventListener('click', () => { fields.forEach(f => f.value = saved[f.dataset.k]); mrCancelAll(); refresh(); });")
rep("""  saveBtn.addEventListener('click', () => {
    const changed = fields.filter(f => f.value !== saved[f.dataset.k]).map(f => f.dataset.k);""",
    """  saveBtn.addEventListener('click', () => {
    if (mrDirty() && !mrValid()) return;
    const mrWas = mrDirty(); if (mrWas) mrSave();
    const changed = fields.filter(f => f.value !== saved[f.dataset.k]).map(f => f.dataset.k).concat(mrWas ? ['crew_must_reads'] : []);""")

JS = r"""
// ============================================================ Must reads (the owner's side)
const MR_MAX = 12, MR_T = 80, MR_W = 1500;
const MR_CREW = ['Mia Nguyen', 'Tom Reilly', 'Ana Souza', 'Dylan Hart', 'Priya Shah', 'Sam Okafor'];
const MR_EX = [
  { title: 'Start and finish', text: 'Be on site by 7:00 am, ready to work. Sign in on the app when you arrive and sign out when you leave.\nRunning late? Call before 6:45.' },
  { title: "In a client's home", text: 'Boot covers on or shoes off. No smoking or vaping on the property. Ask before you use a bathroom or a power point. Leave every room as you found it.' },
  { title: 'Safety on site', text: 'White card with you every day. Ladders footed or tied off. If you think you have found lead paint or asbestos, stop and call the office.' },
];
let mrSaved = MR_EX.map((x, i) => ({ id: 'mr' + (i + 1), ...x }));
let mrUnread = { mr1: [], mr2: ['Tom Reilly', 'Ana Souza'], mr3: ['Dylan Hart'] };   // names who have not tapped Got it, per saved must read
let mr = JSON.parse(JSON.stringify(mrSaved)); let mrEdit = null; let mrErr = null; let mrSeq = 10;
const mrFmt = (n) => n.toLocaleString('en-AU');
const mrSame = (a, b) => a.title.trim() === b.title.trim() && a.text.trim() === b.text.trim();
function mrDirty(){ return JSON.stringify(mr.map(x => [x.id, x.title.trim(), x.text.trim()])) !== JSON.stringify(mrSaved.map(x => [x.id, x.title.trim(), x.text.trim()])); }
function mrWordsChanged(){ return mr.some(x => { const o = mrSaved.find(y => y.id === x.id); return o && !mrSame(o, x); }); }
function mrRead(){ if (!mrEdit) return; const it = mr.find(x => x.id === mrEdit.id); const t = $('#mrTitle'), w = $('#mrText'); if (it && t && w){ it.title = t.value; it.text = w.value; } }
function renderMR(){
  const box = $('#mrList'); if (!box) return;
  if (!mr.length){ box.innerHTML = `<div class="mr-empty" data-testid="mr-empty"><b>No must reads yet.</b>Write the few things every crew member has to know. They read each one in the crew app and tap Got it, and you see here who has not.<div class="mr-acts"><button class="btn btn-primary small" data-mr="add" data-testid="mr-add">${svg('plus')} Add a must read</button><button class="btn btn-ghost small" data-mr="examples" data-testid="mr-examples">Start with three examples</button></div></div>`; return; }
  const rows = mr.map((x, i) => { const o = mrSaved.find(y => y.id === x.id); const isNew = !o; const chg = o && !mrSame(o, x);
    if (mrEdit && mrEdit.id === x.id) return `<div class="mr-item editing" data-testid="mr-item-${i}" data-id="${x.id}">
      <div class="mr-f"><label for="mrTitle">Title <span data-testid="mr-title-count">${x.title.length} / ${MR_T}</span></label><input type="text" id="mrTitle" maxlength="${MR_T}" value="${esc(x.title)}" placeholder="e.g. Start and finish" data-testid="mr-title"></div>
      <div class="mr-f"><label for="mrText">What they need to know <span data-testid="mr-text-count">${mrFmt(x.text.length)} / ${mrFmt(MR_W)}</span></label><textarea id="mrText" maxlength="${MR_W}" placeholder="A few plain lines. Line breaks are kept." data-testid="mr-text">${esc(x.text)}</textarea></div>
      ${mrErr === x.id ? `<div class="mr-err" data-testid="mr-err">Each must read needs a title and some words.</div>` : ''}
      <div class="mr-acts"><button class="btn btn-primary small" data-mr="done" data-testid="mr-done">Done</button><button class="btn btn-ghost small" data-mr="cancel" data-testid="mr-cancel">Cancel</button></div></div>`;
    const who = isNew ? `<span class="mr-tag" data-testid="mr-new-${i}">New · saves with the page</span>` : chg ? `<span class="mr-tag chg" data-testid="mr-changed-${i}">Changed · everyone reads it again</span>` : `<button class="mr-lnk" data-mr="who" data-testid="mr-read-${i}">Read by ${MR_CREW.length - (mrUnread[x.id] || []).length} of ${MR_CREW.length}</button>`;
    return `<div class="mr-item" data-testid="mr-item-${i}" data-id="${x.id}"><div class="mr-move"><button data-mr="up" ${i === 0 ? 'disabled' : ''} aria-label="Move up" data-testid="mr-up-${i}">${svg('chevu')}</button><button data-mr="down" ${i === mr.length - 1 ? 'disabled' : ''} aria-label="Move down" data-testid="mr-down-${i}">${svg('chevd')}</button></div>
      <div class="mr-main"><div class="mr-title" data-testid="mr-title-${i}">${esc(x.title) || '<span style="color:var(--text-muted)">No title yet</span>'}</div><div class="mr-text">${esc(x.text)}</div></div>
      <div class="mr-side">${who}<button class="mr-icon" data-mr="edit" aria-label="Edit ${esc(x.title)}" data-testid="mr-edit-${i}">${svg('edit')}</button><button class="mr-icon del" data-mr="remove" aria-label="Remove ${esc(x.title)}" data-testid="mr-remove-${i}">${svg('trash')}</button></div></div>`; }).join('');
  const full = mr.length >= MR_MAX;
  box.innerHTML = rows + `<div class="mr-foot"><button class="btn btn-ghost small" data-mr="add" data-testid="mr-add" ${full ? 'disabled' : ''}>${svg('plus')} Add a must read</button><span class="mr-n" data-testid="mr-count">${mr.length} of ${MR_MAX}${full ? ' · that is the most' : ''}</span><span class="mr-sp"></span><button class="btn btn-ghost small" data-mr="phone" data-testid="mr-preview">${svg('eye')} Preview on a phone</button></div>`;
}
function mrValid(){ mrRead(); const bad = mr.find(x => !x.title.trim() || !x.text.trim()); if (!bad) { mrErr = null; return true; } if (!mrEdit || mrEdit.id !== bad.id) mrEdit = { id: bad.id, was: { ...bad } }; mrErr = bad.id; renderMR(); const el = $('#mrTitle'); if (el){ el.scrollIntoView({ block: 'center' }); (bad.title.trim() ? $('#mrText') : el).focus(); } return false; }
function mrSave(){ mrRead(); mrEdit = null; mr.forEach(x => { x.title = x.title.trim(); x.text = x.text.trim(); const o = mrSaved.find(y => y.id === x.id); if (!o || !mrSame(o, x)) mrUnread[x.id] = [...MR_CREW]; });
  mrSaved = JSON.parse(JSON.stringify(mr)); renderMR(); }
function mrCancelAll(){ mr = JSON.parse(JSON.stringify(mrSaved)); mrEdit = null; mrErr = null; renderMR(); }
function mrOpen(title, sub, body){ $('#mrDT').textContent = title; $('#mrDS').textContent = sub; $('#mrDB').innerHTML = body; $('#mrScrim').hidden = false; }
function mrClose(){ $('#mrScrim').hidden = true; }
function mrPhone(){ mrRead(); const list = mr.filter(x => x.title.trim() || x.text.trim());
  mrOpen('The Must reads step on the phone', 'What a new crew member sees when joining, before the agreement.', `<div class="phone"><div class="bar">9:41</div><div class="mr-ph" data-testid="mr-phone">${list.length ? `<div class="back">‹ Back</div><div class="prog"><u></u>Step 4 of 5</div><div class="k">MUST READS</div><div class="lead">Sano Painting asks every crew member to read these. Tap Got it on each one.</div>${list.map(x => `<div class="c"><b>${esc(x.title)}</b><p>${esc(x.text)}</p><div class="g"><span>Got it</span></div></div>`).join('')}<div class="cta">Continue</div>` : `<div class="none">With no must reads, joining has no Must reads step.</div>`}</div></div><div class="dnote">People already on your crew get a row on their Dashboard — "${list.length === 1 ? '1 thing to read' : list.length + ' things to read'}" — and one buzz on their phone.</div>`); }
function mrWho(id){ const x = mrSaved.find(y => y.id === id); const un = mrUnread[id] || []; const ini = (n) => n.split(' ').map(p => p[0]).join('').slice(0, 2);
  mrOpen(x.title, `Read by ${MR_CREW.length - un.length} of ${MR_CREW.length}`, `<div class="mr-who" data-testid="mr-who">${un.length ? `<h5>Not read yet · ${un.length}</h5>${un.map(n => `<div class="p" data-testid="mr-who-name"><i>${esc(ini(n))}</i>${esc(n)}</div>`).join('')}` : `<div class="all" data-testid="mr-who-all">Everyone on your crew has read this.</div>`}<div class="fine">Counts everyone on your crew, including people who have not signed in yet. People you have removed and people waiting for approval are not counted.</div></div>`); }
document.addEventListener('click', (e) => {
  const pr = e.target.closest('[data-mrproto]'); if (pr){ const none = pr.dataset.mrproto === 'none'; mrSaved = none ? [] : MR_EX.map((x, i) => ({ id: 'mr' + (i + 1), ...x })); mrUnread = { mr1: [], mr2: ['Tom Reilly', 'Ana Souza'], mr3: ['Dylan Hart'] }; mrCancelAll(); $$('.mr-proto button').forEach(b => b.classList.toggle('on', b === pr)); window.__refresh && window.__refresh(); $('[data-testid="sec-must-reads"]').scrollIntoView({ block: 'start' }); return; }
  if (e.target.id === 'mrScrim' || e.target.closest('#mrClose')){ mrClose(); return; }
  const x = e.target.closest('[data-mr]'); if (!x) return; const a = x.dataset.mr; const row = x.closest('[data-id]'); const id = row ? row.dataset.id : null; const i = mr.findIndex(y => y.id === id);
  if (a === 'who'){ mrWho(id); return; }
  if (a === 'phone'){ mrPhone(); return; }
  mrRead();
  if (a === 'examples'){ mr = MR_EX.map(z => ({ id: 'n' + (++mrSeq), ...z })); mrEdit = null; }
  if (a === 'add' && mr.length < MR_MAX){ if (mrEdit){ const cur = mr.find(y => y.id === mrEdit.id); if (cur && !cur.title.trim() && !cur.text.trim()) mr = mr.filter(y => y !== cur); } const n = { id: 'n' + (++mrSeq), title: '', text: '' }; mr.push(n); mrEdit = { id: n.id, was: null }; mrErr = null; }
  if (a === 'edit'){ mrEdit = { id, was: { ...mr[i] } }; mrErr = null; }
  if (a === 'done'){ const it = mr.find(y => y.id === mrEdit.id); if (!it.title.trim() || !it.text.trim()){ mrErr = it.id; } else { mrEdit = null; mrErr = null; } }
  if (a === 'cancel'){ const it = mr.find(y => y.id === mrEdit.id); if (mrEdit.was) Object.assign(it, mrEdit.was); else mr = mr.filter(y => y !== it); mrEdit = null; mrErr = null; }
  if (a === 'remove'){ mr.splice(i, 1); if (mrEdit && mrEdit.id === id) mrEdit = null; }
  if (a === 'up' && i > 0){ [mr[i - 1], mr[i]] = [mr[i], mr[i - 1]]; }
  if (a === 'down' && i < mr.length - 1){ [mr[i + 1], mr[i]] = [mr[i], mr[i + 1]]; }
  renderMR(); window.__refresh && window.__refresh();
  if (a === 'add' || a === 'edit'){ const t = $('#mrTitle'); if (t) t.focus(); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'mrTitle' || e.target.id === 'mrText'){ mrRead(); const it = mr.find(y => y.id === mrEdit.id); $('[data-testid="mr-title-count"]').textContent = `${it.title.length} / ${MR_T}`; $('[data-testid="mr-text-count"]').textContent = `${mrFmt(it.text.length)} / ${mrFmt(MR_W)}`; window.__refresh && window.__refresh(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#mrScrim').hidden) mrClose(); });
window.__mrFill = (n) => { while (mr.length < n) mr.push({ id: 'x' + mr.length, title: 'Extra ' + mr.length, text: 'Words.' }); renderMR(); window.__refresh && window.__refresh(); };
window.__mrReset = () => { mrCancelAll(); window.__refresh && window.__refresh(); };
"""
rep("  // ---- dirty tracking + save bar ----", JS + "  renderMR();\n  // ---- dirty tracking + save bar ----")
rep("<title>", "<title>Must reads · ")
# works inside a locked-down viewer (no address bar to write to), and opens straight on the Crew app page
rep("history.replaceState(null, '', '?page=' + a.dataset.page); show(a.dataset.page);", "try { history.replaceState(null, '', '?page=' + a.dataset.page); } catch (_) { /* a sandboxed viewer has no address to change */ } show(a.dataset.page);")
rep("const pageName = params.get('page') || 'business';", "const pageName = params.get('page') || 'crew';")
rep("  window.addEventListener('beforeunload', e => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });\n", "")
open('settings-crew-must-reads.html', 'w', encoding='utf-8').write(s)
print('wrote settings-crew-must-reads.html', len(s))
