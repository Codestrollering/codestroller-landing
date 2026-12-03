// Builds assets/codestroller-sample-report.pdf from the original pages 1–9
// (tools/base/sample-report-pages-1-9.pdf, made elsewhere, no source here)
// plus the pages added since:
//   page 2       "Fix these three first"  (tools/extra-pages.html, MODE=top3)
//   page 11      "Part 5 · Dev handoff"   (tools/extra-pages.html, MODE=part5,
//                                          one page; the prompt itself is the .md download)
// The old pages get small overlays that renumber their footers ("PAGE n OF 13"),
// the cover cards' "Page 3"/"Page 4" references, and swap the old header logo
// for assets/logo.svg.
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
  const mark = fs.readFileSync(path.join(ROOT, 'assets/logo.svg'), 'utf8');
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
    /* Review fixes, 2026-12-03 (pt positions read from the base PDF):
       cover verdict leads with customers; Part 3 drops the "3 fixes" stat;
       Part 4 uses the web report's title. */
    .bgp { position: absolute; background: #17280D; }
    .wp { position: absolute; background: #fff; }
    .vd { position: absolute; font-family: "Inter", sans-serif; font-weight: 300; font-size: 49.33px; line-height: 1; color: #B1EB75; }
    .vl { position: absolute; font-family: "Inter", sans-serif; font-size: 10.53px; line-height: 14px; color: #E7EEDF; letter-spacing: .01em; white-space: nowrap; }
    /* Header logo: white patch over the old mark + wordmark, new lockup on top. */
    .lp { position: absolute; left: 54px; top: 32px; width: 120px; height: 26px; background: #fff; }
    .lg { position: absolute; left: 56px; top: 35px; width: 113px; height: 20px; }
    .lg svg { display: block; width: 113px; height: 20px; }
    .h1fix { position: absolute; font-family: "Inter", sans-serif; font-weight: 500; font-size: 28px; line-height: 1.1; letter-spacing: -0.02em; color: #090F05; white-space: nowrap; }
  </style></head><body>${Array.from({ length: BASE_PAGES }, (_, i) => {
    const n = i + 1;
    const cards = n === 1 ? cardRefs.map(([x, y, p]) => `<div class="card" style="left:${pt(x - 1)};top:${pt(y)}"></div><span class="ref" style="left:${pt(x)};top:${pt(y + 3)}">Page ${newNum(p)}</span>`).join('') : '';
    let fix = '';
    if (n === 1) {
      const counts = [['1', 'of 3 customers got', 'what they came for'], ['1', 'of 3 tasks an AI agent', 'could finish'], ['2', 'serious accessibility', 'problems']];
      const at = [[59, 91.8], [236.4, 261.8], [401.1, 426.4]];
      fix = [[55, 221], [227, 386], [392, 565]].map(([l, r]) => `<div class="bgp" style="left:${pt(l)};top:${pt(478)};width:${pt(r - l)};height:${pt(50)}"></div>`).join('')
        + counts.map(([d, a, b], k) => `<span class="vd" style="left:${pt(at[k][0])};top:${pt(482.5)}">${d}</span><span class="vl" style="left:${pt(at[k][1])};top:${pt(489.75)}">${a}<br>${b}</span>`).join('');
    }
    if (n === 6) fix = `<div class="bgp" style="left:${pt(378)};top:${pt(251)};width:${pt(188)};height:${pt(28)}"></div>`;
    if (n === 8) fix = `<div class="wp" style="left:${pt(40)};top:${pt(84)};width:${pt(520)};height:${pt(28)}"></div><span class="h1fix" style="left:${pt(42)};top:${pt(86)}">Wireframes of a better site</span>`;
    return `<div class="pg"><div class="lp"></div><div class="lg">${mark}</div>${cards}${fix}<div class="patch"></div><span class="t${[1, 6, 7].includes(n) ? ' alt' : ''}">Page ${newNum(n)} of ${total}</span></div>`;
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
