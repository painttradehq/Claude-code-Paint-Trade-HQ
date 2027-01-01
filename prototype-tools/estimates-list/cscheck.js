const { chromium } = require('playwright');
const F = '/home/user/Claude-code-Paint-Trade-HQ/calendar-two-way-preview.html';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', (e) => errs.push(`${w} pageerror ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') errs.push(`${w} console ${m.text().slice(0, 200)}`); });
    await p.goto('file://' + F); await p.waitForTimeout(1200);
    const c = (s) => p.locator(s).count();
    console.log(w, 'panel', await c('[data-testid="calendar-settings"]'), 'g-sync', await c('[data-testid="cs-google-sync"]'), 'o-reconnect', await c('[data-testid="cs-outlook-reconnect"]'), 'cal select', await c('[data-testid="cs-google-calendar"]'), 'items', await c('[data-testid^="cs-google-item-"]'), 'twice', await c('[data-testid="cs-feed-twice"]'));
    console.log(w, 'status:', await p.locator('[data-testid="cs-google-sync-status"]').textContent().catch(() => '-'));
    await p.screenshot({ path: `cs-new-${w}.png` });
    await p.locator('[data-testid="cs-google-sync"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await p.screenshot({ path: `cs-new-sync-${w}.png` });
    await p.click('[data-testid="cs-google-item-reminders"]'); await p.waitForTimeout(300);
    console.log(w, 'reminders now', await p.locator('[data-testid="cs-google-item-reminders"]').isChecked());
    await p.click('[data-testid="cs-google-sync-on"]'); await p.waitForTimeout(300);
    console.log(w, 'after off: select', await c('[data-testid="cs-google-calendar"]'), 'toast', await p.locator('[data-testid="toast"]').textContent().catch(() => '-'));
    await p.click('[data-testid="cs-google-sync-on"]'); await p.waitForTimeout(300);
    console.log(w, 'sideways', await p.evaluate(() => document.documentElement.scrollWidth));
    await p.click('[data-testid="v-today"]'); await p.waitForTimeout(800); await p.screenshot({ path: `cs-today-${w}.png` });
    console.log(w, 'today g-sync', await c('[data-testid="cs-google-sync"]'));
    await p.click('[data-testid="pg-note"]'); await p.waitForTimeout(1200);
    console.log(w, 'today onquote', await c('[data-testid^="line-note-onquote-"]'), 'private', await c('[data-testid^="line-note-private-"]'));
    await p.click('[data-testid="v-new"]'); await p.waitForTimeout(1200);
    console.log(w, 'new onquote', await c('[data-testid^="line-note-onquote-"]'), 'line private', await c('[data-testid^="line-note-private-"]'), 'area private', await c('[data-testid^="area-note-private-"]'));
    const el = p.locator('[data-testid^="line-note-"]').first(); await el.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(300);
    await p.screenshot({ path: `cs-note-${w}.png` });
    await p.close();
  }
  console.log('errors:', errs.length ? errs.join('\n') : 'none'); await b.close();
})();
