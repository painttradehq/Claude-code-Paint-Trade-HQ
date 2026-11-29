// Terms & conditions card in the quote builder — estimate-builder-terms.html at 1440 and 1024.
const { chromium } = require('playwright');
const T = (id) => `[data-testid="${id}"]`;
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };
const U = 'file:///home/user/Claude-code-Paint-Trade-HQ/estimate-builder-terms.html';
const OUT = '/tmp/claude-0/-home-user-Claude-code-Paint-Trade-HQ/bb4b0ba3-2e82-5106-8cd7-6f7e49bc4a44/scratchpad/shots/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [W, H] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U); await p.waitForTimeout(700);
    const card = p.locator(T('eb-terms'));
    const txt = async (id) => (await p.locator(T(id)).innerText()).trim();
    const fits = async () => p.evaluate(() => { const c = document.querySelector('#termscard').getBoundingClientRect(); const paper = document.querySelector('#paper').getBoundingClientRect();
      const bad = [...document.querySelectorAll('#termscard *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > c.right + 1 || r.left < c.left - 60); }).length;
      return { inPaper: c.right <= paper.right + 1 && c.left >= paper.left - 1, bad, sideways: document.documentElement.scrollWidth > window.innerWidth + 1 }; });
    const clientTerms = async () => { await p.click('#v_client'); await p.waitForTimeout(250); const n = await p.locator('#cdoc .terms .term').count(); const first = n ? (await p.locator('#cdoc .terms .term .t').first().innerText()).trim() : ''; const has = await p.locator(T('cdoc-terms')).count(); await p.click('#v_build'); await p.waitForTimeout(250); return { n, first, has }; };

    // 1. the card, under the paint card, framed as the client view prints it
    ok(`${W}: the Terms card is on the paper`, await card.count() === 1);
    ok(`${W}: it sits directly under Paint for this quote`, await p.evaluate(() => { const a = document.querySelector('#paintcard'), t = document.querySelector('#termscard'); return a.nextElementSibling === t && t.getBoundingClientRect().top >= a.getBoundingClientRect().bottom; }));
    ok(`${W}: its heading reads Terms & conditions`, (await card.locator('.tt').innerText()).trim() === 'Terms & conditions');
    const n0 = await card.locator('.term').count();
    ok(`${W}: it opens with the business's default terms (${n0})`, n0 >= 6 && /^From your Residential repaint terms · \d+ terms · prints on the quote$/.test(await txt('terms-sub')));
    ok(`${W}: terms are numbered, heading then wording`, (await card.locator('.term .t').first().innerText()).trim() === '1. Quote validity' && (await card.locator('.term .d').first().innerText()).length > 20);
    ok(`${W}: two columns, as the client view prints`, await card.locator(T('terms-list')).evaluate(e => getComputedStyle(e).columnCount === '2'));
    ok(`${W}: no "Changed for this quote" mark yet`, await p.locator(T('terms-own')).count() === 0);
    let f = await fits(); ok(`${W}: the card is inside the paper, nothing runs off sideways`, f.inPaper && !f.bad && !f.sideways);
    await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); await p.screenshot({ path: OUT + `terms-${W}-1-default.png` });
    let cv = await clientTerms(); ok(`${W}: the client view prints the same terms`, cv.n === n0 && cv.first === '1. Quote validity');

    // 2. a second saved template can be chosen for this quote
    ok(`${W}: the template picker lists both saved templates, default marked`, (await p.locator(T('terms-template') + ' option').allInnerTexts()).join('|') === 'Residential repaint (default)|Commercial and strata');
    await p.selectOption(T('terms-template'), 'tpl_com'); await p.waitForTimeout(200);
    ok(`${W}: choosing Commercial shows its six terms`, await card.locator('.term').count() === 6 && /^From your Commercial and strata terms · 6 terms/.test(await txt('terms-sub')));
    cv = await clientTerms(); ok(`${W}: and the client view follows`, cv.n === 6);
    await p.selectOption(T('terms-template'), 'tpl_res'); await p.waitForTimeout(200);

    // 3. Cancel changes nothing
    await p.click(T('terms-edit')); await p.waitForTimeout(200);
    ok(`${W}: Edit opens one row per term`, await p.locator('#termscard .tmrow').count() === n0 && await p.locator(T('terms-editor')).count() === 1);
    ok(`${W}: the first heading is focused`, await p.evaluate(() => document.activeElement && document.activeElement.dataset.testid === 'terms-title-0'));
    ok(`${W}: while editing, the note says only this quote changes`, /Only this quote changes\. Your saved terms stay as they are\./.test(await card.innerText()));
    f = await fits(); ok(`${W}: the editor fits the card`, f.inPaper && !f.bad && !f.sideways);
    await p.fill(T('terms-title-0'), 'Something else'); await p.click(T('terms-cancel')); await p.waitForTimeout(200);
    ok(`${W}: Cancel leaves the terms as they were`, (await card.locator('.term .t').first().innerText()).trim() === '1. Quote validity' && await p.locator(T('terms-own')).count() === 0);

    // 4. Done with no change is not a change
    await p.click(T('terms-edit')); await p.waitForTimeout(150); await p.click(T('terms-done')); await p.waitForTimeout(200);
    ok(`${W}: Done with nothing changed keeps the template`, await p.locator(T('terms-own')).count() === 0 && await p.locator(T('terms-template')).count() === 1);

    // 5. edit for this quote: change one, add one, remove one
    await p.click(T('terms-edit')); await p.waitForTimeout(150);
    await p.fill(T('terms-title-0'), 'Quote validity'); await p.fill(T('terms-text-0'), 'This quote is valid for 14 days because paint prices are changing.');
    await p.click(T('terms-add')); await p.waitForTimeout(150);
    ok(`${W}: Add a term adds an empty row and keeps what was typed`, await p.locator('#termscard .tmrow').count() === n0 + 1 && await p.inputValue(T('terms-text-0')) === 'This quote is valid for 14 days because paint prices are changing.');
    await p.fill(T(`terms-title-${n0}`), 'Heritage colours'); await p.fill(T(`terms-text-${n0}`), 'Colours are matched to the council schedule supplied by the owner.');
    await p.click(T('terms-remove-1')); await p.waitForTimeout(150);
    ok(`${W}: remove takes one row out and renumbers`, await p.locator('#termscard .tmrow').count() === n0 && (await p.locator('#termscard .tmrow .n').last().innerText()).trim() === `${n0}.`);
    await p.screenshot({ path: OUT + `terms-${W}-2-editing.png` });
    await p.click(T('terms-done')); await p.waitForTimeout(250);
    ok(`${W}: Done shows the changed terms on the card`, await card.locator('.term').count() === n0 && /14 days because paint prices/.test(await card.locator('.term .d').first().innerText()) && (await card.locator('.term .t').last().innerText()).trim() === `${n0}. Heritage colours`);
    ok(`${W}: the card is marked "Changed for this quote"`, (await txt('terms-own')) === 'Changed for this quote' && /^\d+ terms · prints on the quote$/.test(await txt('terms-sub')));
    ok(`${W}: the template picker gives way to Reset`, await p.locator(T('terms-template')).count() === 0 && (await txt('terms-reset')) === 'Reset to your Residential repaint terms');
    f = await fits(); ok(`${W}: still inside the paper`, f.inPaper && !f.bad && !f.sideways);
    await card.scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + `terms-${W}-3-changed.png` });
    cv = await clientTerms(); ok(`${W}: the client view prints this quote's own terms`, cv.n === n0 && cv.first === '1. Quote validity');
    ok(`${W}: the saved template itself is untouched`, await p.evaluate(() => TPL_ALL[0].terms[0][1].indexOf('30 days') >= 0));

    // 6. Reset to the template
    await p.click(T('terms-reset')); await p.waitForTimeout(250);
    ok(`${W}: Reset brings the saved terms back`, await p.locator(T('terms-own')).count() === 0 && /30 days/.test(await card.locator('.term .d').first().innerText()) && await p.locator(T('terms-template')).count() === 1);

    // 7. sent: still editable
    await p.click('[data-proto="sent"]'); await p.waitForTimeout(300);
    ok(`${W}: a sent quote can still have its terms edited`, await p.locator(T('terms-edit')).count() === 1);

    // 8. accepted: locked
    await p.click('[data-proto="accepted"]'); await p.waitForTimeout(300);
    ok(`${W}: an accepted quote shows its terms with no Edit, picker or Reset`, await card.locator('.term').count() === n0 && await p.locator(T('terms-edit')).count() === 0 && await p.locator(T('terms-template')).count() === 0 && await p.locator(T('terms-reset')).count() === 0);
    ok(`${W}: and says how to change them`, (await txt('terms-locked')) === 'This quote is accepted. Revise the quote to change its terms.');
    await card.scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + `terms-${W}-4-accepted.png` });

    // 9. a business with no saved terms
    await p.click('[data-proto="none"]'); await p.waitForTimeout(300);
    ok(`${W}: with no saved terms the card says the quote goes out without terms`, /^This quote goes out without terms\./.test(await txt('terms-empty')) && (await txt('terms-sub')) === 'This quote has no terms');
    ok(`${W}: and points to Quote setup › Terms`, /write them once in Quote setup › Terms/.test(await card.innerText()));
    cv = await clientTerms(); ok(`${W}: the client view then has no terms section`, cv.has === 0);
    await card.scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + `terms-${W}-5-none.png` });
    await p.click(T('terms-start')); await p.waitForTimeout(200);
    ok(`${W}: Add terms for this quote opens one empty row`, await p.locator('#termscard .tmrow').count() === 1);
    await p.fill(T('terms-title-0'), 'Payment'); await p.fill(T('terms-text-0'), 'Payment is due within 7 days of the invoice.'); await p.click(T('terms-done')); await p.waitForTimeout(250);
    ok(`${W}: the quote now carries its own one term`, await card.locator('.term').count() === 1 && (await txt('terms-own')) === 'Changed for this quote' && await p.locator(T('terms-reset')).count() === 0);
    cv = await clientTerms(); ok(`${W}: which the client view prints`, cv.n === 1 && cv.first === '1. Payment');
    // an empty Done on a quote with no template leaves no terms
    await p.click(T('terms-edit')); await p.waitForTimeout(150); await p.click(T('terms-remove-0')); await p.waitForTimeout(150); await p.click(T('terms-done')); await p.waitForTimeout(250);
    ok(`${W}: removing every term leaves the quote without terms`, await p.locator(T('terms-empty')).count() === 1);

    const all = await p.evaluate(() => document.querySelector('#termscard').innerText + ' ' + [...document.querySelectorAll('.protobar')].map(e => e.innerText).join(' '));
    ok(`${W}: no line guesses a pronoun`, !/\b(she|her|he|his|him)\b/i.test(all));
    ok(`${W}: no page errors`, errs.length === 0); if (errs.length) console.log(errs.slice(0, 3));
    await p.close();
  }
  await b.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
