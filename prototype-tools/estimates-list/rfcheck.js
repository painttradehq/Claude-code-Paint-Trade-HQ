const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    p.on('pageerror', (e) => errs.push(`${w} ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') errs.push(`${w} console ${m.text()}`); });
    await p.goto('file:///tmp/claude-0/s/636486737165/scratchpad/receipts-final-check.html'); await p.waitForTimeout(700);
    const c = (s) => p.locator(s).count();
    console.log(w, 'start receipts', await c('[data-testid^="receipt-"][data-testid$="-open"]'), 'foot:', await p.locator('[data-testid="expense-foot"]').textContent());
    // add a receipt to the existing row
    await p.click('[data-testid="expense-receipt-add-e1"]').catch(() => {});
    await p.setInputFiles('[data-testid="receipt-file"]', { name: 'Docket.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(120000) }); await p.waitForTimeout(300);
    console.log(w, 'after row add', await c('[data-testid^="receipt-"][data-testid$="-open"]'), 'toast:', await p.locator('[data-testid="toast"]').textContent());
    // a Word file is refused in the browser
    await p.click('[data-testid="expense-toggle"]');
    await p.click('[data-testid="expense-receipt-pick"]').catch(() => {});
    await p.setInputFiles('[data-testid="receipt-file"]', { name: 'notes.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: Buffer.alloc(1000) }); await p.waitForTimeout(150);
    console.log(w, 'docx toast:', await p.locator('[data-testid="toast"]').textContent());
    await p.setInputFiles('[data-testid="receipt-file"]', [{ name: 'Receipt A.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(200000) }, { name: 'Receipt B.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(300000) }]); await p.waitForTimeout(150);
    console.log(w, 'picked', await c('[data-testid^="expense-picked-"][data-testid$="-open"]'));
    await p.fill('[data-testid="expense-label"]', 'Skip bin'); await p.fill('[data-testid="expense-amount"]', '420');
    await p.click('[data-testid="expense-add"]'); await p.waitForTimeout(500);
    console.log(w, 'rows', await c('[data-testid^="expense-row-"]'), 'receipts', await c('[data-testid^="receipt-"][data-testid$="-open"]'), 'toast:', await p.locator('[data-testid="toast"]').textContent());
    await p.screenshot({ path: `rf-${w}.png`, fullPage: true });
    // delete a receipt, then the first expense
    const first = p.locator('[data-testid^="receipt-a"][data-testid$="-delete"]').first(); await first.click(); await p.waitForTimeout(300);
    console.log(w, 'after receipt delete', await c('[data-testid^="receipt-"][data-testid$="-open"]'), 'toast:', await p.locator('[data-testid="toast"]').textContent());
    await p.click('[data-testid="expense-delete-e1"]'); await p.waitForTimeout(400);
    console.log(w, 'after expense delete rows', await c('[data-testid^="expense-row-"]'), 'receipts', await c('[data-testid^="receipt-"][data-testid$="-open"]'));
    console.log(w, 'calls', JSON.stringify(await p.evaluate(() => globalThis.__log)));
    console.log(w, 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth));
    await p.close();
  }
  console.log('errors:', errs.length ? errs.join('\n') : 'none'); await b.close();
})();
