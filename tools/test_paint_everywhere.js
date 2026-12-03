// Run: NODE_PATH=$(npm root -g) node tools/test_paint_everywhere.js [shots-dir]
// A paint picked on a line shows everywhere — checks paint-everywhere.html at 1440 and 1024, then inside a locked-down viewer.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'paint-everywhere.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;
async function run(fr, p, L, shot, vw) {
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const click = async (s) => { await fr.locator(s).first().click(); await p.waitForTimeout(120); };
  const n = async (s) => await fr.locator(s).count();
  const flat = async (m) => ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${L} no sideways scroll — ${m}`);
  const snap = async (name) => { if (shot) await p.screenshot({ path: path.join(SHOTS, `paint-${name}-${shot}.png`), fullPage: true }); };
  const panelOn = async () => (await fr.locator(T('line-panel')).getAttribute('class')).includes('on');

  // 1 · the quote's Paint section — today
  await click('[data-scene="quote"]'); await click('[data-mode="today"]');
  ok((await n(`${T('paint-table')} tbody tr`)) === 1 && (await n(T('paint-row-ww'))) === 1, `${L} today: only the product with litres is in the Paint section`);
  ok((await txt(T('paint-subtitle'))) === '1 product · 8.4 L needed · $189.00 at your prices', `${L} today: the subtitle — ${await txt(T('paint-subtitle'))}`);
  ok((await txt(T('paint-nocov-note'))).startsWith('No coverage figure on Porter’s Ceiling Flat'), `${L} today: the coverage note names the ceiling paint`);
  ok((await txt(T('line-litres-l2'))).startsWith('— L') && (await txt(T('line-l2'))).includes('Dulux Aquanamel Semi Gloss') && (await txt(T('line-l2'))).includes('Colour: Vivid White'), `${L} today: the skirting line has its paint and colour, and no litres`);
  await snap('1-quote-today');
  // 3 · the job — today
  await click('[data-scene="job"]');
  ok((await n(`${T('project-products-table')} tbody tr`)) === 1 && (await n(T('project-products-from-quote'))) === 0, `${L} today: the job gets one product and has no way to bring the rest`);
  await snap('3-job-today');

  // 3 · the job — fixed, a job made from now on
  await click('[data-mode="fixed"]');
  ok((await n(`${T('project-products-table')} tbody tr`)) === 3, `${L} fixed: the job gets all three products`);
  ok((await txt(T('project-products-subtitle'))) === '3 products · 8.4 L · $189.00 at your cost prices', `${L} fixed: the job's subtitle — ${await txt(T('project-products-subtitle'))}`);
  ok((await txt(T('row-litres-aq'))) === 'set litres' && (await txt(T('row-tins-aq'))) === '—' && (await txt(T('row-cost-aq'))) === '—', `${L} fixed: a product without litres waits — set litres, no tins, no cost`);
  ok((await fr.locator(T('pm-colour-aq')).inputValue()) === 'Vivid White' && (await fr.locator(T('pm-colour-cf')).inputValue()) === 'Ceiling White', `${L} fixed: the colours came across from the quote`);
  await snap('3-job-fixed');
  await click(T('row-litres-aq')); await fr.locator(T('row-litres-input-aq')).fill('2'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  ok((await txt(T('row-litres-aq'))) === '2 L' && (await txt(T('row-tins-aq'))) === '2 × 1 L' && (await txt(T('row-cost-aq'))) === '$72.00', `${L} fixed: typing the litres fits the tins and the cost — ${await txt(T('row-tins-aq'))} ${await txt(T('row-cost-aq'))}`);
  await fr.locator(T('pm-colour-cf')).fill('Vintage Blue'); await p.keyboard.press('Tab'); await p.waitForTimeout(150);
  ok((await txt(T('toast'))) === 'Colour saved', `${L} fixed: a colour change is typed on the job's row`);
  await click(T('row-litres-cf')); await fr.locator(T('row-litres-input-cf')).fill('6'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  ok((await fr.locator(T('pm-colour-cf')).inputValue()) === 'Vintage Blue' && (await txt(T('row-tins-cf'))) === '2 × 4 L' && (await txt(T('row-cost-cf'))) === '$124.00', `${L} fixed: the colour stays, 6 L fits 2 × 4 L`);
  await flat('job');
  // a job made before this change
  await click(T('old-job'));
  ok((await n(`${T('project-products-table')} tbody tr`)) === 1, `${L} an older job has only the product that had litres`);
  await click(T('project-products-from-quote'));
  ok((await n(`${T('project-products-table')} tbody tr`)) === 3 && (await txt(T('toast'))) === '2 products added from EST-0036', `${L} Bring from the quote adds the two missing products — ${await txt(T('toast'))}`);
  ok((await txt(T('row-litres-ww'))) === '8.4 L' && (await txt(T('row-litres-cf'))) === 'set litres', `${L} Bring from the quote leaves the row already there and adds the others without litres`);
  await snap('3-job-brought');
  await click(T('project-products-from-quote'));
  ok((await n(`${T('project-products-table')} tbody tr`)) === 3 && (await txt(T('toast'))) === 'Nothing to add — every product on EST-0036 is already here', `${L} a second press adds nothing and says so`);

  // 1 · the quote's Paint section — fixed
  await click('[data-scene="quote"]');
  ok((await n(`${T('paint-table')} tbody tr`)) === 3 && (await n(T('paint-nocov-note'))) === 0, `${L} fixed: all three products are in the Paint section, and the separate coverage note is gone`);
  ok((await txt(T('paint-subtitle'))) === '3 products · 8.4 L needed · $189.00 at your prices', `${L} fixed: the subtitle counts three — ${await txt(T('paint-subtitle'))}`);
  ok((await txt(T('paint-litres-ww'))) === '8.4 L' && (await txt(T('paint-tins-ww'))) === '1 × 10 L' && (await txt(T('paint-cost-ww'))) === '$189.00', `${L} fixed: the product with litres reads as today`);
  ok((await txt(T('paint-litres-aq'))) === 'No litres yetset litres' && (await txt(T('paint-why-aq'))) === 'priced per lineal metre — set the litres on the line', `${L} fixed: the skirting paint is listed and says why it has no litres — ${await txt(T('paint-why-aq'))}`);
  ok((await txt(T('paint-why-cf'))) === 'no coverage figure — set the litres on the line, or add the m²/L in the Library', `${L} fixed: the ceiling paint says it has no coverage figure`);
  await snap('1-quote-fixed'); await flat('quote');
  await click(T('paint-set-aq'));
  const box = await fr.locator(T('line-panel')).evaluate((el) => { const r = el.getBoundingClientRect(); return { r: r.right, l: r.left, w: window.innerWidth }; });
  ok(await panelOn() && Math.abs(box.r - box.w) < 1 && box.l > box.w / 2 - 1 && (await txt(T('panel-title'))) === 'Skirting boards', `${L} set litres opens that line's panel on the right`);
  ok(await fr.locator(T('panel-done')).isDisabled() && (await txt(T('panel-why'))) === 'Priced per lineal metre, so there is no area to work from — set the litres by hand.', `${L} the panel says why and Done waits for litres`);
  await snap('1-quote-panel');
  await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok(!(await panelOn()) && (await txt(T('paint-litres-aq'))).startsWith('No litres yet'), `${L} Escape closes the panel and changes nothing`);
  await click(T('paint-set-aq')); await fr.locator(T('pl_paintl')).fill('2'); await click(T('panel-done'));
  ok(!(await panelOn()) && (await txt(T('paint-litres-aq'))) === '2 L' && (await txt(T('paint-tins-aq'))) === '2 × 1 L' && (await txt(T('paint-cost-aq'))) === '$72.00', `${L} litres typed on the line fill the row`);
  ok((await txt(T('paint-row-aq'))).includes('1 line by hand') && (await txt(T('paint-subtitle'))) === '3 products · 10.4 L needed · $261.00 at your prices', `${L} the row is marked by hand and the subtitle adds up — ${await txt(T('paint-subtitle'))}`);
  await click(T('paint-set-cf')); ok((await txt(T('panel-why'))) === 'This product has no coverage in the Library — set the litres by hand.', `${L} the ceiling line's panel says there is no coverage`);
  await click('[data-scene="client"]'); ok(!(await panelOn()), `${L} the black bar stays in reach while the panel is open`);

  // 2 · the client's preview
  ok((await n(`${T('client-doc')} tbody tr`)) === 3 && (await txt(T('client-row-aq'))) === 'Dulux Aquanamel Semi GlossVivid WhiteLiving room', `${L} the client's table lists every product with its colour, as today`);
  ok(!(await txt(T('client-doc'))).includes(' L') || !/\d L/.test(await txt(T('client-doc'))), `${L} the client never sees litres`);
  await snap('2-client'); await flat('client');
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: SHOTS ? 2 : 1 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForTimeout(400);
    await run(p.mainFrame(), p, `[${w}]`, SHOTS ? String(w) : null, w);
    ok(errs.length === 0, `[${w}] no page errors — ${errs.join(' | ')}`); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/font|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0;display:block"></iframe></body>');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(FILE, 'utf8')); await p.waitForTimeout(1000);
  await run(p.frames().find((x) => x !== p.mainFrame()), p, '[viewer]', null, 1440);
  ok(errs.length === 0, `[viewer] no errors — ${errs.join(' | ')}`); await p.close();
  await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
