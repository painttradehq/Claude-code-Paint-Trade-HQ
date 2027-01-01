import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const f = (p) => new URL('../' + p, import.meta.url).pathname;
test('open the sample, find rooms, price it', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1360, height: 850 } }), errors = [];
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  try {
    await p.goto('file://' + f('dist/paint-takeoff.html'));
    await p.setInputFiles('#file', f('sample/sample-plan.pdf'));
    await p.click('#auto'); await p.waitForSelector('[data-room]');
    assert.match(await p.textContent('#say'), /5 rooms, 4 doors and 4 windows/);
    assert.match(await p.textContent('#s4 h2'), /Draft/);
    await p.fill('#height', '2.4'); await p.press('#height', 'Tab');
    await p.check('#okscale');
    for (const [k, v] of Object.entries({ walls: 1, ceiling: 1, skirting: 1, cornice: 1, doors: 1, windows: 1 })) { await p.fill('#rate-' + k, String(v)); await p.press('#rate-' + k, 'Tab'); await p.waitForTimeout(40); }
    for (let i = 0; i < 5; i++) { await p.locator('[data-f=checked]').nth(i).check(); await p.waitForTimeout(40); }
    assert.match(await p.textContent('#s4 h2'), /Checked/);
    const ceil = parseFloat((await p.textContent('#s4 tbody tr:nth-child(2) td:nth-child(2)')));
    assert.ok(Math.abs(ceil - 92.28) < 1.4, 'ceiling ' + ceil); // 14.4 + 8.64 + 12.24 + 12 + 45
    await p.screenshot({ path: f('dist/desktop.png') });
    await p.click('#undo'); assert.match(await p.textContent('#s4 h2'), /Draft/);
    await p.click('[data-t=find]'); await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(100);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll on a phone');
    assert.deepEqual(errors, []);
  } finally { await b.close(); }
});
