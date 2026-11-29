// Settings › Crew app › Must reads — settings-crew-must-reads.html at 1440 then 1024.
const { chromium } = require('playwright');
const T = (id) => `[data-testid="${id}"]`;
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };
const U = 'file:///home/user/Claude-code-Paint-Trade-HQ/settings-crew-must-reads.html?page=crew';
const OUT = '/tmp/claude-0/-home-user-Claude-code-Paint-Trade-HQ/bb4b0ba3-2e82-5106-8cd7-6f7e49bc4a44/scratchpad/shots/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [W, H] of [[1440, 900], [1024, 800]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('dialog', d => d.accept());
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U); await p.waitForTimeout(600);
    const sec = p.locator(T('sec-must-reads'));
    const txt = async (id) => (await p.locator(T(id)).innerText()).trim();
    const titles = async () => (await p.locator('.mr-item .mr-title').allInnerTexts()).map(s => s.trim());
    const barShown = async () => p.locator('#savebar').evaluate(e => e.classList.contains('show'));
    const lineShown = async () => !(await p.locator(T('mr-save-line')).evaluate(e => e.hidden));
    const fits = async () => p.evaluate(() => { const s = document.querySelector('[data-testid="sec-must-reads"]').getBoundingClientRect();
      const bad = [...document.querySelectorAll('[data-testid="sec-must-reads"] *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > s.right + 1 || r.left < s.left - 1); }).length;
      return { bad, sideways: document.documentElement.scrollWidth > window.innerWidth + 1 }; });

    // 1. where it is and what it says
    ok(`${W}: Must reads is a section of Settings › Crew app`, await sec.isVisible() && (await sec.locator('h3').innerText()).trim() === 'Must reads');
    ok(`${W}: it sits directly under Onboarding`, await p.evaluate(() => document.querySelector('[data-testid="sec-onboarding"]').nextElementSibling === document.querySelector('[data-testid="sec-must-reads"]')));
    ok(`${W}: the lead says what they are for`, /start and finish times, the rules in a client's home, safety on site/.test(await sec.locator('.sd').innerText()) && /taps Got it/.test(await sec.locator('.sd').innerText()));
    ok(`${W}: three saved must reads, in the owner's order`, (await titles()).join('|') === "Start and finish|In a client's home|Safety on site");
    ok(`${W}: each shows who has read it`, (await txt('mr-read-0')) === 'Read by 6 of 6' && (await txt('mr-read-1')) === 'Read by 4 of 6' && (await txt('mr-read-2')) === 'Read by 5 of 6');
    ok(`${W}: the count under the list`, (await txt('mr-count')) === '3 of 12');
    ok(`${W}: nothing unsaved yet`, !(await barShown()) && !(await lineShown()));
    let f = await fits(); ok(`${W}: the section fits, nothing runs off sideways`, !f.bad && !f.sideways);
    await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); await p.screenshot({ path: OUT + `must-${W}-1-list.png` });

    // 2. who has not read it — a panel on the right
    await p.click(T('mr-read-1')); await p.waitForTimeout(200);
    ok(`${W}: "Read by 4 of 6" opens a panel on the right`, await p.locator(T('mr-drawer')).isVisible() && await p.locator(T('mr-drawer')).evaluate(e => e.getBoundingClientRect().right >= window.innerWidth - 1));
    ok(`${W}: it names the must read and the count`, (await p.locator('#mrDT').innerText()).trim() === "In a client's home" && (await p.locator('#mrDS').innerText()).trim() === 'Read by 4 of 6');
    ok(`${W}: and the two who have not read it`, (await p.locator(T('mr-who-name')).allInnerTexts()).map(s => s.replace(/^[A-Z]{1,2}\s*/, '').trim()).join('|') === 'Tom Reilly|Ana Souza' && /Not read yet · 2/i.test(await p.locator(T('mr-who')).innerText()));
    ok(`${W}: it says who is counted`, /including people who have not signed in yet/.test(await p.locator(T('mr-who')).innerText()));
    await p.screenshot({ path: OUT + `must-${W}-2-who.png` });
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(`${W}: Escape closes it`, await p.locator(T('mr-drawer')).isHidden());
    await p.click(T('mr-read-0')); await p.waitForTimeout(150);
    ok(`${W}: a must read everyone has read says so`, (await txt('mr-who-all')) === 'Everyone on your crew has read this.');
    await p.click(T('mr-drawer-close')); await p.waitForTimeout(150);

    // 3. edit the words: counters, the changed mark, the line beside Save
    await p.click(T('mr-edit-1')); await p.waitForTimeout(150);
    ok(`${W}: Edit opens the title and the words with their counters`, (await txt('mr-title-count')) === '18 / 80' && /^\d+ \/ 1,500$/.test(await txt('mr-text-count')) && await p.evaluate(() => document.activeElement.id === 'mrTitle'));
    ok(`${W}: the limits are on the fields`, await p.getAttribute(T('mr-title'), 'maxlength') === '80' && await p.getAttribute(T('mr-text'), 'maxlength') === '1500');
    await p.fill(T('mr-text'), 'Boot covers on. No smoking or vaping on the property.\nAsk before you use a bathroom.'); await p.waitForTimeout(100);
    ok(`${W}: the counter follows the typing`, (await txt('mr-text-count')) === '84 / 1,500');
    ok(`${W}: the save bar appears with the line about reading again`, (await barShown()) && (await lineShown()) && (await txt('mr-save-line')) === 'Changing the words asks every crew member to read it again.');
    f = await fits(); ok(`${W}: the editor fits`, !f.bad && !f.sideways);
    await p.screenshot({ path: OUT + `must-${W}-3-editing.png` });
    await p.click(T('mr-done')); await p.waitForTimeout(150);
    ok(`${W}: Done closes the editor and marks it changed`, await p.locator(T('mr-title')).count() === 0 && (await txt('mr-changed-1')) === 'Changed · everyone reads it again' && await p.locator(T('mr-read-1')).count() === 0);
    ok(`${W}: the others keep their counts`, (await txt('mr-read-0')) === 'Read by 6 of 6');

    // 4. Cancel on the save bar puts everything back
    await p.click(T('set-cancel')); await p.waitForTimeout(200);
    ok(`${W}: Cancel puts the words and the count back`, (await txt('mr-read-1')) === 'Read by 4 of 6' && !(await barShown()));

    // 5. reorder: saved, but nobody reads again
    await p.click(T('mr-down-0')); await p.waitForTimeout(150);
    ok(`${W}: ▼ moves the first one down`, (await titles()).join('|') === "In a client's home|Start and finish|Safety on site");
    ok(`${W}: the first cannot move up, the last cannot move down`, await p.locator(T('mr-up-0')).isDisabled() && await p.locator(T('mr-down-2')).isDisabled());
    ok(`${W}: a new order needs saving but asks nobody to read again`, (await barShown()) && !(await lineShown()));
    await p.click(T('set-save')); await p.waitForTimeout(250);
    ok(`${W}: saved — the order holds and the counts are untouched`, !(await barShown()) && (await titles())[0] === "In a client's home" && (await txt('mr-read-0')) === 'Read by 4 of 6' && (await txt('mr-read-1')) === 'Read by 6 of 6');

    // 6. change the words and save: everyone reads it again
    await p.click(T('mr-edit-1')); await p.fill(T('mr-text'), 'Be on site by 6:30 am, ready to work.'); await p.click(T('mr-done')); await p.waitForTimeout(100);
    await p.click(T('set-save')); await p.waitForTimeout(250);
    ok(`${W}: after saving changed words it reads "Read by 0 of 6"`, (await txt('mr-read-1')) === 'Read by 0 of 6' && !(await lineShown()));
    await p.click(T('mr-read-1')); await p.waitForTimeout(150);
    ok(`${W}: and all six are listed as not read`, await p.locator(T('mr-who-name')).count() === 6);
    await p.click(T('mr-drawer-close')); await p.waitForTimeout(100);

    // 7. add one: needs both fields; saves with the page
    await p.click(T('mr-add')); await p.waitForTimeout(150);
    ok(`${W}: Add opens an empty one, title focused`, await p.inputValue(T('mr-title')) === '' && await p.evaluate(() => document.activeElement.id === 'mrTitle') && (await txt('mr-count')) === '4 of 12');
    await p.fill(T('mr-title'), 'Vehicles and parking'); await p.click(T('mr-done')); await p.waitForTimeout(150);
    ok(`${W}: Done without words says what is missing`, (await txt('mr-err')) === 'Each must read needs a title and some words.' && await p.locator(T('mr-title')).count() === 1);
    await p.fill(T('mr-text'), 'Park on the street, never in the client\'s driveway.'); await p.click(T('mr-done')); await p.waitForTimeout(150);
    ok(`${W}: the new one is marked New and has no count yet`, (await txt('mr-new-3')) === 'New · saves with the page' && (await titles())[3] === 'Vehicles and parking');
    ok(`${W}: a new one alone does not show the read-again line`, (await barShown()) && !(await lineShown()));
    await p.click(T('set-save')); await p.waitForTimeout(250);
    ok(`${W}: saved — it starts at "Read by 0 of 6"`, (await txt('mr-read-3')) === 'Read by 0 of 6');
    // Save is refused while one is half written
    await p.click(T('mr-edit-0')); await p.fill(T('mr-title'), ''); await p.click(T('set-save')); await p.waitForTimeout(250);
    ok(`${W}: Save with an empty title is refused, with the line under that one`, (await barShown()) && (await txt('mr-err')) === 'Each must read needs a title and some words.');
    await p.click(T('mr-cancel')); await p.waitForTimeout(150);
    ok(`${W}: Cancel on the item puts its title back`, (await titles())[0] === "In a client's home" && !(await barShown()));

    // 8. remove
    await p.click(T('mr-remove-3')); await p.waitForTimeout(150);
    ok(`${W}: remove takes it off the list`, (await titles()).length === 3 && (await barShown()));
    await p.click(T('set-save')); await p.waitForTimeout(200);

    // 9. twelve at most
    await p.evaluate(() => window.__mrFill(12));
    ok(`${W}: at twelve, Add is off and the count says so`, await p.locator(T('mr-add')).isDisabled() && (await txt('mr-count')) === '12 of 12 · that is the most');
    f = await fits(); ok(`${W}: twelve still fit the page width`, !f.bad && !f.sideways);
    await p.evaluate(() => window.__mrReset());

    // 10. the joining step on a phone, on the right
    await p.click(T('mr-preview')); await p.waitForTimeout(200);
    ok(`${W}: Preview on a phone opens on the right`, await p.locator(T('mr-drawer')).isVisible() && (await p.locator('#mrDT').innerText()).trim() === 'The Must reads step on the phone');
    const ph = await txt('mr-phone');
    ok(`${W}: the phone shows Step 4 of 5, the lead and a Got it on each`, /Step 4 of 5/.test(ph) && /MUST READS/.test(ph) && /Sano Painting asks every crew member to read these\. Tap Got it on each one\./.test(ph) && (ph.match(/Got it/g) || []).length === 4 && /Continue/.test(ph));
    ok(`${W}: and says what people already on the crew get`, /3 things to read/.test(await p.locator('#mrDB').innerText()));
    await p.screenshot({ path: OUT + `must-${W}-4-phone.png` });
    await p.click(T('mr-drawer-close')); await p.waitForTimeout(100);

    // 11. a business with none yet
    await p.click('[data-mrproto="none"]'); await p.waitForTimeout(250);
    ok(`${W}: with none, the empty state says what they are for`, /^No must reads yet\./.test(await txt('mr-empty')) && /you see here who has not/.test(await txt('mr-empty')) && !(await barShown()));
    await p.screenshot({ path: OUT + `must-${W}-5-empty.png` });
    await p.click(T('mr-examples')); await p.waitForTimeout(200);
    ok(`${W}: "Start with three examples" fills three to edit, all New`, (await titles()).join('|') === "Start and finish|In a client's home|Safety on site" && (await txt('mr-new-0')) === 'New · saves with the page' && (await barShown()));
    await p.click(T('set-cancel')); await p.waitForTimeout(200);
    ok(`${W}: Cancel returns to the empty state`, await p.locator(T('mr-empty')).count() === 1);
    await p.click(T('mr-add')); await p.waitForTimeout(150); await p.click(T('mr-cancel')); await p.waitForTimeout(150);
    ok(`${W}: Add then Cancel leaves nothing behind`, await p.locator(T('mr-empty')).count() === 1 && !(await barShown()));

    // 12. the rest of the page still works
    await p.fill(T('crew-headline'), 'Welcome aboard'); await p.waitForTimeout(100);
    ok(`${W}: the welcome headline still marks the page unsaved, without the read-again line`, (await barShown()) && !(await lineShown()));
    const all = await p.evaluate(() => document.querySelector('[data-testid="sec-must-reads"]').innerText);
    ok(`${W}: no line guesses a pronoun`, !/\b(she|her|he|his|him)\b/i.test(all));
    ok(`${W}: no page errors`, errs.length === 0); if (errs.length) console.log(errs.slice(0, 3));
    await p.close();
  }
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
