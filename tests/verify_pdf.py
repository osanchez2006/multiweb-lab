import sys
from pypdf import PdfReader
d=PdfReader(sys.argv[1])
assert len(d.pages)==3
assert [float(p.mediabox.width) for p in d.pages]==[250,400,250]
assert [p.rotation for p in d.pages]==[180,0,90]
for page, expected in zip(d.pages,["FIRST SOURCE PAGE TWO","SECOND SOURCE PAGE ONE","FIRST SOURCE PAGE TWO"]):
    assert expected in page.extract_text(),page.extract_text()
print("Independent pypdf validation: 3 pages, order, dimensions, rotations and text OK")
