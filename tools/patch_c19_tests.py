#!/usr/bin/env python3
"""Round C19 — the prototype suite follows the new bottom bar, the calendar and the new What's new pages. Run once on the C18 suite."""
import io
P = '/home/user/Claude-code-Paint-Trade-HQ/tools/test_c1.js'
L = io.open(P, encoding='utf-8').read().split('\n')
def must(n, frag): assert frag in L[n - 1], (n, frag, L[n - 1][:140])
R = {}
def sub(n, a, b): must(n, a); R[n] = [(R[n][0] if n in R else L[n - 1]).replace(a, b)]
def drop(a, b):
    for n in range(a, b + 1): R[n] = []

sub(58, 'Dashboard · Jobs · Operations · Learn · Me', 'Dashboard · Calendar · Operations · Learn · Me (C19)'); sub(58, "'Dashboard Jobs Operations Learn Me'", "'Dashboard Calendar Operations Learn Me'")
sub(59, 'crew-tab-jobs', 'crew-tab-calendar')
JOBS = "await p.click(T('crew-tab-ops')); await p.waitForTimeout(100); await p.click(T('crew-ops-jobs'));"
sub(112, "await p.click(T('crew-tab-jobs'));", JOBS); sub(137, "await p.click(T('crew-tab-jobs'));", JOBS); sub(586, "crew-tab-jobs", "crew-tab-calendar")
must(154, 'Learn: Coaching')
R[154] = ["  ok('Learn: Training (C19, was in Operations), Coaching, How I\\'m going; never the word strike' + full, (await p.locator('#learnList .row').count()) === 3 && (await p.locator('#learnList .row-title').allTextContents()).join('|') === \"Training|Coaching|How I'm going\" && (await p.locator(T('crew-learn-training')).getAttribute('data-go')) === '/employee/training' && (await p.locator(T('crew-learn-coaching')).getAttribute('data-go')) === '/employee/strike-system' && !/strike/i.test(await txt('#t-learn')));"]
sub(157, 'My documents (1), Team events, Sign out', 'My documents (1), Sign out — Team events is in the Calendar (C19)'); sub(157, "(await p.locator('#teamList .row').count()) === 1", "(await p.locator(T('crew-me-events')).count()) === 0 && !/Team events/.test(await txt('#t-me'))")
must(160, 'Operations: My hours')
R[160] = ["  ok('Operations: Jobs (what is on and booked), My hours (this week), My equipment — three rows, 44 px, the routes; Training is gone (C19)' + full, await p.locator(T('crew-pane-ops')).isVisible() && (await p.locator('#opsList .row-title').allTextContents()).join('|') === 'Jobs|My hours|My equipment' && (await txt(T('crew-ops-jobs') + ' .row-sub')) === '1 on the go · 1 coming up' && (await p.locator(T('crew-ops-jobs')).getAttribute('data-go')) === '/employee/jobs' && /This week 43 h 00 m/.test(await txt(T('crew-ops-hours'))) && (await p.locator(T('crew-ops-equipment')).getAttribute('data-go')) === '/employee/request-equipment' && (await box(T('crew-ops-jobs'))).height >= 44);",
  "  await p.click(T('crew-ops-jobs')); await p.waitForTimeout(150);",
  "  ok('Operations › Jobs: the same Jobs page (Now, Coming up, Done) under Operations; the Operations tab stays lit; ‹ Operations goes back (44 px)' + full, await p.locator(T('crew-pane-jobs')).isVisible() && (await p.locator('#jobsSeg button').count()) === 3 && (await p.locator(T('crew-tab-ops')).getAttribute('class')).includes('on') && (await box(T('crew-jobs-back'))).height >= 44 && (await go()) === '/employee/jobs');",
  "  await p.screenshot({ path: OUT + `c19-jobs-${tag}.png` });",
  "  await p.click(T('crew-jobs-back')); await p.waitForTimeout(150);",
  "  ok('…back on Operations' + full, await p.locator(T('crew-pane-ops')).isVisible());"]
