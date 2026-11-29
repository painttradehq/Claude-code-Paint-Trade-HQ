// Run: NODE_PATH=$(npm root -g) node tools/test_delete_forever.js [shots-dir]
// Checks delete-forever.html at 1440 and 1024, then inside a locked-down viewer (iframe sandbox="allow-scripts", srcdoc).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'delete-forever.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;

async function run(fr, p, label, shot) {
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const vis = (s) => fr.locator(s).first().isVisible().catch(() => false);
  const on = (s) => fr.locator(s).evaluate((e) => e.classList.contains('on')).catch(() => false);
  const state = () => fr.evaluate(() => ({ inv: window.__df.invoices, q: window.__df.quotes }));
  const noSideways = async (m) => ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${label} no sideways scroll — ${m}`);

  // 1. a paid invoice — opens on the drawer with the tile
  ok(await on('#drawer'), `${label} opens on the paid invoice's drawer`);
  ok((await txt('#drawer h2')) === 'INV-0042', `${label} drawer is INV-0042`);
  ok(await vis(T('tile-delete-forever')), `${label} owner sees Delete forever on a paid invoice`);
  ok((await txt(T('tile-delete-forever'))) === 'Delete forever', `${label} tile words`);
  await noSideways('drawer');
  await fr.click(T('tile-delete-forever')); await p.waitForTimeout(300);
  ok(await on('#df-panel'), `${label} panel opens`);
  const box = await fr.locator('#df-panel').boundingBox(); const vw = await fr.evaluate(() => window.innerWidth);
  ok(box && Math.abs(box.x + box.width - vw) < 2, `${label} panel sits on the right`);
  ok((await txt(T('df-title'))) === 'Delete INV-0042', `${label} invoice title`);
  ok((await fr.locator(T('df-row')).count()) === 1, `${label} invoice: one thing goes`);
  ok((await txt(T('df-goes'))).includes('$2,535.00 recorded as paid'), `${label} the paid amount is shown on the row`);
  ok((await txt(T('df-stays'))).includes('Quote EST-0031 and the job'), `${label} what stays names the quote and job`);
  ok((await txt(T('df-money'))) === "$2,535.00 of recorded payments leaves your figures — the Dashboard, the client's totals and Performance.", `${label} money line`);
  ok(await fr.locator(T('df-go')).isDisabled(), `${label} button off until the number is typed`);
  await fr.fill(T('df-input'), 'INV-004'); ok(await fr.locator(T('df-go')).isDisabled(), `${label} wrong number keeps it off`);
  await fr.fill(T('df-input'), ' inv-0042 '); ok(!(await fr.locator(T('df-go')).isDisabled()), `${label} number typed in any case, with spaces, turns it on`);
  await noSideways('invoice panel');
  if (shot) await p.screenshot({ path: path.join(SHOTS, `df-invoice-${shot}.png`) });
  // close three ways
  await fr.click(T('df-close')); await p.waitForTimeout(250); ok(!(await on('#df-panel')), `${label} ✕ closes the panel`); ok(await on('#drawer'), `${label} the drawer is still open behind`);
  await fr.click(T('tile-delete-forever')); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok(!(await on('#df-panel')) && await on('#drawer'), `${label} Escape closes the panel only`);
  await fr.click(T('tile-delete-forever')); await p.waitForTimeout(250); await fr.locator('#df-scrim').click({ position: { x: 30, y: 300 } }); await p.waitForTimeout(250); ok(!(await on('#df-panel')), `${label} a click outside closes the panel`);
  ok((await state()).inv.includes('INV-0042'), `${label} closing deletes nothing`);
  // delete it
  await fr.click(T('tile-delete-forever')); await p.waitForTimeout(250); await fr.fill(T('df-input'), 'INV-0042'); await fr.click(T('df-go')); await p.waitForTimeout(300);
  let s = await state();
  ok(!s.inv.includes('INV-0042') && s.inv.includes('INV-0047') && s.q.includes('EST-0031'), `${label} only the invoice is gone`);
  ok(!(await on('#df-panel')) && !(await on('#drawer')), `${label} panel and drawer close after delete`);
  ok((await txt(T('toast'))) === 'INV-0042 deleted forever.', `${label} invoice toast`);
  ok(!(await vis(T('row-INV-0042'))), `${label} the row has left the list`);

  // 2. an accepted quote with a job and invoices (INV-0042 is already gone → one invoice + its credit note left)
  await fr.click('[data-proto="quote"]'); await p.waitForTimeout(300);
  ok((await txt('#drawer h2')) === 'EST-0031' && await vis(T('tile-delete-forever')), `${label} accepted quote drawer has the tile`);
  await fr.click(T('tile-delete-forever')); await p.waitForTimeout(300);
  ok((await txt(T('df-title'))) === 'Delete EST-0031 and everything made from it', `${label} quote title`);
  const kinds = await fr.locator('.df-kind').allTextContents();
  ok(JSON.stringify(kinds) === JSON.stringify(['Quote', 'Job', 'Invoice', 'Credit note']), `${label} quote: what goes, in order — ${kinds.join(',')}`);
  const stays = await txt(T('df-stays'));
  ok(stays.includes('The client, Test client.') && stays.includes('stay on the timesheets') && stays.includes('Daily reports filed on the job.'), `${label} quote: what stays`);
  ok((await txt(T('df-money'))).startsWith('$1,000.00 of recorded payments'), `${label} quote money line adds the chain's payments`);
  await fr.fill(T('df-input'), 'EST-0031'); await noSideways('quote panel');
  if (shot) await p.screenshot({ path: path.join(SHOTS, `df-quote-${shot}.png`) });
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  s = await state();
  ok(!s.q.includes('EST-0031') && !s.inv.includes('INV-0047') && s.inv.includes('INV-0040') && s.q.includes('EST-0038'), `${label} the quote and its invoices are gone, others stay`);
  ok((await txt(T('toast'))) === 'EST-0031 deleted forever, with its job and 1 invoice.', `${label} quote toast`);

  // 3. paid by card online — refused, nothing to type
  await fr.click('[data-proto="card"]'); await p.waitForTimeout(300);
  await fr.click(T('tile-delete-forever')); await p.waitForTimeout(300);
  ok((await txt(T('df-blocked'))) === "INV-0055 can't be deleted. $1,880.00 was paid by card online, so there is a real payment behind it.", `${label} card payment is refused with its sentence`);
  ok((await fr.locator(T('df-input')).count()) === 0 && (await fr.locator(T('df-go')).count()) === 0, `${label} refused: no box and no delete button`);
  ok((await txt(T('df-cancel'))) === 'Close', `${label} refused: the button says Close`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `df-card-${shot}.png`) });
  await fr.click(T('df-cancel')); await p.waitForTimeout(250);

  // 4. an office admin never sees the tile; an unpaid invoice and a draft quote have none either
  await fr.click('[data-proto="office"]'); await p.waitForTimeout(300);
  ok(!(await vis(T('tile-delete-forever'))), `${label} office admin: no tile on a paid invoice`);
  ok((await txt(T('who'))).includes('Office admin'), `${label} signed in as office admin`);
  await fr.click('[data-proto="owner"]'); await p.waitForTimeout(300);
  await fr.click(T('drawer-close')); await p.waitForTimeout(250);
  await fr.click(T('row-INV-0053')); await p.waitForTimeout(250); ok(!(await vis(T('tile-delete-forever'))), `${label} an unpaid invoice has no tile (Archive works for it)`);
  await fr.click(T('drawer-close')); await p.waitForTimeout(250);
}

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: SHOTS ? 2 : 1 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForTimeout(500);
    await run(p.mainFrame(), p, `[${w}]`, SHOTS ? String(w) : null);
    ok(errs.length === 0, `[${w}] no page errors — ${errs.join(' | ')}`); await p.close();
  }
  // the locked-down viewer
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0"></iframe></body>');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(FILE, 'utf8')); await p.waitForTimeout(1200);
  await run(p.frames().find((x) => x !== p.mainFrame()), p, '[viewer]', null);
  ok(errs.length === 0, `[viewer] no errors — ${errs.join(' | ')}`); await p.close();
  await b.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
