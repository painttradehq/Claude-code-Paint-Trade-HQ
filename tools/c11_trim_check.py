import base64, io, sys
sys.path.insert(0, sys.argv[1])
from trim_sig import _trim_sig
from PIL import Image, ImageDraw
def png(size, pts=None, bg=(0,0,0,0), width=5, mode="RGBA"):
    im = Image.new(mode, size, bg); d = ImageDraw.Draw(im)
    if pts: d.line(pts, fill=(30,28,26,255) if mode=="RGBA" else (30,28,26), width=width, joint="curve")
    b = io.BytesIO(); im.save(b, "PNG"); return base64.b64encode(b.getvalue()).decode()
def size(b64): return Image.open(io.BytesIO(base64.b64decode(b64))).size
small = [(250,160),(275,110),(295,170),(315,120),(340,165),(370,140),(400,160),(440,150)]   # about a quarter of the pad
wide  = [(60,200),(110,90),(150,210),(190,110),(240,200),(300,150),(360,190),(430,120),(500,200),(640,170)]
cases = {
 "small on a clear pad": png((716,300), small),
 "wide on a clear pad":  png((716,300), wide),
 "small on a WHITE pad (native)": png((1080,450), [(x*1.5,y*1.5) for x,y in small], bg=(255,255,255), mode="RGB"),
 "a dot": png((716,300), [(300,150),(303,151)]),
 "ink in the corner": png((716,300), [(690,280),(712,296)]),
 "blank": png((716,300)),
}
for k, v in cases.items():
    t = _trim_sig(v); print(f"{k:32s} {size(v)} -> {size(t)}  unchanged={t == v}")
big = png((2100,2000), [(10,10),(60,40)])
print("over 4,000,000 px", size(big), "unchanged =", _trim_sig(big) == big)
print("not base64 / not a picture unchanged =", _trim_sig("@@@") == "@@@", _trim_sig(base64.b64encode(b"hello").decode()) == base64.b64encode(b"hello").decode())
open(sys.argv[1] + "/sig_small.b64", "w").write(cases["small on a clear pad"])