sub(339, "await p.click(T('crew-ops-training'));", "await p.click(T('crew-tab-learn')); await p.waitForTimeout(100); await p.click(T('crew-learn-training'));")
sub(340, 'back reads Operations', 'back reads Learn'); sub(340, '/Operations/.test(await txt(T(\'crew-training-back\')))', '/Learn/.test(await txt(T(\'crew-training-back\')))')
must(360, 'Training back lands on the Operations tab')
R[360] = ["  ok('Training back lands on the Learn tab (C19)' + full, await p.locator(T('crew-pane-learn')).isVisible() && (await p.locator(T('crew-tab-learn')).getAttribute('class')).includes('on'));"]

must(533, 'crew-me-events'); must(544, 'events: empty state'); drop(533, 544)
CAL = r"""  // ---- C19: the Calendar tab (Team events lives here now) ----
  await p.goto(U + '?screen=app&tab=me'); await p.waitForTimeout(300); await closeEdge(); await p.click(T('crew-tab-calendar')); await p.waitForTimeout(200);
  const cell = (k) => p.locator(`${T('crew-cal-cell')}[data-day="${k}"]`); const cats = (k) => p.locator(`${T('crew-cal-cell')}[data-day="${k}"] .cal-dots i`).evaluateAll(els => els.map(e => e.dataset.cat).join(','));
  const rows = () => p.locator(T('crew-cal-list') + ' ' + T('crew-cal-row')).evaluateAll(els => els.map(e => e.dataset.cat + '|' + e.querySelector('.tm').textContent + '|' + e.querySelector('.tx').textContent));
  ok('Calendar: the month as on the owner\'s phone: title, Day off, "October 2025", Today and two arrows, Month · Week · Day, Monday first, five weeks, today ringed and chosen' + full, await p.locator(T('crew-pane-calendar')).isVisible() && (await txt(T('crew-cal-title'))) === 'October 2025' && (await txt(T('crew-cal-dayoff'))) === '+Day off' && (await p.locator('#calSeg button').allTextContents()).join('|') === 'Month|Week|Day' && (await p.locator('.cal-wd span').allTextContents()).join('') === 'MTWTFSS' && (await p.locator(T('crew-cal-cell')).count()) === 35 && (await p.locator('.cal-d.today').getAttribute('data-day')) === '2025-10-11' && (await p.locator('.cal-d.sel').getAttribute('data-day')) === '2025-10-11');
  ok('Calendar: none of the owner\'s tools: no search, no filter, no settings, no New event, no money' + full, (await p.locator('#t-cal input').count()) === 0 && !/search|show|settings|new event|owing|\$/i.test(await txt('#t-cal')) && (await p.locator('#t-cal .hdr button, #t-cal .cal-nav button, #calSeg button').count()) === 7);
  ok('Calendar: every control is at least 40 px tall, every day 44 px or more; nothing scrolls sideways' + full, (await box(T('crew-cal-dayoff'))).height >= 40 && (await box(T('crew-cal-today'))).height >= 44 && (await box(T('crew-cal-prev'))).width >= 44 && (await box(T('crew-cal-cell'))).height >= 44 && (await box(T('crew-cal-cell'))).width >= 44 && await noHScroll());
  ok('Calendar: the dots: a job from its first to its last day, a team event, a birthday, my day off (shaded)' + full, (await cats('2025-10-06')) === 'job' && (await cats('2025-10-17')) === 'job' && (await cats('2025-10-18')) === '' && (await cats('2025-10-16')) === 'job,event' && (await cats('2025-10-23')) === 'job,bday' && (await cats('2025-10-31')) === 'off' && (await cell('2025-10-31').getAttribute('class')).includes(' off') && (await p.locator('.cal-d.off').count()) === 1);
  ok('Calendar: today\'s list says Today and shows the job on' + full, (await txt(T('crew-cal-band') + ' b')) === 'Sat 11 Oct · Today' && JSON.stringify(await rows()) === JSON.stringify(['job|All day|Wattle St repaintJob · 6–17 Oct']));
  await p.screenshot({ path: OUT + `c19-cal-month-${tag}.png` });
  await cell('2025-10-16').click(); await p.waitForTimeout(120);
  ok('Calendar: a tap on a day shows its list, all-day things first, then by time' + full, JSON.stringify(await rows()) === JSON.stringify(['job|All day|Wattle St repaintJob · 6–17 Oct', 'event|6:30am|Team breakfastTeam event · The yard']) && (await p.locator('.cal-d.sel').getAttribute('data-day')) === '2025-10-16');
  await cell('2025-10-18').click(); await p.waitForTimeout(100);
  ok('Calendar: an empty day says "Nothing on."' + full, (await txt(T('crew-cal-none'))) === 'Nothing on.' && (await rows()).length === 0);
  await cell('2025-10-16').click(); await p.locator(T('crew-cal-row') + '[data-cat="job"]').click(); await p.waitForTimeout(200);
  ok('Calendar: a tap on a job opens the job page; Back says Calendar' + full, await p.locator(T('crew-job')).isVisible() && (await txt('#jobTitle')) === 'Wattle St repaint' && (await txt(T('crew-job-back'))) === 'Calendar');
  await p.click(T('crew-job-back')); await p.waitForTimeout(150);
  ok('…and returns to the same day' + full, await p.locator(T('crew-pane-calendar')).isVisible() && (await p.locator('.cal-d.sel').getAttribute('data-day')) === '2025-10-16');
  await p.click(T('crew-cal-next')); await p.waitForTimeout(100);
  ok('Calendar: the arrow goes to November, the first of the month chosen; Today comes back' + full, (await txt(T('crew-cal-title'))) === 'November 2025' && (await p.locator('.cal-d.sel').getAttribute('data-day')) === '2025-11-01' && (await cats('2025-11-07')) === 'event');
  await p.click(T('crew-cal-today')); await p.waitForTimeout(100); ok('…Today' + full, (await txt(T('crew-cal-title'))) === 'October 2025' && (await p.locator('.cal-d.sel').getAttribute('data-day')) === '2025-10-11');
  // week and day
  await cell('2025-10-23').click(); await p.click(T('crew-cal-view-week')); await p.waitForTimeout(120);
  ok('Calendar week: seven day lists from Monday, "20 – 26 Oct 2025"; a birthday is a row that opens nothing' + full, (await txt(T('crew-cal-title'))) === '20 – 26 Oct 2025' && (await p.locator(T('crew-cal-day')).evaluateAll(els => els.map(e => e.dataset.k).join())) === '2025-10-20,2025-10-21,2025-10-22,2025-10-23,2025-10-24,2025-10-25,2025-10-26' && (await p.locator(T('crew-cal-row') + '[data-cat="bday"]').evaluate(e => e.tagName + e.textContent)) === "DIVAll dayTom's birthday" && await noHScroll());
  await p.screenshot({ path: OUT + `c19-cal-week-${tag}.png` });
  await p.click(T('crew-cal-next')); await p.waitForTimeout(100); ok('…the arrow moves a week, across the month: "27 Oct – 2 Nov 2025"' + full, (await txt(T('crew-cal-title'))) === '27 Oct – 2 Nov 2025');
  await p.click(T('crew-cal-view-day')); await p.waitForTimeout(100); await p.click(T('crew-cal-next')); await p.waitForTimeout(100);
  ok('Calendar day: one day\'s list; the arrow moves a day' + full, (await p.locator(T('crew-cal-day')).count()) === 1 && (await txt(T('crew-cal-title'))) === 'Fri 31 Oct 2025' && /Day offLong weekend/.test(await txt(T('crew-cal-row'))));
  // team events
  await p.goto(U + '?screen=calendar&day=2025-11-07'); await p.waitForTimeout(300); await p.locator(T('crew-cal-row')).click(); await p.waitForTimeout(150);
  ok('Calendar › a team event opens: its name, when and where, the note, "5 going", I\'m going ✓' + full, await p.locator(T('crew-cal-sheet')).isVisible() && (await txt(T('crew-cal-sheet-title'))) === 'Toolbox talk · working at heights' && (await p.locator(T('crew-event-when')).innerText()) === 'Fri 7 Nov · 7:00 – 7:30 am\nThe yard' && /Harness check/.test(await txt(T('crew-event-note'))) && (await txt(T('crew-event-count'))) === '5 going' && (await txt(T('crew-event-rsvp'))) === "I'm going ✓" && (await box(T('crew-event-rsvp'))).height >= 40);
  await p.screenshot({ path: OUT + `c19-cal-event-${tag}.png` });
  await p.click(T('crew-event-rsvp')); await p.waitForTimeout(100);
  ok('…a tap takes me off it (4 going) and posts; another puts me back' + full, (await txt(T('crew-event-count'))) === '4 going' && (await txt(T('crew-event-rsvp'))) === "I'm going" && (await go()) === 'POST /events/e1/rsvp');
  await p.click(T('crew-event-rsvp')); await p.waitForTimeout(80); ok('…5 going' + full, (await txt(T('crew-event-count'))) === '5 going');
  await p.click(T('crew-cal-sheet-close')); await p.waitForTimeout(100); ok('…Close' + full, !(await p.locator(T('crew-cal-sheet')).isVisible()));
  await p.goto(U + '?screen=calendar&event=e3'); await p.waitForTimeout(300);
  ok('Calendar › the shutdown: a run of days, no I\'m going button; it is on every day of its run, across the new year' + full, (await p.locator(T('crew-event-rsvp')).count()) === 0 && (await txt(T('crew-cal-title'))) === 'December 2025' && (await cats('2025-12-31')) === 'event' && (await cats('2026-01-01')) === 'event' && (await cats('2025-12-21')) === '');
  // a day off
  await p.goto(U + '?screen=calendar&day=2025-10-24'); await p.waitForTimeout(300); await p.click(T('crew-cal-dayoff')); await p.waitForTimeout(200);
  ok('Day off: opens on the chosen day, first and last day the same and read as "Fri 24 Oct"; a note is optional; fields and buttons 44 px or more' + full, await p.locator(T('crew-dayoff-sheet')).isVisible() && (await txt(T('crew-dayoff-from-text'))) === 'Fri 24 Oct' && (await txt(T('crew-dayoff-to-text'))) === 'Fri 24 Oct' && (await p.locator(T('crew-dayoff-from')).inputValue()) === '2025-10-24' && (await p.locator(T('crew-dayoff-from')).getAttribute('min')) === '2025-10-11' && (await box(T('crew-dayoff-from'))).height >= 44 && (await box(T('crew-dayoff-save'))).height >= 44 && await noHScroll());
  await p.screenshot({ path: OUT + `c19-dayoff-${tag}.png` });
  await p.fill(T('crew-dayoff-from'), '2025-11-03'); await p.locator(T('crew-dayoff-from')).dispatchEvent('change'); await p.waitForTimeout(60);
  ok('Day off: moving the first day past the last day carries the last day with it' + full, (await p.locator(T('crew-dayoff-to')).inputValue()) === '2025-11-03' && (await txt(T('crew-dayoff-to-text'))) === 'Mon 3 Nov');
  await p.fill(T('crew-dayoff-to'), '2025-11-05'); await p.fill(T('crew-dayoff-note'), 'Family visiting'); await p.click(T('crew-dayoff-save')); await p.waitForTimeout(200);
  ok('Day off: Save closes the sheet, goes to the first day and shades all three days; the row carries the days and the note' + full, !(await p.locator(T('crew-dayoff-sheet')).isVisible()) && (await go()) === 'POST /employees/me/days-off' && (await txt(T('crew-cal-title'))) === 'November 2025' && (await cats('2025-11-03')) === 'off' && (await cats('2025-11-04')) === 'off' && (await cats('2025-11-05')) === 'off' && (await cats('2025-11-06')) === '' && JSON.stringify(await rows()) === JSON.stringify(['off|All day|Day off3–5 Nov · Family visiting']));
  await p.screenshot({ path: OUT + `c19-dayoff-saved-${tag}.png` });
  await cell('2025-11-04').click(); await p.click(T('crew-cal-dayoff')); await p.waitForTimeout(150); await p.click(T('crew-dayoff-save')); await p.waitForTimeout(80);
  ok('Day off: a day already off is not saved twice: one line under the fields' + full, (await txt(T('crew-dayoff-error'))) === 'You already have this day off.' && await p.locator(T('crew-dayoff-sheet')).isVisible());
  await p.click(T('crew-dayoff-cancel')); await p.waitForTimeout(80);
  await p.locator(T('crew-cal-row')).click(); await p.waitForTimeout(150);
  ok('My day off opens: "Mon 3 Nov – Wed 5 Nov", the note, Remove and Close' + full, (await txt(T('crew-cal-sheet-title'))) === 'Day off' && (await txt(T('crew-dayoff-when'))) === 'Mon 3 Nov – Wed 5 Nov' && /Family visiting/.test(await txt('#calSheetBody')) && await p.locator(T('crew-dayoff-remove')).isVisible());
  await p.click(T('crew-dayoff-remove')); await p.waitForTimeout(150);
  ok('…Remove takes all of it off the calendar' + full, /^DELETE \/employees\/me\/days-off\//.test(await go()) && (await cats('2025-11-03')) === '' && (await cats('2025-11-05')) === '' && !(await p.locator(T('crew-cal-sheet')).isVisible()));
  await p.goto(U + '?screen=calendar&day=2025-10-02'); await p.waitForTimeout(300); await p.click(T('crew-cal-dayoff')); await p.waitForTimeout(120);
  ok('Day off: from a day gone by it opens on today' + full, (await p.locator(T('crew-dayoff-from')).inputValue()) === '2025-10-11');
  await p.goto(U + '?screen=calendar&day=2025-10-27&leave=1'); await p.waitForTimeout(300);
  ok('Calendar: leave the owner put in shows as Annual leave and opens nothing (only my own can be removed)' + full, (await rows())[0] === 'off|All day|Annual leave27–28 Oct' && (await p.locator(T('crew-cal-row') + '[data-cat="off"]').evaluate(e => e.tagName)) === 'DIV');
  // the owner's switches, the old link, an alert
  await p.goto(U + '?screen=calendar&day=2025-10-16&evoff=1'); await p.waitForTimeout(300);
  ok('Calendar with the owner\'s Team events switch off: jobs and days off only' + full, (await cats('2025-10-16')) === 'job' && (await cats('2025-10-23')) === 'job' && (await cats('2025-10-31')) === 'off');
  await p.goto(U + '?screen=events'); await p.waitForTimeout(300); ok('the old Team events link opens the Calendar' + full, await p.locator(T('crew-pane-calendar')).isVisible());
  await p.goto(U + '?screen=app&tab=today&evalert=1'); await p.waitForTimeout(300); await closeEdge(); await p.locator(T('crew-notif-row')).first().click(); await p.waitForTimeout(250);
  ok('an alert about a team event opens the Calendar on its day with the event open' + full, await p.locator(T('crew-pane-calendar')).isVisible() && (await txt(T('crew-cal-sheet-title'))) === 'Team breakfast' && (await p.locator('.cal-d.sel').getAttribute('data-day')) === '2025-10-16');"""
