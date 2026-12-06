import sys
from PIL import Image
import zxingcpp
expected=sys.argv[2]
codes=zxingcpp.read_barcodes(Image.open(sys.argv[1]))
assert any(b.text==expected or (len(expected)==12 and b.text=="0"+expected) for b in codes),[(b.format,b.text) for b in codes]
print("Independent ZXing decode OK",expected)
