#!/usr/bin/env python3
"""Round C18 — the prototype suite follows the job page without its task list. Run once on the C16 suite."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/tools/test_c1.js'
L = io.open(P, encoding='utf-8').read().split('\n')
def at(n): return L[n - 1]
def must(n, frag): assert frag in at(n), (n, frag, at(n)[:120])
R = {}   # 1-based line → list of replacement lines ([] = drop)

must(126, "job: the work = the quote\\'s areas")
R[126] = ["  ok('job: the work = the label with the quote\\'s size, the added work marked, then the quote row; no task list (C18), no prices anywhere' + full, /\\d+ areas? · \\d+ lines?/.test(await txt(T('crew-job-work'))) && (await p.locator(T('crew-scope-area')).count()) === 0 && (await p.locator(T('crew-scope-line')).count()) === 0 && (await p.locator(T('crew-scope-added')).count()) === 1 && /approved 9 Oct/.test(await txt(T('crew-scope-added'))) && await p.locator(T('crew-job-quote')).isVisible() && !/Skirting & architraves/.test(await txt('#jobBody')) && !/\\$/.test(await txt('#jobBody')));"]

must(475, 'job page: The work is the quote itself')
R[475] = ["  ok('job page: The work is the label \"4 areas · 8 lines\", the summary card and the added work; no area sections, no area notes, no task rows, no ticks, no bar (C18); no money' + full, /4 areas · 8 lines/.test(await txt(T('crew-job-work'))) && /Full interior repaint/.test(await txt(T('crew-scope-summary'))) && (await p.locator(T('crew-scope-area')).count()) === 0 && (await p.locator(T('crew-scope-area-note')).count()) === 0 && (await p.locator(T('crew-scope-line')).count()) === 0 && (await p.locator(T('crew-scope-tick')).count()) === 0 && (await p.locator(T('crew-scope-progress')).count()) === 0 && (await p.locator(T('crew-scope-added')).count()) === 1 && (await p.locator(T('crew-job-scope')).count()) === 0 && !/\\$/.test(await txt('#jobBody')));"]

must(477, "crew-scope-line')).first().click()"); must(487, 'a line with nothing behind it')
R[477] = ["  ok('C18: a task\\'s own words, paint and photos are not on the job page; no photo viewer, nothing in the work block opens' + full, !/Hairline cracks/.test(await txt('#jobBody')) && (await p.locator(T('crew-scope-detail')).count()) === 0 && (await p.locator(T('crew-scope-photo')).count()) === 0 && (await p.locator(T('crew-scope-lightbox')).count()) === 0 && (await p.locator(T('crew-scope-summary') + ' .chev').count()) === 0);",
          "  await p.screenshot({ path: OUT + `c18-job-work-${tag}.png` });"]
for n in range(478, 488): R[n] = []

must(497, "planned-hours switch on")
R[497] = ["  ok('with the owner\\'s planned-hours switch on: the work label carries the total (one decimal, whole numbers bare); added work shows its timeframe, never hours' + full, /about 46\\.5 h planned/.test(await txt(T('crew-job-work'))) && /half a day/.test(await txt(T('crew-scope-added'))) && !/\\d h\\b/.test(await txt(T('crew-scope-added'))));"]

must(502, 'no scope summary on the quote')
R[502] = ["  ok('no scope summary on the quote → no card; the added work follows the label' + full, (await p.locator(T('crew-scope-summary')).count()) === 0 && (await p.locator(T('crew-scope-area')).count()) === 0 && (await p.locator(T('crew-scope-added')).count()) === 1);"]

must(503, "photos=0"); must(504, 'Photos switch off the detail')
R[503] = ["  await p.goto(U + '?screen=job&id=j1&photos=0'); await p.waitForTimeout(300);"]
R[504] = ["  ok('with the owner\\'s Photos switch off the work block is the same (it holds no photos now)' + full, (await p.locator(T('crew-scope-photos')).count()) === 0 && /4 areas · 8 lines/.test(await txt(T('crew-job-work'))));"]

must(506, '(they live on the job page)')
R[506] = [at(506).replace('(they live on the job page)', '(C18: the task photos are no longer shown to the crew)')]

must(508, 'a job with a bare quote')
R[508] = ["  ok('a job with a bare quote: the label \"1 area · 3 lines\", no summary, no task rows; the quote row sits straight under the label (about 10 px), not 30' + full, /1 area · 3 lines/.test(await txt(T('crew-job-work'))) && (await p.locator(T('crew-scope-area')).count()) === 0 && (await p.locator(T('crew-scope-line')).count()) === 0 && (await p.locator(T('crew-scope-summary')).count()) === 0 && await p.locator(T('crew-job-quote')).isVisible() && (await p.evaluate(() => Math.round(document.querySelector('[data-testid=\"crew-job-quote\"]').getBoundingClientRect().top - document.querySelector('[data-testid=\"crew-job-work\"]').getBoundingClientRect().bottom))) <= 12);"]

must(524, 'the old Scope deep link lands on the job page')
R[524] = ["  ok('the old Scope deep link lands on the job page' + full, await p.locator(T('crew-job')).isVisible() && await p.locator(T('crew-job-work')).isVisible());"]

must(877, 'C13: tick-off on the job page'); must(901, 'C13 report: nothing ticked by me today'); assert at(902).strip() == ''
C18 = r"""  // ---- C18: the task list is off the job page (C13's ticks, bar and report fill are gone) ----
  await p.goto(U + '?screen=job&id=j1'); await p.waitForTimeout(300);
  ok('C18 job: no ticks, no "n of N done" bar, no area counts, no "Done by" words' + full, (await p.locator(T('crew-scope-tick')).count()) === 0 && (await p.locator(T('crew-scope-progress')).count()) === 0 && (await p.locator(T('crew-scope-area-done')).count()) === 0 && (await p.locator(T('crew-scope-done')).count()) === 0 && !/Done by| of \d+ done/.test(await txt('#jobBody')));
  const workSeq = () => p.evaluate(() => { const k = [...document.querySelectorAll('#jobBody > *')]; const i = k.findIndex(e => e.dataset.testid === 'crew-job-work'); const out = []; for (const e of k.slice(i)) { const q = !!e.querySelector('[data-testid="crew-job-quote"]'); out.push(e.dataset.testid || (q ? 'quote' : e.textContent.trim())); if (q) break; } return out.join(' > '); });
  const gapAbove = (sel) => p.evaluate((s) => { const e = document.querySelector(s).closest('.list'); return Math.round(e.getBoundingClientRect().top - e.previousElementSibling.getBoundingClientRect().bottom); }, sel);
  ok('C18 job: after the label come the summary card, Added work and the quote row, in that order; the quote row sits 20 px under the added work' + full, (await workSeq()) === 'crew-job-work > crew-scope-summary > Added work > crew-scope-added > quote' && Math.abs((await gapAbove(T('crew-job-quote'))) - 20) <= 1);
  const goBefore = await go();
  await p.click(T('crew-scope-summary')); await p.waitForTimeout(120); await p.click(T('crew-scope-added')); await p.waitForTimeout(120);
  ok('C18 job: a tap on the summary or on added work does nothing (nothing opens, nothing is posted)' + full, (await go()) === goBefore && await p.locator(T('crew-job')).isVisible() && await noHScroll());
  await p.screenshot({ path: OUT + `c18-job-${tag}.png` });
  await p.click(T('crew-job-quote')); await p.waitForTimeout(250);
  ok('C18 job: the quote row still opens the quote, where the areas and tasks are' + full, await p.locator(T('crew-quote')).isVisible() && (await p.locator(T('crew-quote-area')).count()) === 4 && (await p.locator(T('crew-quote-line')).count()) === 8);
  await p.goto(U + '?screen=job&id=j1&summary=0'); await p.waitForTimeout(300);
  ok('C18 job: no summary on the quote: label, Added work, quote row' + full, (await workSeq()) === 'crew-job-work > Added work > crew-scope-added > quote');
  await p.goto(U + '?screen=job&id=j2'); await p.waitForTimeout(300);
  ok('C18 job: neither summary nor added work: the quote row is the first thing under the label' + full, (await workSeq()) === 'crew-job-work > quote');
  await p.screenshot({ path: OUT + `c18-job-bare-${tag}.png` });
  for (const tv of ['mine', 'all', '0']) {
    await p.goto(U + '?screen=job&id=j1&ticks=' + tv); await p.waitForTimeout(250);
    ok(`C18 job: whatever was ticked before (ticks=${tv}) the page is the same: no ticks, no bar` + full, (await p.locator(T('crew-scope-tick')).count()) === 0 && (await p.locator(T('crew-scope-progress')).count()) === 0 && (await workSeq()) === 'crew-job-work > crew-scope-summary > Added work > crew-scope-added > quote');
  }
  const doneVals = () => p.locator('#rfBody input[data-key="done"]').evaluateAll(els => els.map(e => e.value));
  await p.goto(U + '?screen=report-new&project=j1&ticks=mine'); await p.waitForTimeout(300);
  ok('C18 report: "What was done" starts with one empty line, whatever was ticked; no "from the lines you ticked" words' + full, JSON.stringify(await doneVals()) === JSON.stringify(['']) && (await p.locator(T('crew-report-done-from')).count()) === 0 && !/ticked/i.test(await txt('#rfBody')));
  await p.locator('#rfBody input[data-key="done"]').first().fill('Second coat on the hallway walls'); await p.waitForTimeout(60);
  await p.click(T('crew-report-job')); await p.waitForTimeout(120); await p.locator(T('crew-clock-pick')).nth(1).click(); await p.waitForTimeout(150);
  ok('C18 report: changing the job leaves what was typed in "What was done"' + full, JSON.stringify(await doneVals()) === JSON.stringify(['Second coat on the hallway walls']) && !/Wattle St repaint/.test(await txt(T('crew-report-job'))));
  await p.screenshot({ path: OUT + `c18-report-${tag}.png` });"""
R[877] = C18.split('\n')
for n in range(878, 902): R[n] = []

must(908, 'areaTops'); must(909, 'C14/C16 job body'); must(911, "crew-scope-line')).first().click()"); must(912, 'a line has 16 px above and below')
R[908] = []
R[909] = ["  ok('C14/C16 job body: the first label 24 px down (C16, was 14), every other section 28 px from the block above' + full, tops[0] === 24 && tops.length >= 6 && tops.slice(1).every(v => v === 28));"]
R[911] = []; R[912] = []

must(942, 'C16 job: the first label sits 24 px'); must(943, 'a one-line row of the work')
R[942] = ["  ok('C16 job: the first label sits 24 px under the header block' + full, (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#jobBody > .sect')).marginTop))) === 24);"]
R[943] = ["  ok('C16 job: every row on the job page is at least 60 px tall; nothing scrolls sideways' + full, (await p.evaluate(() => Math.min(...[...document.querySelectorAll('#jobBody .row')].map(e => e.getBoundingClientRect().height)))) >= 60 && await noHScroll());"]

out = []
for i, line in enumerate(L, start=1):
    if i in R: out.extend(R[i])
    else: out.append(line)
s = '\n'.join(out)
for gone in ["T('crew-scope-tick')).nth", "crew-scope-line')).first().click", 'areaTops', '.scope-row', '.scope-prog', 'scope-detail\')).paddingBottom']:
    assert gone not in s, gone
io.open(P, 'w', encoding='utf-8').write(s)
print('ok lines', len(L), '->', len(out))
