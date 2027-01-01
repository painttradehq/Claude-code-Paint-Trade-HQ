import { getDocument, Util } from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import S from '../vendor/open-takeoff/scale.cjs';
import { findRoom } from './detect.js';
import { readText, readPicture, suggest } from './read-page.js';
import { newProject, estimate, exportJson, exportCsv, SURFACES } from './painting.js';
globalThis.pdfjsWorker = worker; // pdf.js then works inside this one file, with no second script to load

const $ = (id) => document.getElementById(id), KEY = 'paint-takeoff-settings';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n2 = (v) => (v == null ? '–' : v.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const uid = () => Math.random().toString(36).slice(2, 9), makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let P = fresh(), doc = null, page = null, no = 1, info = null, pic = null, zoom = 1, tool = 'select', draft = [], sel = null, undo = [], job = 0;

function fresh() {
  const p = newProject();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { Object.assign(p.settings, s.settings, { height: null }); Object.assign(p.rates, s.rates); } } catch { /* private window */ }
  return p;
}
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify({ settings: P.settings, rates: P.rates })); } catch { /* private window */ } };
const say = (t) => { $('say').textContent = t; };
const mark = () => { undo.push(JSON.stringify(P)); if (undo.length > 60) undo.shift(); };

const TOOLS = { select: ['Select', 'Click a room, door or window. Drag a corner to fix it.'], find: ['Find room', 'Click inside a room to measure it.'], draw: ['Draw room', 'Click each corner, then press Finish.'], door: ['Add door', 'Click each doorway.'], window: ['Add window', 'Click each window.'], scale: ['Set scale', 'Click both ends of a length you know, such as a printed dimension.'] };
function drawTools() {
  $('tools').innerHTML = Object.entries(TOOLS).map(([k, t]) => `<button data-t="${k}" aria-pressed="${k === tool}" ${doc ? '' : 'disabled'}>${t[0]}</button>`).join('') + (tool === 'draw' ? '<button id="finish" class="main">Finish</button>' : '') + `<button id="del" ${sel ? '' : 'disabled'}>Delete</button>`;
}
$('tools').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'finish') return finish();
  if (b.id === 'del') return remove();
  tool = b.dataset.t; draft = []; say(TOOLS[tool][1]); draw();
};
function finish() {
  if (draft.length < 3) return say('A room needs at least three corners.');
  addRoom({ name: 'Room ' + (P.rooms.length + 1), pts: draft, notes: ['Drawn by hand.'] }); draft = []; draw();
}
function addRoom(r) { mark(); sel = uid(); P.rooms.push({ id: sel, page: no, checked: false, ...r }); }
function remove() { if (!sel) return; mark(); P.rooms = P.rooms.filter((r) => r.id !== sel); P.openings = P.openings.filter((o) => o.id !== sel); sel = null; draw(); }

$('file').onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  say('Opening ' + f.name + '…');
  try {
    const d = await getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
    doc = d; P = fresh(); P.name = f.name.replace(/\.pdf$/i, ''); undo = []; sel = null; zoom = 1;
    $('page').innerHTML = Array.from({ length: d.numPages }, (_, i) => `<option value="${i + 1}">Page ${i + 1} of ${d.numPages}</option>`).join('');
    $('page').hidden = d.numPages < 2; $('empty').hidden = true; $('sheet').hidden = false;
    await open(1);
  } catch (err) { say(err?.name === 'PasswordException' ? 'This PDF has a password. Save a copy without one and open that.' : 'This file could not be opened as a PDF.'); console.error(err); }
};
$('page').onchange = (e) => open(+e.target.value).catch(fail);
const fail = (e) => { console.error(e); say('That page could not be read.'); };

