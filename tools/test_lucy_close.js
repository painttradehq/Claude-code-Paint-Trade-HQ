// Run: NODE_PATH=$(npm root -g) node tools/test_lucy_close.js [shots-dir]
// Lucy's window: a click outside closes it and the chat stays; New chat (+) on the header where the ✕ was; Close in the ⋯ menu.
// 1440, 1024, then inside a locked-down viewer (iframe sandbox="allow-scripts", srcdoc).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const FILE = path.join(__dirname, '..', 'lucy-window-close.html'); const SHOTS = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m); } };
const T = (s) => `[data-testid="${s}"]`;

async function run(fr, p, L, shot, off) {
  const open = () => fr.locator('#tc').isVisible();
  const txt = async (s) => (await fr.locator(s).first().textContent().catch(() => '') || '').replace(/\s+/g, ' ').trim();
  const say = async (t) => { await fr.fill('#tcInput', t); await fr.locator('#tcInput').press('Enter'); await p.waitForTimeout(1100); };
  const outside = async () => { await p.mouse.click(off.x + 420, off.y + 300); await p.waitForTimeout(200); };   // the page, left of Lucy
  const msgs = () => fr.locator(`${T('ai-msg-user')}, ${T('ai-msg-assistant')}`).count();

  await fr.click('#tcBubble'); await p.waitForTimeout(300);
  ok(await open(), `${L} the bubble opens Lucy`);
  // the header
  const tools = await fr.locator('.tc-head .tools > button').evaluateAll((els) => els.filter((e) => e.offsetParent !== null).map((e) => e.getAttribute('data-testid')));
  ok(JSON.stringify(tools) === JSON.stringify(['tc-wide', 'tc-more', 'ai-new-chat-btn']), `${L} header buttons: wider, ⋯, New chat — no ✕ (${tools.join(', ')})`);
  ok((await fr.getAttribute(T('ai-new-chat-btn'), 'aria-label')) === 'New chat', `${L} the + is New chat`);
  const pb = await fr.locator('#tc').boundingBox(), nb = await fr.locator(T('ai-new-chat-btn')).boundingBox();
  ok(pb.x + pb.width - (nb.x + nb.width) < 24, `${L} New chat sits at the right end of the header, where the ✕ was`);
  // the menu
  await fr.click(T('tc-more')); await p.waitForTimeout(150);
  const items = (await fr.locator('#tcMenu > button').evaluateAll((els) => els.filter((e) => e.offsetParent !== null).map((e) => e.textContent.trim())));
  ok(items[0] === 'Close' && items[1] === 'Past chats' && !items.includes('New chat'), `${L} the menu starts with Close and has no New chat (${items.join(' · ')})`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `lucy-close-menu-${shot}.png`) });
  await fr.click(T('tc-more')); await p.waitForTimeout(150);

  // a chat, and a half-typed message
  await say('What needs chasing today?');
  const n = await msgs(); ok(n >= 2, `${L} a chat is under way (${n} messages)`);
  await fr.fill('#tcInput', 'half typed');
  // inside clicks never close
  await fr.click('#tcBody', { position: { x: 30, y: 30 } }); await fr.click(T('tc-wide')); await fr.click(T('tc-wide')); await p.waitForTimeout(150);
  ok(await open(), `${L} clicks inside Lucy do not close her`);
  // a drag that starts inside and ends outside does not close
  const bb = await fr.locator('#tcBody').boundingBox();
  await p.mouse.move(off.x + bb.x + 40, off.y + bb.y + 40); await p.mouse.down(); await p.mouse.move(off.x + 300, off.y + 300, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
  ok(await open(), `${L} selecting text out past the edge does not close her`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `lucy-close-open-${shot}.png`) });
  // a click outside closes
  await outside();
  ok(!(await open()), `${L} a click outside closes Lucy`);
  ok(await fr.locator('#tcBubble').isVisible(), `${L} the bubble is back`);
  if (shot) await p.screenshot({ path: path.join(SHOTS, `lucy-close-closed-${shot}.png`) });
  // reopening: the same chat, the same half-typed message
  await fr.click('#tcBubble'); await p.waitForTimeout(300);
  ok((await msgs()) === n, `${L} reopening shows the same chat (${await msgs()} messages)`);
  ok((await fr.inputValue('#tcInput')) === 'half typed', `${L} the half-typed message is still in the box`);
  // a reply that arrives while she is closed is there on reopening
  await fr.fill('#tcInput', 'Who is on site tomorrow?'); await fr.locator('#tcInput').press('Enter'); await p.waitForTimeout(80);
  await outside(); ok(!(await open()), `${L} closing while she is answering`);
  await p.waitForTimeout(1500); await fr.click('#tcBubble'); await p.waitForTimeout(300);
  ok((await msgs()) >= n + 2, `${L} the answer is there on reopening (${await msgs()} messages)`);
  const n2 = await msgs();
  // Close in the menu, and Escape
  await fr.click(T('tc-more')); await p.waitForTimeout(150); await fr.click(T('tc-close')); await p.waitForTimeout(200);
  ok(!(await open()), `${L} ⋯ › Close closes Lucy`);
  await fr.click('#tcBubble'); await p.waitForTimeout(300); ok((await msgs()) === n2, `${L} and the chat is still there`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok(!(await open()), `${L} Escape still closes her`);
  await fr.click('#tcBubble'); await p.waitForTimeout(300);
  // the menu open + a click outside: both close, chat kept
  await fr.click(T('tc-more')); await p.waitForTimeout(150); await outside();
  ok(!(await open()), `${L} a click outside with the menu open closes Lucy`);
  await fr.click('#tcBubble'); await p.waitForTimeout(300);
  ok(!(await fr.locator('#tcMenu').isVisible()) && (await msgs()) === n2, `${L} she reopens with the menu shut and the chat there`);
  // Lucy's setup open: a click outside the chat does not close the chat
  await fr.click(T('tc-more')); await p.waitForTimeout(150); await fr.click(T('tc-menu-setup')); await p.waitForTimeout(300);
  ok(await fr.locator('#pop').isVisible(), `${L} Lucy's setup opens from the menu`);
  await p.mouse.click(off.x + 60, off.y + 300); await p.waitForTimeout(250);
  ok(await open(), `${L} with Lucy's setup open, a click outside does not close the chat`);
  if (await fr.locator('#pop').isVisible()) { await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
  ok(await open() && (await msgs()) === n2, `${L} setup closed, the chat is as it was`);
  // New chat only on the +
  await fr.click(T('ai-new-chat-btn')); await p.waitForTimeout(250);
  ok((await msgs()) === 0 && await open(), `${L} + starts a new chat — and only the + does`);
  ok(await fr.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${L} nothing runs off sideways`);
}

(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: SHOTS ? 2 : 1 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + FILE); await p.waitForTimeout(500);
    await run(p.mainFrame(), p, `[${w}]`, SHOTS ? String(w) : null, { x: 0, y: 0 });
    ok(errs.length === 0, `[${w}] no page errors — ${errs.join(' | ')}`); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/font|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.setContent('<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="width:1440px;height:900px;border:0;display:block"></iframe></body>');
  await p.evaluate((h) => { document.getElementById('f').srcdoc = h; }, fs.readFileSync(FILE, 'utf8')); await p.waitForTimeout(1500);
  await run(p.frames().find((x) => x !== p.mainFrame()), p, '[viewer]', null, { x: 0, y: 0 });
  ok(errs.length === 0, `[viewer] no errors — ${errs.join(' | ')}`); await p.close();
  await b.close();
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
