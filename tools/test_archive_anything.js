// Run: NODE_PATH=$(npm root -g) node tools/test_archive_anything.js [shots-dir]
// Checks archive-anything.html at 1440 and 1024, then inside a locked-down viewer (iframe sandbox="allow-scripts", srcdoc).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'archive-anything.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;

async function run(fr, p, L, shot) {
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const vis = (s) => fr.locator(s).first().isVisible().catch(() => false);
  const on = (s) => fr.locator(s).evaluate((e) => e.classList.contains('on')).catch(() => false);
  const st = (id) => fr.evaluate((i) => window.__aa.status(i), id); const has = (id) => fr.evaluate((i) => window.__aa.has(i), id);
  const fig = async () => [await txt(T('fig-collected')), await txt(T('fig-accepted')), await txt(T('fig-live'))].join(' | ');
  const click = async (s) => { await fr.click(s); await p.waitForTimeout(220); };
  const flat = async (m) => ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${L} no sideways scroll — ${m}`);
  const snap = async (n) => { if (shot) await p.screenshot({ path: path.join(SHOTS, `aa-${n}-${shot}.png`) }); };

  // start: the paid invoice's drawer; the figures count everything
  ok((await fig()) === '$7,745.00 | 2 | 2', `${L} figures at the start — ${await fig()}`);
  ok(await on('#drawer') && (await txt('#drawer h2')) === 'INV-0042', `${L} opens on the paid invoice`);
  ok((await fr.locator('#drawer >> text=Delete forever').count()) === 0, `${L} no Delete forever in the invoice drawer`);
  ok((await txt(T('invoice-archive'))) === 'Archive invoice', `${L} a paid invoice has Archive invoice`);
  // 1. archive a paid invoice
  await click(T('invoice-archive'));
  ok((await txt(T('confirm-title'))) === 'Archive INV-0042?', `${L} invoice confirm title`);
  ok((await txt(T('confirm-body'))) === 'It moves to the Archive. $2,535.00 recorded as paid leaves your figures until you restore it.', `${L} paid invoice confirm words`);
  ok((await txt(T('confirm-no'))) === 'Keep it' && (await txt(T('confirm-yes'))) === 'Archive', `${L} confirm buttons`);
  await snap('archive-paid-invoice'); await flat('invoice confirm');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok(!(await on('#cscrim')) && (await st('INV-0042')) === 'paid', `${L} Escape keeps it`);
  await click(T('invoice-archive')); await click(T('confirm-no')); ok((await st('INV-0042')) === 'paid', `${L} Keep it keeps it`);
  await click(T('invoice-archive')); await click(T('confirm-yes'));
  ok((await st('INV-0042')) === 'archived', `${L} the paid invoice is archived`);
  ok((await txt(T('toast'))) === 'Invoice archived.', `${L} invoice toast`);
  ok(!(await vis(T('row-INV-0042'))) && !(await on('#drawer')), `${L} it has left the Invoices list and the drawer closed`);
  ok((await fig()) === '$5,210.00 | 2 | 2', `${L} collected falls by $2,535.00 — ${await fig()}`);
  // an unpaid one: the plain words
  await click(T('row-INV-0053')); await click(T('invoice-archive'));
  ok((await txt(T('confirm-body'))) === 'It moves to the Archive and leaves your lists and figures. Restore brings it back as it was.', `${L} unpaid invoice confirm words`);
  await click(T('confirm-no')); await click(T('drawer-close'));

  // 2. archive an accepted quote that has a project and invoices
  await click('[data-scene="quote"]');
  ok((await txt('#drawer h2')) === 'EST-0031' && await vis(T('mark-list')), `${L} accepted quote drawer with Mark as open`);
  ok((await fr.locator('#drawer >> text=Delete forever').count()) === 0, `${L} no Delete forever in the quote drawer`);
  await click(T('mark-archived'));
  ok((await txt(T('confirm-body'))) === 'It moves to the Archive and leaves your figures. Restore brings it back as it was. Its project and an invoice stay where they are — archive them too if they should leave your figures as well.', `${L} accepted quote confirm words — ${await txt(T('confirm-body'))}`);
  await snap('archive-accepted-quote');
  await click(T('confirm-yes'));
  ok((await st('EST-0031')) === 'archived' && (await txt(T('toast'))) === 'Marked Archived', `${L} the accepted quote is archived`);
  ok((await st('P-TEST')) === 'in_progress' && (await st('INV-0047')) === 'partial', `${L} its project and other invoice stay where they are`);
  ok((await fig()) === '$5,210.00 | 1 | 2', `${L} accepted quotes fall by one — ${await fig()}`);
  // a plain draft quote archives without a question, as today
  await click(T('row-EST-0029')); await click(T('mark-as')); await click(T('mark-archived'));
  ok(!(await on('#cscrim')) && (await st('EST-0029')) === 'archived', `${L} a draft quote archives with no question`);

  // 3. archive a project — the page has no Delete project
  await click('[data-scene="project"]');
  ok((await txt(T('project-archive'))) === 'Archive project' && (await fr.locator('#main >> text=Delete project').count()) === 0, `${L} the project page has Archive project, not Delete project`);
  await click(T('project-archive'));
  ok((await txt(T('confirm-title'))) === 'Archive this project?', `${L} project confirm title`);
  ok((await txt(T('confirm-body'))) === '“Test client — interior repaint” moves to the Archive. It leaves Live projects, the calendar, the crew app and your figures. Its quote and invoices stay where they are, and hours already clocked stay on the timesheets. Restore brings it back as it was.', `${L} project confirm words`);
  ok((await txt(T('confirm-yes'))) === 'Archive project', `${L} project confirm button`);
  await snap('archive-project'); await flat('project confirm');
  await click(T('confirm-yes'));
  ok((await st('P-TEST')) === 'archived' && (await txt(T('toast'))) === 'Project archived.', `${L} the project is archived`);
  ok(!(await vis(T('row-P-TEST'))) && await vis(T('row-P-HARPER')), `${L} back on Live projects without it`);
  ok((await fig()) === '$5,210.00 | 1 | 1', `${L} live projects fall by one — ${await fig()}`);

  // 4. the Archive — the only place with Delete forever
  await click('[data-scene="archive"]');
  ok((await txt(T('ar-sub'))).startsWith('2 estimates · 1 invoice · 1 project ·'), `${L} Archive counts — ${await txt(T('ar-sub'))}`);
  ok((await txt(T('ar-tab-projects'))) === 'Projects1', `${L} a Projects tab with its count`);
  ok((await txt(T('ar-linked-EST-0031'))) === '🔗 Has a project and 2 invoices — delete them first', `${L} the quote is held, and says why — ${await txt(T('ar-linked-EST-0031'))}`);
  ok(await fr.locator(T('ar-delete-EST-0031')).isDisabled(), `${L} held quote: Delete forever is off`);
  ok(!(await fr.locator(T('ar-delete-INV-0042')).isDisabled()) && !(await fr.locator(T('ar-delete-P-TEST')).isDisabled()), `${L} the paid invoice and the project can be deleted forever`);
  ok((await txt(T('ar-row-INV-0042'))).includes('Paid $2,535.00 · from EST-0031'), `${L} the paid invoice's row says what was paid`);
  ok((await txt(T('ar-row-P-TEST'))).includes('12 Sample St · was In progress'), `${L} the project's row says what it was`);
  await snap('archive-page'); await flat('archive page');
  // restore = exact undo, and the figures come back
  await click(T('ar-restore-INV-0042'));
  ok((await st('INV-0042')) === 'paid' && (await txt(T('toast'))) === 'Invoice INV-0042 restored as Paid.', `${L} restore puts the invoice back as Paid`);
  ok((await fig()) === '$7,745.00 | 1 | 1', `${L} collected comes back on restore — ${await fig()}`);
  await click(T('ar-restore-EST-0031'));
  ok((await st('EST-0031')) === 'accepted' && (await txt(T('toast'))) === 'Estimate EST-0031 restored as Accepted.', `${L} restore puts the quote back as Accepted`);
  await click(T('ar-restore-P-TEST'));
  ok((await st('P-TEST')) === 'in_progress' && (await txt(T('toast'))) === 'Test client — interior repaint restored to Live projects.', `${L} restore puts the project back as In progress`);
  ok((await fig()) === '$7,745.00 | 2 | 2', `${L} every figure is back — ${await fig()}`);
  // archive the whole test job again, then delete it forever from the Archive
  await click('[data-scene="invoice"]'); await click(T('invoice-archive')); await click(T('confirm-yes'));
  await click(T('row-INV-0047')); await click(T('invoice-archive'));
  ok((await txt(T('confirm-body'))).includes('$1,000.00 recorded as paid'), `${L} a part-paid invoice can be archived too`);
  await click(T('confirm-yes'));
  await click('[data-scene="quote"]'); await click(T('mark-archived'));
  ok((await txt(T('confirm-body'))) === 'It moves to the Archive and leaves your figures. Restore brings it back as it was. Its project stays where it is — archive it too if it should leave your figures as well.', `${L} quote confirm with only the project still in use — ${await txt(T('confirm-body'))}`);
  await click(T('confirm-yes'));
  await click('[data-scene="project"]'); await click(T('project-archive')); await click(T('confirm-yes'));
  ok((await fig()) === '$4,210.00 | 1 | 1', `${L} the whole test job is out of the figures — ${await fig()}`);
  await click('[data-scene="archive"]'); await click(T('ar-tab-invoices'));
  ok((await fr.locator('.atr').count()) === 2, `${L} Invoices tab shows the two invoices`);
  await click(T('ar-delete-INV-0042'));
  ok((await txt(T('confirm-title'))) === 'Delete invoice INV-0042 forever?', `${L} delete confirm title`);
  ok((await txt(T('confirm-body'))) === "This permanently removes Test client's invoice and can't be undone. $2,535.00 recorded as paid goes with it.", `${L} delete confirm names the money`);
  ok((await txt(T('confirm-no'))) === 'Cancel' && (await txt(T('confirm-yes'))) === 'Delete forever', `${L} delete confirm buttons`);
  await snap('delete-paid-invoice');
  await click(T('confirm-no')); ok(await has('INV-0042'), `${L} Cancel deletes nothing`);
  await click(T('ar-delete-INV-0042')); await click(T('confirm-yes'));
  ok(!(await has('INV-0042')) && (await txt(T('toast'))) === 'Invoice INV-0042 deleted forever.', `${L} the paid invoice is gone for good`);
  await click(T('ar-delete-INV-0047')); await click(T('confirm-yes'));
  await click(T('ar-tab-all'));
  ok((await txt(T('ar-linked-EST-0031'))) === '🔗 Has a project — delete it first', `${L} the quote is still held by its project — ${await txt(T('ar-linked-EST-0031'))}`);
  await click(T('ar-delete-P-TEST'));
  ok((await txt(T('confirm-title'))) === 'Delete Test client — interior repaint forever?', `${L} project delete title`);
  ok((await txt(T('confirm-body'))) === "The project goes for good, with its variations, expenses, equipment and paint list. Hours already clocked stay on the timesheets. This can't be undone.", `${L} project delete words`);
  await click(T('confirm-yes'));
  ok(!(await has('P-TEST')) && (await txt(T('toast'))) === 'Test client — interior repaint deleted forever.', `${L} the project is gone for good`);
  ok((await fr.locator(T('ar-linked-EST-0031')).count()) === 0 && !(await fr.locator(T('ar-delete-EST-0031')).isDisabled()), `${L} the quote is free once nothing hangs off it`);
  await click(T('ar-delete-EST-0031')); await click(T('confirm-yes'));
  ok(!(await has('EST-0031')) && (await txt(T('toast'))) === 'Estimate EST-0031 deleted forever.', `${L} the quote is gone for good`);
  ok((await fig()) === '$4,210.00 | 1 | 1', `${L} the figures do not move on Delete forever — ${await fig()}`);
  await flat('end');
}

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: SHOTS ? 2 : 1 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForTimeout(500);
    await run(p.mainFrame(), p, `[${w}]`, SHOTS ? String(w) : null);
    ok(errs.length === 0, `[${w}] no page errors — ${errs.join(' | ')}`); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0"></iframe></body>');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(FILE, 'utf8')); await p.waitForTimeout(1200);
  await run(p.frames().find((x) => x !== p.mainFrame()), p, '[viewer]', null);
  ok(errs.length === 0, `[viewer] no errors — ${errs.join(' | ')}`); await p.close();
  await b.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
