// Run: NODE_PATH=$(npm root -g) node tools/test_variation_in_quote.js
// Checks variation-in-quote.html at 1440, 1024 and inside a locked-down viewer (iframe sandbox="allow-scripts", srcdoc).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'variation-in-quote.html'); const html = fs.readFileSync(FILE, 'utf8');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
async function run(label, frameOf, page) {
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  const f = await frameOf(); const T = async (s) => (await f.locator(s).first().innerText()).trim(); const N = (s) => f.locator(s).count();
  // opens on the quote, New
  ok(await f.locator('#bar [data-screen="quote"].on').count() === 1 && await f.locator('#bar [data-mode="new"].on').count() === 1, label + ': opens on The quote / New');
  ok(await N('.vrow') === 2, label + ': two approved variations in the quote');
  ok(await f.locator('[data-area="Lounge"] .vrow').count() === 1 && /Repair water-damaged ceiling/.test(await T('[data-area="Lounge"] .vrow')), label + ': the ceiling variation sits under Lounge');
  ok(await f.locator('[data-area="Exterior"] .vrow').count() === 1 && await f.locator('[data-area="Kitchen"] .vrow').count() === 0, label + ': the garage door under Exterior, none under Kitchen');
  ok(/VARIATION/i.test(await T('[data-area="Lounge"] .vrow .tag')), label + ': tagged Variation');
  ok(/\+ \$400\.00/.test(await T('[data-area="Lounge"] .vrow .t')), label + ': Lounge variation + $400.00');
  ok(/\$945\.00/.test(await T('[data-area="Lounge"] .at')) && /\+ \$400\.00 variation/.test(await T('[data-area="Lounge"] [data-plus]')), label + ': Lounge keeps $945.00 and shows + $400.00 variation');
  ok((await T('[data-big]')) === '$4,554.00' && (await T('[data-accepted]')) === '$4,554.00', label + ': the accepted total stays $4,554.00');
  ok((await T('[data-vtot]')) === '+ $753.50' && (await T('[data-now]')) === '$5,307.50', label + ': variations + $753.50, total now $5,307.50');
  // nothing runs off sideways
  ok(await f.evaluate(() => { const s = document.querySelector('.scroll'); return s.scrollWidth <= s.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1; }), label + ': nothing runs off sideways (quote)');
  // the panel opens on the right
  await f.locator('[data-area="Lounge"] .vrow').click(); await page.waitForTimeout(150);
  ok(await N('[data-panel]') === 1, label + ': a click opens the variation');
  ok(await f.evaluate(() => { const p = document.querySelector('[data-panel]').getBoundingClientRect(); const a = document.getElementById('app').getBoundingClientRect(); return Math.abs(p.right - a.right) < 2 && p.left > a.left + 100; }), label + ': the panel is on the right');
  ok(/The client pays/.test(await T('[data-panel] .psum')) && /\$440\.00/.test(await T('[data-panel] .psum .b')), label + ': the panel shows $440.00 with GST');
  await f.locator('[data-panel] [data-job]').click(); await page.waitForTimeout(150);
  ok(await N('[data-panel]') === 0 && await N('.toast') === 1, label + ': Open on the job closes the panel and says where it goes');
  await f.locator('[data-area="Exterior"] .vrow').click(); await page.waitForTimeout(100); await f.locator('[data-panel] header [data-close]').click(); await page.waitForTimeout(100);
  ok(await N('[data-panel]') === 0, label + ': ✕ closes the panel');
  // Today
  await f.locator('#bar [data-mode="was"]').click(); await page.waitForTimeout(120);
  ok(await N('.vrow') === 0 && await N('[data-now]') === 0 && (await T('[data-big]')) === '$4,554.00', label + ': Today — no variations in the quote, total $4,554.00');
  await f.locator('#bar [data-mode="new"]').click(); await page.waitForTimeout(120);
  // client's copy
  await f.locator('#bar [data-screen="client"]').click(); await page.waitForTimeout(120);
  ok(await N('[data-cvars]') === 1 && (await T('[data-ctotal]')) === '$4,554.00' && (await T('[data-cnow]')) === '$5,307.50', label + ": client's copy — accepted total, then variations, total with variations");
  ok(await f.evaluate(() => { const s = document.querySelector('.cpage'); return s.scrollWidth <= s.clientWidth + 1; }), label + ": nothing runs off sideways (client's copy)");
  await f.locator('#bar [data-client="plain"]').click(); await page.waitForTimeout(120);
  ok(await N('[data-cvars]') === 0 && (await T('[data-ctotal]')) === '$4,554.00', label + ": client's copy 'as accepted' — no variations block");
  await f.locator('#bar [data-client="with"]').click(); await page.waitForTimeout(120);
  ok(await f.locator('#bar [data-screen="client"].on').count() === 1 && await N('[data-cvars]') === 1, label + ": 'shows variations' puts the block back");
  // the list
  await f.locator('#bar [data-screen="list"]').click(); await page.waitForTimeout(120);
  ok(/\+ \$753\.50/.test(await T('[data-lvars]')), label + ': Estimates list — + $753.50 under the accepted total');
  await f.locator('#bar [data-mode="was"]').click(); await page.waitForTimeout(120);
  ok(await N('[data-lvars]') === 0, label + ': Estimates list, Today — no variations line');
  await f.locator('#bar [data-mode="new"]').click(); await f.locator('#bar [data-screen="quote"]').click(); await page.waitForTimeout(120);
  ok(await N('.vrow') === 2, label + ': back on the quote');
  // the black bar stays reachable and the page fills the window
  ok(await f.evaluate(() => { const b = document.getElementById('bar').getBoundingClientRect(); const a = document.getElementById('app').getBoundingClientRect(); return b.top === 0 && Math.abs(a.bottom - window.innerHeight) < 2; }), label + ': the bar is at the top and the app fills the rest');
  ok(errs.length === 0, label + ': no script errors' + (errs.length ? ' — ' + errs.join(' | ').slice(0, 200) : ''));
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const w of [[1440, 900], [1024, 720]]) { const p = await b.newPage({ viewport: { width: w[0], height: w[1] } }); await p.setContent(html); await p.waitForTimeout(500); await run(String(w[0]), async () => p.mainFrame(), p); if (w[0] === 1440) await p.screenshot({ path: '/tmp/claude-0/s/636486737165/scratchpad/viq-1440.png' }); else { await p.screenshot({ path: '/tmp/claude-0/s/636486737165/scratchpad/viq-1024.png' }); } await p.close(); }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  // the host page is served from a named address: a sandboxed srcdoc frame inside a blank page crashes this browser build
  await p.route('http://viewer.test/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="border:0;width:100vw;height:100vh"></iframe></body></html>' }));
  await p.goto('http://viewer.test/');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, html); await p.waitForTimeout(900);
  ok(!/history\.(replaceState|pushState)|localStorage|sessionStorage|beforeunload|[^.\w]confirm\(|alert\(/.test(html), 'source: nothing the locked-down viewer blocks');
  await run('viewer', async () => p.frames().find((x) => x !== p.mainFrame()), p); await p.close();
  await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
