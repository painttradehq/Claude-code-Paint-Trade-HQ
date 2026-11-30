// Run: NODE_PATH=$(npm root -g) node tools/test_job_money_gst.js [shots-dir]
// Job money before GST — checks job-money-before-gst.html at 1440 and 1024, then inside a locked-down viewer.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'job-money-before-gst.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;
async function run(fr, p, L, shot) {
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const click = async (s) => { await fr.click(s); await p.waitForTimeout(150); };
  const flat = async (m) => ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${L} no sideways scroll — ${m}`);
  // as it is today: the screenshot, to the cent
  await click('[data-view="today"]');
  ok((await txt(T('jm-chip'))) === '47% margin so far' && (await txt(T('jm-donut'))) === '47%', `${L} today: 47% margin`);
  ok((await txt(T('jm-seg-3'))) === '$16,805.05' && (await txt(T('jm-seg-4'))) === '$39,413.81' && (await txt(T('jm-rev'))) === '$84,025.26', `${L} today: overhead, profit and revenue as on the screenshot`);
  ok((await txt(T('jm-quoted-big'))) === '$104,871.58' && (await txt(T('jm-actual-big'))) === '$44,611.45' && (await txt(T('jm-invoiced-big'))) === '$84,025.26', `${L} today: the three big figures`);
  ok((await txt(T('jm-expected'))) === '$83,897.26 · 80%' && (await txt(T('jm-profit'))) === '$39,413.81 · 47%', `${L} today: expected profit and profit so far`);
  ok((await txt(T('jm-used'))) === '213% used · $23,637.13 over' && (await txt(T('jm-still'))) === '$20,846.32', `${L} today: 213% used and still to invoice`);
  ok(!(await txt(T('job-money'))).includes('GST'), `${L} today: the card never says GST`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `jm-today-${shot}.png`), fullPage: true });
  // fixed: before GST
  await click('[data-view="fixed"]');
  ok((await txt(T('jm-rev'))) === '$76,386.60' && (await txt(T('jm-rev-label'))) === 'Revenue invoiced so far · before GST', `${L} fixed: revenue before GST $76,386.60`);
  ok((await txt(T('jm-seg-3'))) === '$15,277.32', `${L} fixed: overhead so far $15,277.32`);
  ok((await txt(T('jm-profit'))) === '$33,302.88 · 44%' && (await txt(T('jm-chip'))) === '44% margin so far', `${L} fixed: profit so far $33,302.88, 44% — ${await txt(T('jm-profit'))}`);
  ok((await txt(T('jm-actual-big'))) === '$43,083.72', `${L} fixed: cost to date $43,083.72`);
  ok((await txt(T('jm-quoted-big'))) === '$95,337.80' && (await txt(T('jm-quoted'))).startsWith('Quoted · before GST'), `${L} fixed: quoted before GST $95,337.80`);
  ok((await txt(T('jm-quoted'))).includes('Estimate EST-0043$93,883.25') && (await txt(T('jm-quoted'))).includes('Approved variations+$1,454.55'), `${L} fixed: the quote and the variations before GST`);
  ok((await txt(T('jm-invoiced'))).startsWith('Invoiced · incl. GST') && (await txt(T('jm-invoiced-big'))) === '$84,025.26', `${L} fixed: Invoiced stays $84,025.26 and says incl. GST`);
  ok((await txt(T('jm-gst'))) === 'GST in these invoices$7,638.66', `${L} fixed: the GST in the invoices is shown — ${await txt(T('jm-gst'))}`);
  ok((await txt(T('jm-invoiced'))).includes('Paid$72,290.11') && (await txt(T('jm-invoiced'))).includes('Outstanding$11,735.15') && (await txt(T('jm-still'))) === '$20,846.32', `${L} fixed: Paid, Outstanding and Still to invoice are untouched`);
  ok((await txt(T('jm-expected'))) === 'Not known · no cost budget', `${L} fixed: no expected profit without a cost budget`);
  ok((await txt(T('jm-nobudget'))) === 'No cost budget — this job’s quote carries no labour hours or material costs, so there is nothing to compare the cost with.' && (await fr.locator('.bar').count()) === 0, `${L} fixed: the 213% bar gives way to one plain line`);
  ok((await txt(T('jm-sub'))).includes('Profit is worked out before GST, so enter costs before GST too.'), `${L} fixed: the card says how profit is worked out`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `jm-fixed-${shot}.png`), fullPage: true });
  await flat('fixed');
  // a job with a cost budget keeps its bar
  await click('[data-job="budget"]');
  ok((await txt(T('jm-used'))).includes('% used') && (await fr.locator('.bar').count()) === 1 && (await txt(T('jm-expected'))).includes('%'), `${L} with a cost budget: the bar and the expected profit stay — ${await txt(T('jm-used'))}`);
  ok((await txt(T('jm-used'))) === '101% used · $416.16 over', `${L} with a cost budget: used against a budget before GST — ${await txt(T('jm-used'))}`);
  // no GST on the quote: nothing changes, no GST words
  await click('[data-job="nogst"]');
  ok((await txt(T('jm-profit'))) === '$39,413.81 · 47%' && (await txt(T('jm-rev'))) === '$84,025.26' && !(await txt(T('job-money'))).includes('GST'), `${L} no GST on the quote: the figures as today and no GST words`);
  await click('[data-job="this"]'); await flat('end');
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: SHOTS ? 2 : 1 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForTimeout(400);
    await run(p.mainFrame(), p, `[${w}]`, SHOTS ? String(w) : null);
    ok(errs.length === 0, `[${w}] no page errors — ${errs.join(' | ')}`); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/font|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0;display:block"></iframe></body>');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(FILE, 'utf8')); await p.waitForTimeout(1000);
  await run(p.frames().find((x) => x !== p.mainFrame()), p, '[viewer]', null);
  ok(errs.length === 0, `[viewer] no errors — ${errs.join(' | ')}`); await p.close();
  await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
