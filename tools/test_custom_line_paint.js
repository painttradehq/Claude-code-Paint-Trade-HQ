// Checks for custom-line-paint.html — a hand-typed line can carry a paint and a colour.
// Run: NODE_PATH=$(npm root -g) node tools/test_custom_line_paint.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'custom-line-paint.html');
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL  ' + name); } };
const T = (id) => `[data-testid="${id}"]`;

async function run(p, label, shot) {
  const txt = async (sel) => (await p.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();
  const has = async (sel) => (await p.locator(sel).count()) > 0;
  const vw = await p.evaluate(() => innerWidth);

  // ── Today
  await p.click('[data-mode="today"]');
  ok(/Today:/.test(await txt('.lead')) && (await txt(T('line-meta-l2'))) === '3h', `${label} today: the hand-typed line shows no paint`);
  await p.click(T('line-l2'));
  ok((await txt(T('panel-title'))) === 'Line details' && (await txt(T('panel-sub'))) === 'Custom · Labour', `${label} today: the panel opens`);
  ok(!(await has(T('panel-product-search'))) && !(await has(T('panel-paint'))) && (await has(T('panel-kind-labour'))) && (await has(T('panel-hours'))) && (await has(T('panel-note'))), `${label} today: no Product, no Paint block`);
  const box = await p.locator(T('line-panel')).boundingBox();
  ok(Math.abs(box.x + box.width - vw) < 1 && Math.abs(box.width - Math.min(640, vw)) < 1, `${label} the panel is on the right, 640 wide`);
  ok(await p.evaluate(() => { const r = document.querySelector('.pbar').getBoundingClientRect(); return !!document.elementFromPoint(r.left + 40, r.top + r.height / 2).closest('.pbar'); }), `${label} the black bar stays clickable over the panel`);
  await p.click(T('sheet-close')); ok(!(await p.locator(T('line-panel')).isVisible()), `${label} the panel closes`);
  await p.click('[data-scene="where"]');
  ok((await p.locator(T('paint-table') + ' tbody tr').count()) === 1 && (await has(T('paint-row-ww'))) && (await p.locator(T('client-doc') + ' tbody tr').count()) === 1 && (await p.locator(T('project-products-table') + ' tbody tr').count()) === 1, `${label} today: only the Library line's paint in all three places`);

  // ── Fixed
  await p.click('[data-mode="fixed"]'); await p.click('[data-scene="line"]');
  ok((await txt(T('line-meta-l2'))) === 'Dulux Weathershield Low Sheen · Monument · 3h' && (await txt(T('line-meta-l1'))) === '2 coats · Dulux Wash&Wear Low Sheen · Natural White · 8.4 L', `${label} fixed: the hand-typed line shows its paint and colour`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `clp-${label}-lines.png`) });
  await p.click(T('line-l2'));
  ok((await has(T('panel-product-search'))) && (await p.locator('[data-prod]:not([data-prod=""])').count()) === 4 && (await has(T('prod-none'))) && (await has(T('prod-new'))), `${label} fixed: the Product picker`);
  ok((await p.locator(T('prod-ws')).getAttribute('class')).includes('on') && (await p.inputValue(T('panel-colour'))) === 'Monument', `${label} fixed: the picked product and colour`);
  ok((await txt(T('paint-litres'))) === '— L' && /no coats or measured area/.test(await txt(T('paint-why'))) && (await p.locator(T('paint-mode-auto')).isDisabled()), `${label} fixed: litres by hand only`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `clp-${label}-panel.png`) });
  // search
  await p.click(T('panel-product-search')); await p.keyboard.type('aqua', { delay: 15 });
  ok((await p.locator('[data-prod]:not([data-prod=""])').count()) === 1 && (await has(T('prod-aq'))) && (await p.evaluate(() => document.activeElement.id)) === 'pq', `${label} search narrows and keeps the cursor`);
  await p.fill(T('panel-product-search'), 'zzz'); ok(await has(T('prod-nomatch')), `${label} no match`);
  await p.fill(T('panel-product-search'), '');
  // no product → colour and paint inputs go
  await p.click(T('prod-none')); ok(!(await has(T('panel-colour'))) && (await has(T('paint-pick-first'))), `${label} "No product on this line" clears the colour`);
  await p.click(T('prod-aq')); await p.fill(T('panel-colour'), 'Vivid White');
  await p.click(T('paint-mode-manual')); await p.fill(T('pl_paintl'), '1.8'); await p.fill(T('pl_paintnote'), 'two coats');
  ok((await txt(T('paint-litres'))) === '1.8 L' && (await txt(T('paint-why'))) === 'set by hand · two coats', `${label} litres set by hand`);
  await p.fill(T('panel-qty'), '10'); ok((await txt(T('panel-total'))) === '$280.00' && /10\.0 m² × \$28\.00 · 3h/.test(await txt(T('panel-calc'))), `${label} the footer follows the quantity`);
  await p.click(T('panel-save'));
  ok((await txt(T('toast'))) === 'Line saved' && (await txt(T('line-meta-l2'))) === 'Dulux Aquanamel Semi Gloss · Vivid White · 1.8 L · 3h', `${label} saved onto the line`);
  // where it shows
  await p.click('[data-scene="where"]');
  ok((await p.locator(T('paint-table') + ' tbody tr').count()) === 2 && (await txt(T('paint-litres-aq'))) === '1.8 L' && (await txt(T('paint-tins-aq'))) === '2 × 1 L' && (await txt(T('paint-cost-aq'))) === '$72.00' && /from the hand-typed line/i.test(await txt(T('paint-row-aq'))), `${label} the quote's Paint section lists it with tins and cost`);
  ok((await txt(T('paint-subtitle'))) === '2 products · 10.2 L needed · $261.00 at your prices', `${label} the subtitle counts it`);
  ok(/Dulux Aquanamel Semi Gloss Vivid White Living room/.test(await txt(T('client-row-aq'))) && /Dulux Aquanamel Semi Gloss 1\.8 L Vivid White/.test(await txt(T('product-row-aq'))), `${label} the client's table and the job list it`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `clp-${label}-where.png`), fullPage: true });
  // a product without litres: "set litres" opens the line
  await p.click('[data-mode="fixed"]'); await p.click('[data-scene="where"]');
  ok(/No litres yet/.test(await txt(T('paint-litres-ws'))) && (await txt(T('paint-why-ws'))) === 'typed by hand — set the litres on the line' && /set litres/.test(await txt(T('product-row-ws'))), `${label} without litres: listed, and says why`);
  await p.click(T('paint-set-ws')); ok((await p.locator(T('line-panel')).isVisible()) && (await p.evaluate(() => document.activeElement.id)) === 'pl_paintl', `${label} "set litres" opens the line at the litres box`);
  await p.fill(T('pl_paintl'), '3'); await p.click(T('panel-save'));
  ok((await txt(T('paint-litres-ws'))) === '3 L' && (await txt(T('paint-tins-ws'))) === '1 × 4 L', `${label} the row fills`);
  // only Labour carries a paint
  await p.click('[data-scene="line"]'); await p.click(T('line-l3'));
  ok((await txt(T('panel-sub'))) === 'Custom · Material' && !(await has(T('panel-product-search'))) && !(await has(T('panel-hours'))), `${label} a Material line has no Product block`);
  await p.click(T('panel-kind-labour')); ok((await has(T('panel-product-search'))) && (await has(T('panel-hours'))), `${label} switched to Labour, it has`);
  await p.click(T('sheet-close'));
  await p.click(T('line-l2')); await p.click(T('panel-kind-material')); ok(!(await has(T('panel-product-search'))), `${label} switched to Material, the block goes`);
  await p.click(T('panel-save')); ok((await txt(T('line-meta-l2'))) === '', `${label} and the paint is dropped from the line`);
  await p.click('[data-scene="where"]'); ok((await p.locator(T('paint-table') + ' tbody tr').count()) === 1 && (await has(T('where-empty'))), `${label} nothing of it listed any more`);
  // the Library line is untouched
  await p.click('[data-mode="fixed"]'); await p.click('[data-scene="line"]'); await p.click(T('line-l1'));
  ok(/A Library line/.test(await txt(T('toast'))) && !(await p.locator(T('line-panel')).isVisible()), `${label} the Library line is as today`);
  // Escape and the scrim close the panel
  await p.click(T('line-l2')); await p.keyboard.press('Escape'); ok(!(await p.locator(T('line-panel')).isVisible()), `${label} Escape closes`);
  await p.click(T('line-l2')); await p.mouse.click(20, 300); ok(!(await p.locator(T('line-panel')).isVisible()), `${label} a click outside closes`);
  ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), `${label} nothing runs off sideways`);
}

