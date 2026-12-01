// Run: NODE_PATH=$(npm root -g) node tools/test_six_small_fixes.js [shots-dir]
// Six small fixes — checks six-small-fixes.html at 1440 and 1024, then inside a locked-down viewer.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'six-small-fixes.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;
async function run(fr, p, L, shot) {
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const click = async (s) => { await fr.locator(s).first().click(); await p.waitForTimeout(120); };
  const fill = async (s, v) => { await fr.locator(s).first().fill(v); await p.waitForTimeout(120); };
  const off = async (s) => await fr.locator(s).first().isDisabled();
  const n = async (s) => await fr.locator(s).count();
  const box = async (s) => await fr.locator(s).first().evaluate((el) => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, sw: el.scrollWidth, cw: el.clientWidth }; });
  const flat = async (m) => ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${L} no sideways scroll — ${m}`);
  const snap = async (name) => { if (shot) await p.screenshot({ path: path.join(SHOTS, `six-${name}-${shot}.png`), fullPage: true }); };
  const open = async () => (await fr.locator(T('confirm-scrim')).getAttribute('class')).includes('on');

  // 1 · the sidebar's arrow
  await click('[data-scene="sidebar"]');
  const wasName = await box(`${T('brand-text-was')} span`), wasTog = await box(T('tog-was'));
  const nowName = await box(`${T('brand-text-now')} span`), nowTog = await box(T('tog-now'));
  ok(wasName.r > wasTog.l, `${L} sidebar today: the business name runs under the arrow`);
  ok(nowName.r <= nowTog.l, `${L} sidebar fixed: the name stops before the arrow — name ends ${nowName.r}, arrow starts ${nowTog.l}`);
  ok(nowName.sw > nowName.cw, `${L} sidebar fixed: a long name is cut with …`);
  await snap('1-sidebar'); await flat('sidebar');

  // 2 · the employee page
  await click('[data-scene="employee"]');
  ok(await off(T('edit-save')) && await off(T('rate-save')), `${L} employee: both Saves are off when nothing has changed`);
  await fill(T('edit-phone'), '0400 999 888'); ok(!(await off(T('edit-save'))), `${L} employee: Save comes on when the phone changes`);
  await fill(T('edit-phone'), '0400 111 222'); ok(await off(T('edit-save')), `${L} employee: Save goes off again when the phone is put back`);
  await fill(T('edit-phone'), ' 0400 111 222 '); ok(await off(T('edit-save')), `${L} employee: a space at either end is not a change`);
  await snap('2-employee');
  await fill(T('edit-email'), '  Tom.R@Example.com '); ok(!(await off(T('edit-save'))), `${L} employee: Save comes on when the email changes`);
  await click(T('edit-save'));
  ok((await txt(T('saved-email'))) === 'tom.r@example.com', `${L} employee: the email is saved in lower case with no spaces — ${await txt(T('saved-email'))}`);
  ok((await txt(T('sent-fields'))) === 'email', `${L} employee: only the email was sent — ${await txt(T('sent-fields'))}`);
  ok((await txt(T('toast'))) === 'Details saved' && await off(T('edit-save')), `${L} employee: saved, and Save is off again`);
  await fill(T('edit-email'), 'MIA@example.com'); await click(T('edit-save'));
  ok((await txt(T('edit-err'))) === 'This email is already in use. Use a different one.' && (await txt(T('saved-email'))) === 'tom.r@example.com', `${L} employee: an email another crew member has is refused`);
  await click(T('edit-cancel')); ok(await off(T('edit-save')) && (await fr.locator(T('edit-email')).inputValue()) === 'tom.r@example.com', `${L} employee: Cancel puts the saved details back`);
  await fill(T('edit-name'), 'Tom J Reilly'); await fill(T('edit-phone'), '0400 123 123'); await click(T('edit-save'));
  ok((await txt(T('sent-fields'))) === 'name, phone', `${L} employee: two changes, two fields sent — ${await txt(T('sent-fields'))}`);
  await fill(T('rate-hourly'), '45'); ok(!(await off(T('rate-save'))), `${L} pay rates: Save comes on when a rate changes`);
  await fill(T('rate-hourly'), '42'); ok(await off(T('rate-save')), `${L} pay rates: Save goes off when the rate is put back`);
  await fill(T('rate-hourly'), '45'); await click(T('rate-save')); ok(await off(T('rate-save')) && (await txt(T('toast'))) === 'Pay rates saved', `${L} pay rates: saved, and Save is off again`);
  ok((await n(T('chg'))) === 5 && (await txt(T('chg-more'))) === 'Show all 7', `${L} profile changes: the newest five and “Show all 7”`);
  ok((await txt(T('chg'))) === 'phone: 0400 111 000 → 0400 111 222Reviewed', `${L} profile changes: a row lists only what changed — ${await txt(T('chg'))}`);
  ok((await fr.locator(`${T('chg-today')} .chg > div`).count()) === 6, `${L} profile changes: today the same save lists six fields`);
  await click(T('chg-more')); ok((await n(T('chg'))) === 7 && (await txt(T('chg-more'))) === 'Show fewer', `${L} profile changes: Show all lists the seven`);
  await click(T('chg-more')); ok((await n(T('chg'))) === 5, `${L} profile changes: Show fewer goes back to five`);
  await click(T('chg-reviewed')); ok((await txt(T('chg-more'))) === 'Show all 6' && !(await txt(T('chg'))).startsWith('phone: 0400 111 000'), `${L} profile changes: Reviewed takes that row off`);
  await flat('employee');
  await click(T('chg-all')); ok((await n(T('chg'))) === 0 && (await n(T('chg-none'))) === 1 && (await n(T('chg-all'))) === 0 && (await txt(T('toast'))) === 'All marked as reviewed', `${L} profile changes: Mark all reviewed clears the lot`);

  // 3 · moving a job in the calendar
  await click('[data-scene="calendar"]'); await click('[data-q="1"]');
  ok((await txt(T('place-quote'))) === 'Quote EST-0036 · accepted: Starts Mon 7 Dec', `${L} calendar: the quote starts Mon 7 Dec — ${await txt(T('place-quote'))}`);
  await fill(T('job-start-date'), '2026-12-09');
  ok(await open() && (await txt(T('confirm-title'))) === 'Move Okafor — two rooms?', `${L} calendar: changing the start asks first`);
  ok((await txt(T('confirm-body'))) === 'Starts Wed 9 Dec instead of Mon 7 Dec. This changes the date in three places:', `${L} calendar: the question names the change — ${await txt(T('confirm-body'))}`);
  ok((await n(`${T('confirm-places')} li`)) === 3 && (await txt(T('confirm-places'))) === 'The calendarThe project’s datesQuote EST-0036’s start date', `${L} calendar: the three places are named`);
  await snap('3-calendar-confirm');
  await click(T('confirm-no')); ok(!(await open()) && (await fr.locator(T('job-start-date')).inputValue()) === '2026-12-07', `${L} calendar: Keep it changes nothing`);
  await fill(T('job-start-date'), '2026-12-09'); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  ok(!(await open()) && (await fr.locator(T('job-start-date')).inputValue()) === '2026-12-07', `${L} calendar: Escape changes nothing`);
  await fill(T('job-start-date'), '2026-12-09'); await click(T('confirm-yes'));
  ok(!(await open()) && (await txt(T('toast'))) === 'Dates updated', `${L} calendar: Move job saves`);
  ok((await txt(T('places'))).includes('Calendar: Wed 9 Dec – Fri 11 Dec') && (await txt(T('places'))).includes('Project page: Start Wed 9 Dec'), `${L} calendar: the calendar and the project moved`);
  ok((await txt(T('place-quote'))).startsWith('Quote EST-0036 · accepted: Starts Wed 9 Dec') && (await txt(T('quote-history'))) === 'Job activity: Quote EST-0036’s start date moved with the job: Mon 7 Dec → Wed 9 Dec', `${L} calendar: the quote followed, stayed accepted, and the job’s activity has the old date — ${await txt(T('place-quote'))}`);
  await snap('3-calendar-moved');
  await fill(T('job-end-date'), '2026-12-14');
  ok(await open() && (await txt(T('confirm-body'))) === 'Target finish Mon 14 Dec instead of Fri 11 Dec. This changes the date in two places:' && (await n(`${T('confirm-places')} li`)) === 2, `${L} calendar: a new finish names two places — ${await txt(T('confirm-body'))}`);
  await click(T('confirm-yes')); ok((await txt(T('places'))).includes('Target finish Mon 14 Dec') && (await txt(T('place-quote'))).includes('Starts Wed 9 Dec'), `${L} calendar: the finish moved, the quote did not`);
  await fill(T('job-end-date'), '2026-12-01'); ok(!(await open()) && (await txt(T('toast'))) === 'Target finish must be after the start', `${L} calendar: a finish before the start is refused, as today`);
  await click('[data-q="0"]'); await fill(T('job-start-date'), '2026-12-10');
  ok(await open() && (await txt(T('confirm-body'))).endsWith('This changes the date in two places:') && !(await txt(T('confirm-places'))).includes('Quote'), `${L} calendar: a quote that says “On acceptance” is not named`);
  await click(T('confirm-yes')); ok((await txt(T('place-quote'))) === 'Quote EST-0036 · accepted: Starts on acceptance', `${L} calendar: “On acceptance” stays as it is`);
  await fill(T('job-start-date'), '2026-12-11'); await click('[data-scene="start"]'); ok(!(await open()), `${L} the black bar stays in reach while the question is open`);
  await flat('calendar');

  // 4 · a job starting
  ok((await txt(T('need-today'))) === 'Okafor — two rooms starts todayStart job' && (await txt(T('need-tomorrow'))) === 'Harper — whole house starts tomorrowOpen job', `${L} briefing: starts today and starts tomorrow`);
  ok((await txt(T('need-late'))).startsWith('Nguyen — exterior was due to start 3 days ago — start this job?'), `${L} briefing: the late line stays`);
  ok((await txt(T('alert-job-starting'))).startsWith('Job starting tomorrow'), `${L} alerts: a new switch, Job starting tomorrow`);
  ok((await txt(T('push'))).includes('Harper — whole house starts tomorrow') && (await txt(T('push'))).includes('Harper family · 8 Rose Ave, Kew'), `${L} alerts: what arrives on the phone`);
  await snap('4-start'); await flat('start');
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
