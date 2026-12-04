P = '/home/user/Claude-code-Paint-Trade-HQ/c1-crew-shell.html'
T = '/home/user/Claude-code-Paint-Trade-HQ/tools/test_c1.js'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:90], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)

edit(P, [
 # C16 — the line under a job's name leaves the address out when the name already carries it
 ("  const subOf = (j) => [j.client !== j.name ? j.client : null, j.addr !== j.name ? j.addr : null].filter(Boolean).join(' · ');",
  "  // C16 — the address is left out when the job's name already holds its first three words (letters and numbers only, any capitals)\n"
  "  const words = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();\n"
  "  const addrInName = (j) => { const head = words(j.addr).split(' ').slice(0, 3).join(' '); return !!head && (' ' + words(j.name) + ' ').includes(' ' + head + ' '); };\n"
  "  const subOf = (j) => [j.client !== j.name ? j.client : null, j.addr !== j.name && !addrInName(j) ? j.addr : null].filter(Boolean).join(' · ');"),
 # C16 — the two gaps the spacing round left
 ("#jobBody > .sect:first-child{margin-top:14px}", "#jobBody > .sect:first-child{margin-top:24px}   /* C16 — was 14 */"),
 ("#jobBody .scope-prog{padding-bottom:0}", "#jobBody .scope-prog{padding-bottom:8px}   /* C16 — was 0 */"),
 # C16 — the Profile no longer asks for an emergency contact
 ("email: 'mia@example.com', emergency: 'Tom Nguyen 0411 222 333', address:", "email: 'mia@example.com', address:"),
 ("      ${f('emergency', 'Emergency contact', 'placeholder=\"Name and phone number\"')}\n", ""),
 ("<p><b>What is collected</b>Your name, date of birth, phone, email and emergency contact. The licences,", "<p><b>What is collected</b>Your name, date of birth, phone and email. The licences,"),
 # C17 — the gate is for the Crew notice (crew accept the notice, not the Terms)
 ("""  <section id="s-terms" class="hide" data-testid="crew-terms" style="flex:1;display:flex;flex-direction:column;min-height:0">
    <div class="jobhdr">
      <div class="job-title" data-testid="crew-terms-title">We've updated our Terms</div>""",
  """  <section id="s-terms" class="hide" data-testid="crew-notice-gate" style="flex:1;display:flex;flex-direction:column;min-height:0">
    <div class="jobhdr">
      <div class="job-title" data-testid="crew-notice-gate-title">We've updated the crew notice</div>"""),
 ("  // GET /employee/legal/status → {current_version, accepted_version, needs_notice, updated}; POST /employee/legal/accept → {terms_version, terms_accepted_at}\n  const tu = { agree: false, tried: false, updated: '1 November 2026' };",
  "  // C17 — GET /employee/notice/status → {current_version, updated, accepted_version, needs_ack}; POST /employee/notice/accept {version_shown} → {notice_version, accepted_at}\n  const tu = { agree: false, tried: false, updated: '4 December 2026' };"),
 ("""<div class="reset-line" data-testid="crew-terms-line">Paint Trade HQ's Terms of Service changed on ${tu.updated}. Have a read, then tick to keep using the app.</div>""",
  """<div class="reset-line" data-testid="crew-notice-gate-line">The crew notice changed on ${tu.updated}. Have a read, then tick to keep using the app.</div>"""),
 ("""data-testid="crew-terms-agree" data-terms="agree" role="checkbox" aria-checked="${tu.agree}"><span class="box">${tu.agree ? '✓' : ''}</span><span class="at">I've read and agree to the <a href="#" data-testid="crew-terms-tos" data-legal="/terms">Terms of Service</a> and the <a href="#" data-testid="crew-terms-privacy" data-legal="/privacy">Privacy Policy</a>.</span></button>""",
  """data-testid="crew-notice-gate-agree" data-terms="agree" role="checkbox" aria-checked="${tu.agree}"><span class="box">${tu.agree ? '✓' : ''}</span><span class="at">I've read and agree to the <a href="#" data-testid="crew-notice-gate-link" data-legal="/crew-notice">Crew notice</a>.</span></button>"""),
 ("""<div class="err" data-testid="crew-terms-err">Tick the agreement to continue.</div>""", """<div class="err" data-testid="crew-notice-gate-err">Tick the agreement to continue.</div>"""),
 ("""data-testid="crew-terms-continue" data-terms="continue">Continue</button>""", """data-testid="crew-notice-gate-continue" data-terms="continue">Continue</button>"""),
 ("""data-testid="crew-terms-signout" data-terms="signout">Sign out</a>""", """data-testid="crew-notice-gate-signout" data-terms="signout">Sign out</a>"""),
 ("renderTerms(); document.body.dataset.lastGo = '/employee/terms-updated'; }", "renderTerms(); document.body.dataset.lastGo = '/employee/notice-update'; }"),
 ("document.body.dataset.lastGo = 'POST /employee/legal/accept'; showApp('today'); return; }", "document.body.dataset.lastGo = 'POST /employee/notice/accept'; showApp('today'); return; }"),
 ("  else if (q.get('screen') === 'terms-update') { openTermsUpdate(); }", "  else if (q.get('screen') === 'notice-update') { openTermsUpdate(); }"),
 # the notice opened from the gate comes back to the gate with the tick kept
 ("openNotice(inOnb ? (onb.biz ? onb.biz.business_name : 'your employer') : 'Sano Painting', inOnb ? '#s-onb' : '#s-app'); } return; }",
  "const inGate = !!lg0.closest('#s-terms'); openNotice(inOnb ? (onb.biz ? onb.biz.business_name : 'your employer') : 'Sano Painting', inOnb ? '#s-onb' : inGate ? '#s-terms' : '#s-app'); } return; }"),
])

