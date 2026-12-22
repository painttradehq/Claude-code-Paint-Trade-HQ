// Prints each rendered HTML (dir given as argv[2]) to an A4 PDF with Chromium, as the app's PDF would come out.
const { chromium } = require('playwright');
(async () => {
  const dir = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage();
  for (const n of process.argv.slice(3)) {
    await p.goto('file://' + dir + '/' + n + '.html'); await p.waitForTimeout(200);
    await p.pdf({ path: dir + '/' + n + '.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  }
  await b.close();
})();
