"""Puts the sample report PDF together. Run after build-sample-pdf.js."""
import os
from pypdf import PdfReader, PdfWriter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
BASE = os.path.join(HERE, 'base', 'sample-report-pages-1-9.pdf')
PDF = os.path.join(HERE, '..', 'assets', 'codestroller-sample-report.pdf')

base = PdfReader(BASE)
overlays = PdfReader(os.path.join(OUT, 'overlays.pdf'))
top3 = PdfReader(os.path.join(OUT, 'top3.pdf'))
part5 = PdfReader(os.path.join(OUT, 'part5.pdf'))
# The base pages still draw the AI agent's old purple circle (#6E4BD8);
# repaint it forest green (#18280E) to match assets/agent-ai.svg.
from pypdf.generic import ContentStream
PURPLE, FOREST = b'.4314 .2941 .8471', b'.0941 .1569 .0549'
def recolor(pg):
    data = pg.get_contents().get_data()
    if PURPLE in data:
        cs = ContentStream(None, w)
        cs.set_data(data.replace(PURPLE, FOREST))
        pg.replace_contents(cs)

w = PdfWriter()
for i, pg in enumerate(base.pages):
    pg = w.add_page(pg)
    recolor(pg)
    pg.merge_page(overlays.pages[i])
    if i == 0:
        for p in top3.pages:
            w.add_page(p)
for p in part5.pages:
    w.add_page(p)
meta = dict(base.metadata or {})
w.add_metadata({k: v for k, v in meta.items() if k in ('/Title', '/Author', '/Producer', '/Creator', '/Subject')})
w.compress_identical_objects()
with open(PDF, 'wb') as f:
    w.write(f)
print('wrote', os.path.normpath(PDF), len(w.pages), 'pages')
