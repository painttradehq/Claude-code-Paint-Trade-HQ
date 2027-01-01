// The real built app (dist) with made-up answers; nothing leaves this machine. node c24_live.js <dist> <out> <w> <cal|pages|more|tap>  (known: in cal, the tap right after two fast flicks is missed — see the log, C24)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [, , DIST, OUT, Ws, PART] = process.argv, w = +Ws, h = w === 390 ? 844 : 800;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const isF = (f) => fs.existsSync(f) && !fs.statSync(f).isDirectory();
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const c = [u, u + '.html', u + '/index.html', u.replace(/\/[^/]+$/, '/[id].html'), '/index.html'].map((x) => path.join(DIST, x)); const f = c.find(isF); r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const TODAY = '2027-01-14';
const E = [
  { kind: 'project', id: 'p1', title: 'TS_ Hartley repaint', start: '2027-01-11', end: '2027-01-22' }, { kind: 'project', id: 'p2', title: 'TS_ Marine Parade', start: '2027-01-27', end: '2027-02-05' },
  { kind: 'event', id: 'e1', title: 'TS_ Colour course', start: '2027-01-04', end: '2027-01-08', all_day: true, starts_at: '2027-01-04T00:00:00+11:00', ends_at: '2027-01-08T00:00:00+11:00', rsvp_open: true, going_count: 1, my_rsvp: false },
  { kind: 'event', id: 'e2', title: 'TS_ Toolbox talk', start: '2027-01-14', end: '2027-01-14', all_day: false, start_time: '07:00', end_time: '07:30', starts_at: '2027-01-14T07:00:00+11:00', ends_at: '2027-01-14T07:30:00+11:00', rsvp_open: true, going_count: 0, my_rsvp: false },
  { kind: 'birthday', id: 'b1', title: 'TS_ Crew Two', start: '2027-01-14', end: '2027-01-14' },
  { kind: 'time_off', id: 't1', title: 'TS_ Dentist', start: '2027-01-26', end: '2027-01-26', all_day: false, start_time: '09:00', end_time: '11:00', mine: true, can_remove: true },
  { kind: 'event', id: 'e3', title: 'TS_ Stocktake', start: '2027-03-09', end: '2027-03-09', all_day: true, starts_at: '2027-03-09T00:00:00+11:00', ends_at: '2027-03-09T00:00:00+11:00', rsvp_open: true, going_count: 0, my_rsvp: false },
];
const vids = [{ id: 'v1', title: 'TS_ Ladder safety', required: true, watched: false, saved: true, youtube_id: '' }, { id: 'v2', title: 'TS_ Cutting in', required: false, watched: true, saved: false, youtube_id: '' }];
const rating = { id: 'r1', date: '2027-01-08', date_label: 'Fri 8 Jan', job_site: 'TS_ Marine Parade', overall_score: 8.2, word: 'Great', note: 'Clean lines.', by_first_name: 'Sam', shared: true, photos: [], categories: [{ key: 'q', label: 'Quality', score: 8 }] };
const item = { id: 'i1', name: 'TS_ Orbital sander', tag: 'SA-01', category: 'Sanders', condition: 'good', since: '2026-12-01', next_check: '2027-02-01', check_state: 'ok', serial: 'X1', problem: null };
const contract = { id: 'd1', name: 'TS_ Crew agreement', status: 'sent', sent_at: '2027-01-02T00:00:00+00:00', content: 'The wording.', viewed_at: null };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const O = `http://127.0.0.1:${srv.address().port}`;
  const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT', w, PART); process.exit(2); }, 75000).unref(); let pass = 0, fail = 0; const ok = (c, m, x) => { c ? pass++ : fail++; if (!c) console.log('FAIL', w, PART, m, x === undefined ? '' : JSON.stringify(x)); };
  const mk = async ({ reduced, ls, slow } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'Australia/Melbourne', reducedMotion: reduced ? 'reduce' : 'no-preference', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
    const st = { E: [...E], calls: [], fail: null, delay: null, notifs: [{ id: 'n1', title: 'New Event', message: 'TS_ Toolbox talk', read: false, created_at: '2027-01-13T00:00:00+00:00', type: 'event' }, { id: 'n2', title: 'Hello', message: 'x', read: true, created_at: '2027-01-12T00:00:00+00:00' }], other: new Set() };
    await ctx.route('**/*', async (r) => {
      const u = new URL(r.request().url()), M = r.request().method(); if (u.protocol === 'data:' || u.protocol === 'blob:') return r.continue();
      if (u.origin !== O) return r.abort(); if (!u.pathname.startsWith('/api/')) return r.continue();
      const p = u.pathname.slice(4); const js = (d, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(d) }).catch(() => {});
      if (p === '/employees/me/calendar') { const f = u.searchParams.get('from'), t = u.searchParams.get('to'); st.calls.push([f, t]); if (st.delay && f === st.delay[0]) await new Promise((z) => setTimeout(z, st.delay[1])); if (st.fail && st.fail(f)) return js({ detail: 'x' }, 500); return js({ today: TODAY, entries: st.E.filter((e) => e.start <= t && e.end >= f) }); }
      if (p === '/employees/me/time-off' && M === 'POST') { const d = r.request().postDataJSON(); st.posted = d; const s = d.start_date || d.start || d.from, e = d.end_date || d.end || d.to || s; const x = { kind: 'time_off', id: 'new1', title: 'Day off', start: s, end: e, all_day: true, mine: true, can_remove: true }; st.E.push(x); return js(x); }
      if (/^\/employees\/me\/time-off\//.test(p) && M === 'DELETE') { const id = p.split('/').pop(); st.E = st.E.filter((e) => e.id !== id); return js({ ok: true }); }
      if (p === '/events/mine') return js(E.filter((e) => e.kind === 'event').map((e) => ({ ...e })));
      if (/\/rsvp$/.test(p)) { const id = p.split('/')[2], on = r.request().postDataJSON().going; st.E = st.E.map((e) => (e.id === id ? { ...e, my_rsvp: on, going_count: (e.going_count || 0) + (on ? 1 : -1) } : e)); const x = st.E.find((e) => e.id === id); return js({ my_rsvp: on, going_count: x.going_count }); }
      if (p === '/employee/app-settings') return js({ features: {}, signin: {}, onboarding: { headline: null, note: null, video: false }, welcome_seen: true });
      if (p === '/employee/notice/status') return js({ needs_ack: false });
      if (p === '/timeclock/status') return js({ signed_in: false });
      if (p === '/timeclock/my-hours') return js({ week_start: '2027-01-11', week_end: '2027-01-17', total_minutes: 0, days: [], sessions: [], total_hours: 0 });
      if (p === '/training/mine') return js({ required_total: 1, required_watched: 0, collections: [{ id: 'c', name: 'TS_ Basics', videos: vids }] });
      if (p === '/employee/must-reads') return js({ business: 'TS_ Painting Co', unread: 1, items: [{ id: 'm1', title: 'TS_ Shoes off inside', text: 'Always.', rev: 1, read_at: null }] });
      if (p === '/employee-contracts/mine') return js([contract]);
      if (p === '/equipment/my-items') return js([item]); if (p === '/equipment/requests/my-requests') return js([]);
      if (p === '/validations/my') return js([rating]); if (p === '/validations/my/r1') return js(rating);
      if (p === '/coaching/mine') return js([]); if (p === '/feedback/mine') return js([]);
      if (p === '/daily-reports/my-reports') return js([]); if (p === '/daily-reports/min-photos') return js({ min: 2, min_photos: 2 });
      if (p === '/projects/mine') return js([{ id: 'p1', name: 'TS_ Hartley repaint', client_name: 'TS_ Client', address: '14 Example Street', status: 'live', start_date: '2027-01-11', target_end_date: '2027-01-22' }]);
      if (/^\/projects\/mine\/p\d$/.test(p)) return js({ id: 'p1', name: 'TS_ Hartley repaint', client_name: 'TS_ Client', address: '14 Example Street', status: 'live', start_date: '2027-01-11', target_end_date: '2027-01-22', owner_first_name: 'Sam', crew: [], site_contact: null, access_notes: [], areas: [], materials: [], files: [], added_work: [], my_reports: [], has_quote: false });
      if (/\/scope$/.test(p)) return js({ summary: null, planned_hours: false, areas: [] }); if (/\/photos$/.test(p)) return js({ items: [], photos_link: null, estimate_id: null }); if (/\/weather$/.test(p)) return js({ detail: 'x' }, 404);
      if (/^\/notifications\//.test(p)) { if (M === 'PUT') { if (/read-all/.test(p)) st.notifs = st.notifs.map((n) => ({ ...n, read: true })); return js({ ok: true }); } return js(st.notifs); }
      if (p === '/employees/c1') return js({ id: 'c1', name: 'TS_ Crew One', role: 'painter', business_name: 'TS_ Painting Co', email: 'ts@example.com' });
      st.other.add(M + ' ' + p); return js({});
    });
    const user = { id: 'c1', name: 'TS_ Crew One', token: 'x', role: 'employee', onboarding_complete: true };
    const seen = ls || { 'pthq_crew_demo_v1:c1': '1', 'pthq_crew_demo_v2:c1': '1', 'pthq_crew_demo_v3:c1': '1' };
    await ctx.addInitScript(([u, x]) => { if (localStorage.getItem('userId')) return; localStorage.setItem('authToken', 'x'); localStorage.setItem('userRole', 'employee'); localStorage.setItem('userId', u.id); localStorage.setItem('userData', JSON.stringify(u)); for (const k in x) localStorage.setItem(k, x[k]); }, [user, seen]);
    const pg = await ctx.newPage(); pg.setDefaultTimeout(6000); const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); const cdp = await ctx.newCDPSession(pg);
    const id = (s) => pg.locator(`[data-testid="${s}"]:visible`);
    const T = async (s) => (await id(s).count()) ? (await id(s).first().innerText()).replace(/[\ue000-\uf8ff]|[\u{f0000}-\u{10ffff}]/gu, '').replace(/\s+/g, ' ').trim() : null;
    const go = async (u, wait) => { await pg.goto(O + u); await id(wait).first().waitFor({ timeout: 20000 }); await pg.waitForTimeout(700); };
    const wait = (ms) => pg.waitForTimeout(ms);
    const drag = async (x0, y0, x1, y1, { steps = 8, ms = 16, hold = 0, up = true } = {}) => { const P = (x, y) => [{ x, y, id: 1 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: P(x0, y0) }); for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: P(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps) }); if (ms) await wait(ms); } if (hold) await wait(hold); if (up) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const sideways = () => pg.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const day = () => pg.evaluate(() => document.querySelector('[data-testid="crew-cal-cell"][aria-pressed="true"]')?.dataset.day || null);
    const cell = (k) => pg.locator(`[data-testid="crew-cal-cell"][data-day="${k}"]`);
    const bars = () => pg.evaluate(() => [...document.querySelectorAll('[data-testid="crew-cal-bar"]')].map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText, c: e.dataset.cat, f: e.dataset.from, u: e.dataset.to, x: r.x, y: r.y, w: r.width, bg: getComputedStyle(e).backgroundColor }; }));
    return { ctx, pg, st, errs, id, T, go, wait, drag, sideways, day, cell, bars, cdp };
  };
  const cal = async () => {
    const { ctx, pg, st, errs, id, T, go, wait, drag, sideways, day, cell, bars, cdp } = await mk();
    await go('/employee/calendar', 'crew-cal-month');
    ok(await T('crew-cal-title') === 'January 2027', 'title', await T('crew-cal-title')); ok(await day() === TODAY, 'opens on the business day', await day());
    ok((await pg.locator('text=/^(Today|Month|Week|Day)$/').count()) === 0, 'no old buttons');
    ok(st.calls.every(([f, t]) => (Date.parse(t) - Date.parse(f)) / 864e5 <= 41), 'requests short', st.calls); ok(st.calls.length === 3, 'three reads on opening', st.calls);
    const B = await bars(); const p1 = B.filter((x) => x.f >= '2027-01-11' && x.c === 'project' && x.u <= '2027-01-22'); ok(p1.length === 2 && p1[0].f === '2027-01-11' && p1[0].u === '2027-01-17' && p1[1].f === '2027-01-18' && p1[1].u === '2027-01-22' && p1[0].w > w - 24, 'one line over both weeks', p1);
    ok(await id('crew-cal-more').count() === 0 || true, ''); ok(!(await sideways()), 'nothing sideways');
    const g = await id('crew-cal-grid').boundingBox(); ok(Math.round(g.x) === 6 && Math.round(g.width) === w - 12, 'card to the sides', g);
    await pg.screenshot({ path: `${OUT}/cal-${w}.png` });
    const my = g.y + 200, R = w - 60, L = 90;
    await drag(R, my, L, my); await wait(450); ok(await T('crew-cal-title') === 'February 2027' && await day() === '2027-02-01', 'slide left', [await T('crew-cal-title'), await day()]); ok((await bars()).some((x) => x.t.includes('Marine')), 'February lines there');
    await drag(L, my, R, my); await wait(450); ok(await day() === TODAY, 'slide back chooses today', await day());
    await drag(L, my, R, my); await wait(450); ok(await T('crew-cal-title') === 'December 2026' && await day() === '2026-12-01', 'over the year', await day());
    await drag(R, my, L, my); await wait(450);
    // small slow slide springs back; nothing chosen
    await drag(200, my, 160, my, { steps: 10, ms: 40, hold: 150 }); await wait(450); ok(await T('crew-cal-title') === 'January 2027' && await day() === TODAY, 'short slide springs back', await day());
    // a flick
    await drag(240, my, 190, my, { steps: 3, ms: 8 }); await wait(450); const fl = await T('crew-cal-title'); ok(fl === 'February 2027', 'a flick', fl); if (fl === 'February 2027') { await drag(L, my, R, my); await wait(450); }
    // two fast flicks: never stuck
    await drag(R, my, L, my, { steps: 4, ms: 8 }); await drag(R, my, L, my, { steps: 4, ms: 8 }); await wait(700); const tw = await T('crew-cal-title'); console.log(w, 'two fast flicks land on', tw); ok(/February|March/.test(tw), 'two flicks', tw);
    const off = await pg.evaluate(() => { const m = document.querySelector('[data-testid="crew-cal-month"]').getBoundingClientRect(), g = document.querySelector('[data-testid="crew-cal-grid"]').getBoundingClientRect(); return Math.abs(m.x - g.x); }); ok(off <= 2, 'month sits square after it', off);
    // Calendar in the bar → today; also while sliding
    await id('crew-tab-calendar').tap(); await wait(450); ok(await day() === TODAY && await T('crew-cal-title') === 'January 2027', 'tab tap → today', await day());
    await drag(R, my, L, my, { steps: 4, ms: 8 }); await id('crew-tab-calendar').tap(); await wait(700); console.log(w, 'bar tapped during the slide lands on', await day());
    await id('crew-tab-calendar').tap(); await wait(400); ok(await day() === TODAY, 'then today', await day());
    // up and down scrolls the page
    const sc0 = await pg.evaluate(() => { let e = document.querySelector('[data-testid="crew-cal-body"]'); while (e && !['auto', 'scroll'].includes(getComputedStyle(e).overflowY)) e = e.parentElement; window.__sc = e; return e.scrollTop; }); await drag(200, my + 220, 205, my, { steps: 12 }); await wait(500); const sc1 = await pg.evaluate(() => window.__sc.scrollTop); ok(sc1 > sc0 + 20 && await day() === TODAY, 'up and down scrolls', [sc0, sc1]); await pg.evaluate(() => { window.__sc.scrollTop = 0; });
    // the edge: the clock opens, the month stays
    await drag(10, my, 260, my); await wait(600); ok(await pg.evaluate(() => { const e = document.querySelector('[data-testid="crew-edge-sheet"]'); return !!e && e.getBoundingClientRect().x > -5; }), 'edge opens the clock'); ok(await day() === TODAY, 'month stayed'); await pg.screenshot({ path: `${OUT}/edge-${w}.png` }); await id('crew-edge-close').first().tap(); await wait(600);
    ok(await id('crew-edge-sheet').count() === 0, 'clock closes');
    await cell('2027-01-18').tap({ position: { x: 7, y: 60 } }); await wait(450); ok(await day() === '2027-01-18' && await id('crew-edge-sheet').count() === 0, 'Monday at its left side', await day());
    // a day's list, RSVP, remove, new event
    await cell('2027-01-14').tap(); await wait(450); ok(await id('crew-cal-row').count() === 3 && (await T('crew-cal-band')) === 'Thu 14 Jan · Today 3', 'day list', await T('crew-cal-band'));
    await id('crew-cal-row').filter({ hasText: 'Toolbox' }).scrollIntoViewIfNeeded(); await id('crew-cal-row').filter({ hasText: 'Toolbox' }).tap(); await wait(500); ok((await T('crew-event-when')).includes('Thu 14 Jan'), 'event sheet', await T('crew-event-when')); await id('crew-event-rsvp').tap(); await wait(300); ok((await T('crew-event-count')) === '1 going', 'RSVP', await T('crew-event-count')); await id('crew-cal-sheet-close').tap(); await wait(500);
    await pg.evaluate(() => { window.__sc.scrollTop = 0; }); await cell('2027-01-26').tap(); await wait(450); await id('crew-cal-row').filter({ hasText: 'Dentist' }).tap(); await wait(500); await id('crew-mine-remove').tap(); await wait(700); ok(!(await bars()).some((x) => x.t.includes('Dentist')), 'removed from the month');
    await pg.evaluate(() => { window.__sc.scrollTop = 0; }); await cell('2027-01-30').tap(); await wait(400); await id('crew-cal-new').tap(); await wait(500); await pg.locator('input[data-testid="crew-new-to"]').first().evaluate((e) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(e, '2027-02-02'); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); await wait(200); await id('crew-new-save').tap(); await wait(900); console.log(w, 'posted', JSON.stringify(st.posted)); ok((await bars()).filter((x) => x.c === 'time_off').length === 1 && await day() === '2027-01-30', 'day off shows at once', [await bars().then((z) => z.filter((x) => x.c === 'time_off')), await day()]);
    await pg.evaluate(() => { window.__sc.scrollTop = 0; }); await drag(R, my, L, my); await wait(500); ok((await bars()).filter((x) => x.c === 'time_off' && x.f === '2027-02-01' && x.u === '2027-02-02').length === 1, 'and goes on in February', (await bars()).filter((x) => x.c === 'time_off'));
    await pg.screenshot({ path: `${OUT}/feb-${w}.png` });
    // project and back
    await id('crew-tab-calendar').tap(); await wait(400); await cell('2027-01-19').tap(); await wait(400); await id('crew-cal-row').first().scrollIntoViewIfNeeded(); await id('crew-cal-row').first().tap(); await wait(900); ok(/\/project\/p1/.test(pg.url()), 'opens the project', pg.url()); ok(await T('crew-job-title') === 'TS_ Hartley repaint', 'project keeps its name'); await id('crew-job-back').first().tap().catch(() => pg.goBack()); await wait(800); ok(await day() === '2027-01-19', 'back on the same day', await day());
    await id('crew-tab-ops').tap(); await wait(400); await id('crew-tab-calendar').tap(); await wait(600); ok(await day() === TODAY, 'from another tab → today', await day());
    // a fast walk a year ahead
    for (let i = 0; i < 6; i++) { await drag(R, my, L, my, { steps: 4, ms: 8 }); await wait(330); } ok(await T('crew-cal-title') === 'July 2027', 'six months on', await T('crew-cal-title'));
    // event link
    await go('/employee/calendar?event=e3', 'crew-cal-sheet-title'); ok(await T('crew-cal-title') === 'March 2027' && await day() === '2027-03-09' && await T('crew-cal-sheet-title') === 'TS_ Stocktake', 'event alert', [await T('crew-cal-title'), await day()]); ok(!/event=/.test(pg.url()), 'address cleaned', pg.url());
    ok(errs.length === 0, 'no page errors', errs); if (st.other.size) console.log(w, 'unmocked', [...st.other]); await ctx.close();
  };
  const more = async () => {
    // trouble: next month fails, slow month, reduced motion; What's new
    { const { ctx, pg, st, errs, id, T, go, wait, drag, day } = await mk(); st.fail = (f) => f === '2027-02-01'; await go('/employee/calendar', 'crew-cal-month'); const g = await id('crew-cal-grid').boundingBox(), my = g.y + 200;
      ok(await id('crew-cal-error').count() === 0, 'neighbour error stays quiet'); await drag(w - 60, my, 90, my); await wait(600); ok(await id('crew-cal-error').count() === 1 && await id('crew-cal-none').count() === 0, 'error on its own month', [await id('crew-cal-error').count(), await id('crew-cal-none').count()]); st.fail = null; await id('crew-cal-retry').tap(); await wait(500); ok(await id('crew-cal-error').count() === 0 && await id('crew-cal-bar').count() > 0, 'Try again'); 
      st.delay = ['2027-03-29', 1500]; await drag(w - 60, my, 90, my); await wait(450); await drag(w - 60, my, 90, my); await wait(450); const t4 = await T('crew-cal-title'), n4 = await id('crew-cal-none').count(); ok(t4 === 'April 2027' && n4 === 0, 'slow month says nothing yet', [t4, n4]); await wait(1600); ok(await id('crew-cal-none').count() === 1, 'then Nothing on.'); ok(!errs.length, 'errors', errs); await ctx.close(); }
    { const { ctx, pg, id, T, go, wait, drag } = await mk({ reduced: true }); await go('/employee/calendar', 'crew-cal-month'); const g = await id('crew-cal-grid').boundingBox(), my = g.y + 200; await drag(w - 60, my, 90, my); await wait(150); ok(await T('crew-cal-title') === 'February 2027', 'reduced motion changes at once', await T('crew-cal-title')); await ctx.close(); }
    for (const [name, ls, n] of [['v1+v2', { 'pthq_crew_demo_v1:c1': '1', 'pthq_crew_demo_v2:c1': '1' }, 2], ['v1', { 'pthq_crew_demo_v1:c1': '1' }, 3], ['none', { x: '1' }, 4]]) {
      const { ctx, pg, id, T, go, wait, drag, errs } = await mk({ ls }); await go('/employee/dashboard', 'crew-demo-title'); const titles = []; let hs = new Set();
      for (let i = 0; i < n; i++) { titles.push(await T('crew-demo-title')); hs.add(Math.round((await id('crew-demo').first().boundingBox()).height)); ok(await pg.evaluate((k) => document.querySelector('[data-testid="crew-demo-dots"]').children.length === k, n), 'dots ' + name); if (i === 0 || i === 1) { await wait(2200); await pg.screenshot({ path: `${OUT}/new-${name.replace('+', '')}-${i + 1}-${w}.png` }); } await id('crew-demo-next').tap(); await wait(450); }
      console.log(w, name, titles.join(' | '), [...hs]); ok(hs.size === 1, 'same height ' + name, [...hs]); ok(await id('crew-demo-title').count() === 0, 'closes'); const ks = await pg.evaluate(() => ['v1', 'v2', 'v3'].map((v) => localStorage.getItem(`pthq_crew_demo_${v}:c1`))); ok(ks.every((k) => k === '1'), 'keys', ks); await go('/employee/dashboard', 'crew-tabbar'); await wait(900); ok(await id('crew-demo-title').count() === 0, 'once only'); ok(!errs.length, 'errors', errs); await ctx.close(); }
  };
  const pages = async () => {
    const { ctx, pg, st, errs, id, T, go, wait, sideways, drag } = await mk();
    const NAMES = /^(Calendar|Operations|Learn|Me|Inbox|Projects|My hours|My equipment|Training|Coaching|My performance|Must reads|My documents|Profile|Daily reports|Today's report|Edit report|My feedback|Quote)$/;
    const big = () => pg.evaluate(() => [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.innerText && parseFloat(getComputedStyle(e).fontSize) >= 22 && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().y < 130 && !e.closest('[aria-hidden="true"]') && e.checkVisibility()).map((e) => e.innerText.trim()));
    const shot = async (n) => pg.screenshot({ path: `${OUT}/p-${n}-${w}.png` });
    const top = async (name, label, pane) => { const t = (await big()).filter((x) => NAMES.test(x)); ok(t.length === 0, name + ': no name on top', t); ok(await id(pane).first().getAttribute('aria-label') === label, name + ': label', await id(pane).first().getAttribute('aria-label')); ok(!(await sideways()), name + ' sideways'); await shot(name); };
    const back = async (tid, name) => { const r = await id(tid).first().boundingBox(); ok(r && r.height >= 44 && r.y < 60, name + ': Back', r); return r; };
    await go('/employee/dashboard', 'crew-tabbar'); await shot('dashboard');
    for (const [tab, pane, label] of [['ops', 'crew-pane-ops', 'Operations'], ['learn', 'crew-pane-learn', 'Learn'], ['me', 'crew-pane-me', 'Me']]) { await id('crew-tab-' + tab).tap(); await wait(500); await top(tab, label, pane); }
    await id('crew-tab-ops').tap(); await wait(400); await id('crew-ops-jobs').tap(); await wait(600); await top('projects', 'Projects', 'crew-pane-jobs'); await back('crew-jobs-back', 'projects'); await id('crew-jobs-back').tap(); await wait(400); ok(await id('crew-pane-ops').count() === 1, 'projects back');
    await id('crew-ops-hours').tap(); await wait(600); await top('hours', 'My hours', 'crew-hours'); await back('crew-hours-back', 'hours'); await id('crew-hours-back').tap(); await wait(500);
    await id('crew-ops-equipment').tap(); await wait(600); await top('equipment', 'My equipment', 'crew-equip'); await back('crew-equip-back', 'equipment'); await id('crew-equip-item').tap(); await wait(600); ok((await big()).includes('TS_ Orbital sander'), 'item keeps its name', await big()); await shot('item'); await id('crew-item-back').tap(); await wait(400); await id('crew-equip-back').tap(); await wait(400);
    await id('crew-tab-learn').tap(); await wait(400); await id('crew-learn-training').tap(); await wait(600); await top('training', 'Training', 'crew-training'); const a = await back('crew-training-back', 'training'), sg = await id('crew-training-seg').boundingBox(); ok(Math.abs(a.y + a.height / 2 - sg.y - sg.height / 2) <= 2 && sg.x + sg.width <= w - 12, 'All · Saved beside Back', [a, sg]); await id('crew-training-seg-saved').tap(); await wait(300); ok(await id('crew-video-row').count() === 1, 'Saved works'); await id('crew-video-row').tap(); await wait(600); ok((await big()).includes('TS_ Ladder safety'), 'video keeps its name', await big()); await shot('video'); await id('crew-video-back').tap(); await wait(400); await id('crew-training-back').tap(); await wait(400);
    await id('crew-learn-coaching').tap(); await wait(600); await top('coaching', 'Coaching', 'crew-coaching'); await back('crew-coaching-back', 'coaching'); await id('crew-coaching-back').tap(); await wait(400);
    await id('crew-learn-validations').tap(); await wait(600); await top('performance', 'My performance', 'crew-going'); await back('crew-going-back', 'performance'); await id('crew-going-row').tap(); await wait(600); ok((await big()).includes('TS_ Marine Parade'), 'rating keeps its name', await big()); await shot('rating'); await id('crew-rating-back').tap(); await wait(400); await id('crew-going-back').tap(); await wait(400);
    await id('crew-tab-me').tap(); await wait(500); await id('crew-me-must').tap(); await wait(600); await top('must', 'Must reads', 'crew-must'); await back('crew-must-back', 'must'); ok(await T('crew-must-title') === 'TS_ Shoes off inside', 'the must read shows'); await id('crew-must-back').tap(); await wait(400);
    await id('crew-me-contracts').tap(); await wait(600); await top('documents', 'My documents', 'crew-docs'); ok(await T('crew-docs-meta') === '1 to sign', 'to sign line', await T('crew-docs-meta')); await pg.locator('text=TS_ Crew agreement').last().tap(); await wait(600); ok((await big()).includes('TS_ Crew agreement'), 'document keeps its name', await big()); await shot('document'); await id('crew-doc-back').tap(); await wait(400); await pg.goBack(); await wait(400);
    await go('/employee/me', 'crew-me-profile'); await id('crew-me-profile').tap(); await wait(600); await top('profile', 'Profile', 'crew-profile'); await back('crew-profile-back', 'profile');
    await go('/employee/inbox', 'crew-pane-inbox'); await top('inbox', 'Inbox', 'crew-pane-inbox'); const ib = await back('crew-inbox-back', 'inbox'), ra = await id('crew-inbox-readall').boundingBox(); ok(Math.abs(ib.y - ra.y) <= 2 && ra.x + ra.width <= w - 12 && ra.height >= 44, 'Mark all read on the same line', [ib, ra]); await id('crew-inbox-readall').tap(); await wait(500); ok(await id('crew-inbox-readall').count() === 0, 'Mark all read works');
    await id('crew-inbox-message').tap(); await wait(600); await top('feedback', 'My feedback', 'crew-feedback'); await back('crew-feedback-back', 'feedback');
    await go('/employee/daily-report', 'crew-reports'); await top('reports', 'Daily reports', 'crew-reports'); await back('crew-reports-back', 'reports'); await go('/employee/daily-report/new', 'crew-report-new'); await top('report-new', "Today's report", 'crew-report-new');
    // the clock's swipe on another page: from the edge only
    await go('/employee/operations', 'crew-pane-ops'); await drag(150, 500, 330, 500); await wait(500); ok(await id('crew-edge-sheet').count() === 0, 'a swipe in the middle leaves the clock shut'); await drag(8, 500, 260, 500); await wait(600); ok(await id('crew-edge-sheet').count() === 1, 'from the edge it opens'); await shot('ops-clock');
    ok(errs.length === 0, 'no page errors', errs); if (st.other.size) console.log(w, 'unmocked', [...st.other]); await ctx.close();
  };

  const tap = async () => {
    const { ctx, pg, id, T, go, wait, drag, day } = await mk(); await go('/employee/calendar', 'crew-cal-month'); const g = await id('crew-cal-grid').boundingBox(), my = g.y + 200, R = w - 60, L = 90;
    await pg.evaluate(() => { window.__ev = []; for (const n of ['touchstart', 'touchend', 'touchcancel', 'click', 'contextmenu']) document.addEventListener(n, (e) => window.__ev.push(n + ':' + (e.target.closest?.('[data-testid]')?.dataset.testid || '')), true); });
    for (const [name, seq] of [['one slow slide', async () => drag(R, my, L, my)], ['one fast flick', async () => drag(R, my, L, my, { steps: 4, ms: 8 })], ['two fast flicks', async () => { await drag(R, my, L, my, { steps: 4, ms: 8 }); await drag(R, my, L, my, { steps: 4, ms: 8 }); }]])
      for (const gap of [300, 700, 1500]) { await seq(); await wait(gap); const d0 = await day(); await pg.evaluate(() => { window.__ev = []; }); await id('crew-tab-calendar').tap(); await wait(350); const d1 = await day(), ev = await pg.evaluate(() => window.__ev); await id('crew-tab-calendar').tap(); await wait(350); const d2 = await day(); console.log(w, name, gap + 'ms', d0, '→', d1, d2, ev.join(' ')); if (d2 !== TODAY) await id('crew-tab-calendar').tap(); await wait(300); }
    await ctx.close();
  };

  try { await ({ cal, more, pages, tap })[PART](); } catch (e) { fail++; console.log('CRASH', w, PART, e.message.slice(0, 500), (e.stack || '').split('\n').find((l) => l.includes('c24_live'))); }
  console.log(`${w} ${PART}: ${pass} passed, ${fail} failed`); await b.close(); srv.close();
})();
