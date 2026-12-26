"""Draws the hero night scene from scratch, pixel by pixel: sky, clouds, castle, window, desk, moon, stars.
Run from the project root:  python tools/make_scene.py"""
import numpy as np
from PIL import Image
OUT="public/assets/art/"; rng=np.random.default_rng(7)
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
hx=lambda s:np.array([int(s[i:i+2],16) for i in (1,3,5)])
def new(w,h): return np.zeros((h,w,4),"uint8")
def put(a,m,c): a[m]=[*hx(c),255]
def save(n,a): Image.fromarray(a).save(OUT+n+".webp",lossless=True,quality=100,method=6)
def ramp(t,cols,dith=.9):
    h,w=t.shape; y,x=np.mgrid[:h,:w]
    i=np.clip(np.floor(np.clip(t,0,.9999)*(len(cols)-1)+B4[y%4,x%4]*dith+(1-dith)/2),0,len(cols)-1).astype(int)
    return np.array([hx(c) for c in cols])[i]

W,H=168,196
y,x=np.mgrid[:H,:W]
# sky
sky=new(W,H); sky[...,:3]=ramp((y/H)**1.05,["#0b0608","#14080b","#200b0f","#320e13","#481317","#64191b","#842220","#a63526","#c9502f","#e87a3e"]); sky[...,3]=255; save("sky",sky)

# clouds: overlapping puffs, lit from the moon side (upper right)
def cloud(a,cx,cy,s,cols):
    hh,ww=a.shape[:2]; yy,xx=np.mgrid[:hh,:ww]; best=np.full((hh,ww),-9.)
    n=9
    for k in range(n):
        u=k/(n-1)*2-1; r=s*(.30+.42*(1-u*u)*rng.uniform(.7,1.15)); px=cx+u*s*1.75; py=cy-r*.55*rng.uniform(.6,1.1)
        d=1-np.hypot(xx-px,(yy-py)*1.12)/r
        lit=np.where(d>0,((xx-px)*.45-(yy-py))/r*.5+.45,-9); best=np.maximum(best,lit)
    best[(yy>cy+s*.12)]=-9
    m=best>-5; i=np.clip((best*len(cols)).astype(int),0,len(cols)-1)
    a[m]=np.c_[np.array([hx(c) for c in cols])[i[m]],np.full(m.sum(),255)]
C1=["#1d0a0e","#2b0e12","#431417","#651d1c","#8f2f24"]; C2=["#360f13","#501618","#74201d","#a23a28","#d4623a"]
a=new(W+60,110)
for cx,cy,s in [(18,52,20),(196,60,24),(110,44,13)]: cloud(a,cx,cy,s,C1)
for cx,cy,s in [(60,84,24),(150,92,28),(224,86,20),(0,98,22)]: cloud(a,cx,cy,s,C2)
save("clouds",a)

