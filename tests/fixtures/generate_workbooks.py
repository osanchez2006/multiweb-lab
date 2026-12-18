"""Generate synthetic XLSX files using two independent spreadsheet-writing libraries."""
from pathlib import Path
from openpyxl import Workbook
import xlsxwriter
from datetime import datetime

out=Path(__file__).parent / "generated"
out.mkdir(exist_ok=True)
rows=[["id","qty","note"],["001",2,"  padded  "],["002",4,"=literal"]]
a=Workbook()
s=a.active
s.title="Original"
for row in rows:
    s.append(row)
s["C3"].data_type="s"
s=a.create_sheet("Updated")
for row in [["id","qty","note"],["001",3,"  padded  "],["003",1,"new"]]:
    s.append(row)
a.save(out / "openpyxl-values.xlsx")
with xlsxwriter.Workbook(str(out / "xlsxwriter-values.xlsx"), {"strings_to_formulas":False,"strings_to_urls":False}) as b:
    s=b.add_worksheet("Original")
    for i,row in enumerate(rows):
        s.write_row(i,0,row)
    s=b.add_worksheet("Updated")
    for i,row in enumerate([["id","qty","note"],["001",3,"  padded  "],["003",1,"new"]]):
        s.write_row(i,0,row)
with xlsxwriter.Workbook(str(out / "xlsxwriter-large.xlsx")) as b:
    s=b.add_worksheet("Inventory")
    s.write_row(0,0,["id","qty","note"])
    for i in range(1,10001):
        s.write_row(i,0,[f"{i:06}",i%12,"sample"])
a=Workbook()
s=a.active
s.append(["id","date","flag"])
s.append(["001",datetime(2024,2,29),True])
a.save(out / "openpyxl-types.xlsx")
