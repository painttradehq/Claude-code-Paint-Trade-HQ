#!/usr/bin/env python3
"""Builds estimate-builder-terms.html from estimate-builder-paint.html: a Terms & conditions card under "Paint for this quote"."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
s = (ROOT / "estimate-builder-paint.html").read_text(encoding="utf-8")

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)

CSS = """
  /* ---- Terms & conditions card (terms in the builder) ---- */
  .termscard .thead{ flex-wrap:wrap; }
  .termscard .acts{ margin-left:auto; display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:flex-end; }
  .termscard .tt{ font-size:15px; font-weight:800; }
  .termscard .ts{ font-size:12.5px; color:var(--text-muted); margin-top:2px; }
  .termscard .own{ display:inline-block; background:var(--accent-bg); color:var(--accent); font-size:11.5px; font-weight:700; border-radius:999px; padding:2px 9px; margin-left:8px; vertical-align:1px; }
  .termscard .lnk{ border:none; background:none; color:var(--accent); font:inherit; font-size:12.5px; font-weight:600; cursor:pointer; padding:0; }
  .termscard select{ font:inherit; font-size:12.5px; font-weight:600; color:var(--text-primary); border:1px solid var(--border-strong); border-radius:8px; padding:6px 8px; background:var(--surface); max-width:220px; }
  .termscard .tbtn{ font:inherit; font-size:12.5px; font-weight:600; border-radius:8px; padding:7px 13px; cursor:pointer; border:1px solid var(--border-strong); background:var(--surface); color:var(--text-primary); display:inline-flex; align-items:center; gap:6px; }
  .termscard .tbtn svg{ width:14px; height:14px; }
  .termscard .tbtn.pri{ background:var(--accent); border-color:var(--accent); color:#fff; }
  .termscard .tbody{ column-count:2; column-gap:28px; margin-top:14px; }
  .termscard .term{ break-inside:avoid; margin-bottom:12px; font-size:13px; }
  .termscard .term .t{ display:block; font-weight:700; }
  .termscard .term .d{ display:block; color:var(--text-secondary); margin-top:2px; line-height:1.5; overflow-wrap:anywhere; }
  .termscard .tnote{ font-size:12.5px; color:var(--text-muted); margin-top:12px; }
  .termscard .tempty{ font-size:13.5px; color:var(--text-secondary); padding:16px 0 4px; }
  .termscard .tedit{ contain:inline-size; }
  .termscard .tmrow{ display:flex; gap:10px; padding:11px 0; border-bottom:1px solid var(--border); align-items:flex-start; }
  .termscard .tmrow .n{ flex:0 0 24px; font-family:var(--font-mono); font-size:13px; color:var(--text-muted); padding-top:8px; text-align:right; }
  .termscard .tmrow > div{ flex:1 1 0; min-width:0; }
  .termscard .tmrow .x{ flex:0 0 30px; }
  .termscard .tmrow input, .termscard .tmrow textarea{ width:100%; box-sizing:border-box; font:inherit; font-size:13px; border:1px solid var(--border-strong); border-radius:8px; padding:7px 9px; background:var(--surface); color:var(--text-primary); }
  .termscard .tmrow input{ font-weight:700; margin-bottom:6px; }
  .termscard .tmrow textarea{ min-height:58px; resize:vertical; line-height:1.45; }
  .termscard .tmrow .x{ border:none; background:none; color:var(--text-muted); cursor:pointer; padding:7px 4px; border-radius:6px; }
  .termscard .tmrow .x:hover{ color:var(--danger, #B3261E); background:var(--surface-sunken); }
  .termscard .tmrow .x svg{ width:16px; height:16px; }
  .termscard .tfoot{ display:flex; align-items:center; gap:12px; margin-top:12px; flex-wrap:wrap; }
  .termscard .tfoot .sp{ flex:1; }
  .protobar{ position:fixed; left:12px; bottom:12px; z-index:60; background:#1E1C1A; color:#fff; border-radius:10px; padding:7px 9px; font-size:11.5px; display:flex; gap:6px; align-items:center; box-shadow:0 6px 18px rgba(0,0,0,.25); }
  .protobar b{ font-weight:600; opacity:.75; margin-right:2px; }
  .protobar button{ font:inherit; font-size:11.5px; font-weight:600; border:1px solid rgba(255,255,255,.25); background:none; color:#fff; border-radius:6px; padding:4px 8px; cursor:pointer; }
  .protobar button.on{ background:#fff; color:#1E1C1A; }
"""
i_main = s.index('<main class="eb">')
i_style = s.rindex("</style>", 0, i_main)
s = s[:i_style] + CSS + s[i_style:]

# the card sits under the paint card
rep('<section class="totals paintcard" id="paintcard" data-testid="eb-paint"></section>`;',
    '<section class="totals paintcard" id="paintcard" data-testid="eb-paint"></section><section class="totals termscard" id="termscard" data-testid="eb-terms"></section>`;')
rep("$('#paper').innerHTML = h; renderTotals();\n}", "$('#paper').innerHTML = h; renderTotals(); renderTerms();\n}")

# the client view prints the quote's own terms, else the chosen template's; nothing when there are none
rep("""h += `<div class="sec"><div class="tag">Terms & conditions</div><div class="terms">${biz.terms.map(""",
    """if (termsFor(est).length) h += `<div class="sec" data-testid="cdoc-terms"><div class="tag">Terms & conditions</div><div class="terms">${termsFor(est).map(""")
rep("out.push({ lvl:'ok', text:'Terms and payment schedule from Settings' });",
    "out.push({ lvl:'ok', text: est.contract_terms ? 'Terms changed for this quote · payment schedule from Settings' : termsFor(est).length ? 'Terms and payment schedule from Settings' : 'No terms on this quote · payment schedule from Settings' });")

JS = r"""
// ============================================================ Terms & conditions card (under Paint for this quote)
const TPL_ALL = [
  { id:'tpl_res', name:'Residential repaint', is_default:true, terms: D.BUSINESS.terms },
  { id:'tpl_com', name:'Commercial and strata', terms: [
    ['Quote validity', 'This quote is valid for 14 days from the date issued.'],
    ['Payment', 'Progress claims are issued monthly and are payable within 14 days of the claim date.'],
    ['Access and hours', 'Work is carried out between 7 am and 5 pm on weekdays unless agreed in writing. After-hours work is priced separately.'],
    ['Site rules', 'Our crew follow the site induction and the building manager\'s rules. Delays caused by restricted access are charged at our hourly rate.'],
    ['Variations', 'Any change to scope, colour or substrate is priced and approved in writing before the work proceeds.'],
    ['Warranty', 'Workmanship is warranted as set out in the contract. Manufacturer warranties apply to the products used.'],
  ] },
];
let noSavedTerms = false;           // prototype state: a business that has written no terms
let termsDraft = null;              // rows while the card is being edited
const tpls = () => noSavedTerms ? [] : TPL_ALL;
const tplOf = (e) => tpls().find(t => t.id === e.terms_template_id) || tpls().find(t => t.is_default) || null;
const termsFor = (e) => e.contract_terms ? e.contract_terms : (tplOf(e) ? tplOf(e).terms : []);
const sameTerms = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function readTermsDraft(){ if (!termsDraft) return; $$('#termscard .tmrow').forEach((r, i) => { termsDraft[i] = [r.querySelector('input').value, r.querySelector('textarea').value]; }); }
function renderTerms(){
  const box = $('#termscard'); if (!box) return;
  const locked = est.status === 'accepted'; const own = !!est.contract_terms; const tpl = tplOf(est); const list = termsFor(est); const editing = !!termsDraft && !locked;
  const sub = editing ? 'Editing the terms for this quote only' : own ? `${list.length} term${list.length === 1 ? '' : 's'} · prints on the quote` : tpl ? `From your ${esc(tpl.name)} terms · ${list.length} term${list.length === 1 ? '' : 's'} · prints on the quote` : 'This quote has no terms';
  let acts = '';
  if (editing) acts = `<button class="tbtn" data-terms="cancel" data-testid="terms-cancel">Cancel</button><button class="tbtn pri" data-terms="done" data-testid="terms-done">${svg('check')}Done</button>`;
  else if (!locked){
    if (own && tpl) acts += `<button class="lnk" data-terms="reset" data-testid="terms-reset">Reset to your ${esc(tpl.name)} terms</button>`;
    if (!own && tpls().length > 1) acts += `<select data-testid="terms-template" aria-label="Terms template">${tpls().map(t => `<option value="${t.id}" ${tpl && t.id === tpl.id ? 'selected' : ''}>${esc(t.name)}${t.is_default ? ' (default)' : ''}</option>`).join('')}</select>`;
    if (list.length) acts += `<button class="tbtn" data-terms="edit" data-testid="terms-edit">${svg('edit')}Edit for this quote</button>`;
  }
  let body;
  if (editing) body = `<div class="tedit" data-testid="terms-editor">${termsDraft.map((r, i) => `<div class="tmrow"><span class="n">${i + 1}.</span><div><input type="text" value="${esc(r[0])}" placeholder="Heading, e.g. Quote validity" aria-label="Term ${i + 1} heading" data-testid="terms-title-${i}"><textarea placeholder="The wording the client reads" aria-label="Term ${i + 1} wording" data-testid="terms-text-${i}">${esc(r[1])}</textarea></div><button class="x" data-terms="remove" data-i="${i}" aria-label="Remove term ${i + 1}" data-testid="terms-remove-${i}">${svg('trash')}</button></div>`).join('')}</div>
      <div class="tfoot"><button class="lnk" data-terms="add" data-testid="terms-add">+ Add a term</button><span class="sp"></span><span class="tnote" style="margin:0">Only this quote changes. Your saved terms stay as they are.</span></div>`;
  else if (!list.length) body = `<div class="tempty" data-testid="terms-empty">This quote goes out without terms. ${locked ? '' : `<button class="lnk" data-terms="start" data-testid="terms-start">Add terms for this quote</button>`}</div><div class="tnote">To have terms on every quote, write them once in Quote setup › Terms.</div>`;
  else body = `<div class="tbody" data-testid="terms-list">${list.map((x, i) => `<div class="term"><span class="t">${i + 1}. ${esc(x[0])}</span><span class="d">${esc(x[1])}</span></div>`).join('')}</div>${locked ? `<div class="tnote" data-testid="terms-locked">This quote is accepted. Revise the quote to change its terms.</div>` : ''}`;
  box.innerHTML = `<div class="thead"><span class="anum">${svg('doc')}</span><div><div class="tt">Terms &amp; conditions${own && !editing ? `<span class="own" data-testid="terms-own">Changed for this quote</span>` : ''}</div><div class="ts" data-testid="terms-sub">${sub}</div></div><div class="acts">${acts}</div></div>${body}`;
}
document.addEventListener('click', (e) => {
  const x = e.target.closest('[data-terms]'); if (!x) { const p = e.target.closest('[data-proto]'); if (p) protoState(p.dataset.proto); return; }
  const a = x.dataset.terms; const tpl = tplOf(est);
  if (a === 'edit'){ termsDraft = clone(termsFor(est)); renderTerms(); const f = $('#termscard .tmrow input'); if (f) f.focus(); }
  if (a === 'start'){ termsDraft = [['', '']]; renderTerms(); const f = $('#termscard .tmrow input'); if (f) f.focus(); }
  if (a === 'add'){ readTermsDraft(); termsDraft.push(['', '']); renderTerms(); const all = $$('#termscard .tmrow input'); all[all.length - 1].focus(); }
  if (a === 'remove'){ readTermsDraft(); termsDraft.splice(+x.dataset.i, 1); renderTerms(); }
  if (a === 'cancel'){ termsDraft = null; renderTerms(); }
  if (a === 'done'){ readTermsDraft(); const rows = termsDraft.map(r => [r[0].trim(), r[1].trim()]).filter(r => r[0] || r[1]); termsDraft = null;
    if (tpl && sameTerms(rows, tpl.terms)) est.contract_terms = null; else est.contract_terms = rows.length ? rows : (tpl ? [] : null);
    if (est.contract_terms && !est.contract_terms.length && !tpl) est.contract_terms = null;
    renderTerms(); renderRail(); showToast(est.contract_terms ? 'Terms saved for this quote' : 'Terms unchanged'); }
  if (a === 'reset'){ est.contract_terms = null; renderTerms(); renderRail(); showToast(`Back to your ${tpl.name} terms`); }
});
document.addEventListener('change', (e) => { if (e.target.matches('#termscard select')){ est.terms_template_id = e.target.value; renderTerms(); showToast(`This quote uses your ${tplOf(est).name} terms`); } });
function showToast(m){ const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('show'); clearTimeout(window.__tt); window.__tt = setTimeout(() => t.classList.remove('show'), 2200); }
// prototype only: the four states of the card
function protoState(k){
  termsDraft = null; noSavedTerms = k === 'none'; if (k === 'none'){ est.contract_terms = null; }
  est.status = k === 'sent' ? 'sent' : k === 'accepted' ? 'accepted' : 'draft'; if (k === 'accepted'){ est.accepted_at = new Date(NOW).toISOString(); }
  $$('.protobar button').forEach(b => b.classList.toggle('on', b.dataset.proto === k)); render();
  const c = $('#termscard'); if (c) c.scrollIntoView({ block:'center' });
}
"""
rep("function renderPaper(){", JS + "function renderPaper(){")

BAR = """<div class="protobar" data-testid="protobar"><b>Prototype only:</b><button data-proto="draft" class="on">Draft</button><button data-proto="sent">Sent</button><button data-proto="accepted">Accepted</button><button data-proto="none">No saved terms</button></div>
"""
rep("</main>", "</main>\n" + BAR)
rep("<title>", "<title>Terms in the builder · ", 1) if s.count("<title>") == 1 else None
(ROOT / "estimate-builder-terms.html").write_text(s, encoding="utf-8")
print("wrote estimate-builder-terms.html", len(s))