s = open(T).read()
a = s.index("  // ---- Follow-up G: the Terms-updated gate ----"); b = s.index("  // ---- C10: the crew demo ----")
gate = """  // ---- C17 (was follow-up G): the crew-notice gate — crew who agreed to an older notice see it once ----
  await p.goto(U + '?screen=notice-update'); await p.waitForTimeout(300);
  ok('Notice gate: the title, the dated line, the agreement with the one link, Continue, Sign out; no tab bar, no back' + full, await p.locator(T('crew-notice-gate')).isVisible() && (await txt(T('crew-notice-gate-title'))) === "We've updated the crew notice" && (await txt(T('crew-notice-gate-line'))) === 'The crew notice changed on 4 December 2026. Have a read, then tick to keep using the app.' && /I've read and agree to the Crew notice\\./.test(await txt(T('crew-notice-gate-agree'))) && (await txt(T('crew-notice-gate-continue'))) === 'Continue' && (await txt(T('crew-notice-gate-signout'))) === 'Sign out' && !(await p.locator(T('crew-tabbar')).isVisible()) && (await p.locator('#s-terms .back').count()) === 0 && (await go()) === '/employee/notice-update');
  ok('…the row and the button are at least 44 px tall; no horizontal scroll' + full, (await box(T('crew-notice-gate-agree'))).height >= 44 && (await box(T('crew-notice-gate-continue'))).height >= 44 && await noHScroll());
  await p.click(T('crew-notice-gate-continue')); await p.waitForTimeout(100);
  ok('Continue without the tick → the one line, still on the gate' + full, (await txt(T('crew-notice-gate-err'))) === 'Tick the agreement to continue.' && await p.locator(T('crew-notice-gate')).isVisible());
  await p.screenshot({ path: OUT + `c17-gate-${tag}.png` });
  await p.click(T('crew-notice-gate-link')); await p.waitForTimeout(150);
  ok('the Crew notice link opens the notice without ticking' + full, (await go()) === '/crew-notice' && await p.locator(T('crew-notice')).isVisible() && !(await p.locator(T('crew-notice-gate')).isVisible()));
  await p.click(T('crew-notice-back')); await p.waitForTimeout(150);
  ok('Back from the notice returns to the gate, still unticked' + full, await p.locator(T('crew-notice-gate')).isVisible() && (await p.locator(T('crew-notice-gate-agree')).getAttribute('aria-checked')) === 'false');
  await p.click(T('crew-notice-gate-agree') + ' .box'); await p.waitForTimeout(100);
  ok('tapping the box ticks it and clears the line' + full, (await p.locator(T('crew-notice-gate-agree')).getAttribute('aria-checked')) === 'true' && (await p.locator(T('crew-notice-gate-err')).count()) === 0);
  await p.click(T('crew-notice-gate-continue')); await p.waitForTimeout(200);
  ok('Continue → the acceptance is posted and the Dashboard opens' + full, (await go()) === 'POST /employee/notice/accept' && await p.locator(T('crew-shell')).isVisible() && !(await p.locator(T('crew-notice-gate')).isVisible()));
  await p.goto(U + '?screen=notice-update'); await p.waitForTimeout(300); await p.click(T('crew-notice-gate-signout')); await p.waitForTimeout(150);
  ok('Sign out from the gate → the sign-in screen' + full, await p.locator(T('crew-login')).isVisible());

"""
s = s[:a] + gate + s[b:]
open(T, 'w').write(s)

