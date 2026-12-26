"""Cuts the decorative art out of the mockup and turns it into real pixel sprites.
Run from the project root:  python tools/make_art.py   (needs opencv, numpy, pillow)
1 sprite pixel = CELL mockup pixels. CSS scales sprites up by --px with image-rendering: pixelated."""
import cv2, numpy as np, json, os
from PIL import Image
from grade import grade
SRC = "Magical Witchy Portfolio Showcase.png"; OUT = "public/assets/art"
im = np.array(Image.open(SRC).convert("RGB"))
os.makedirs(OUT, exist_ok=True)
sizes = {}
B4 = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32

def quant(rgb, a, n):
    """Palette-reduce only the visible pixels."""
    px = rgb[a]
    if not len(px): return rgb
    pal = Image.fromarray(px[None].astype("uint8")).quantize(n, method=Image.Quantize.MEDIANCUT, dither=0)
    out = rgb.copy(); out[a] = np.array(pal.convert("RGB"))[0]
    return out

def down(rgb, cell):
    h, w = rgb.shape[:2]
    s = cv2.resize(rgb, (round(w/cell), round(h/cell)), interpolation=cv2.INTER_AREA).astype(float)
    s = s + .55*(s-cv2.GaussianBlur(s, (0,0), 1.1))      # crisp the clusters
    return np.clip(s, 0, 255).astype("uint8")

def save(name, rgb, a, n=24):
    ys, xs = np.where(a); y0,y1,x0,x1 = ys.min(),ys.max()+1,xs.min(),xs.max()+1
    rgb, a = rgb[y0:y1,x0:x1], a[y0:y1,x0:x1]
    rgb = quant(grade(rgb), a, n)
    Image.fromarray(np.dstack([rgb, a*255]).astype("uint8")).save(f"{OUT}/{name}.webp", lossless=True, quality=100, method=6)
    sizes[name] = [int(a.shape[1]), int(a.shape[0])]

def cut(name, box, thr=30, cell=2, n=24, grab=False, poly=None, holes=False, minarea=14, erase=(), force=None):
    x0,y0,x1,y1 = box; c = im[y0:y1, x0:x1].copy(); h,w = c.shape[:2]
    if poly is not None:
        m = np.zeros((h,w),"uint8"); cv2.fillPoly(m,[np.array(poly)-[x0,y0]],1)
        full = m.astype(bool)
    else: full = np.ones((h,w),bool)
    for ex0,ey0,ex1,ey1 in erase: full[max(0,ey0-y0):max(0,ey1-y0), max(0,ex0-x0):max(0,ex1-x0)] = False
    if thr is None: m = full.astype("uint8")
    else:
        f = c.astype(int)
        # wall colour is a dark blue-violet: score by brightness plus warmth against it
        d = np.maximum(f.max(2)-52, 0) + np.maximum(f[...,0]-f[...,2]+4, 0)*.9 + np.maximum(f[...,1]-f[...,2]+8, 0)*.9
        m = ((d > thr) & full).astype("uint8")
        if grab:
            g = np.where(m>0, 3, 2).astype("uint8"); g[~full] = 0
            g[(d < thr*.35)] = 0; g[d > thr*2.4] = np.where(full[d > thr*2.4],1,0)
            cv2.grabCut(cv2.cvtColor(c,cv2.COLOR_RGB2BGR), g, None, np.zeros((1,65)), np.zeros((1,65)), 4, cv2.GC_INIT_WITH_MASK)
            m = ((g==1)|(g==3)).astype("uint8")
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3,3),"uint8"))
    if force is not None: cv2.fillPoly(m,[np.array(force)-[x0,y0]],1)
    if holes:
        cs,_ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(m, cs, -1, 1, -1)
    cnt, lab, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1,cnt):
        if st[i,4] < minarea: m[lab==i] = 0
    a = cv2.resize(m.astype("float32"), (round(w/cell), round(h/cell)), interpolation=cv2.INTER_AREA) > .5
    save(name, down(c, cell), a, n)

if __name__ == "__main__":
    # --- paint out lettering that is baked into the mockup's pictures
    for (x0,y0,x1,y1) in [(200,930,262,962),(500,930,549,962),(770,905,842,962),(398,1285,434,1335)]:
        r = im[y0:y1,x0:x1]; k = cv2.dilate((r.max(2) > 62).astype("uint8"), np.ones((5,5),"uint8"))
        im[y0:y1,x0:x1] = cv2.inpaint(r.copy(), k, 4, cv2.INPAINT_TELEA)
    # --- hero props
    cut("shelf",   (0,40,84,300), None, n=28)
    cut("lantern", (80,128,133,228), 34, grab=True, holes=True)
    cut("candles", (104,288,160,342), 100, holes=True)
    cut("books",   (198,306,350,347), None, poly=[(212,312),(337,310),(341,329),(347,331),(347,346),(200,346),(200,331),(214,329)])
    cut("mug",     (598,282,664,343), None, poly=[(602,300),(650,298),(662,304),(662,322),(650,328),(662,336),(650,343),(608,343),(600,336),(612,330),(601,318)])
    cut("ball",    (882,256,948,341), None, poly=[(914,259),(932,265),(944,280),(945,297),(937,312),(931,320),(944,327),(940,340),(889,340),(886,327),(898,319),(888,308),(883,291),(887,274),(899,263)])
    cut("gem",     (850,296,889,338), 120, holes=True)
    cut("candle",  (950,226,1003,340), None, poly=[(975,228),(980,238),(981,250),(988,254),(989,286),(1002,288),(1000,296),(985,302),(984,318),(994,337),(960,337),(970,318),(968,302),(953,296),(952,288),(963,286),(963,254),(971,250),(971,238)])
    # --- section decoration
    cut("cloche",  (45,598,196,752), None, poly=[(73,640),(76,622),(86,608),(100,601),(114,600),(130,603),(144,613),(152,628),(154,645),(154,700),(163,709),(180,711),(181,747),(50,747),(50,712),(73,708)], n=32)
    cut("plant",   (925,628,1024,750), 46, holes=True, n=32, force=[(976,674),(1023,674),(1023,747),(973,747),(974,729),(981,710)])
    cut("gems-l",  (0,1360,130,1492), None, poly=[(24,1400),(33,1399),(38,1375),(48,1370),(59,1378),(63,1391),(78,1382),(90,1395),(94,1410),(102,1413),(100,1428),(93,1458),(80,1452),(60,1440),(30,1438)])
    # --- pictures
    for nme,b in {"filmq":(212,838,363,960),"playlist":(514,840,646,960),"chess":(780,840,936,960)}.items():
        t = down(im[b[1]:b[3],b[0]:b[2]],1); save("p-"+nme, t, np.ones(t.shape[:2],bool), 36)
    k = np.zeros(im.shape[:2],'uint8'); k[1356:1460,500:584] = 1; im[1330:1476,470:612] = cv2.inpaint(im[1330:1476,470:612].copy(), k[1330:1476,470:612], 5, cv2.INPAINT_TELEA)  # empty the sill
    # contact window: ordered-dither fade into the wall
    x0,y0,x1,y1 = 396,1217,768,1476; t = down(im[y0:y1,x0:x1],2); h,w = t.shape[:2]
    yy,xx = np.mgrid[:h,:w]; f = np.minimum(np.clip(xx/34,0,1), np.clip((w-1-xx)/26,0,1))*np.clip((h-yy)/14,0,1)
    a = f > B4[yy%4,xx%4]; save("window", t, a, 48)
    print(sizes)