(async () => {
  const src = fs.readFileSync(FILE, 'utf8');
  ok(!/history\.(replaceState|pushState)|localStorage|sessionStorage|beforeunload|[^.\w]confirm\(|alert\(/.test(src), 'source: nothing the locked-down viewer blocks');
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }).catch(() => chromium.launch());
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + FILE); await p.waitForTimeout(500);
    await run(p, String(w), !!SHOTS);
    ok(errs.length === 0, `${w} no errors ${errs.join(' | ')}`);
    await p.close();
  }
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    // the host page is served from a named address: a sandboxed srcdoc frame inside a blank page crashes this browser build
    await p.route('http://viewer.test/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body style="margin:0"><iframe id="v" sandbox="allow-scripts" style="border:0;width:100vw;height:100vh"></iframe></body></html>' }));
    await p.goto('http://viewer.test/');
    await p.evaluate((html) => { document.getElementById('v').srcdoc = html; }, src); await p.waitForTimeout(800);
    const fr = p.frameLocator('#v');
    await fr.locator(T('line-l2')).click(); ok(await fr.locator(T('panel-product-search')).isVisible(), 'viewer: the panel opens with the picker');
    await fr.locator(T('paint-mode-manual')).click(); await fr.locator(T('pl_paintl')).fill('2'); await fr.locator(T('panel-save')).click();
    ok((await fr.locator(T('line-meta-l2')).innerText()).includes('2 L'), 'viewer: litres saved');
    await fr.locator('[data-scene="where"]').click(); ok((await fr.locator(T('paint-table') + ' tbody tr').count()) === 2, 'viewer: listed in the Paint section');
    await fr.locator('[data-mode="today"]').click(); ok((await fr.locator(T('paint-table') + ' tbody tr').count()) === 1, 'viewer: Today / Fixed switch works');
    await fr.locator('[data-scene="line"]').click(); await fr.locator(T('line-l2')).click();
    ok(await fr.locator('.pbar').evaluate((e) => { const r = e.getBoundingClientRect(); return !!document.elementFromPoint(r.left + 40, r.top + r.height / 2).closest('.pbar'); }), 'viewer: the black bar stays clickable over the panel');
    await fr.locator('[data-mode="fixed"]').click(); ok(!(await fr.locator(T('line-panel')).isVisible()), 'viewer: the bar works while the panel is open');
    ok(errs.length === 0, `viewer no errors ${errs.join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(`\n${pass} of ${pass + fail} checks passed`);
  process.exit(fail ? 1 : 0);
})();