R[533] = CAL.split('\n')

must(569, 'demo: opens over the Dashboard'); must(599, 'crew-demo-skip'); must(566, 'demo: not on screen')
drop(569, 573); drop(575, 584)
R[569] = r"""  ok('What\'s new 1: opens over the Dashboard — Skip (44 px), the calendar picture, "Your calendar is here", three dots, Next, no Back; fits the screen' + full, await p.locator(T('crew-demo')).isVisible() && (await txt(T('crew-demo-kicker'))) === "What's new" && (await box(T('crew-demo-skip'))).height >= 44 && await p.locator(T('crew-demo-pic-calendar')).isVisible() && (await txt(T('crew-demo-title'))) === 'Your calendar is here' && /Tap a day to see what is on\./.test(await txt(T('crew-demo-body'))) && (await p.locator(T('crew-demo-dots') + ' i').count()) === 3 && (await txt(T('crew-demo-next'))) === 'Next' && !(await p.locator(T('crew-demo-back')).isVisible()) && dsheet.y >= 0 && dsheet.y + dsheet.height <= H + 1 && await noHScroll());
  const opac = (sel) => p.evaluate((x) => +getComputedStyle(document.querySelector(x)).opacity, sel);
  await p.waitForTimeout(2200); ok('What\'s new 1: the picture moves: the day is tapped and its list appears' + full, (await opac('.dm-list')) > 0.9);
  await p.screenshot({ path: OUT + `c19-new-1-${tag}.png` });""".split('\n')
