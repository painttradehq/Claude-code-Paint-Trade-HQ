// The work, ticked off — the owner's side — job-work-progress.html at 1440 then 1024, and inside a locked-down frame.
const { chromium } = require('playwright'); const fs = require('fs');
const T = (id) => `[data-testid="${id}"]`;
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };
const F = '/home/user/Claude-code-Paint-Trade-HQ/job-work-progress.html';
const OUT = '/tmp/claude-0/-home-user-Claude-code-Paint-Trade-HQ/bb4b0ba3-2e82-5106-8cd7-6f7e49bc4a44/scratchpad/shots/';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [W, H] of [[1440, 900], [1024, 800]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + F); await p.waitForTimeout(500);
    const txt = async (id) => (await p.locator(T(id)).innerText()).trim();
    const go = async (v, s) => { await p.click(`.proto button[data-v="${v}"]${s ? `[data-s="${s}"]` : ''}`); await p.waitForTimeout(200); };
    const fits = async () => p.evaluate(() => { const m = document.querySelector('#main').getBoundingClientRect(); const bad = [...document.querySelectorAll('#main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > m.right + 1; }).length; return !bad && document.documentElement.scrollWidth <= window.innerWidth + 1; });

    // job page, some done
    ok(`${W}: the job page has a card "The work"`, (await p.locator(T('wk-card') + ' h3').innerText()).trim() === 'The work' && /Ticked off by your crew in the crew app/.test(await txt('wk-card')));
    ok(`${W}: the count and the bar`, (await txt('wk-count')) === '3 of 8 done' && await p.locator(T('wk-bar') + ' i').evaluate(e => e.style.width === '38%'));
    ok(`${W}: each area has its count`, /Living room\s+2 of 3/i.test(await txt('wk-area-0')) && /Hallway\s+0 of 3/i.test(await txt('wk-area-1')) && /Site & setup\s+1 of 2/i.test(await txt('wk-area-2')));
    ok(`${W}: a ticked line says who and when`, (await txt('wk-who-l1')) === 'Tom · today 2:14 pm' && (await txt('wk-who-l7')) === 'Mia · Tue 25 Nov' && await p.locator(T('wk-line-l1')).evaluate(e => e.classList.contains('done')));
    ok(`${W}: an unticked line has no name beside it`, await p.locator(T('wk-who-l3')).count() === 0 && !(await p.locator(T('wk-line-l3')).evaluate(e => e.classList.contains('done'))));
    ok(`${W}: the owner cannot tick here — no buttons or boxes on the lines`, await p.locator(T('wk-card') + ' .wk-line button, ' + T('wk-card') + ' .wk-line input').count() === 0);
    ok(`${W}: the note says where ticks come from`, (await txt('wk-note')) === 'Ticks come from the crew on this job. Added work is not ticked.');
    ok(`${W}: fits, nothing sideways`, await fits());
    await p.screenshot({ path: OUT + `work-${W}-1-some.png` });
    // history on the right
    await p.click(T('wk-history-open')); await p.waitForTimeout(200);
    ok(`${W}: History opens a panel on the right`, await p.locator(T('wk-history')).isVisible() && await p.locator(T('wk-history')).evaluate(e => e.getBoundingClientRect().right >= window.innerWidth - 1));
    const rows = await p.locator(T('wk-history-row')).allInnerTexts();
    ok(`${W}: newest first, with ticks and a tick taken off`, rows.length === 5 && /^Tom ticked Walls — prep and two coats/.test(rows[0]) && /Today 2:14 pm/.test(rows[0]) && /Mia took the tick off Skirting and architraves/.test(rows[2]));
    ok(`${W}: it counts the changes`, (await p.locator('#hsub').innerText()).trim() === 'Newest first · 5 changes');
    await p.screenshot({ path: OUT + `work-${W}-2-history.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(`${W}: Escape closes it`, await p.locator(T('wk-history')).isHidden());
    // none
    await go('job', 'none');
    ok(`${W}: none ticked — 0 of 8, no History, and the note says what to expect`, (await txt('wk-count')) === '0 of 8 done' && await p.locator(T('wk-history-open')).count() === 0 && /^Nothing ticked yet\. The crew tick each line on the job in the crew app\./.test(await txt('wk-note')));
    // all
    await go('job', 'all');
    ok(`${W}: all ticked — 8 of 8 in green, every area full`, (await txt('wk-count')) === '8 of 8 done' && await p.locator(T('wk-count')).evaluate(e => e.classList.contains('all')) && await p.locator(T('wk-bar')).evaluate(e => e.classList.contains('all')) && /3 of 3/.test(await txt('wk-area-0')));
    await p.screenshot({ path: OUT + `work-${W}-3-all.png` });
    // older quote, no quote
    await go('job', 'old');
    ok(`${W}: an older quote says its lines can't be ticked`, (await txt('wk-empty')) === "This job's quote is in an older format, so the crew can't tick its lines." && await p.locator(T('wk-count')).count() === 0);
    await go('job', 'noquote');
    ok(`${W}: a job with no quote says so`, (await txt('wk-empty')) === 'This job has no quote, so there are no lines to tick.');
    // job list
    await go('list');
    ok(`${W}: the job list shows the count on jobs under way`, /3 of 8 done/.test(await txt('tile-some')) && /0 of 14 done/.test(await txt('tile-none')) && /6 of 6 done/.test(await txt('tile-all')));
    ok(`${W}: a finished count is green`, await p.locator(T('tile-all') + ' ' + T('tile-ticks')).evaluate(e => e.classList.contains('all')));
    ok(`${W}: a scheduled job and an older-quote job show none`, await p.locator(T('tile-scheduled') + ' ' + T('tile-ticks')).count() === 0 && await p.locator(T('tile-old') + ' ' + T('tile-ticks')).count() === 0);
    ok(`${W}: the board fits`, await fits());
    await p.screenshot({ path: OUT + `work-${W}-4-list.png` });
    // alerts
    await go('alerts');
    ok(`${W}: Alerts has the new switch in the Crew group, on`, /^All work ticked off/.test(await txt('alert-row')) && /When the crew tick the last line of a job's quote\./.test(await txt('alert-row')) && await p.getAttribute(T('alert-toggle'), 'aria-pressed') === 'true');
    await p.click(T('alert-toggle')); ok(`${W}: it switches off`, await p.getAttribute(T('alert-toggle'), 'aria-pressed') === 'false');
    ok(`${W}: the buzz names the job, the count and the last tick`, (await txt('alert-buzz')).replace(/\s+/g, ' ') === 'Paint Trade HQ · now All work ticked off Wattle St repaint · 8 of 8 done · last tick by Tom');
    await p.screenshot({ path: OUT + `work-${W}-5-alerts.png` });
    const all = await p.evaluate(() => document.querySelector('#main').innerText);
    ok(`${W}: no line guesses a pronoun`, !/\b(she|her|he|his|him)\b/i.test(all));
    ok(`${W}: no page errors`, errs.length === 0); if (errs.length) console.log(errs.slice(0, 3));
    await p.close();
  }
  // inside a locked-down frame, as the app's viewer opens it
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0"></iframe></body>');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(F, 'utf8')); await p.waitForTimeout(900);
  const fr = p.frames().find(x => x !== p.mainFrame());
  for (const sel of ['[data-testid="wk-history-open"]', '[data-testid="wk-history-close"]', '.proto button[data-v="list"]', '.proto button[data-v="alerts"]', '[data-testid="alert-toggle"]', '.proto button[data-v="job"][data-s="all"]']) await fr.click(sel, { timeout: 4000 }).catch(() => errs.push('could not click ' + sel));
  ok('locked-down viewer: every view opens with no errors', errs.length === 0 && (await fr.locator('[data-testid="wk-count"]').innerText()).trim() === '8 of 8 done'); if (errs.length) console.log(errs);
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
