// Adds "Part 5 · Dev handoff" to the sample report PDF.
//
//   node tools/build-sample-pdf.js          (needs playwright; CHROMIUM_PATH optional)
//   python3 tools/merge-sample-pdf.py       (needs pypdf)
//
// Pages 1–9 of assets/codestroller-sample-report.pdf were made elsewhere and
// are kept as they are. This renders the Part 5 pages from
// tools/handoff-pages.html and assets/larkspur-and-fern-dev-handoff.md, plus a
// small overlay per old page that updates its "PAGE n OF 9" footer to the new
// total. The merge script puts them together.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE_PAGES = 9;
const OUT = path.join(__dirname, 'out');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const prompt = fs.readFileSync(path.join(ROOT, 'assets/larkspur-and-fern-dev-handoff.md'), 'utf8');
  const mark = fs.readFileSync(path.join(ROOT, 'assets/mark.svg'), 'utf8');
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  await page.addInitScript(({ prompt, mark, first }) => { window.PROMPT = prompt; window.MARK = mark; window.FIRST = first; }, { prompt, mark, first: BASE_PAGES + 1 });
  await page.goto('file://' + path.join(__dirname, 'handoff-pages.html'));
  await page.waitForFunction(() => window.DONE === true);
  const total = await page.evaluate(() => window.TOTAL);
  await page.pdf({ path: path.join(OUT, 'part5.pdf'), width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });

  // Footer overlays for the old pages: a white patch over "PAGE n OF 9" and
  // the new text in the same place, size and spacing. Pages 1, 6 and 7 were
  // already patched once before, with slightly wider spacing 1.5pt higher.
  const overlay = `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: letter; margin: 0; } html, body { margin: 0; background: transparent; }
    .pg { position: relative; width: 816px; height: 1056px; break-after: page; }
    .pg:last-child { break-after: auto; }
    .patch { position: absolute; right: 54px; top: 1006px; width: 94px; height: 17px; background: #fff; }
    .t { position: absolute; right: 56px; top: 1011px; }
    .t.alt { top: 1009px; right: 55.7px; letter-spacing: 1.25px; }
    .t { font-family: "DejaVu Sans Mono", monospace; font-size: 10.5px; letter-spacing: 1.05px; line-height: 1; color: #4C5743; text-transform: uppercase; white-space: nowrap; }
  </style></head><body>${Array.from({ length: BASE_PAGES }, (_, i) => `<div class="pg"><div class="patch"></div><span class="t${[1, 6, 7].includes(i + 1) ? ' alt' : ''}">Page ${i + 1} of ${total}</span></div>`).join('')}</body></html>`;
  await page.setContent(overlay);
  await page.pdf({ path: path.join(OUT, 'footers.pdf'), width: '8.5in', height: '11in', printBackground: true, omitBackground: true, preferCSSPageSize: true });
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'total.txt'), String(total));
  console.log(`Part 5: ${total - BASE_PAGES} page(s); report now ${total} pages`);
})();