async function open(n) {
  const my = ++job; no = n; pic = null; draft = []; sel = null; tool = 'select';
  const pg = await doc.getPage(n), t = await readText(pg, Util); if (my !== job) return;
  page = pg; info = t; await paint();
  if (!P.scales[n] && info.scale.best) P.scales[n] = { ...info.scale.best, confirmed: false, source: 'sheet' };
  say(!info.items.length ? 'This page has no readable text, so it is probably a scan. Set the scale, then use Find room or Draw room.' : P.scales[n] ? `The sheet says ${P.scales[n].label}. Check it, then find the rooms.` : 'No scale was found. Use Set scale on a length you know.');
  draw();
}
let painting = null;
async function paint() {
  const fit = Math.max(300, $('view').clientWidth - 4) / info.width, css = fit * zoom, dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(css * dpr, Math.sqrt(16e6 / (info.width * info.height)));
  $('sheet').style.width = info.width * css + 'px'; $('sheet').style.height = info.height * css + 'px';
  painting?.cancel(); const vp = page.getViewport({ scale: k }), c = makeCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
  painting = page.render({ canvasContext: c.getContext('2d'), canvas: c, viewport: vp });
  try { await painting.promise; } catch (e) { if (e?.name === 'RenderingCancelledException') return; throw e; }
  const v = $('cv'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0);
}
const setZoom = (f) => { if (page) { zoom = Math.min(8, Math.max(1, zoom * f)); paint().then(draw, fail); } };
$('zi').onclick = () => setZoom(1.4); $('zo').onclick = () => setZoom(1 / 1.4);
$('undo').onclick = () => { if (undo.length) { P = JSON.parse(undo.pop()); pic = null; sel = null; draw(); } };

async function picture() {
  const k = P.scales[no].mPerPt; if (pic?.mPerPt === k) return pic;
  say('Reading the drawing…'); await new Promise((r) => setTimeout(r, 30));
  return (pic = await readPicture(page, info, k, makeCanvas));
}
async function auto() {
  const my = job, out = suggest(info, await picture()); if (my !== job) return;
  mark(); P.rooms = P.rooms.filter((r) => r.page !== no); P.openings = P.openings.filter((o) => o.page !== no);
  for (const r of out.rooms) P.rooms.push({ id: uid(), page: no, checked: false, ...r });
  for (const o of out.openings) P.openings.push({ id: uid(), page: no, ...o });
  const c = (k) => out.openings.filter((o) => o.kind === k).length;
  say(`Suggested ${out.rooms.length} rooms, ${c('door')} doors and ${c('window')} windows. Check each one.` + (out.failed.length ? ` Not measured: ${out.failed.map((f) => f.name).join(', ')}. Draw those by hand.` : '') + (out.rooms.length ? '' : ' Use Find room or Draw room.'));
  draw();
}

const at = (e) => { const b = $('ov').getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * info.width, ((e.clientY - b.top) / b.height) * info.height]; };
let drag = null;
$('ov').onpointerdown = (e) => {
  const h = e.target.dataset; if (tool !== 'select' || h.v == null) return;
  mark(); drag = { r: P.rooms.find((r) => r.id === sel), i: +h.v }; drag.r.checked = false; $('ov').setPointerCapture(e.pointerId); e.preventDefault();
};
$('ov').onpointermove = (e) => { if (drag) { drag.r.pts[drag.i] = at(e); overlay(); } };
$('ov').onpointerup = () => { if (drag) { drag = null; draw(); } };
$('ov').onclick = async (e) => {
  const p = at(e);
  if (tool === 'select') { if (e.target.dataset.v != null) return; sel = e.target.dataset.id || null; return draw(); }
  if (tool === 'draw') { draft.push(p); return overlay(); }
  if (tool === 'door' || tool === 'window') { mark(); sel = uid(); P.openings.push({ id: sel, page: no, kind: tool, at: p, code: '' }); return draw(); }
  if (tool === 'scale') { if (draft.length > 1) draft = []; draft.push(p); if (draft.length === 2) say('Type the real length under Scale.'); return draw(); }
  if (!P.scales[no]) return say('Set the scale first.');
  try {
    const m = await picture(), r = findRoom(m.map, p.map((v) => v * m.pxPerPt));
    if (r.error) return say(r.error);
    addRoom({ name: 'Room ' + (P.rooms.length + 1), pts: r.pts.map((q) => q.map((v) => v / m.pxPerPt)), notes: r.shape === 'traced' ? ['Irregular shape: check every corner.'] : [] }); say('Room added. Check its edges.'); draw();
  } catch (err) { fail(err); }
};
addEventListener('keydown', (e) => {
  if (/INPUT|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'Enter' && tool === 'draw' && e.target.tagName !== 'BUTTON') finish(); if (e.key === 'Escape') { draft = []; draw(); }
  if (e.key === 'Delete' || e.key === 'Backspace') remove(); if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); $('undo').click(); }
});