# land: far ridge, castle on its hill, village lights, near trees
L=new(W,110); yy,xx=np.mgrid[:110,:W]
rid=lambda b,p:b+sum(A*np.sin(xx[0]*f+q) for A,f,q in p)
put(L,yy>rid(56,[(6,.05,1),(3,.13,2),(1,.4,0)]),"#4a1518"); put(L,yy>rid(66,[(7,.04,3.4),(2,.17,1)]),"#330f13")
hill=rid(76,[(0,0,0)])-23*np.exp(-((xx[0]-122)/36.)**4)+np.round(np.sin(xx[0]*.5))
def rect(x0,y0,w,h,c): L[y0:y0+h,x0:x0+w]=[*hx(c),255]
def tower(cx,top,w,h,roof):
    rect(cx-w//2,top,w,h,"#15080b"); rect(cx-w//2,top,max(1,w//3),h,"#0d0507"); rect(cx+w-w//2-1,top,1,h,"#5a1f1f")
    rect(cx-w//2-1,top,w+2,2,"#2a0f13")
    for i in range(roof):
        r=round((w/2+1.5)*(1-(i/roof))**.85); L[top-1-i,cx-r:cx+r+1]=[*hx("#33121a"),255]; L[top-1-i,cx-r:cx]=[*hx("#12070a"),255]
    L[max(0,top-roof-3):top-roof,cx]=[*hx("#33121a"),255]
tower(104,38,7,22,10); tower(141,40,7,22,10); tower(113,28,8,30,13); tower(132,30,8,28,13); tower(122,24,11,36,19)
rect(98,46,50,26,"#15080b")
for i in range(98,148,4): rect(i,44,2,2,"#15080b")
rect(119,50,7,8,"#0a0406")
for wx,wy in [(121,28),(121,34),(124,34),(118,38),(125,38),(112,34),(114,42),(131,36),(133,44),(103,42),(141,45),(106,51),(111,51),(137,51),(144,51),(121,53),(122,53),(123,53)]: rect(wx,wy,2 if wy<53 else 1,3,"#ffcb86"); rect(wx,wy,1,1,"#fff0c2")
put(L,yy>hill,"#1c090d")
near=rid(88,[(5,.06,5),(2,.21,1)]); put(L,yy>near,"#13070a")
for hxx,hyy in [(20,80),(36,84),(52,83),(8,84),(68,88)]:
    rect(hxx,hyy,10,10,"#0c0507")
    for i in range(6): L[hyy-i,hxx-1+i:hxx+11-i]=[*hx("#2a0e12" if i<5 else "#43161a"),255]
    rect(hxx+3,hyy+4,2,3,"#ffb870"); rect(hxx+7,hyy+4,1,3,"#ffd79a")
for t in range(34):
    tx=int(rng.integers(0,W)); b=int(near[tx])+rng.integers(6,16); hh=int(rng.integers(9,19))
    for i in range(hh): r=int((i%5)*.55+i*.16); L[min(109,b-hh+i),max(0,tx-r):tx+r+1]=[*hx("#080405"),255]
put(L,yy>102,"#080405"); save("castle",L)

# moon and its phases (0 = new, 15 = full)
def moon(N):
    yy,xx=np.mgrid[:N,:N]; R=N/2-.5; dx=(xx-R)/R; dy=(yy-R)/R; r=np.hypot(dx,dy); sh=.86-.32*(r**3)-.16*(dx*-.6+dy*.7)
    for cx,cy,cr,dp in [(-.35,-.3,.27,.26),(-.12,-.05,.2,.2),(.34,-.42,.16,.2),(-.48,.24,.2,.22),(.1,.42,.25,.24),(.5,.14,.13,.18),(-.1,-.66,.12,.16),(.42,.56,.1,.16),(-.22,.68,.1,.14)]:
        d=np.hypot(dx-cx,dy-cy)/cr; sh-=np.where(d<1,dp,0); sh+=np.where((d>=1)&(d<1.28)&(dx-cx+dy-cy>0),.09,0)
    o=new(N,N); o[...,:3]=ramp(sh,["#3d070a","#650e10","#8d1614","#ae2019","#c82f20","#de482d"],.55); o[...,3]=np.where(r<=1.0,255,0); return o,dx,dy
save("moon",moon(46)[0])
N=20; sheet=new(N*16,N); m,dx,dy=moon(N)
for k in range(16):
    p=k/15; edge=np.sqrt(np.clip(1-dy*dy,0,1))*(1-2*p); f=m.copy(); dark=(dx<edge)&(m[...,3]>0); 
    if k==15: dark[:]=False
    f[dark]=[*hx("#1c0b0f"),255]; sheet[:,k*N:(k+1)*N]=f
save("phases",sheet)

# stars: two tiles that twinkle against each other
for n,cnt,sz in [("stars-a",46,160),("stars-b",30,160),("stars-page",34,256)]:
    a=new(sz,sz)
    for i in range(cnt):
        sx,sy=rng.integers(3,sz-3,2); c=["#ffd9b0","#e8a07a","#c8564a"][i%3]; a[sy,sx]=[*hx(c),255 if i%2 else 170]
        if False:
            for d in (1,2):
                for ax,ay in ((d,0),(-d,0),(0,d),(0,-d)): a[sy+ay,sx+ax]=[*hx(c),190 if d==1 else 80]
    save(n,a)

# arched window frame, glass left transparent
FW,FH=184,206; yy,xx=np.mgrid[:FH,:FW]; cx=(FW-1)/2
def arch(half,top): 
    r=half; return ((yy>=top+r)&(abs(xx-cx)<=half))|(np.hypot(xx-cx,yy-(top+r))<=r)
F=new(FW,FH); o=arch(91,1); m1=arch(86,6); inn=arch(80,12)
put(F,o,"#120b0d"); put(F,m1,"#2c191b"); put(F,arch(84,8),"#4b2826"); put(F,arch(82,10),"#150c0e")
F[inn]=0
bars=((abs(xx-cx)<=2)|(abs(yy-74)<=2)|(abs(yy-140)<=2))&inn
put(F,bars,"#150c0e"); put(F,((abs(xx-cx-2.5)<.6)|(yy==72)|(yy==138))&inn,"#56302b")
put(F,(yy>=FH-9),"#2c191b"); put(F,(yy==FH-9),"#7d4a3a"); put(F,(yy>=FH-3),"#120b0d"); save("frame",F)

# desk: a seamless plank tile
D=new(192,64); yy,xx=np.mgrid[:64,:192]; g=np.sin(xx*2*np.pi/192*3+yy*.9)+.6*np.sin(xx*2*np.pi/192*8+yy*2.1)
put(D,yy>=0,"#1c1012"); put(D,yy<11,"#42241f"); put(D,(yy<11)&(g>.55),"#533029"); put(D,(yy<11)&(g<-.9),"#341b1a")
put(D,yy==0,"#a0603f"); put(D,yy==1,"#683a2c"); put(D,(yy>=11)&(yy<14),"#643629"); put(D,yy==14,"#0d0708")
put(D,(yy>16)&(g>.9),"#251517"); put(D,(yy>16)&(g<-1.1),"#150b0d"); put(D,(yy>34),"#130a0c"); put(D,(yy>34)&(g>.9),"#190e10"); put(D,yy==34,"#2a1717")
save("desk",D)

def ascii(name,rows,key):
    a=new(max(map(len,rows)),len(rows))
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in key: a[j,i]=[*hx(key[c]),255]
    if name: save(name,a)
    return a
# the hat that marks your place in the navbar
ascii("hat",[
".........dd.........",
"........dhhd........",
"........dphd........",
".......dpphhd.......",
".......dpphhd.......",
"......dppohhd.......",
"......dpooohhd......",
".....dpppohhhd......",
".....dppppphhhd.....",
"....dpppppphhhd.....",
"....dbbbggbbbbd.....",
"....dbbbggbbbbd.....",
"..dddpppppphhhddd...",
"ddppppppppphhhhhhdd.",
".ddddddddddddddddd.."],{"d":"#0c0607","p":"#3a2226","h":"#61383a","o":"#ff9a3c","b":"#a81e22","g":"#f0b45a"})
# rune circle: rings, a seven-point star and invented glyphs, in one flat colour so CSS can fade it
R=132; a=new(R,R); c=(R-1)/2; yy,xx=np.mgrid[:R,:R]; r=np.hypot(xx-c,yy-c); col="#ff8c3a"
for q in (64.5,51,30): put(a,abs(r-q)<.62,col)
put(a,(abs(r-47.5)<.6)&((np.degrees(np.arctan2(yy-c,xx-c))//4)%2==0),col)
def seg(x0,y0,x1,y1):
    n=int(max(abs(x1-x0),abs(y1-y0)))*2+1
    for t in np.linspace(0,1,n): a[int(round(y0+(y1-y0)*t)),int(round(x0+(x1-x0)*t))]=[*hx(col),255]
P=[(c+46*np.cos(k*2*np.pi/7-np.pi/2),c+46*np.sin(k*2*np.pi/7-np.pi/2)) for k in range(7)]
for k in range(7): seg(*P[k],*P[(k+3)%7])
G=[["#.#","###",".#.",".#."],["##.","#.#","##.","#.."],[".#.","#.#",".#.","###"],["#..","###","..#","..#"],["###",".#.","#.#","#.#"],[".##","#..",".#.","##."],["#.#",".#.","#.#","###"]]
for k in range(21):
    t=k*2*np.pi/21; gx,gy=c+58*np.cos(t),c+58*np.sin(t)
    for j,row in enumerate(G[k%7]):
        for i,ch in enumerate(row):
            if ch=="#": a[int(round(gy-2+j)),int(round(gx-1+i))]=[*hx(col),255]
save("rune",a)

# brand mark: a small sigil ring
a=new(15,15); yy,xx=np.mgrid[:15,:15]; r=np.hypot(xx-7,yy-7)
put(a,abs(r-6.6)<.62,"#ff8a2e"); put(a,abs(xx-7)+abs(yy-7)==5,"#c23a1e"); put(a,(r<1.5),"#ffd08a")
for q in ((7,0),(7,14),(0,7),(14,7)): a[q]=[*hx("#ffd08a"),255]
save("sigil",a)

# ivy: winding stems that hang or climb, lobed leaves on alternate sides, curling tendrils, a few ember flowers
P2=np.pi/2
GREEN=["#10150c","#222d17","#3a4822","#5c662c","#8f8442"]; RUST=["#260e0b","#4e1e12","#7e3719","#ad5c26","#d88c42"]
def ivy(name,w,h,starts,seed,blooms=0):
    g=np.random.default_rng(seed); a=new(w,h); yy,xx=np.mgrid[:h,:w]; leaves=[]; spots=[]
    def dot(x,y,c):
        x,y=int(round(x)),int(round(y))
        if 0<=x<w and 0<=y<h: a[y,x]=[*hx(c),255]
    def leaf(x,y,an,L,pal):
        u,v=xx-x,yy-y; inside=np.zeros((h,w),bool); rib=np.zeros((h,w),bool)
        for off,ln,wd in ((0,1,.36),(1.0,.78,.3),(-1.0,.78,.3),(2.1,.5,.28),(-2.1,.5,.28)):
            c,s_=np.cos(an+off),np.sin(an+off); p,q=u*c+v*s_,-u*s_+v*c; l=L*ln
            inside|=(p>=-.6)&(p<=l)&(np.abs(q)<=L*wd*np.clip(1.15-p/l,0,1)**.7)
            rib|=(p>=0)&(p<l*.72)&(np.abs(q)<.5)
        pad=np.pad(inside,1); edge=inside&~(pad[2:,1:-1]&pad[1:-1,2:]) # lower and right rim in shade
        t=(-u*.5-v)/L
        put(a,inside,pal[2]); put(a,inside&(t>.25),pal[3]); put(a,inside&(t<-.4),pal[1]); put(a,edge,pal[0]); put(a,rib&inside,pal[4] if L>5 else pal[3])
    def curl(x,y,an,sd):
        for i in range(15): x+=np.cos(an)*.8; y+=np.sin(an)*.8; an+=sd*(.08+i*.045); dot(x,y,"#6d7a38")
    for x,y,an,n,pull,size,wave in starts: # pull: the heading the stem bends toward
        ph=g.uniform(0,6); sd=1
        for i in range(n):
            an+=np.sin(pull-an)*.035; hd=an+np.sin(i*.17+ph)*wave; x+=np.cos(hd); y+=np.sin(hd); k=1-i/n
            if k>.35: dot(x+.9,y+.5,"#1c1a0e")
            dot(x,y,"#5a5a2c" if i%4 else "#7c7238")
            if i%5==2:
                sd=-sd; la=hd+sd*g.uniform(.8,1.35); L=size*(.55+.45*k)*g.uniform(.85,1.15); st=g.uniform(1.5,3)
                for q in np.arange(0,st,.5): dot(x+np.cos(la)*q,y+np.sin(la)*q,"#5a5a2c")
                la+=np.sin(P2-la)*.35 # leaves tip toward the ground
                leaves.append((x+np.cos(la)*st,y+np.sin(la)*st,la,L,RUST if g.random()<.14 else GREEN))
            if i%23==17: curl(x,y,hd-sd*.9,sd)
            if i%17==9: spots.append((x,y))
        leaves.append((x,y,hd,size*.55,GREEN))
    for l in leaves: leaf(*l)
    g.shuffle(spots)
    for x,y in spots[:blooms]:
        for k in range(5):
            c,s_=x+2.5*np.cos(k*2*np.pi/5-P2),y+2.5*np.sin(k*2*np.pi/5-P2); put(a,np.hypot(xx-c,yy-s_)<1.75,"#8e1f1c"); put(a,np.hypot(xx-c+.4,yy-s_+.5)<1.1,"#e0502a")
        put(a,np.hypot(xx-x,yy-y)<1.1,"#ffd07a")
    save(name,a)
ivy("ivy",118,74,[(0,3,0,116,0,6.5,.35),(6,2,1.2,62,P2,6.5,.4),(20,3,1.3,30,P2,5.5,.45),(97,4,1.3,44,P2,6,.45),(110,3,1.4,24,P2,5,.4)],3)
ivy("ivy2",56,52,[(2,51,-.9,60,-.5,6.5,.4),(0,44,-.2,46,.3,6,.45),(0,30,-1.2,26,-1.4,5,.4)],5,1)
ivy("bloom-l",60,125,[(10,124,-1.5,120,-P2,7.5,.5),(4,124,-1.1,72,-1.2,7,.5),(0,86,-.6,48,.2,6.5,.45)],8,4)
ivy("bloom-r",106,92,[(105,8,np.pi-.1,104,2.6,7.5,.45),(105,30,np.pi-.3,72,2.2,7,.5),(90,8,2,60,P2,6.5,.45),(60,18,2,44,P2,6,.45)],11,4)
ivy("bloom-l2",100,92,[(0,6,.1,100,.5,7.5,.45),(0,14,.7,72,1.2,7,.5),(34,10,1.3,54,P2,6.5,.45),(66,24,1.4,40,P2,6,.45)],14,4)
ivy("vine-l",92,149,[(16,148,-1.5,140,-P2,7.5,.5),(8,148,-1.1,100,-1.15,7.5,.5),(2,110,-.5,72,.1,7,.45),(4,70,-.6,48,0,6,.45)],17,5)
ivy("vine-r",78,140,[(66,0,1.7,134,P2,7.5,.5),(76,0,1.9,92,1.8,7,.5),(77,50,2.6,54,2,6.5,.45)],21,4)

# open grimoire with burning script
gw,gh=78,27; a=new(gw,gh); yy,xx=np.mgrid[:gh,:gw]; u=(xx-(gw-1)/2)/(gw/2)
top=9+5*np.abs(u)**2.2-5*np.exp(-((np.abs(u)-.42)/.3)**2)+4*np.exp(-(u/.07)**2)
put(a,(yy>=20+0*u)&(yy<25)&(abs(u)<.985),"#3a1214"); put(a,(yy==20)&(abs(u)<.985),"#7a2a22"); put(a,(yy==24)&(abs(u)<.96),"#1a090b")
pg=(yy>=top)&(yy<21)&(abs(u)<.93); put(a,pg,"#c9a878"); put(a,pg&(yy>=16)&((yy%2)==0),"#8d6c48"); put(a,pg&(yy<top+1),"#ecd2a0"); put(a,pg&(abs(u)<.05),"#6b4a34")
for sx in (10,14,19,23,28,32,46,50,55,59,64,68):
    j=int(top[0,sx]); 
    for q,(ox,oy) in enumerate(((0,3),(1,3),(1,4),(2,5),(0,5))):
        if (sx+q)%5 and j+oy<16: a[j+oy,sx+ox]=[*hx("#e2551e"),255]
put(a,(abs(xx-41)<1)&(yy>14),"#a81e22"); save("grimoire",a)

ascii("skull",[
"....dddddddd....",
"..ddlllllllldd..",
".dllllllllllmmd.",
".dlllllllllllmd.",
"dlllllllllllllmd",
"dlldddlllldddlmd",
"dldooddllddooddm",
"dldooddllddooddm",
"dlldddlddlddddmd",
".dllllddddlllmd.",
"..dmllllllllmd..",
"...dldldldldd...",
"...dldldldldd...",
"....dddddddd...."],{"d":"#1a0d0d","l":"#d8c09a","m":"#94714f","o":"#ff7a2a"})

# laptop turned toward the sorcerer: the screen stands at the left, the keyboard runs out to the right under a hand
lw,lh=86,56; a=new(lw,lh); yy,xx=np.mgrid[:lh,:lw]
def uv(o,e,f): # position inside the parallelogram o + u*e + v*f
    d=e[0]*f[1]-e[1]*f[0]; px,py=xx-o[0],yy-o[1]; return (px*f[1]-py*f[0])/d,(e[0]*py-e[1]*px)/d
inq=lambda u,v,m=0:(u>=m)&(u<=1-m)&(v>=m)&(v<=1-m)
O,E,U_,K=(7,46),(40,-8),(-5,-37),(36,7)
for k in (2,1): u,v=uv((O[0],O[1]+k),E,K); put(a,inq(u,v),"#120a0b" if k==2 else "#7a3f2c")
u,v=uv(O,E,K); put(a,inq(u,v),"#3b2222"); keys=inq(u,v,.07)&(v<.66); put(a,keys,"#1a0e10"); put(a,keys&((v*36).astype(int)%4<2)&((u*40).astype(int)%4<3),"#a8502c"); put(a,(u>.34)&(u<.66)&(v>.74)&(v<.94),"#241415")
u,v=uv((O[0]-1,O[1]),E,U_); put(a,inq(u,v),"#8a4a34"); u,v=uv(O,E,U_); put(a,inq(u,v),"#2a1719"); put(a,inq(u,v,.06),"#170a0c"); put(a,inq(u,v,.06)&((v*37).astype(int)%2==0),"#1f0d0f")
for r,(ind,runs) in enumerate([(0,((8,"#e8431c"),(9,"#ffd08a"))),(1,((5,"#ff8a2e"),(12,"#d8b48a"))),(1,((10,"#ffd08a"),(4,"#e8431c"))),(2,((13,"#ff8a2e"),)),(1,((6,"#d8b48a"),(7,"#ff8a2e"))),(0,((4,"#e8431c"),))]):
    p=.13+ind*.09; top=.88-r*.135
    for ln,c in runs: put(a,(u>p)&(u<p+ln/40)&(v<top)&(v>top-.058),c); p+=ln/40+.05
save("laptop",a)

# the big spellbook in the toolkit: two arched pages on a leather cover. "leaf" is the loose page phones get
PAPER=["#8a6440","#a88054","#c09a6a","#d0ae7e","#dcbf90"]
g2=np.random.default_rng(4)
def parchment(w,h,shade):
    n=np.array(Image.fromarray((g2.random((h//9+2,w//9+2))*255).astype("uint8")).resize((w,h),Image.Resampling.BICUBIC))/255
    p=ramp(np.clip(shade+(n-.5)*.22,0,1),PAPER,.55); fleck=g2.random((h,w)); p[fleck>.997]=hx("#c9a673"); return p
bw,bh=300,168; a=new(bw,bh); yy,xx=np.mgrid[:bh,:bw]; u=np.abs(xx-(bw-1)/2)/(bw/2)
arch=5+7*u**5+9*np.exp(-(u/.055)**2); foot=bh-13+4*np.exp(-(u/.05)**2)-3*np.sin(np.clip(u,0,1)*np.pi)
cover=(yy>=11)&(yy<bh-2)&(xx>0)&(xx<bw-1); put(a,cover,"#4a1618"); put(a,cover&((yy>=bh-4)|(xx<2)|(xx>bw-3)),"#260b0d"); put(a,cover&(yy<13),"#742722")
for cx in (0,1):
    q=(xx if cx==0 else bw-1-xx); put(a,cover&(q+(bh-1-yy)<15),"#a8682f"); put(a,cover&(q+(bh-1-yy)<15)&(q+(bh-1-yy)>12),"#6b3b1c")
for k in range(6,-1,-1): # the edges of the pages underneath
    pg=(yy>=arch+k*.5)&(yy<foot+k)&(xx>=5-k*.35+2)&(xx<=bw-8+k*.35); put(a,pg,"#7a5636" if k%2 else "#b08a5c")
pg=(yy>=arch)&(yy<foot)&(xx>=8)&(xx<=bw-9); sh=.95-.75*np.exp(-u/.07)-.3*np.clip((u-.8)/.2,0,1)**2-.16*np.clip((yy-120)/45,0,1)
a[pg,:3]=parchment(bw,bh,sh)[pg]; put(a,pg&(yy<arch+1),"#ecd4a6"); put(a,pg&(u<.008),"#4a2c1c")
put(a,(xx>=153)&(xx<158)&(yy>foot-2)&(yy<bh),"#a81e22"); put(a,(xx>=156)&(xx<158)&(yy>foot-2)&(yy<bh),"#6e1216"); save("spellbook",a)
lw,lh=112,122; a=new(lw,lh); yy,xx=np.mgrid[:lh,:lw]
rag=lambda n:np.repeat(g2.integers(0,3,n//3+1),3)[:n]
pg=(xx>=rag(lh)[:,None])&(xx<lw-rag(lh)[:,None])&(yy>=rag(lw)[None])&(yy<lh-rag(lw)[None]); d=np.minimum(np.minimum(xx,lw-1-xx),np.minimum(yy,lh-1-yy))
a[pg,:3]=parchment(lw,lh,.92-.6*np.exp(-d/4.))[pg]; a[pg,3]=255; save("leaf",a)

# the cauldron that brews while the page loads
cw,ch=78,62; a=new(cw,ch); yy,xx=np.mgrid[:ch,:cw]; c=(cw-1)/2
for sx in (-1,1):
    put(a,(abs(xx-c-sx*(19+(yy-48)*.35))<3)&(yy>44),"#150c0e"); put(a,(abs(xx-c-sx*(19+(yy-48)*.35)+1)<1)&(yy>48),"#4a2620")
    r=np.hypot((xx-c-sx*33)*1.1,yy-19); put(a,(r<7)&(r>4),"#3a2022"); put(a,(r<7)&(r>5.8)&(yy<19),"#7a4a3c")
b=((xx-c)/33.5)**2+((yy-31)/22.)**2; body=(b<1)&(yy>10)
t=.42-(xx-c)/95-(yy-26)/70; a[body,:3]=ramp(np.clip(t,0,1),["#0f090b","#1a1013","#2a191c","#412628","#5c3734"])[body]; a[body,3]=255
put(a,body&(b>.8)&(yy>38),"#7a2f1c"); put(a,body&(b>.9)&(yy>43),"#d8602a") # firelight from below
put(a,body&(((xx-c+17)/3.)**2+((yy-27)/8.)**2<1),"#7d5148")
rim=((xx-c)/34.5)**2+((yy-11)/6.5)**2; put(a,rim<1,"#4a2b2b"); put(a,(rim<1)&(yy<9),"#7a4a40"); put(a,(rim<1)&(yy>14),"#2a1719"); put(a,((xx-c)/30.)**2+((yy-10.5)/4.3)**2<1,"#0d0708"); save("cauldron",a)

# fireball with a curling tail, head at the upper left
a=new(73,40)
for i in np.linspace(1,0,260):
    x=8+i*58; y=8+(i**1.7)*28; t=3.6*(1-i)**.8+.4
    for _ in range(3):
        ox,oy=rng.normal(0,t*.55,2); X,Y=int(x+ox),int(y+oy)
        if 0<=X<73 and 0<=Y<40: a[Y,X]=[*hx(["#fff0c0","#ffc05a","#ff8a2e","#d8401c","#7a1a14"][min(4,int(i*4.4+rng.random()))]),255]
yy,xx=np.mgrid[:40,:73]; r=np.hypot(xx-8,yy-8); put(a,r<5.6,"#d8401c"); put(a,r<4.4,"#ff8a2e"); put(a,r<3,"#ffd07a"); put(a,r<1.6,"#fff6dc"); save("comet",a)

# pictures that include the sorcerer; tools/wizard-*.png are renders of the voxel model
import os
if os.path.exists("tools/wizard-back.png"):
    def figure(f,h,dark=1.,box=None):
        i=Image.open(f).convert("RGBA"); i=i.crop(box or i.getbbox()); i=i.resize((round(i.width*h/i.height),h),Image.Resampling.BOX); q=np.array(i); q[...,3]=np.where(q[...,3]>120,255,0); q[...,:3]=(q[...,:3]*dark).astype("uint8"); return Image.fromarray(q)
    w=Image.open(OUT+"window.webp").convert("RGBA"); m=Image.fromarray(moon(44)[0]); w.alpha_composite(m,(86,18)); g=figure("tools/wizard-back.png",66,.5); w.alpha_composite(g,(68-g.width//2,51)); w.save(OUT+"window.webp",lossless=True,quality=100,method=6)
    p=Image.fromarray(sky).resize((111,130),0).crop((0,13,111,130)); m=Image.fromarray(moon(78)[0]); p.alpha_composite(m,(20,8)); i=Image.open("tools/wizard-front.png"); b=i.getbbox(); g=figure("tools/wizard-front.png",112,1,(b[0],b[1],b[2],b[1]+int((b[3]-b[1])*.66)))
    c=Image.new("RGBA",p.size); c.paste(g,(55-g.width//2-int(g.width*.02),8)); p.alpha_composite(c); p.convert("RGB").save(OUT+"polaroid.webp",lossless=True,quality=100,method=6)
