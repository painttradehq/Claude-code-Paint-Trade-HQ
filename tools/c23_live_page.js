// The real built app (dist) with made-up answers; nothing leaves this machine.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const DIST = process.argv[2], OUT = process.argv[3], PNG = fs.readFileSync(process.argv[4]).toString('base64');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(DIST, u); const m = u.match(/^\/employee\/project\/[^/]+(\/quote)?$/); if (m) f = path.join(DIST, 'employee/project', m[1] ? '[id]/quote.html' : '[id].html'); else if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, 'index.html'); r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const reports = [5, 4, 3, 2, 1].map((n) => ({ id: 'r' + n, date: `2026-10-0${n}`, hours_worked: n === 4 ? null : 7.5, work_lines: n === 3 ? [] : ['Living room walls, second coat and the cutting in around the windows'], has_feedback: n === 5 }));
const base = { id: 'j1', name: 'TS_ Hartley repaint', client_name: 'TS_ Sophie Hartley', address: '14 Example Street, Ivanhoe East VIC 3079', status: 'live', start_date: '2026-10-06', target_end_date: '2026-10-17', completed_date: null, owner_first_name: 'Sam',
  crew: [{ id: 'c1', name: 'TS_ Crew One', role: 'painter' }], site_contact: { name: 'TS_ Mark (tenant)', phone: '0400 000 000' }, access_notes: [{ text: 'Key in the lockbox.', created_at: null }], areas: [], materials: [], files: [], added_work: [], my_reports: reports, has_quote: true };