function overlay() {
  if (!info) return;
  const u = info.width / $('sheet').clientWidth, f = (p) => p.map((q) => q.join()).join(' ');
  $('ov').setAttribute('viewBox', `0 0 ${info.width} ${info.height}`);
  $('ov').innerHTML = P.rooms.filter((r) => r.page === no).map((r) => `<polygon data-id="${r.id}" points="${f(r.pts)}" fill="${r.checked ? '#1b8f4d' : '#ffe600'}" fill-opacity=".3" stroke="#111" stroke-width="${(r.id === sel ? 3 : 1.2) * u}"/>`
    + (r.id === sel ? r.pts.map((p, i) => `<circle data-v="${i}" cx="${p[0]}" cy="${p[1]}" r="${9 * u}" fill="#fff" stroke="#111" stroke-width="${2 * u}" style="touch-action:none;cursor:move"/>`).join('') : '')).join('')
    + P.openings.filter((o) => o.page === no).map((o) => `<g><circle data-id="${o.id}" cx="${o.at[0]}" cy="${o.at[1]}" r="${10 * u}" fill="${o.kind === 'door' ? '#c2410c' : '#1d4ed8'}" stroke="${o.id === sel ? '#ffe600' : '#fff'}" stroke-width="${3 * u}"/><text x="${o.at[0]}" y="${o.at[1] + 4.5 * u}" font-size="${13 * u}" font-weight="700" text-anchor="middle" fill="#fff" pointer-events="none">${o.kind === 'door' ? 'D' : 'W'}</text></g>`).join('')
    + (draft.length ? `<polyline points="${f(draft)}" fill="none" stroke="#d00" stroke-width="${2.5 * u}"/>` + draft.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${5 * u}" fill="#d00"/>`).join('') : '');
}

const num = (id, label, v, unit) => `<label class="in">${label}${unit ? ` (${unit})` : ''}<input id="${id}" data-set="${id}" type="number" min="0" step="any" inputmode="decimal" value="${v ?? ''}"></label>`;
function draw() {
  drawTools(); overlay();
  const s = P.scales[no], e = estimate(P), here = P.rooms.filter((r) => r.page === no), c = P.settings;
  $('s1').innerHTML = `<h2>Scale</h2><p>${s ? 'Using <b>' + esc(s.label) + '</b>' : 'Not set yet.'}</p>` + (info ? info.scale.warnings.map((w) => `<p class="warn">${esc(w)}</p>`).join('') : '')
    + (tool === 'scale' && draft.length === 2 ? '<label class="in">Real length (m, or 3600mm)<input id="len"></label><button id="setlen" class="main">Use this length</button>' : `<label class="in">Choose a scale<select id="ratio" ${doc ? '' : 'disabled'}><option value="">Pick</option>${[20, 25, 50, 75, 100, 125, 150, 200, 250, 500].map((r) => `<option ${s?.label === '1:' + r ? 'selected' : ''} value="${r}">1:${r}</option>`).join('')}</select></label>`)
    + (s ? `<label class="tick"><input type="checkbox" id="okscale" ${s.confirmed ? 'checked' : ''}>I checked it against a printed dimension</label><button id="auto" class="main">Find rooms, doors and windows</button>` : '');
  $('s2').innerHTML = `<h2>Rooms</h2>${num('height', 'Ceiling height', c.height, 'm')}` + (here.length ? here.map((r) => {
    const q = e.rooms.find((x) => x.id === r.id).q;
    return `<div class="room ${r.id === sel ? 'sel' : ''}" data-room="${r.id}"><div class="row"><input type="text" id="name-${r.id}" data-f="name" aria-label="Room name" value="${esc(r.name)}"><label class="tick"><input type="checkbox" id="ok-${r.id}" data-f="checked" ${r.checked ? 'checked' : ''}>Checked</label></div>`
      + (q ? `<p class="small">Floor ${n2(q.floor)} m², walls ${q.walls == null ? 'need a height' : n2(q.walls) + ' m²'}, perimeter ${n2(q.perimeter)} m. ${q.doorsTouching} door(s), ${q.windowsTouching} window(s).</p>` : '') + (r.notes || []).map((t) => `<p class="small ${/but the drawing|check|share/i.test(t) ? 'warn' : ''}">${esc(t)}</p>`).join('')
      + (r.id === sel ? num('rh-' + r.id, 'Different height', r.height, 'm') + `<div class="row">${SURFACES.slice(0, 4).map((x) => `<label class="tick"><input type="checkbox" id="k-${x.id}-${r.id}" data-skip="${x.id}" ${r.skip?.[x.id] ? '' : 'checked'}>${x.label}</label>`).join('')}</div>` : '') + '</div>';
  }).join('') : '<p>No rooms on this page yet.</p>');
  $('s3').innerHTML = `<h2>Opening sizes</h2><p class="small">Used when the drawing gives no size. Check them for this job.</p>` + num('doorW', 'Door width', c.doorW, 'm') + num('doorH', 'Door height', c.doorH, 'm') + num('winW', 'Window width', c.winW, 'm') + num('winH', 'Window height', c.winH, 'm') + `<label class="tick"><input type="checkbox" id="deduct" ${c.deduct ? 'checked' : ''}>Take openings off the wall area</label>`;
  $('s4').innerHTML = `<h2>${e.ready ? 'Checked estimate' : 'Draft estimate'}</h2>` + (e.todo.length ? `<p>Before you rely on this:</p><ul>${e.todo.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '')
    + `<table><thead><tr><th>Item</th><th>Qty</th><th>Rate $</th><th>Total $</th></tr></thead><tbody>${e.lines.map((l) => `<tr><td>${l.label}</td><td>${l.unit === 'ea' ? l.qty : n2(l.qty) + ' ' + l.unit}</td><td><input id="rate-${l.id}" data-rate="${l.id}" aria-label="${l.label} rate" type="number" min="0" step="any" inputmode="decimal" value="${l.rate ?? ''}"></td><td>${n2(l.total)}</td></tr>`).join('')}<tr><td>Subtotal</td><td colspan="3">${n2(e.subtotal)}</td></tr><tr><td>Markup</td><td colspan="3">${n2(e.markup)}</td></tr><tr><td>GST</td><td colspan="3">${n2(e.gst)}</td></tr><tr class="total"><td>Total</td><td colspan="3">$${n2(e.total)}</td></tr></tbody></table>`
    + num('markup', 'Markup', c.markup, '%') + num('gst', 'GST', c.gst, '%') + `<div class="row"><button data-copy="csv">Copy for a spreadsheet</button><button data-copy="json">Copy data</button></div><p id="copied" class="small" role="status"></p>`;
  $('undo').disabled = !undo.length; $('zi').disabled = $('zo').disabled = !doc;
}
const focusKeep = (fn) => { const id = document.activeElement?.id; fn(); if (id) $(id)?.focus({ preventScroll: true }); };
document.querySelector('aside').onchange = (e) => {
  const t = e.target, v = t.value === '' ? null : Math.max(0, +t.value), id = t.closest('[data-room]')?.dataset.room, r = P.rooms.find((q) => q.id === id);
  if (t.id === 'len') return;
  mark();
  if (t.id === 'ratio') { if (t.value) P.scales[no] = { label: '1:' + t.value, mPerPt: S.fromRatio(+t.value), confirmed: false, source: 'chosen' }; }
  else if (t.id === 'okscale') P.scales[no].confirmed = t.checked;
  else if (t.id === 'deduct') P.settings.deduct = t.checked;
  else if (t.dataset.rate) P.rates[t.dataset.rate] = v;
  else if (t.dataset.f === 'name') r.name = t.value;
  else if (t.dataset.f === 'checked') r.checked = t.checked;
  else if (t.dataset.skip) r.skip = { ...r.skip, [t.dataset.skip]: !t.checked };
  else if (t.id.startsWith('rh-')) r.height = v || null;
  else if (t.dataset.set) P.settings[t.dataset.set] = t.id === 'height' ? v || null : v ?? newProject().settings[t.dataset.set];
  remember(); setTimeout(() => focusKeep(draw)); // after Tab has moved the focus
};
document.querySelector('aside').onclick = async (e) => {
  const t = e.target;
  if (t.id === 'auto') return auto().catch(fail);
  if (t.id === 'setlen') {
    const m = S.parseLength($('len').value, 'm'), d = Math.hypot(draft[1][0] - draft[0][0], draft[1][1] - draft[0][1]);
    if (!(m > 0) || !(d > 0)) return say('Type a length such as 3.6 or 3600mm.');
    mark(); P.scales[no] = { mPerPt: S.fromCalibration(d, m), label: `1:${Math.round((m / d) * 72 / 0.0254)} (from a known length)`, confirmed: false, source: 'measured' }; draft = []; tool = 'select'; say('Scale set.'); return draw();
  }
  if (t.dataset.copy) {
    const text = t.dataset.copy === 'csv' ? exportCsv(P).slice(1) : JSON.stringify(exportJson(P), null, 2);
    try { await navigator.clipboard.writeText(text); $('copied').textContent = 'Copied.'; } catch { $('copied').textContent = 'The browser blocked copying.'; } return;
  }
  const id = t.closest('[data-room]')?.dataset.room;
  if (id && id !== sel && !t.closest('input,label')) { sel = id; draw(); }
};
draw();
