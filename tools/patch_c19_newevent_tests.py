#!/usr/bin/env python3
"""Round C19, part 4 — the suite follows New event (Day off / Other, all day or hours). Run once."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/tools/test_c1.js'
s = io.open(P, encoding='utf-8').read()
def swap(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:90]); s = s.replace(a, b)
swap("title, Day off, \"October 2025\"", "title, New event, \"October 2025\"")
swap("(await txt(T('crew-cal-dayoff'))) === '+Day off'", "(await txt(T('crew-cal-new'))) === '+New event'")
swap("no settings, no New event, no money", "no settings, no money"); swap("/search|show|settings|new event|owing|\\$/i", "/search|show|settings|owing|\\$/i")
swap("(await box(T('crew-cal-dayoff'))).height >= 40", "(await box(T('crew-cal-new'))).height >= 40")
swap("my day off (shaded)' + full,", "my day off (shaded), a few hours of mine (a dot, not shaded)' + full, (await cats('2025-10-30')) === 'off' && !(await cell('2025-10-30').getAttribute('class')).includes(' off') &&")
i = s.index("  // a day off\n"); j = s.index("  await p.goto(U + '?screen=calendar&day=2025-10-27&leave=1');")
NEW = r"""  // New event: a day off or something else, all day or a few hours
  const setV = async (id, v) => { await p.fill(T(id), v); await p.locator(T(id)).dispatchEvent('change'); await p.waitForTimeout(50); };
  await p.goto(U + '?screen=calendar&day=2025-10-24'); await p.waitForTimeout(300); await p.click(T('crew-cal-new')); await p.waitForTimeout(200);
  ok('New event: opens as Day off, all day, on the chosen day ("Fri 24 Oct" twice); no name, no times; 44 px or more; Save on the screen' + full, await p.locator(T('crew-new-sheet')).isVisible() && (await p.locator(T('crew-new-type-off')).getAttribute('aria-pressed')) === 'true' && (await p.locator(T('crew-new-allday')).getAttribute('aria-checked')) === 'true' && (await txt(T('crew-new-from-text'))) === 'Fri 24 Oct' && (await txt(T('crew-new-to-text'))) === 'Fri 24 Oct' && !(await p.locator(T('crew-new-start')).isVisible()) && !(await p.locator(T('crew-new-name')).isVisible()) && (await p.locator(T('crew-new-from')).getAttribute('min')) === '2025-10-11' && (await box(T('crew-new-from'))).height >= 44 && (await box(T('crew-new-allday'))).height >= 44 && (await box(T('crew-new-save'))).y + (await box(T('crew-new-save'))).height <= H && await noHScroll());
  await p.screenshot({ path: OUT + `c19-new-event-dayoff-${tag}.png` });
  await setV('crew-new-from', '2025-11-03');
  ok('New event: moving the first day past the last day carries the last day with it' + full, (await p.locator(T('crew-new-to')).inputValue()) === '2025-11-03' && (await txt(T('crew-new-to-text'))) === 'Mon 3 Nov');
  await setV('crew-new-to', '2025-11-05'); await p.fill(T('crew-new-note'), 'Family visiting'); await p.click(T('crew-new-save')); await p.waitForTimeout(200);
  ok('Day off, whole days: Save goes to the first day and shades all three; the row carries the days and the note' + full, !(await p.locator(T('crew-new-sheet')).isVisible()) && (await go()) === 'POST /employees/me/time-off' && (await txt(T('crew-cal-title'))) === 'November 2025' && (await p.locator('.cal-d.off').evaluateAll(els => els.map(e => e.dataset.day).join())) === '2025-10-31,2025-11-03,2025-11-04,2025-11-05' && JSON.stringify(await rows()) === JSON.stringify(['off|All day|Day off3–5 Nov · Family visiting']));
  await p.screenshot({ path: OUT + `c19-dayoff-saved-${tag}.png` });
  await cell('2025-11-04').click(); await p.click(T('crew-cal-new')); await p.waitForTimeout(150); await p.click(T('crew-new-save')); await p.waitForTimeout(80);
  ok('Day off over a day already off: not saved twice, one line under the fields' + full, (await txt(T('crew-new-error'))) === 'You already have this time off.' && await p.locator(T('crew-new-sheet')).isVisible());
  await p.click(T('crew-new-cancel')); await p.waitForTimeout(80); await p.locator(T('crew-cal-row')).click(); await p.waitForTimeout(150);
  ok('My day off opens: "Mon 3 Nov – Wed 5 Nov", the note, Remove and Close' + full, (await txt(T('crew-cal-sheet-title'))) === 'Day off' && (await txt(T('crew-mine-when'))) === 'Mon 3 Nov – Wed 5 Nov' && /Family visiting/.test(await txt('#calSheetBody')) && await p.locator(T('crew-mine-remove')).isVisible());
  await p.click(T('crew-mine-remove')); await p.waitForTimeout(150);
  ok('…Remove takes all of it off the calendar' + full, /^DELETE \/employees\/me\/time-off\//.test(await go()) && (await cats('2025-11-03')) === '' && (await cats('2025-11-05')) === '' && !(await p.locator(T('crew-cal-sheet')).isVisible()));
  // a few hours off
  await p.goto(U + '?screen=calendar&day=2025-10-24'); await p.waitForTimeout(300); await p.click(T('crew-cal-new')); await p.click(T('crew-new-allday')); await p.waitForTimeout(120);
  ok('New event, All day off: Starts and Ends with a time each (9:00 am – 12:00 pm to begin with)' + full, await p.locator(T('crew-new-start')).isVisible() && (await txt(T('crew-new-start-text'))) === '9:00 am' && (await txt(T('crew-new-end-text'))) === '12:00 pm' && (await txt('#newFromLbl')) === 'Starts' && (await txt('#newToLbl')) === 'Ends' && (await box(T('crew-new-save'))).y + (await box(T('crew-new-save'))).height <= H && await noHScroll());
  await p.screenshot({ path: OUT + `c19-new-event-hours-${tag}.png` });
  await setV('crew-new-start', '13:30'); ok('…a start after the end moves the end an hour past it' + full, (await txt(T('crew-new-end-text'))) === '2:30 pm');
  await setV('crew-new-end', '10:00'); await p.click(T('crew-new-save')); await p.waitForTimeout(80); ok('…an end before the start is not saved' + full, (await txt(T('crew-new-error'))) === 'The end is before the start.');
  await setV('crew-new-end', '16:00'); await p.click(T('crew-new-save')); await p.waitForTimeout(200);
  ok('Time off for a few hours: in the day\'s list at its time under the job; the square has the dot but is not shaded' + full, JSON.stringify(await rows()) === JSON.stringify(['job|All day|2/88 Lygon St, CarltonJob · 20–29 Oct', 'off|1:30pm|Time off1:30pm – 4pm']) && (await cats('2025-10-24')) === 'off,job'.split(',').reverse().join() && !(await cell('2025-10-24').getAttribute('class')).includes(' off'));
  await p.locator(T('crew-cal-row') + '[data-cat="off"]').click(); await p.waitForTimeout(150);
  ok('…it opens as "Fri 24 Oct · 1:30 pm – 4:00 pm"' + full, (await txt(T('crew-cal-sheet-title'))) === 'Time off' && (await txt(T('crew-mine-when'))) === 'Fri 24 Oct · 1:30 pm – 4:00 pm'); await p.click(T('crew-cal-sheet-close'));
  // something else
  await p.click(T('crew-cal-new')); await p.click(T('crew-new-type-other')); await p.waitForTimeout(120);
  ok('New event › Other: asks what it is and starts as a few hours' + full, await p.locator(T('crew-new-name')).isVisible() && (await p.locator(T('crew-new-allday')).getAttribute('aria-checked')) === 'false' && await p.locator(T('crew-new-start')).isVisible() && (await box(T('crew-new-save'))).y + (await box(T('crew-new-save'))).height <= H);
  await p.click(T('crew-new-save')); await p.waitForTimeout(60); ok('…without a name it is not saved' + full, (await txt(T('crew-new-error'))) === 'Say what it is.');
  await p.fill(T('crew-new-name'), 'Physio'); await setV('crew-new-start', '07:30'); await setV('crew-new-end', '08:30'); await p.screenshot({ path: OUT + `c19-new-event-other-${tag}.png` }); await p.click(T('crew-new-save')); await p.waitForTimeout(200);
  ok('…saved under its own name, in time order' + full, JSON.stringify(await rows()) === JSON.stringify(['job|All day|2/88 Lygon St, CarltonJob · 20–29 Oct', 'off|7:30am|Physio7:30am – 8:30am', 'off|1:30pm|Time off1:30pm – 4pm']));
  await p.screenshot({ path: OUT + `c19-hours-saved-${tag}.png` });
  // from one afternoon to another morning: the days between are whole days off
  await p.goto(U + '?screen=calendar&day=2025-11-13'); await p.waitForTimeout(300); await p.click(T('crew-cal-new')); await p.click(T('crew-new-allday')); await setV('crew-new-start', '15:00'); await setV('crew-new-to', '2025-11-17'); await setV('crew-new-end', '10:00'); await p.click(T('crew-new-save')); await p.waitForTimeout(200);
  ok('Time off from Thursday 3 pm to Monday 10 am: Friday to Sunday shaded, the two part days only a dot' + full, (await p.locator('.cal-d.off').evaluateAll(els => els.map(e => e.dataset.day).filter(d => d > '2025-11-01').join())) === '2025-11-14,2025-11-15,2025-11-16' && (await cats('2025-11-13')) === 'off' && (await cats('2025-11-17')) === 'off' && (await rows())[0] === 'off|3pm|Time offThu 13 Nov 3pm – Mon 17 Nov 10am');
  await p.goto(U + '?screen=calendar&day=2025-10-02'); await p.waitForTimeout(300); await p.click(T('crew-cal-new')); await p.waitForTimeout(120);
  ok('New event: from a day gone by it opens on today' + full, (await p.locator(T('crew-new-from')).inputValue()) === '2025-10-11');
"""
s = s[:i] + NEW + s[j:]
swap("\"Put in a day off\": the little sheet", "\"Put in your time off\": the little sheet"); swap("=== 'Put in a day off'", "=== 'Put in your time off'", 2)
swap("/Your employer sees it on their calendar\\./", "/Take whole days, or just a few hours\\. Your employer sees it on their calendar\\./")
s = s.replace("(await cats('2025-10-24')) === 'off,job'.split(',').reverse().join()", "(await cats('2025-10-24')) === 'job,off'")
assert 'crew-dayoff' not in s and 'crew-cal-dayoff' not in s
io.open(P, 'w', encoding='utf-8').write(s); print('ok')
