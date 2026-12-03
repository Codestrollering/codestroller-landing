"""Merges the Part 5 pages into the sample report PDF. Run after build-sample-pdf.js."""
import os
from pypdf import PdfReader, PdfWriter

ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(os.path.dirname(__file__), 'out')
PDF = os.path.join(ROOT, 'assets', 'codestroller-sample-report.pdf')
BASE_PAGES = 9

base = PdfReader(PDF)
footers = PdfReader(os.path.join(OUT, 'footers.pdf'))
part5 = PdfReader(os.path.join(OUT, 'part5.pdf'))
w = PdfWriter()
for i in range(BASE_PAGES):
    pg = base.pages[i]
    pg.merge_page(footers.pages[i])
    w.add_page(pg)
for pg in part5.pages:
    w.add_page(pg)
meta = dict(base.metadata or {})
w.add_metadata({k: v for k, v in meta.items() if k in ('/Title', '/Author', '/Producer', '/Creator', '/Subject')})
w.compress_identical_objects()
with open(PDF, 'wb') as f:
    w.write(f)
print('wrote', PDF, len(w.pages), 'pages')
