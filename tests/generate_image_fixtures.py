from pathlib import Path
from PIL import Image, ImageDraw
import random
out=Path(__file__).parent/"fixtures"
out.mkdir(exist_ok=True)
im=Image.new("RGB",(400,200),"#ff0000")
ImageDraw.Draw(im).rectangle((200,0,399,199),fill="#0000ff")
im.save(out/"wide.png")
im.save(out/"wide.jpg",quality=95)
alpha=Image.new("RGBA",(100,100),(0,0,0,0))
ImageDraw.Draw(alpha).rectangle((25,25,74,74),fill=(0,255,0,255))
alpha.save(out/"alpha.png")
alpha.save(out/"animated.png",save_all=True,append_images=[Image.new("RGBA",(100,100),(0,0,255,255))],duration=100,loop=0)
r=random.Random(23)
Image.frombytes("RGB",(256,256),r.randbytes(256*256*3)).save(out/"noise.png")

exif=Image.Exif()
exif[274]=6
im.save(out/"oriented.jpg",quality=95,exif=exif)
