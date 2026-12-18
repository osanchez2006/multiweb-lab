from pathlib import Path
from pypdf import PdfWriter
from pypdf.annotations import Link
out=Path(__file__).parent / "fixtures"
out.mkdir(exist_ok=True)
writer=PdfWriter()
writer.add_blank_page(width=200,height=300)
writer.add_blank_page(width=400,height=500)
writer.write(out / "independent.pdf")
writer=PdfWriter()
writer.add_blank_page(width=200,height=300)
writer.encrypt("synthetic-test-password", algorithm="RC4-128")
writer.write(out / "encrypted.pdf")
writer=PdfWriter()
writer.add_blank_page(width=200,height=300)
writer.add_annotation(0, Link(rect=(10,10,50,50), url="https://example.test/"))
writer.write(out / "annotated.pdf")
