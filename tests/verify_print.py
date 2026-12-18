import sys
from pypdf import PdfReader
pdf=PdfReader(sys.argv[1])
assert len(pdf.pages)==2,len(pdf.pages)
for i,page in enumerate(pdf.pages):
    w,h=float(page.mediabox.width),float(page.mediabox.height)
    assert abs(w-210*72/25.4)<2 and abs(h-297*72/25.4)<2,(w,h)
    expected=15 if i==0 else 5
    assert (page.extract_text() or '').count('TAG-001')==expected,page.extract_text()
print("Print PDF: two A4 sheets, exact dimensions within 2pt, 15 + 5 labels")
