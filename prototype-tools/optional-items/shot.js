const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  for (const n of process.argv.slice(2)) {
    await p.goto('file://' + __dirname + '/' + n + '.html');
    await p.addStyleTag({ content: 'html{background:#fff} body{margin:0;padding:16mm 16mm 10mm;width:210mm;box-sizing:border-box}' });
    await p.screenshot({ path: __dirname + '/' + n + '-full.png', fullPage: true });
  }
  await b.close();
})();
