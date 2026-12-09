// Checks for job-paint-editable.html — the job's Paint card with the tins, the prices and the by-the-tin rows editable.
// Run: NODE_PATH=$(npm root -g) node tools/test_job_paint_editable.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'job-paint-editable.html');
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL  ' + name); } };
const T = (id) => `[data-testid="${id}"]`;

async function run(p, label, shot) {
  const txt = async (sel) => (await p.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();
  const has = async (sel) => (await p.locator(sel).count()) > 0;

  // ── Today: the card as in Josh's picture
  await p.click('[data-mode="today"]');
  ok((await txt(T('mode-tag'))) === 'TODAY' || (await txt(T('mode-tag'))) === 'Today', `${label} today: the tag`);
  ok((await txt(T('project-products-subtitle'))) === '4 products · 20 L · $202.75 at your cost prices', `${label} today: the subtitle is the picture's`);
  ok((await txt(T('row-tins-r1'))) === '1 × 15L' && (await txt(T('row-tinsub-r1'))) === '15 L bought · 1 tin' && /no price/.test(await txt(T('row-cost-r1'))), `${label} today: 10 L of Porter's is one 15 L tin, no price`);
  ok((await txt(T('row-tins-r3'))) === '1 × 4L' && (await txt(T('row-tinsub-r3'))) === 'added by the tin' && (await txt(T('row-cost-r3'))) === '$85.00' && (await txt(T('row-litres-r3'))) === '—', `${label} today: the by-the-tin row`);
  ok((await txt(T('row-cost-r4'))) === '$117.75', `${label} today: the ceiling paint's cost`);
  ok(!(await has('[data-tedit]')) && !(await has('[data-tprice]')) && !(await has(T('tins-editor-r1'))), `${label} today: no edit tins, no set price`);
  ok((await p.inputValue(T('row-colour-r1'))) === 'Blue Fin' && (await p.inputValue(T('row-code-r2'))) === "Porter's Vintage Blue – master bedroom walls", `${label} today: the colour boxes`);
  // litres still editable today
  await p.click(T('row-litres-r1')); await p.fill(T('row-litres-input-r1'), '16'); await p.keyboard.press('Enter');
  ok((await txt(T('row-litres-r1'))) === '16 L' && (await txt(T('row-tins-r1'))) === '1 × 15L + 1 × 1L', `${label} today: litres change, the tins re-fit`);
  await p.click('[data-reset]');
  if (shot) await p.screenshot({ path: path.join(SHOTS, `jpe-${label}-today.png`), fullPage: true });

  // ── Editable
  await p.click('[data-mode="edit"]');
  ok((await p.locator('[data-tedit]').count()) === 4 && (await p.locator('[data-tprice]').count()) === 2, `${label} editable: edit tins on every row, set price where there is none`);
  ok((await txt(T('row-litres-r3'))) === 'set litres' && (await txt(T('row-litres-r4'))) === 'set litres', `${label} editable: set litres on the by-the-tin rows`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `jpe-${label}-editable.png`), fullPage: true });
  // edit tins: 15 L → one 10 L tin
  await p.click(T('row-tins-edit-r1'));
  ok((await has(T('tins-editor-r1'))) && (await p.locator('[data-tcount="r1"]').count()) === 5 && (await p.inputValue(T('tin-count-r1-15L'))) === '1' && (await p.inputValue(T('tin-count-r1-10L'))) === '0', `${label} the editor lists the product's five sizes with today's count`);
  ok((await p.inputValue(T('tin-price-r1-10L'))) === '377' && (await p.inputValue(T('tin-price-r1-15L'))) === '' && (await p.locator(T('tin-price-r1-15L')).getAttribute('class')).includes('empty'), `${label} each size shows its price; the unpriced one is marked`);
  await p.fill(T('tin-count-r1-15L'), '0'); await p.fill(T('tin-count-r1-10L'), '1');
  ok((await txt(T('row-tins-r1'))) === '1 × 10L' && (await txt(T('row-tinsub-r1'))) === 'set by hand · 10 L bought' && (await txt(T('row-cost-r1'))) === '$377.00', `${label} one 10 L tin, set by hand, $377`);
  ok((await txt(T('tins-sum-r1'))) === '1 × 10L · 10 L · $377.00' && (await txt(T('project-products-subtitle'))) === '4 products · 20 L · $579.75 at your cost prices', `${label} the editor's sum and the card's total follow`);
  ok(await p.evaluate(() => document.activeElement.getAttribute('data-testid') === 'tin-count-r1-10L'), `${label} the cursor stays where it was typed`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `jpe-${label}-editor.png`), fullPage: true });
  await p.click(T('tins-done-r1'));
  ok(!(await has(T('tins-editor-r1'))) && (await txt(T('row-tins-r1'))) === '1 × 10L' && (await has(T('row-tins-edit-r1'))), `${label} Done closes the editor in one click and keeps the tins`);
  // a short buy is flagged
  await p.click(T('row-tins-edit-r1')); await p.fill(T('tin-count-r1-10L'), '0'); await p.fill(T('tin-count-r1-4L'), '2');
  ok((await txt(T('row-short-r1'))) === '2 L short' && (await txt(T('row-cost-r1'))) === '$338.00', `${label} tins that hold less than the litres say how short`);
  // litres change keeps the hand tins
  await p.click(T('tins-done-r1')); await p.click(T('row-litres-r1')); await p.fill(T('row-litres-input-r1'), '8'); await p.keyboard.press('Enter');
  ok((await txt(T('row-litres-r1'))) === '8 L' && (await txt(T('row-tins-r1'))) === '2 × 4L' && !(await has(T('row-short-r1'))), `${label} the tins set by hand stay when the litres change`);
  // back to auto
  await p.click(T('row-tins-edit-r1')); await p.click(T('tins-auto-r1'));
  ok((await txt(T('row-tins-r1'))) === '1 × 15L' && (await txt(T('row-tinsub-r1'))) === '15 L bought · 1 tin' && /fitted for you/.test(await txt(T('toast'))), `${label} Back to auto hands the tins back`);
  // set price where there is none
  await p.click(T('row-price-r2'));
  ok((await has(T('tins-editor-r2'))) && await p.evaluate(() => document.activeElement.getAttribute('data-testid') === 'tin-price-r2-15L'), `${label} set price opens the editor at the empty price`);
  await p.keyboard.type('520');
  ok((await txt(T('row-cost-r2'))) === '$520.00' && !(await p.locator(T('tin-price-r2-15L')).getAttribute('class')).includes('empty') && (await txt(T('tins-sum-r2'))) === '1 × 15L · 15 L · $520.00', `${label} a typed price fills the cost`);
  ok((await txt(T('row-tins-r2'))) === '1 × 15L' && (await txt(T('row-tinsub-r2'))) === 'set by hand · 15 L bought', `${label} typing a price keeps the tins as they stand`);
  ok(/for this job only/.test(await txt(T('tins-editor-r2'))), `${label} the editor says the price is for this job only`);
  await p.click(T('tins-done-r2'));
  ok(/no price/.test(await txt(T('row-cost-r1'))) && (await txt(T('row-cost-r2'))) === '$520.00', `${label} the price is this row's alone`);
  // a by-the-tin row: change the count and the size
  await p.click(T('row-tins-edit-r3'));
  ok((await p.inputValue(T('tin-count-r3-4L'))) === '1' && !(await has(T('tins-auto-r3'))), `${label} a by-the-tin row opens with its tin; no Back to auto without litres`);
  await p.fill(T('tin-count-r3-4L'), '2'); await p.fill(T('tin-price-r3-4L'), '79.5');
  ok((await txt(T('row-tins-r3'))) === '2 × 4L' && (await txt(T('row-cost-r3'))) === '$159.00' && (await txt(T('row-tinsub-r3'))) === 'set by hand · 8 L bought', `${label} its count and price change`);
  await p.click(T('tins-done-r3'));
  // set litres on a by-the-tin row
  await p.click(T('row-litres-r4')); await p.fill(T('row-litres-input-r4'), '12'); await p.keyboard.press('Enter');
  ok((await txt(T('row-litres-r4'))) === '12 L' && (await txt(T('row-tins-r4'))) === '1 × 15L' && (await txt(T('row-tinsub-r4'))) === '15 L bought · 1 tin' && (await txt(T('row-cost-r4'))) === '$117.75', `${label} set litres turns it into a by-the-litre row and fits the tins`);
  // colour boxes and remove, as today
  await p.fill(T('row-colour-r3'), 'Whisper White');
  await p.click(T('row-tins-edit-r4')); await p.click(T('tins-done-r4'));
  ok((await p.inputValue(T('row-colour-r3'))) === 'Whisper White', `${label} a typed colour stays`);
  await p.click(T('product-remove-r4'));
  ok((await p.locator(T('project-products-table') + ' tbody tr').count()) === 3 && /^3 products/.test(await txt(T('project-products-subtitle'))), `${label} × removes the row`);
  await p.click(T('project-products-toggle')); ok(/works as it does today/.test(await txt(T('toast'))), `${label} Add paint is as today`);

  // ── Tin fitting: priced sizes first
  await p.click('[data-reset]'); await p.click('[data-fit="priced"]');
  ok((await txt(T('row-tins-r1'))) === '1 × 10L' && (await txt(T('row-cost-r1'))) === '$377.00' && (await txt(T('project-products-subtitle'))) === '4 products · 20 L · $956.75 at your cost prices', `${label} priced sizes first: 10 L is one 10 L tin at $377`);
  await p.click(T('row-litres-r1')); await p.fill(T('row-litres-input-r1'), '12'); await p.keyboard.press('Enter');
  ok((await txt(T('row-tins-r1'))) === '1 × 10L + 1 × 2L' && (await txt(T('row-cost-r1'))) === '$482.00', `${label} priced sizes first: 12 L`);
  await p.click('[data-mode="today"]');
  ok((await txt(T('row-tins-r2'))) === '1 × 10L' && !(await has('[data-tedit]')), `${label} the fitting switch works without the editing`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `jpe-${label}-priced.png`), fullPage: true });
  await p.click('[data-fit="today"]'); await p.click('[data-reset]'); await p.click('[data-mode="edit"]');
  ok((await txt(T('row-tins-r1'))) === '1 × 15L' && (await p.locator('[data-tedit]').count()) === 4, `${label} Reset brings the picture's rows back`);

  // ── layout
  await p.click(T('row-tins-edit-r1'));
  ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), `${label} nothing runs off sideways with the editor open`);
  ok(await p.evaluate(() => { const c = document.querySelector('[data-testid="project-products-card"]').getBoundingClientRect(), e = document.querySelector('[data-testid="tins-editor-r1"]').getBoundingClientRect(); return e.left >= c.left && e.right <= c.right + 0.5; }), `${label} the editor sits inside the card`);
  ok(await p.evaluate(() => { const r = document.querySelector('.pbar').getBoundingClientRect(); return !!document.elementFromPoint(r.left + 40, r.top + r.height / 2).closest('.pbar'); }), `${label} the black bar stays clickable`);
  await p.click(T('tins-done-r1'));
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
    ok((await fr.locator('[data-tedit]').count()) === 4, 'viewer: the card opens on Editable');
    await fr.locator(T('row-tins-edit-r1')).click(); await fr.locator(T('tin-count-r1-15L')).fill('0'); await fr.locator(T('tin-count-r1-10L')).fill('1');
    ok((await fr.locator(T('row-tins-r1')).innerText()) === '1 × 10L' && (await fr.locator(T('row-cost-r1')).innerText()) === '$377.00', 'viewer: tins edited');
    await fr.locator(T('tins-done-r1')).click(); ok((await fr.locator(T('tins-editor-r1')).count()) === 0, 'viewer: Done closes');
    await fr.locator(T('row-litres-r3')).click(); await fr.locator(T('row-litres-input-r3')).fill('3'); await fr.locator(T('row-litres-input-r3')).press('Enter');
    ok((await fr.locator(T('row-litres-r3')).innerText()) === '3 L', 'viewer: set litres');
    await fr.locator('[data-mode="today"]').click(); ok((await fr.locator('[data-tedit]').count()) === 0, 'viewer: Today / Editable switch works');
    await fr.locator('[data-fit="priced"]').click(); ok((await fr.locator(T('row-tins-r2')).innerText()) === '1 × 10L', 'viewer: the fitting switch works');
    await fr.locator('[data-reset]').click(); ok((await fr.locator(T('row-tins-r1')).innerText()) === '1 × 10L' && (await fr.locator(T('row-litres-r3')).innerText()) === '—', 'viewer: Reset');
    ok(errs.length === 0, `viewer no errors ${errs.join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(`\n${pass} of ${pass + fail} checks passed`);
  process.exit(fail ? 1 : 0);
})();