R[575] = r"""  await p.click(T('crew-demo-next')); await p.waitForTimeout(2300);
  ok('What\'s new 2: "Put in a day off": the little sheet is up; the words say the employer sees it and how to take it off; Back appears' + full, (await txt(T('crew-demo-title'))) === 'Put in a day off' && await p.locator(T('crew-demo-pic-dayoff')).isVisible() && (await p.evaluate(() => { const a = document.querySelector('.dm-sheet').getBoundingClientRect(), b = document.querySelector('.dm-phone').getBoundingClientRect(); return b.bottom - a.top; })) > 60 && /Your employer sees it on their calendar\./.test(await txt(T('crew-demo-body'))) && await p.locator(T('crew-demo-back')).isVisible());
  await p.screenshot({ path: OUT + `c19-new-2-${tag}.png` });
  await p.click(T('crew-demo-next')); await p.waitForTimeout(1200);
  ok('What\'s new 3 (the last): "Jobs and Training have moved": Operations with Jobs marked; the button reads Got it' + full, (await txt(T('crew-demo-title'))) === 'Jobs and Training have moved' && (await txt(T('crew-demo-next'))) === 'Got it' && await p.locator(T('crew-demo-pic-moved')).isVisible() && (await opac('.dm-page.pb')) < 0.1 && (await p.locator('.dm-page .r.new').allTextContents()).join('|') === 'Jobs|Training');
  await p.waitForTimeout(2200); ok('…then Learn with Training marked' + full, (await opac('.dm-page.pb')) > 0.9);
  await p.screenshot({ path: OUT + `c19-new-3-${tag}.png` });
  await p.click(T('crew-demo-back')); await p.waitForTimeout(200);
  ok('Back goes to the page before' + full, (await txt(T('crew-demo-title'))) === 'Put in a day off');
  await p.click(T('crew-demo-next')); await p.waitForTimeout(150); await p.click(T('crew-demo-next')); await p.waitForTimeout(250);""".split('\n')
must(585, 'Got it closes the demo')
sub(592, '(the title keeps two lines of room)', '(each title is one line)')
must(598, "The time clock moved to the left edge"); sub(598, 'The time clock moved to the left edge', 'Your calendar is here')
# the two sizes can run side by side: node tools/test_c1.js <dir> 390 | 360
n = next(i for i, l in enumerate(L, 1) if l.strip() == "await run(b, 390, 844, '390');"); R[n] = ["  if (process.argv[3] !== '360') await run(b, 390, 844, '390');"]
n = next(i for i, l in enumerate(L, 1) if l.strip() == "await run(b, 360, 800, '360');"); R[n] = ["  if (process.argv[3] !== '390') await run(b, 360, 800, '360');"]
out = []
for i, l in enumerate(L, 1): out.extend(R[i] if i in R else [l])
io.open(P, 'w', encoding='utf-8').write('\n'.join(out)); print('ok', len(L), '->', len(out))
