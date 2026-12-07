// Checks for crm-first-page.html — the copy of the app's CRM first page (Clients view).
// Run: NODE_PATH=$(npm root -g) node tools/test_crm_first_page.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'crm-first-page.html');
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0; const info = [];
const ok = (c, name) => { if (c) pass++; else { fail++; console.log('FAIL  ' + name); } };
const T = (id) => `[data-testid="${id}"]`;

async function run(p, w, label) {
  const txt = (sel) => p.locator(sel).first().innerText();
  const rows = () => p.locator('[data-testid^="customer-row-"]:not([data-testid^="customer-row-menu-"])');
  const tabN = async (k) => Number((await p.locator(T(`tab-${k}`) + ' span').last().innerText()).trim());
  const firstRow = async () => (await rows().first().innerText());
  const js = (sel) => p.evaluate((s) => document.querySelector(s).click(), sel);   // a click that does not need the element on screen

  // ── page top
  ok((await txt(T('crm-page-top') + ' h1')) === 'CRM', `${label} title`);
  ok((await txt(T('crm-page-sub'))) === '23 clients · 3 new leads · 2 unread', `${label} counts line`);
  ok((await p.getAttribute(T('crm-settings'), 'title')) === 'Messages setup', `${label} gear`);
  ok((await txt(T('crm-export-btn'))).trim() === 'CSV', `${label} CSV`);
  ok((await txt(T('crm-new-client-btn'))).trim() === 'New client', `${label} New client`);
  ok((await txt(T('crm-badge-clients'))) === '23' && (await txt(T('crm-badge-leads'))) === '5' && (await txt(T('crm-badge-inbox'))) === '2', `${label} switcher counts`);
  ok((await p.locator(T('crm-badge-inbox')).evaluate((e) => getComputedStyle(e).backgroundColor)) === 'rgb(198, 56, 46)', `${label} inbox badge red`);
  // ── tiles
  ok(/CLIENTS\s*23\s*9 added in the last 30 days/i.test(await txt(T('stat-clients'))), `${label} tile clients`);
  ok(/\$47,720\.00\s*5 quotes sent or viewed/.test(await txt(T('stat-quoting'))), `${label} tile open quotes`);
  ok(/\$33,572\.00\s*3 invoices overdue/.test(await txt(T('stat-owes'))), `${label} tile owed`);
  ok(/3\s*1 untouched 2\+ days/.test(await txt(T('stat-leads'))), `${label} tile leads`);
  // ── tabs
  const want = { attention: 8, all: 23, lead: 2, quoting: 6, active: 7, owes: 7, past: 6, archived: 2 };
  for (const [k, n] of Object.entries(want)) ok((await tabN(k)) === n, `${label} tab ${k} = ${n}`);
  // ── table
  ok((await p.locator(T('customers-table') + ' > div').first().innerText()).replace(/\s+/g, ' ').trim().toUpperCase() === 'CLIENT CONTACT LAST TOUCH NEXT ACTION OPEN ITEMS LIFETIME OWED', `${label} table head`);
  ok((await rows().count()) === 15, `${label} 15 rows first`);
  ok((await txt(T('customers-showing'))) === 'Showing 15 of 23', `${label} showing 15 of 23`);
  ok((await txt(T('customers-more'))).trim() === 'Show 8 more', `${label} show 8 more`);
  const r1 = await firstRow();
  ok(/Priya Nair/.test(r1) && /SMS from client/.test(r1) && /25m ago · from client/.test(r1) && /EST-0044 SENT/i.test(r1) && /Unread reply/.test(r1), `${label} first row is the newest touch`);
  ok((await rows().first().evaluate((e) => getComputedStyle(e).borderLeftColor)) === 'rgb(198, 56, 46)', `${label} red edge on a red flag`);
  await p.click(T('customers-more'));
  ok((await rows().count()) === 23 && (await txt(T('customers-showing'))) === 'Showing 23 of 23', `${label} all 23 after Show more`);
  const row = async (id) => (await p.locator(T(`customer-row-${id}`)).innerText()).replace(/\s+/g, ' ');
  ok(/No contact details/.test(await row('c05')), `${label} no contact details`);
  ok(/Overdue invoice reminder .* · automated/.test(await row('c02')) && /\$3,200\.00/.test(await row('c02')) && /1 invoice overdue · \$3,200/.test(await row('c02')), `${label} Marcus Bell row`);
  ok(/Chase the owner's approval 2d late/.test(await row('c10')) && /Follow-up late/.test(await row('c10')), `${label} late follow-up`);
  ok(/Follow up EST-0041 today/.test(await row('c01')) && /EST-0041 quiet 4 days/.test(await row('c01')) && /Follow-up due today/.test(await row('c01')), `${label} follow-up today + quiet quote`);
  ok(/Job done, not invoiced · O'Connor — Fence and deck/.test(await row('c11')), `${label} job done not invoiced`);
  ok(/Paid \$9,200 3d ago · from client/.test(await row('c04')) && /JOB ON HOLD/i.test(await row('c04')) && /INV-0055 PARTIAL/i.test(await row('c04')) && /\$46,300\.00 \$9,200\.00/.test(await row('c04')), `${label} Greenway row`);
  ok(/—/.test(await row('c16')), `${label} a client never touched shows a dash`);
  // ── each tab lists what its count says
  for (const k of ['attention', 'lead', 'quoting', 'active', 'owes', 'past', 'archived', 'all']) { await p.click(T(`tab-${k}`)); ok((await rows().count()) === Math.min(15, want[k]), `${label} tab ${k} rows`); }
  await p.click(T('tab-past')); ok(/Ben Walsh/.test(await p.locator(T('customers-table')).innerText()), `${label} accepted-not-started sits under Past clients (as the app's rule has it)`);
  await p.click(T('tab-archived')); ok(/Also in the Archive\./.test(await txt(T('clients-archived-footer'))), `${label} archived footer`);
  await p.click(T('tab-all'));
  // ── tiles filter
  await p.click(T('stat-quoting')); ok((await rows().count()) === 6, `${label} Open quotes tile → Quoting`);
  await p.click(T('stat-owes')); ok((await rows().count()) === 7, `${label} Owed tile → Owes money`);
  await p.click(T('stat-clients')); ok((await rows().count()) === 15, `${label} Clients tile → All`);
  // ── sort
  const sortTo = async (v) => { await p.selectOption(T('customers-sort'), v); return firstRow(); };
  ok(/Amelia Wright/.test(await sortTo('name')), `${label} sort name`);
  ok(/Dana Whitlock/.test(await sortTo('owed')), `${label} sort owed`);
  ok(/Lucas Brown/.test(await sortTo('lifetime')), `${label} sort lifetime`);
  ok(/Julia Reyes/.test(await sortTo('next')), `${label} sort next action`);
  await sortTo('touch');
  // ── search
  await p.click('#search'); await p.keyboard.type('omar', { delay: 20 });
  ok((await p.evaluate(() => document.activeElement.id)) === 'search', `${label} the search box keeps the cursor while typing`);
  ok((await rows().count()) === 1 && /via Omar Haddad/.test(await firstRow()) && (await tabN('all')) === 1, `${label} search finds a client by a contact`);
  ok(await p.locator('#search-clear').isVisible(), `${label} clear button shows`);
  await p.click('#search-clear'); ok((await rows().count()) === 15 && (await p.inputValue('#search')) === '', `${label} clear`);
  await p.fill('#search', 'EST-0045'); ok((await rows().count()) === 1 && /Nick Papas/.test(await firstRow()), `${label} search by quote number`);
  await p.fill('#search', 'zzzz'); ok(/No clients here\s*Try a different search/.test(await txt(T('customers-empty'))), `${label} empty search`);
  await p.fill('#search', '');
  // ── row menu
  await p.click(T('customer-row-menu-c03'));
  ok((await p.locator(T('row-menu')).innerText()).replace(/\s+/g, ' ').trim() === 'Open client Quick view' && (await p.locator(T('customer-drawer')).count()) === 0, `${label} row menu, no drawer`);
  await p.locator(T('row-menu') + ' button').nth(0).click(); ok(/client page/.test(await txt(T('pmsg'))) && (await p.locator(T('row-menu')).count()) === 0, `${label} Open client → note in the bar`);
  await p.click(T('customer-row-menu-c03')); await p.locator(T('row-menu') + ' button').nth(1).click(); ok((await p.locator(T('customer-drawer')).count()) === 1, `${label} Quick view opens the panel`);
  await p.click(T('drawer-close')); ok((await p.locator(T('customer-drawer')).count()) === 0, `${label} panel closes`);
  // ── quick-view panel
  await p.click(T('customer-row-c04'));
  const d = (await p.locator(T('customer-drawer')).innerText()).replace(/\s+/g, ' ');
  ok(/Dana Whitlock STRATA Greenway Strata · Chatswood · client since \d+ \w+ \d{4}/i.test(d), `${label} panel header`);
  ok(/Call SMS Email New quote/.test(d) && /LIFETIME \$46,300\.00 OWED \$9,200\.00 OPEN QUOTES —/i.test(d), `${label} panel actions + figures`);
  ok(/Mobile 0491 570 157 Email dana@greenwaystrata\.example\.com Address 2 Help Street, Chatswood NSW 2067 Company Greenway Strata/.test(d), `${label} panel contact`);
  ok(/OTHER CONTACTS · 2/i.test(d) && /Leo Hartman ACCOUNTS/i.test(d) && /GETS INVOICES/i.test(d) && /Rosa Ibarra SITE CONTACT/i.test(d), `${label} panel other contacts`);
  ok((await p.locator('[data-testid^="drawer-record-"]').count()) === 6 && /EST-0036 ACCEPTED \$18,400\.00/i.test(d) && /Greenway — Block C stairwells ON HOLD/i.test(d), `${label} panel records`);
  ok(/FILES · 2/i.test(d) && /Block C floor plan\.pdf From the quote EST-0036 1\.8 MB · Sam Hill ·/.test(d) && /ON THE CLIENT/i.test(d) && /Stored in Paint Trade HQ cloud\./.test(d), `${label} panel files`);
  ok((await p.locator(T('drawer-activity') + ' > div').count()) === 6 && /3d ago Paid \$9,200\.00 on INV-0055/.test(d), `${label} panel latest activity (5 rows)`);
  const box = await p.locator(T('customer-drawer')).boundingBox(), vw = await p.evaluate(() => innerWidth), vh = await p.evaluate(() => innerHeight);
  ok(Math.abs(box.x + box.width - vw) < 1 && Math.abs(box.width - Math.min(460, vw - (await p.locator(T('admin-sidebar')).boundingBox()).width)) < 1, `${label} the panel is on the right, 460 wide`);
  ok(await p.evaluate(() => !!document.elementFromPoint(100, 300).closest('[data-testid="admin-sidebar"]')), `${label} the sidebar stays uncovered, as in the app`);
  ok(await p.evaluate(() => !!document.elementFromPoint(200, 12).closest('.pbar')), `${label} the black bar stays on top`);
  // the panel's ⋯ menu — measured, not judged
  await p.click(T('drawer-menu'));
  const mb = await p.locator(T('drawer-menu-list')).boundingBox();
  info.push(`${label}: the panel's ⋯ menu is ${Math.round(mb.height)} px tall and starts ${Math.round(vh - mb.y)} px above the bottom of the window — ${Math.round(mb.y + mb.height - vh)} px of it is below the window; its left edge is at ${Math.round(mb.x)} px, the panel's at ${Math.round(box.x)} px`);
  ok((await p.locator(T('drawer-menu-list')).innerText()).replace(/\s+/g, ' ').trim() === 'Edit details Merge duplicates… Archive', `${label} panel menu items`);
  await js(T('drawer-edit'));
  ok((await txt(T('customer-form'))).startsWith('Edit client') && (await p.inputValue(T('customer-name-input'))) === 'Dana Whitlock' && (await p.inputValue(T('customer-company-input'))) === 'Greenway Strata' && (await p.inputValue(T('f-contact-name-0'))) === 'Leo Hartman', `${label} Edit client, filled in`);
  await p.fill(T('customer-phone-input'), '0491 570 999'); await p.click(T('customer-save-btn'));
  ok((await txt(T('toast'))) === 'Details saved' && /0491 570 999/.test(await p.locator(T('customer-drawer')).innerText()), `${label} Details saved`);
  await p.click(T('drawer-close'));
  // ── a client with nothing
  await p.click(T('customer-row-c05'));
  const e = (await p.locator(T('customer-drawer')).innerText()).replace(/\s+/g, ' ');
  ok(/No contact details/.test(e) && /No way to reach them — Add a mobile or email/.test(e) && /Just Tom so far\. Add the people who also need quotes or invoices — a partner, the accounts desk, a property manager, a builder\./.test(e), `${label} empty contact`);
  ok(/No quotes, invoices or jobs yet\./.test(e) && /No files yet\. Approvals, plans and by-laws for this client live here; files on a quote or job show under that job\./.test(e) && /No activity yet\./.test(e), `${label} empty records, files, activity`);
  // add a contact
  await p.click(T('contact-add')); await p.click(T('cm-save')); ok((await txt(T('cm-error'))) === 'Every contact needs a name', `${label} contact needs a name`);
  await p.fill(T('cm-name'), 'Maria Costa'); await p.check(T('cm-quotes')); await p.click(T('cm-save')); ok((await txt(T('cm-error'))) === 'To receive quotes or invoices they need an email address', `${label} contact needs an email to get quotes`);
  await p.fill(T('cm-email'), 'maria@example.com'); await p.click(T('cm-save'));
  ok((await txt(T('toast'))) === 'Contact added' && /OTHER CONTACTS · 1/i.test(await p.locator(T('customer-drawer')).innerText()) && /GETS QUOTES/i.test(await p.locator(T('customer-drawer')).innerText()), `${label} Contact added`);
  // merge
  await p.click(T('drawer-menu')); await js(T('drawer-merge'));
  const m = (await p.locator(T('merge-modal')).innerText()).replace(/\s+/g, ' ');
  ok(/Merge duplicates Everything moves onto Tom Becker; the duplicate is deleted\./.test(m) && /Thomas Becker 0491 570 159 · tom\.becker@example\.com · Glebe POSSIBLE/i.test(m) && (await p.locator(T('merge-confirm')).isDisabled()), `${label} merge dialog`);
  await p.fill('#merge-search', 'sarah'); ok(/Sarah Thorne/.test(await p.locator(T('merge-modal')).innerText()), `${label} merge search`);
  await p.fill('#merge-search', ''); await p.click(T('merge-pick-c06')); ok(!(await p.locator(T('merge-confirm')).isDisabled()), `${label} merge pick`);
  await p.click(T('merge-confirm'));
  ok((await txt(T('toast'))) === 'Merged · 1 estimates, 1 invoices, 1 projects' && (await tabN('all')) === 22 && (await p.locator(T('customer-row-c06')).count()) === 0, `${label} merged`);
  // archive, restore, delete
  await p.click(T('customers-more')); await p.click(T('customer-row-c22')); await p.click(T('drawer-menu')); await js(T('drawer-archive'));
  ok((await txt(T('toast'))) === 'Isla Morgan archived' && (await tabN('archived')) === 3 && (await tabN('all')) === 21 && (await txt(T('crm-page-sub'))).startsWith('21 clients'), `${label} archive`);
  await p.click(T('tab-archived')); await p.click(T('customer-row-c25'));
  ok(/Has quotes, invoices or jobs — can be restored but not deleted\./.test(await txt(T('drawer-archived-banner'))) && (await p.locator(T('drawer-delete')).isDisabled()), `${label} archived with records cannot be deleted`);
  await p.click(T('drawer-restore')); ok((await txt(T('toast'))) === 'Wendy Clarke restored' && (await tabN('archived')) === 2, `${label} restore`);
  await p.click(T('customer-row-c24'));
  ok(/No records — can be deleted forever\./.test(await txt(T('drawer-archived-banner'))) && !(await p.locator(T('drawer-delete')).isDisabled()), `${label} archived with no records can be deleted`);
  await p.click(T('drawer-delete')); ok(/Delete Paul Novak forever\? This can't be undone\./.test(await txt(T('browser-confirm'))), `${label} the browser's question`);
  await p.click(T('browser-confirm-ok')); ok((await txt(T('toast'))) === 'Client deleted' && (await tabN('archived')) === 1, `${label} deleted`);
  await p.click(T('tab-all'));
  // ── New client
  await p.click(T('crm-new-client-btn'));
  const f = (await p.locator(T('customer-form')).innerText()).replace(/\s+/g, ' ');
  ok(/^New client Basics first — you can add more later/.test(f) && /FULL NAME MOBILE EMAIL ADDRESS RELATIONSHIP Owner Tenant Agent \/ PM Builder Strata Business SOURCE Manual Facebook \/ Instagram Website Phone Google Referral Repeat PREFERRED CONTACT/i.test(f) && /Contacts · who else gets quotes and invoices/.test(f) && /This client is the main contact — the mobile and email above\. Always on the To list\./.test(f) && /More details Cancel Create client$/.test(f), `${label} New client form`);
  ok((await p.getAttribute(T('customer-address-input'), 'placeholder')) === 'Start typing the street address' && (await p.getAttribute(T('customer-name-input'), 'placeholder')) === 'e.g. Sarah Thorne', `${label} form placeholders`);
  await p.click(T('customer-save-btn')); ok((await txt(T('toast'))) === 'Name is required', `${label} name is required`);
  await p.fill(T('customer-name-input'), 'Sarah Thorne'); await p.waitForTimeout(500);
  ok(/Looks like a duplicate\s*Sarah Thorne · 0491 570 006 · sarah\.thorne@example\.com matches by name — open them instead/.test(await txt(T('customer-dupe-warning'))), `${label} duplicate warning`);
  await p.fill(T('customer-name-input'), 'Nora Field'); await p.waitForTimeout(500); ok((await p.locator(T('customer-dupe-warning')).count()) === 0, `${label} warning clears`);
  await p.click(T('customer-kind-builder')); await p.click(T('customer-more-details'));
  ok((await p.inputValue(T('customer-name-input'))) === 'Nora Field' && (await p.locator(T('customer-tags-input')).count()) === 1, `${label} typed values survive a click in the form`);
  await p.fill(T('customer-phone-input'), '0491 570 444'); await p.fill(T('customer-tags-input'), 'heritage'); await p.click(T('f-contact-add')); ok((await p.locator(T('f-contact-row-0')).count()) === 1, `${label} contact row in the form`);
  await p.click(T('customer-save-btn'));
  ok((await txt(T('toast'))) === 'Nora Field added' && /Nora Field BUILDER/i.test((await p.locator(T('customer-drawer')).innerText()).replace(/\s+/g, ' ')) && (await tabN('all')) === 23 && /Nora Field/.test(await firstRow()), `${label} created, panel opens, top of the list`);
  await p.click(T('drawer-close'));
  // ── the other two views are placeholders; CSV belongs to Clients only
  await p.click(T('crm-view-leads-btn')); ok((await p.locator(T('crm-export-btn')).count()) === 0 && /Leads view is not drawn here yet/.test(await txt(T('view-notyet'))), `${label} Leads placeholder, no CSV`);
  await p.click(T('crm-view-clients-btn')); ok((await p.locator(T('crm-export-btn')).count()) === 1 && (await rows().count()) === 15, `${label} back to Clients`);
  await p.click(T('stat-leads')); ok(/Leads view/.test(await txt(T('view-notyet'))), `${label} New leads tile goes to Leads`); await p.click(T('crm-view-clients-btn'));
  // ── sidebar
  ok((await p.locator(T('sidebar-nav-crm')).evaluate((e) => getComputedStyle(e).backgroundColor)) === 'rgb(241, 238, 250)' && (await p.locator(T('admin-sidebar')).boundingBox()).width === 260, `${label} sidebar, CRM lit`);
  await p.click(T('sidebar-toggle')); ok((await p.locator(T('admin-sidebar')).boundingBox()).width === 64, `${label} sidebar folds`);
  await p.click(T('sidebar-brand')); ok((await p.locator(T('admin-sidebar')).boundingBox()).width === 260, `${label} sidebar opens again`);
  // ── nothing scrolls sideways at page level; what the table itself does is measured
  ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth && document.scrollingElement.scrollHeight <= innerHeight), `${label} the window itself does not scroll`);
  const cut = await p.evaluate(() => { const card = document.querySelector('[data-testid="customers-table"]'), r = document.querySelector('[data-testid^="customer-row-menu-"]').getBoundingClientRect(), c = card.getBoundingClientRect(); return Math.round(r.right - (c.right - 1)); });
  info.push(`${label}: with the sidebar open the table's last column (the ⋯ button) ${cut > 0 ? `runs ${cut} px past the card's right edge and is cut off there` : 'fits inside the card'}`);
}

(async () => {
  const src = fs.readFileSync(FILE, 'utf8');
  ok(!/history\.(replaceState|pushState)|localStorage|sessionStorage|beforeunload|window\.confirm|[^.\w]confirm\(|alert\(/.test(src.replace(/\/\/[^\n]*/g, '')), 'source: nothing the locked-down viewer blocks');
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }).catch(() => chromium.launch());
  for (const [w, h] of [[1440, 900], [1024, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + FILE); await p.waitForTimeout(600);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `crm1-${w}.png`) });
    await run(p, w, String(w));
    ok(errs.length === 0, `${w} no errors ${errs.join(' | ')}`);
    await p.close();
  }
  // the app's locked-down viewer: an iframe with sandbox="allow-scripts", the file handed over as srcdoc
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = [];
    p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    // the host page is served from a named address: a sandboxed srcdoc frame inside a blank page crashes this browser build
    await p.route('http://viewer.test/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body style="margin:0"><iframe id="v" sandbox="allow-scripts" style="border:0;width:100vw;height:100vh"></iframe></body></html>' }));
    await p.goto('http://viewer.test/');
    await p.evaluate((html) => { document.getElementById('v').srcdoc = html; }, src); await p.waitForTimeout(900);
    const fr = p.frameLocator('#v');
    ok((await fr.locator('[data-testid^="customer-row-"]:not([data-testid^="customer-row-menu-"])').count()) === 15, 'viewer: the list draws');
    await fr.locator(T('tab-owes')).click(); ok((await fr.locator('[data-testid^="customer-row-"]:not([data-testid^="customer-row-menu-"])').count()) === 7, 'viewer: tabs work');
    await fr.locator(T('tab-all')).click(); await fr.locator('#search').fill('greenway'); ok((await fr.locator('[data-testid^="customer-row-"]:not([data-testid^="customer-row-menu-"])').count()) === 1, 'viewer: search works');
    await fr.locator('#search').fill(''); await fr.locator(T('customer-row-c04')).click(); ok((await fr.locator(T('customer-drawer')).count()) === 1, 'viewer: the panel opens');
    ok(await fr.locator('.pbar').evaluate((e) => { const r = e.getBoundingClientRect(); return !!document.elementFromPoint(r.left + 40, r.top + r.height / 2).closest('.pbar'); }), 'viewer: the black bar stays clickable over the panel');
    await fr.locator(T('drawer-close')).click(); await fr.locator(T('tab-archived')).click(); await fr.locator(T('customer-row-c24')).click(); await fr.locator(T('drawer-delete')).click();
    ok((await fr.locator(T('browser-confirm')).count()) === 1, 'viewer: the delete question shows without the browser box'); await fr.locator(T('browser-confirm-ok')).click();
    ok((await fr.locator(T('toast')).innerText()) === 'Client deleted', 'viewer: delete works');
    await fr.locator(T('crm-new-client-btn')).click(); await fr.locator(T('customer-name-input')).fill('Viewer Test'); await fr.locator(T('customer-save-btn')).click();
    ok((await fr.locator(T('toast')).innerText()) === 'Viewer Test added', 'viewer: New client works');
    ok(errs.length === 0, `viewer no errors ${errs.join(' | ')}`);
    await p.close();
  }
  await b.close();
  info.forEach((l) => console.log('NOTE  ' + l));
  console.log(`\n${pass} of ${pass + fail} checks passed`);
  process.exit(fail ? 1 : 0);
})();
