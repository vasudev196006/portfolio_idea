"""Blood-moon colour grade: violets and pinks become oxblood and ember, foliage turns to dead leaves."""
import cv2, numpy as np
def grade(rgb):
    a = np.asarray(rgb, "float32")/255; shp = a.shape; hsv = cv2.cvtColor(a.reshape(1,-1,3), cv2.COLOR_RGB2HSV); h,s,v = hsv[...,0],hsv[...,1],hsv[...,2]
    cool = h >= 195; leaf = (h >= 38) & (h < 195)
    H = np.interp(h, [195,250,300,330,360], [350,354,360,364,372]) + np.clip((v-.7)*60, 0, 16)
    S = np.where(v > .75, np.clip(s*2.1, .42, .88), np.clip(s*1.15, 0, .82))
    nh = np.where(cool, H % 360, np.where(leaf, np.clip(h*.45, 8, 34), h)); ns = np.where(cool, S, np.where(leaf, s*.9, np.clip(s*1.12, 0, 1)))
    nv = np.where(cool, v*np.interp(v, [0,.4,1], [.72,.8,.94]), np.where(leaf, v*.72, v))
    out = cv2.cvtColor(np.stack([nh,ns,nv],-1).astype("float32"), cv2.COLOR_HSV2RGB).reshape(shp)
    return np.clip(out*255, 0, 255).astype("uint8")
