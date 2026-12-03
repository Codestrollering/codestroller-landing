// Builds assets/codestroller-sample-report.pdf from the original pages 1–9
// (tools/base/sample-report-pages-1-9.pdf, made elsewhere, no source here)
// plus the pages added since:
//   page 2       "Fix these three first"  (tools/extra-pages.html, MODE=top3)
//   pages 11–13  "Part 5 · Dev handoff"   (tools/extra-pages.html, MODE=part5,
//                                          from assets/larkspur-and-fern-dev-handoff.md)
// The old pages get small overlays that renumber their footers ("PAGE n OF 13")
// and the cover cards' "Page 3"/"Page 4" references.
//
//   node tools/build-sample-pdf.js        (needs playwright; CHROMIUM_PATH optional)
//   python3 tools/merge-sample-pdf.py     (needs pypdf)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'out');
const BASE_PAGES = 9;
// New number for an original page: everything after the cover moves down one.
const newNum = (old) => (old === 1 ? 1 : old + 1);
const dataUri = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, 'assets', f)).toString('base64')}`;

async function render(page, mode, vars, out) {
  await page.goto('about:blank');
  await page.addInitScript((v) => Object.assign(window, v), { MODE: mode, ...vars });
  await page.goto('file://' + path.join(__dirname, 'extra-pages.html'));
  await page.waitForFunction(() => window.DONE === true);
  await page.pdf({ path: out, width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const prompt = fs.readFileSync(path.join(ROOT, 'assets/larkspur-and-fern-dev-handoff.md'), 'utf8');
  const mark = fs.readFileSync(path.join(ROOT, 'assets/mark.svg'), 'utf8');
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const ctx = await browser.newContext({ viewport: { width: 816, height: 1056 } });

  // Part 5 first: its length sets the total.
  let page = await ctx.newPage();
  const handoffFirst = BASE_PAGES + 2;
  await render(page, 'part5', { PROMPT: prompt, MARK: mark, FIRST: handoffFirst }, path.join(OUT, 'part5.pdf'));
  const total = await page.evaluate(() => window.TOTAL);
  await page.close();

  page = await ctx.newPage();
  await render(page, 'top3', {
    MARK: mark,
    ASSETS: { derek: dataUri('derek.png', 'image/png'), elena: dataUri('elena.png', 'image/png'), agent: dataUri('agent-ai.svg', 'image/svg+xml') },
    PAGES: { derek: newNum(3), elena: newNum(4), agent: newNum(4), measured: newNum(5), wireframes: newNum(8), handoff: handoffFirst, total }
  }, path.join(OUT, 'top3.pdf'));
  await page.close();

  // Overlays for the old pages. Footer: a white patch over "PAGE n OF 9" and
  // the new text in the same place, size and spacing. Pages 1, 6 and 7 were
  // already patched once before, with slightly wider spacing 1.5pt higher.
  // Cover cards: "Page 3"/"Page 4" (pt positions read from the base PDF).
  const cardRefs = [[91.95, 700.02, 3], [228.39, 700.02, 3], [362.64, 699.27, 4], [491.96, 700.02, 4]];
  const pt = (v) => `${(v * 96 / 72).toFixed(2)}px`;
  const overlay = `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: letter; margin: 0; } html, body { margin: 0; background: transparent; }
    .pg { position: relative; width: 816px; height: 1056px; break-after: page; }
    .pg:last-child { break-after: auto; }
    .patch { position: absolute; right: 54px; top: 1006px; width: 94px; height: 17px; background: #fff; }
    .t { position: absolute; right: 56px; top: 1011px; font-family: "DejaVu Sans Mono", monospace; font-size: 10.5px; letter-spacing: 1.05px; line-height: 1; color: #4C5743; text-transform: uppercase; white-space: nowrap; }
    .t.alt { top: 1009px; right: 55.7px; letter-spacing: 1.25px; }
    .card { position: absolute; background: #F4FAED; height: 17px; width: 34px; }
    .ref { position: absolute; font-family: "Inter", sans-serif; color: #4C5743; white-space: nowrap; line-height: 1; }
  </style></head><body>${Array.from({ length: BASE_PAGES }, (_, i) => {
    const n = i + 1;
    const cards = n === 1 ? cardRefs.map(([x, y, p]) => `<div class="card" style="left:${pt(x - 1)};top:${pt(y)}"></div><span class="ref" style="left:${pt(x)};top:${pt(y + 3)}">Page ${newNum(p)}</span>`).join('') : '';
    return `<div class="pg">${cards}<div class="patch"></div><span class="t${[1, 6, 7].includes(n) ? ' alt' : ''}">Page ${newNum(n)} of ${total}</span></div>`;
  }).join('')}<script>
    // Size the card references so "Page" is as wide as in the original (16.77pt).
    document.fonts.ready.then(() => {
      for (const el of document.querySelectorAll('.ref')) {
        el.style.fontSize = '13px';
        const probe = document.createElement('span'); probe.className = 'ref'; probe.style.fontSize = '13px'; probe.textContent = 'Page';
        document.body.appendChild(probe);
        const w = probe.getBoundingClientRect().width; probe.remove();
        el.style.fontSize = (13 * (16.77 * 96 / 72) / w).toFixed(3) + 'px';
      }
      window.DONE = true;
    });
  </script></body></html>`;
  page = await ctx.newPage();
  await page.setContent(overlay);
  await page.waitForFunction(() => window.DONE === true);
  await page.pdf({ path: path.join(OUT, 'overlays.pdf'), width: '8.5in', height: '11in', printBackground: true, omitBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log(`Report: ${total} pages (cover, top three, original 2–9, Part 5 from page ${handoffFirst})`);
})();
