import sys,json,zipfile,io
from PIL import Image
with zipfile.ZipFile(sys.argv[1]) as z:
    m=json.loads(z.read("manifest.json"))
    assert m["passed"]==4 and m["failed"]==0,m
    assert len(z.namelist())==5
    for o in m["outputs"]:
        data=z.read(o["path"])
        assert len(data)==o["bytes"]
        im=Image.open(io.BytesIO(data))
        assert im.size==(o["width"],o["height"])
        assert im.format=="PNG"
        if o["source"]==1 and o["profile"]=="pad":
            assert im.getpixel((0,0))[:3]==(255,255,255)
            assert im.getpixel((30,100))[:3]==(255,0,0)
            assert im.getpixel((170,100))[:3]==(0,0,255)
        if o["source"]==2 and o["profile"]=="crop":
            assert im.convert("RGBA").getpixel((0,0))[3]==0
print("Independent Pillow check: 4 PNGs, dimensions, byte counts, padding, colors and alpha OK")
