// Renders the illustrative competitor screenshots used in sample-report.html
//   node tools/competitor-shots/render.js
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 640 }, deviceScaleFactor: 1.5 });
  for (const n of ['stem', 'petal', 'bloom']) {
    await p.goto('file://' + path.join(__dirname, n + '.html'), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(__dirname, '..', '..', 'assets', 'compete-' + n + '.jpg'), type: 'jpeg', quality: 82 });
  }
  await b.close();
})();
