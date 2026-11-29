// Run: NODE_PATH=$(npm root -g) node tools/sandbox_check.js <prototype.html> […]
// Loads a prototype the way a locked-down viewer does: inside an iframe with sandbox="allow-scripts" (no same-origin), from srcdoc.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const f of process.argv.slice(2)) {
    const html = fs.readFileSync(f, 'utf8');
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = []; p.on('pageerror', e => errs.push('pageerror: ' + e.message.slice(0, 160))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
    await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0"></iframe></body>');
    await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, html); await p.waitForTimeout(1200);
    const fr = p.frames().find(x => x !== p.mainFrame());
    const steps = [];
    const click = async (sel) => { try { await fr.click(sel, { timeout: 3000 }); await p.waitForTimeout(250); steps.push('clicked ' + sel); } catch (e) { steps.push('could not click ' + sel); } };
    if (/must-reads/.test(f)) { steps.push('opens on Crew app: ' + await fr.locator('[data-testid="sec-must-reads"]').isVisible().catch(() => false)); await click('[data-testid="set-rail-business"]'); await click('[data-testid="set-rail-crew"]'); steps.push('crew page visible: ' + await fr.locator('[data-testid="sec-must-reads"]').isVisible().catch(() => false)); await click('[data-testid="mr-read-1"]'); await click('[data-testid="mr-drawer-close"]'); await click('[data-testid="mr-edit-0"]'); await click('[data-testid="mr-done"]'); await click('[data-testid="mr-preview"]'); }
    else { steps.push('terms card visible: ' + await fr.locator('[data-testid="eb-terms"]').isVisible().catch(() => false)); await click('[data-testid="terms-edit"]'); await click('[data-testid="terms-done"]'); await click('#v_client'); await click('#v_build'); await click('[data-proto="accepted"]'); }
    console.log('== ' + f + '\n  ' + steps.join('\n  ') + '\n  errors: ' + (errs.length ? '\n    ' + errs.join('\n    ') : 'none'));
    await p.close();
  }
  await b.close();
})();