const added = [{ title: 'Repair ceiling', description: 'Cut out and patch', area: 'Living', timeframe: 'half a day', approved_at: '2026-10-08T00:00:00+00:00', lines: [{ name: 'Patch', qty: 2, unit: 'ea' }] }];
const ph = (i, k) => ({ id: 'p' + i, source: 'site', kind: k, media: 'image', pair_id: null, name: 'Site · ' + i, area: null, area_id: null, note: '', by: 'Crew', at: '2026-10-08T00:00:00+00:00', created_at: '2026-10-08T00:00:00+00:00', url: 'data:image/png;base64,' + PNG, marks_count: 0, can_edit: false });
const J = {
  j1: base, j2: { ...base, id: 'j2', name: '14 Example Street', has_quote: false, added_work: added, my_reports: [], site_contact: { name: 'TS_ Mark (tenant)', phone: null } },
  j3: { ...base, id: 'j3', client_name: null, site_contact: null, has_quote: false, my_reports: reports.slice(0, 3) }, j4: { ...base, id: 'j4', client_name: null, address: null, site_contact: null },
  j5: { ...base, id: 'j5', address: null }, j6: { ...base, id: 'j6', address: null, site_contact: null } };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const O = `http://127.0.0.1:${srv.address().port}`;
  const b = await chromium.launch(); let pass = 0, fail = 0; const ok = (c, m, x) => { c ? pass++ : fail++; if (!c) console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); };
  const run = async (w, h) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
    const st = { features: { daily_reports: true, photos: true }, quote: 'ok', hours: true, tree: true }; const seen = new Set();
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url()); if (u.protocol === 'data:' || u.protocol === 'blob:') return r.continue();
      if (u.origin !== O) return r.abort(); if (!u.pathname.startsWith('/api/')) return r.continue();
      const p = u.pathname.slice(4); seen.add(p); const js = (d, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(d) }); let m;
      if (p === '/employee/app-settings') return js({ features: st.features, signin: {}, onboarding: { headline: null, note: null, video: false }, welcome_seen: true });
      if (p === '/employee/notice/status') return js({ needs_ack: false });
      if (p === '/timeclock/status') return js({ signed_in: false });
      if ((m = p.match(/^\/projects\/mine\/(j\d)$/))) return js(J[m[1]]);
      if ((m = p.match(/^\/projects\/mine\/(j\d)\/scope$/))) return js(J[m[1]].has_quote ? { summary: 'Repaint the living room and bedroom walls.', planned_hours: st.hours, hours: st.hours ? 46.5 : undefined, areas: [{ lines: [1, 2, 3] }, { lines: [1, 2] }, { lines: [1, 2] }, { lines: [1] }] } : { summary: null, planned_hours: false, areas: [] });
      if (/\/quote$/.test(p)) return st.quote === 'ok' ? js({ job_name: 'TS_ Hartley repaint', number: 'EST-0001', pages: [{ src: 'data:image/png;base64,' + PNG, w: 712, h: 1574 }, { src: 'data:image/png;base64,' + PNG, w: 712, h: 1574 }] }) : js({ detail: 'x' }, st.quote);
      if (/\/photos$/.test(p)) return js({ items: [ph(1, 'before'), ph(2, 'progress'), ph(3, 'after')], photos_link: null, estimate_id: 'e', ...(st.tree ? { folder: { name: 'EST-0001 TS_ Sophie Hartley Interior', path: 'Paint Trade HQ › Project-Portfolios › EST-0001 TS_ Sophie Hartley Interior', phase: 'progress', phase_label: 'Process', tree: true } } : {}) });
      return js({});
    });
    const user = { id: 'c1', name: 'TS_ Crew One', token: 'x', role: 'employee', onboarding_complete: true };
    await ctx.addInitScript((u) => { localStorage.setItem('authToken', 'x'); localStorage.setItem('userRole', 'employee'); localStorage.setItem('userId', u.id); localStorage.setItem('userData', JSON.stringify(u)); window.__tels = []; window.open = (x) => { window.__tels.push(String(x)); return null; }; }, user);
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
    const id = (s) => pg.locator(`[data-testid="${s}"]`); const T = async (s) => (await id(s).count()) ? (await id(s).first().innerText()).replace(/[\ue000-\uf8ff]|[\u{f0000}-\u{10ffff}]/gu, '').replace(/\s+/g, ' ').trim() : null;
    const go = async (u, wait) => { await pg.goto(O + u); await id(wait).first().waitFor({ timeout: 20000 }); await pg.waitForTimeout(700); };
    const sideways = () => pg.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)).length || document.documentElement.scrollWidth > innerWidth);
    // the order
    await go('/employee/project/j1', 'photo-filter-all');
    const ids = ['crew-job-title', 'crew-job-client', 'crew-job-notes', 'crew-job-quote-card', 'crew-job-crew', 'crew-job-paints', 'crew-job-files', 'crew-job-reports', 'crew-job-photos'];
    const ys = []; for (const i of ids) ys.push((await id(i).boundingBox()).y); ok(ys.every((y, i) => !i || y > ys[i - 1]), 'order', ys);
    ok(!(await sideways()), 'nothing sideways'); ok(await id('crew-job-sub').count() === 0 && await id('crew-job-directions').count() === 0, 'nothing under the name');
    ok((await T('crew-job-quote')).includes('4 areas · 8 lines · about 46.5 h planned'), 'quote line', await T('crew-job-quote'));
    ok(await id('crew-job-report').count() === 3, 'three reports'); const rb = await id('crew-job-report-btn').boundingBox(), rc = await id('crew-job-reports').boundingBox(); ok(rb.width > rc.width - 40 && rb.height >= 44, 'report button full width', [rb, rc]);
    console.log(w, 'report rows:', await id('crew-job-report').allInnerTexts());
    await pg.screenshot({ path: `${OUT}/top-${w}.png` });
    await id('crew-job-reports').scrollIntoViewIfNeeded(); await id('crew-job-reports').evaluate((e) => e.scrollIntoView({ block: 'start' })); await pg.waitForTimeout(300); await pg.screenshot({ path: `${OUT}/bottom-${w}.png` });
    const fy = []; for (const f of ['all', 'before', 'progress', 'after']) fy.push((await id('photo-filter-' + f).boundingBox()).y); ok(new Set(fy.map(Math.round)).size === 1, 'filters on one line', fy);
    const ab = await id('photo-add').boundingBox(); ok(ab.height >= 44, 'add button 44 tall', ab);
    console.log(w, 'content card says:', (await T('crew-job-photos')).slice(0, 190));
    ok(!/App storage|Project-Portfolios/.test(await T('crew-job-photos')), 'no folder line in Content');
    await id('crew-job-reports-all').tap(); ok(await id('crew-job-report').count() === 5 && await id('crew-job-reports-all').count() === 0, 'show all 5');
    // the sheet
    await id('crew-job-client').evaluate((e) => e.scrollIntoView({ block: 'center' })); await id('crew-job-client').tap(); await pg.waitForTimeout(500);
    ok(await T('crew-client-name') === base.client_name && await T('crew-client-address') === base.address && (await T('crew-job-site-contact')).includes('Site contact · 0400 000 000'), 'sheet words');
    await id('crew-job-directions').tap(); console.log(w, 'directions opens:', await pg.evaluate(() => window.__tels)); await id('crew-client-close').tap(); await pg.waitForTimeout(500); ok(await id('crew-client-name').count() === 0 || !(await id('crew-client-name').isVisible()), 'sheet closes');
    // odd jobs: the cases Emergent did not run
    await go('/employee/project/j2', 'crew-job-client'); ok((await T('crew-job-client')).includes('Details and directions') && (await T('crew-job-work')).toUpperCase() === 'ADDED WORK' && await id('crew-job-quote').count() === 0 && await id('crew-scope-added').count() === 1, 'named after address + added work', [await T('crew-job-client'), await T('crew-job-work')]);
    ok((await T('crew-job-reports')).includes('No reports for this project yet.'), 'no reports sentence'); await id('crew-job-client').tap(); await pg.waitForTimeout(400); const sc = await T('crew-job-site-contact'); ok(sc.includes('Site contact') && !sc.includes('Call') && !sc.includes('·'), 'contact without phone', sc);
    await go('/employee/project/j3', 'crew-job-client'); ok((await T('crew-job-client')) === `${base.address} Details and directions`, 'address, no name', await T('crew-job-client')); ok(await id('crew-job-work').count() === 0, 'no quote and no added work: no section'); ok(await id('crew-job-reports-all').count() === 0, 'three reports: no show all');
    await id('crew-job-client').tap(); await pg.waitForTimeout(400); ok(await id('crew-client-address').count() === 0 && await id('crew-job-directions').count() === 1, 'address once in the sheet');
    await go('/employee/project/j4', 'crew-job-crew'); ok(await id('crew-job-client').count() === 0, 'no name, no address: no card');
    await go('/employee/project/j5', 'crew-job-client'); ok(/Details$/.test(await T('crew-job-client')), 'contact only: Details', await T('crew-job-client')); await id('crew-job-client').tap(); await pg.waitForTimeout(400); ok(await id('crew-job-directions').count() === 0, 'no address: no Directions');
    await go('/employee/project/j6', 'crew-job-client'); ok(await T('crew-job-client') === base.client_name, 'name only', await T('crew-job-client')); await id('crew-job-client').tap({ force: true }); await pg.waitForTimeout(300); ok(await id('crew-client-close').count() === 0, 'name only does not open');
    // switches
    st.features = { daily_reports: false, photos: false }; st.hours = false; await go('/employee/project/j1', 'crew-job-files'); ok(await id('crew-job-reports').count() === 0 && await id('crew-job-photos').count() === 0, 'switches off'); ok(!(await T('crew-job-quote')).includes('planned'), 'hours off');
    st.features = { daily_reports: true, photos: true };
    // the quote
    await go('/employee/project/j1', 'crew-job-quote'); await id('crew-job-quote').tap(); await id('crew-quote-page').first().waitFor(); await pg.waitForTimeout(500);
    const q0 = await id('crew-quote-page').first().boundingBox(); ok(Math.abs(q0.width - (w - 34)) <= 2 && Math.abs(q0.height / q0.width - 1574 / 712) < 0.02, 'page size', q0); ok(await T('crew-quote-meta') === 'EST-0001 · without the prices', 'meta'); ok(!(await sideways()), 'quote not sideways');
    console.log(w, 'guard:', await id('crew-quote-paper').evaluate((e) => { const i = e.querySelector('img'); const ev = (n) => !(i || e).dispatchEvent(new Event(n, { bubbles: true, cancelable: true })); return { menu: ev('contextmenu'), drag: ev('dragstart'), select: getComputedStyle(e).userSelect }; }), 'viewport:', await pg.evaluate(() => document.querySelector('meta[name=viewport]')?.content));
    await pg.screenshot({ path: `${OUT}/quote-${w}.png` });
    await pg.emulateMedia({ media: 'print' }); ok(!(await id('crew-quote-page').first().isVisible()) || await id('crew-quote-paper').evaluate((e) => getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden'), 'nothing printed'); await pg.emulateMedia({ media: null });
    await id('crew-quote-back').tap(); await pg.waitForTimeout(500); ok(/\/project\/j1$/.test(new URL(pg.url()).pathname), 'back to the project', pg.url());
    st.quote = 500; await go('/employee/project/j1/quote', 'crew-quote-error'); ok(await T('crew-quote-error') === 'Could not load the quote.', 'error sentence', await T('crew-quote-error'));
    ok(errs.length === 0, 'no page errors', errs); await ctx.close();
  };
  await Promise.all([run(390, 844), run(360, 800)].map((p) => p.catch((e) => { fail++; console.log('CRASH', e.message.slice(0, 600)); })));
  console.log(pass, 'passed', fail, 'failed'); await b.close(); srv.close();
})();
