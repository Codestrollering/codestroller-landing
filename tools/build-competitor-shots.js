// Takes the "Worth borrowing" screenshots in the sample report's Part 3 from
// the fictional competitor pages in demo/. Run: node tools/build-competitor-shots.js
// It prints where to put each outline (the .bmk spans in sample-report.html).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8813, async () => {
  const b = await chromium.launch();
  // [page, file, marked elements, viewport width, crop {x,y,width,height}] (crops are 8:3)
  const jobs = [
    ['/demo/bloom-street/', 'compare-bloom-street.jpg', '#mark, header .addr', 800, { x: 0, y: 0, width: 800, height: 300 }],
    ['/demo/petal-and-post/', 'compare-petal-post.jpg', '#mark', 800, { x: 0, y: 0, width: 800, height: 300 }],
    ['/demo/stem-room/weddings.html', 'compare-stem-room.jpg', '.row .pk:nth-child(2) .from, .row .book', 1280, { x: 320, y: 100, width: 936, height: 351 }]];
  for (const [u, out, sel, vw, c] of jobs) {
    const p = await b.newPage({ viewport: { width: vw, height: 700 }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:8813' + u);
    const rects = await p.$$eval(sel, els => els.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    await p.screenshot({ path: `${ROOT}/assets/${out}`, type: 'jpeg', quality: 78, clip: c });
    console.log(out, rects.map(([x, y, w, h]) => `left:${(100*(x-c.x-4)/c.width).toFixed(1)}%;top:${(100*(y-c.y-4)/c.height).toFixed(1)}%;width:${(100*(w+8)/c.width).toFixed(1)}%;height:${(100*(h+8)/c.height).toFixed(1)}%`).join(' | '));
    await p.close();
  }
  await b.close(); srv.close(); });
