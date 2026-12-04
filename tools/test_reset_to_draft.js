// Run: NODE_PATH=$(npm root -g) node tools/test_reset_to_draft.js [shots-dir]
// Reset to draft — checks reset-to-draft.html at 1440 and 1024, then inside a locked-down viewer.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'reset-to-draft.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;
async function run(fr, p, L, shot) {
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const click = async (s) => { await fr.locator(s).first().click(); await p.waitForTimeout(120); };
  const n = async (s) => await fr.locator(s).count();
  const cls = async (s) => (await fr.locator(s).first().getAttribute('class')) || '';
  const flat = async (m) => ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${L} no sideways scroll — ${m}`);
  const snap = async (name) => { if (shot) await p.screenshot({ path: path.join(SHOTS, `reset-${name}-${shot}.png`) }); };
  const PRICE = 'EST-0036’s price has changed since Mia accepted it, so Mia needs to accept it again — send it with Review & send.';
  const LOW = 'EST-0036 has $1,056.00 invoiced already — more than its new total of $900.00. Credit the difference on INV-0052 first, or bring the total back up.';

  // 1 · from the estimates list — a deposit invoice already paid
  await click('[data-scene="list"]'); await click('[data-inv="paid"]');
  const box = await fr.locator(T('estimate-drawer')).evaluate((el) => { const r = el.getBoundingClientRect(); return { r: r.right, w: window.innerWidth }; });
  ok(Math.abs(box.r - box.w) < 1, `${L} the side panel sits on the right`);
  ok((await txt(T('drawer-status'))) === 'Accepted', `${L} the quote starts accepted`);
  await click(T('drawer-mark-as-toggle'));
  ok((await n(T('drawer-mark-as-reset'))) === 1 && (await n(T('drawer-mark-as-draft'))) === 0 && (await txt(`${T('drawer-mark-as-list')} button`)) === '▢Reset to draft', `${L} Mark as: the first choice on an accepted quote is Reset to draft`);
  ok((await txt(T('drawer-mark-as-list'))) === '▢Reset to draft➤Sent✓Accepted✕Declined❙❙On hold▤Archived', `${L} Mark as keeps its other choices — ${await txt(T('drawer-mark-as-list'))}`);
  await snap('1-markas');
  await click(T('drawer-mark-as-reset'));
  ok((await cls(T('drawer-pop'))).includes('on') && (await txt(T('reset-title'))) === 'Reset EST-0036 to draft?', `${L} the pop-up asks, inside the side panel`);
  ok((await txt(T('reset-lead'))) === 'Mia Harper accepted this quote on 9 Nov 2026. It goes back to Draft so you can change it.', `${L} the pop-up says who accepted and when`);
  ok((await txt(T('reset-points'))).includes('If the price stays the same, mark it Accepted again yourself — Mia’s acceptance stands.') && (await txt(T('reset-points'))).includes('If the price changes, Mia accepts it again after you send it.') && (await txt(T('reset-points'))).includes('The job Harper — whole house stays as it is.'), `${L} the pop-up gives the two price rules and the job`);
  ok((await txt(T('reset-inv'))) === '1 invoice already sent ($1,056.00) stays as it is.' && (await n(T('reset-dep'))) === 0, `${L} with a paid invoice the pop-up says it stays`);
  await snap('1-popup');
  await click(T('reset-no')); ok((await txt(T('drawer-status'))) === 'Accepted' && !(await cls(T('drawer-pop'))).includes('on'), `${L} Keep it accepted changes nothing`);
  await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-reset')); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  ok((await txt(T('drawer-status'))) === 'Accepted', `${L} Escape changes nothing`);
  await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-reset')); await click(T('reset-yes'));
  ok((await txt(T('drawer-status'))) === 'DraftRevised · not sent again yet' && (await txt(T('toast'))) === 'EST-0036 is back in Draft — marked Revised', `${L} Reset to draft: Draft, marked Revised — ${await txt(T('drawer-status'))}`);
  ok((await txt(T('drawer-invoices'))) === 'INV-0052 · Deposit $1,056.00 · Paid' && (await txt(T('drawer-accepted'))) === '9 Nov 2026 · Mia Harper', `${L} the paid invoice is untouched and the acceptance is kept on record`);
  await snap('1-draft');
  // price unchanged → back to Accepted by hand, the earlier acceptance stands
  await click(T('drawer-mark-as-toggle')); ok((await n(T('drawer-mark-as-draft'))) === 1 && (await n(T('drawer-mark-as-reset'))) === 0, `${L} on a draft the first choice is Draft again`);
  await click(T('drawer-mark-as-accepted'));
  ok((await txt(T('drawer-status'))) === 'AcceptedRevision 2' && (await txt(T('toast'))) === 'EST-0036 is Accepted again — Mia’s acceptance of 9 Nov 2026 stands' && (await txt(T('drawer-accepted'))) === '9 Nov 2026 · Mia Harper', `${L} price unchanged: Accepted again by hand, the acceptance of 9 Nov stands — ${await txt(T('toast'))}`);
  // price changed → refused
  await click(T('start-over')); await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-reset')); await click(T('reset-yes'));
  await click(T('price-up')); ok((await txt(T('drawer-total'))) === '$5,580.00', `${L} the price is changed to $5,580.00`);
  await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-accepted'));
  ok((await txt(T('drawer-error'))) === PRICE && (await txt(T('drawer-status'))).startsWith('Draft'), `${L} price changed: Accepted by hand is refused, with the reason — ${await txt(T('drawer-error'))}`);
  await snap('1-refused');
  await click(T('price-low')); await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-accepted'));
  ok((await txt(T('drawer-error'))) === LOW, `${L} a total below what is invoiced is refused, with the reason`);
  await click(T('price-same')); await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-accepted'));
  ok((await txt(T('drawer-status'))) === 'AcceptedRevision 2' && (await n(T('drawer-error'))) === 0, `${L} with the price put back, Accepted by hand works`);
  await flat('list');

  // only the unsent deposit draft
  await click('[data-inv="draft"]'); await click(T('drawer-mark-as-toggle')); await click(T('drawer-mark-as-reset'));
  ok((await txt(T('reset-dep'))) === 'The unsent deposit invoice INV-0052 is archived. A new one is raised when the quote is accepted again.' && (await n(T('reset-inv'))) === 0, `${L} with only the unsent deposit draft the pop-up says it is archived`);
  await click(T('reset-yes')); ok((await txt(T('drawer-invoices'))) === 'INV-0052 · deposit draft · archived by the reset', `${L} the unsent deposit draft is archived by the reset`);

  // 2 · from the quote editor
  await click('[data-scene="editor"]'); await click('[data-inv="paid"]');
  await click(T('more-btn')); ok((await txt(T('more-revise'))) === 'Reset to draft' && (await n(T('more-back'))) === 0, `${L} editor: the ⋯ menu says Reset to draft`);
  await click(T('more-revise')); ok((await cls(T('page-pop'))).includes('on') && (await txt(T('reset-title'))) === 'Reset EST-0036 to draft?', `${L} editor: the same pop-up`);
  await snap('2-popup');
  await click(T('reset-yes'));
  ok((await txt(T('ed-status'))) === 'DraftRevised · not sent again yet' && (await txt(T('client-sees'))) === 'This quote is being updated — a new version is on its way.', `${L} editor: Draft, and the client's link says it is being updated`);
  ok((await txt(T('ed-noinvoice'))).startsWith('While the quote is being revised, no new invoice can be raised on it'), `${L} editor: no new invoice while it is being revised`);
  await click(T('more-btn')); ok((await txt(T('more-back'))) === 'Back to accepted' && (await n(T('more-revise'))) === 0, `${L} editor: while in Draft the menu has Back to accepted`);
  await click(T('more-btn')); await click(T('price-up')); await click(T('more-btn')); await click(T('more-back'));
  ok((await txt(T('toast'))) === PRICE && (await txt(T('ed-status'))).startsWith('Draft'), `${L} editor: price changed, Back to accepted is refused with the reason`);
  await click(T('price-low')); await click(T('review-send'));
  ok((await txt(T('toast'))) === LOW && (await txt(T('ed-status'))).startsWith('Draft'), `${L} editor: a total below what is invoiced cannot be sent`);
  await click(T('price-up')); await click(T('review-send'));
  ok((await txt(T('ed-status'))) === 'SentRevision 2' && (await txt(T('client-sees'))).includes('This replaces the quote you accepted on 9 Nov 2026.'), `${L} editor: sent again; the client's link says it replaces the earlier acceptance — ${await txt(T('ed-status'))}`);
  await click(T('client-accepts'));
  ok((await txt(T('ed-status'))) === 'AcceptedRevision 2' && (await txt(T('ed-accepted'))) === '4 Dec 2026 · Mia Harper' && (await txt(T('ed-total'))) === '$5,580.00', `${L} editor: the client accepts the new price; a new acceptance is on record`);
  ok((await txt(T('ed-invoices'))) === 'INV-0052 · Deposit $1,056.00 · Paid' && (await txt(T('ed-job'))) === 'Harper — whole house · in progress · unchanged', `${L} editor: the paid invoice and the job are untouched throughout`);
  await click(T('more-btn')); ok((await txt(T('more-revise'))) === 'Reset to draft', `${L} editor: accepted again, the menu offers Reset to draft again`);
  await snap('2-accepted'); await flat('editor');
  await click(T('more-revise')); await click('[data-scene="list"]'); ok((await n(T('reset-confirm'))) === 0, `${L} the black bar stays in reach while the pop-up is open`);
  await click(T('start-over'));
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