edit(T, [
 ("ok('C14 job body: the first label 14 px down, each section 28 px from the block above, each area of the work 24 px' + full, tops[0] === 14 &&",
  "ok('C14/C16 job body: the first label 24 px down (C16, was 14), each section 28 px from the block above, each area of the work 24 px' + full, tops[0] === 24 &&"),
 ("""  ok('no page errors' + full, errs.length === 0); if (errs.length) console.log(errs);
  await p.close();""",
  """  // ---- C16: small fixes — the repeated address, the two gaps, the Profile's emergency box ----
  await p.goto(U + '?screen=job&id=j1&long=1'); await p.waitForTimeout(300);
  ok('C16 job: a job named after its address shows the client alone under the name (the address is not repeated)' + full, (await txt('#jobTitle')) === '12 Harbourside Promenade, Docklands' && (await txt('#jobAddr')) === 'Owners Corporation 4 – PS000000X (12 Harbourside Promenade)');
  ok('C16 job: the first label sits 24 px under the header block; the first area starts 32 px under the bar\\'s words' + full, (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#jobBody > .sect')).marginTop))) === 24 && (await p.evaluate(() => { const a = document.querySelector('#jobBody .scope-prog'), b = document.querySelector('#jobBody > .sect[data-testid="crew-scope-area"]'); return parseFloat(getComputedStyle(a).paddingBottom) + parseFloat(getComputedStyle(b).marginTop); })) === 32);
  ok('C16 job: a one-line row of the work is at least 64 px tall; nothing scrolls sideways' + full, (await p.evaluate(() => Math.min(...[...document.querySelectorAll('#jobBody .scope-row')].map(e => e.getBoundingClientRect().height)))) >= 64 && await noHScroll());
  await p.screenshot({ path: OUT + `c16-job-${tag}.png` });
  await p.goto(U + '?screen=job&id=j1'); await p.waitForTimeout(300);
  ok('C16 job: a job whose name does not hold the address keeps client and address' + full, (await txt('#jobAddr')) === 'Linh Nguyen · 14 Wattle St, Brunswick');
  await p.goto(U + '?screen=app&tab=jobs'); await p.waitForTimeout(300);
  ok('C16: the same rule on the Jobs list — no row repeats an address its name already holds' + full, await p.evaluate(() => [...document.querySelectorAll('#t-jobs .row')].every(r => { const t = (r.querySelector('.row-title') || {}).textContent || '', s = (r.querySelector('.row-sub') || {}).textContent || ''; const w = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); const parts = s.split(' · '); return !parts.some(p => { const h = w(p).split(' ').slice(0, 3).join(' '); return /^\\d/.test(p) && h && (' ' + w(t) + ' ').includes(' ' + h + ' '); }); }));
  await p.goto(U + '?screen=profile'); await p.waitForTimeout(300);
  ok('C16 profile: no Emergency contact box; name, date of birth, mobile, email, street address and suburb stay' + full, !/emergency/i.test(await txt('#profBody')) && (await p.locator('#pf-emergency').count()) === 0 && await p.locator(T('crew-profile-name')).isVisible() && await p.locator(T('crew-profile-email')).isVisible() && /Street address/.test(await txt('#profBody')) && /Suburb, state and postcode/.test(await txt('#profBody')));
  await p.click(T('crew-profile-save')); await p.waitForTimeout(150);
  ok('C16 profile: Save still works' + full, (await txt(T('crew-profile-save'))) === 'Saved');
  await p.goto(U + '?screen=must&must=2'); await p.waitForTimeout(300);
  ok('C16 must reads: Got it is an outlined button (white, a grey line, dark words), not a solid one' + full, await p.evaluate(() => { const c = getComputedStyle(document.querySelector('button[data-testid="crew-must-gotit"]')); return c.borderTopWidth === '1px' && c.backgroundColor !== 'rgb(75, 60, 138)' && c.color !== 'rgb(255, 255, 255)'; }));

  ok('no page errors' + full, errs.length === 0); if (errs.length) console.log(errs);
  await p.close();"""),
])
print('patched')
