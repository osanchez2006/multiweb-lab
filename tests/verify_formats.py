import sys,json,zipfile,io
from PIL import Image
with zipfile.ZipFile(sys.argv[1]) as z:
    m=json.loads(z.read("manifest.json"))
    assert m["passed"]==2 and m["failed"]==1,m
    assert len(z.namelist())==3
    assert m["sources"][0]["width"]==200 and m["sources"][0]["height"]==400,m["sources"]
    for o in m["outputs"]:
        if o["status"]=="failed":
            assert o["profile"]=="no-upscale" and "upscaling" in o["error"],o
            continue
        data=z.read(o["path"])
        assert len(data)==o["bytes"] and len(data)<=128*1024
        im=Image.open(io.BytesIO(data))
        assert im.size==(100,200)
        assert im.format==("JPEG" if o["profile"]=="jpeg" else "WEBP")
        rgb=im.convert("RGB")
        r,g,b=rgb.getpixel((50,25))
        assert r>200 and b<55,(r,g,b)
        r,g,b=rgb.getpixel((50,175))
        assert b>200 and r<55,(r,g,b)
print("Independent JPEG and WebP check: format, orientation, dimensions, budget and rejected upscale OK")
