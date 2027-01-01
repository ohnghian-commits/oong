"""2.5D renderer. usage: render.py WORK segment ID... | still ID:SECONDS... """
import sys,json,os,subprocess,numpy as np,cv2
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from script import SHOTS,CHAPTERS
cv2.setNumThreads(1)
W_=sys.argv[1]; W,H,FPS=1920,1080,24; XF=.8
TL=json.load(open(f"{W_}/timeline.json")); SUBS=json.load(open(f"{W_}/subs.json")); IDX={s["id"]:i for i,s in enumerate(SHOTS)}
FD=os.environ["FONTDIR"]
@lru_cache(None)
def font(k,s):
    f=dict(cap="cinzel/files/cinzel-latin-600-normal.ttf",it="cormorant-garamond/files/cormorant-garamond-latin-600-italic.ttf",
           se="cormorant-garamond/files/cormorant-garamond-latin-600-normal.ttf",sub="source-sans-3/files/source-sans-3-latin-600-normal.ttf")[k]
    return ImageFont.truetype(f"{FD}/{f}",s)
sm=lambda x:float(np.clip(x,0,1))**2*(3-2*float(np.clip(x,0,1)))
def vnoise(h,w,seed,octs=(4,8,16,32),p=.55):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32);a=1
    for c in octs:
        g=r.random((max(2,c*h//w),c)).astype(np.float32); g=np.concatenate([g,g[:,:1]],1)
        o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); a*=p
    return (o-o.min())/(o.max()-o.min())
@lru_cache(2)
def fogtex(s): return vnoise(H//4,W//2,s)
# ---------- text
def textlayer(items):
    """items: (text,font,size,y,color,tracking) centred or (x given)"""
    im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    for it in items:
        t,f,s,y,c=it[:5]; tr=it[5] if len(it)>5 else 0; x=it[6] if len(it)>6 else None; F=font(f,s)
        w=sum(d.textlength(q,font=F)+tr for q in t)-tr if tr else d.textlength(t,font=F)
        x=(W-w)/2 if x is None else x
        if tr:
            for q in t: d.text((x,y),q,font=F,fill=c,anchor="ls"); x+=d.textlength(q,font=F)+tr
        else: d.text((x,y),t,font=F,fill=c,anchor="ls")
    a=np.asarray(im).astype(np.float32)/255; sh=cv2.GaussianBlur(a[...,3],(0,0),7)
    return a[...,2::-1],a[...,3:4],np.clip(sh*1.5,0,.85)[...,None]
def over(f,L,k):
    if k<=0: return f
    c,a,s=L; f=f*(1-s*k); return f*(1-a*k)+c*a*k
@lru_cache(4)
def sublayer(t):
    F=font("sub",46); d=ImageDraw.Draw(Image.new("L",(9,9))); ls=[t]
    if d.textlength(t,font=F)>1120:
        w=t.split(); k=min(range(1,len(w)),key=lambda i:abs(d.textlength(" ".join(w[:i]),font=F)-d.textlength(" ".join(w[i:]),font=F))-(30 if w[i-1][-1] in ",.…" else 0))
        ls=[" ".join(w[:k])," ".join(w[k:])]
    return textlayer([(l,"sub",46,1006-58*(len(ls)-1-i),(244,240,228,255)) for i,l in enumerate(ls)])
@lru_cache(2)
def chapterlayer(c):
    ms,en=CHAPTERS[c]; sz=72 if len(ms)<30 else 60
    return textlayer([(f"BAB {c}","cap",30,452,(214,170,104,255),12),(ms,"cap",sz,548,(245,238,222,255),4),(en,"it",46,622,(222,212,190,255))])
@lru_cache(8)
def card(n):
    if n=="title": return textlayer([("THE BAABALAN","cap",150,520,(245,238,222,255),14),("The Head That Flew in the Night","it",62,612,(226,214,190,255)),
        ("Kepala yang Terbang pada Waktu Malam","it",42,676,(204,168,112,255)),("Berdasarkan karya Emmanuel Francis Tendahal","se",34,930,(200,196,186,255))])
    if n=="end1": return textlayer([("THE BAABALAN","cap",120,440,(245,238,222,255),12),("The Head That Flew in the Night.","it",56,524,(226,214,190,255)),
        ("A childhood legend of North Borneo.","it",42,640,(204,168,112,255)),("Based on the work of Emmanuel Francis Tendahal.","se",40,720,(214,210,200,255))])
    return textlayer([("Dokumentari ini meneroka cerita rakyat dan ingatan budaya, bukan fakta yang terbukti.","se",40,440,(226,220,206,255)),
        ("This film explores folklore and cultural memory, not proven fact.","it",38,494,(190,184,170,255)),
        ("Penggambaran semula dan suara narator dijana dengan AI.","se",40,606,(226,220,206,255)),
        ("Reconstructions and narration voice were generated with AI.","it",38,660,(190,184,170,255))])
# ---------- plates
def userfix(k,im):
    if k=="user1": im=im[6:-10,6:-12]
    if k=="user3":                                     # remove modern overhead wires and aerial
        m=np.zeros(im.shape[:2],np.uint8)
        for a,b in[((0,18),(190,108)),((0,40),(140,106)),((560,232),(790,345)),((218,26),(218,96)),((205,36),(236,36))]: cv2.line(m,a,b,255,7)
        im=cv2.inpaint(im,m,5,cv2.INPAINT_TELEA)
    h,w=im.shape[:2]; r=W/H
    if w/h>r: q=int(h*r); im=im[:,(w-q)//2:(w-q)//2+q]
    else: q=int(w/r); o=int((h-q)*.45); im=im[o:o+q]
    return im
def plate(s):
    return userfix(s["img"],cv2.imread(f"{W_}/img/{s['img']}.jpg")) if s.get("img") else userfix("",cv2.imread(f"{W_}/img/{s['id']}.png"))
@lru_cache(3)
def load(i):
    s=SHOTS[i]; im=plate(s); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4)
    b=cv2.GaussianBlur(im,(0,0),1.6); im=cv2.addWeighted(im,1.35,b,-.35,0)
    d=np.load(f"{W_}/depth/{s['id']}.npy").astype(np.float32); d=cv2.resize(d,(W//2,H//2)); d=cv2.GaussianBlur(cv2.dilate(d,np.ones((7,7))),(0,0),5)
    f=im.astype(np.float32)/255; warm=np.clip((f[...,2]-f[...,0]*1.15)*1.6,0,1)*np.clip(f[...,2]*1.4,0,1); warm=cv2.GaussianBlur(warm,(0,0),14)
    return im,d,warm[...,None]
gy,gx=np.mgrid[0:H//2,0:W//2].astype(np.float32); gx=gx*2+1; gy=gy*2+1
VIG=1-.5*np.clip((((gx-W/2)/(W*.62))**2+((gy-H/2)/(H*.72))**2),0,1)**1.4; VIG=cv2.resize(VIG,(W,H))[...,None]
GRAIN=[cv2.GaussianBlur(np.random.default_rng(k).standard_normal((H,W)).astype(np.float32),(0,0),.9)[...,None]*.011 for k in range(5)]
def warp(i,u):
    im,d,wm=load(i); dx,dy,z0,z1=SHOTS[i]["cam"]; e=u; k=e-.5
    z=(z0+(z1-z0)*e)*(1.012+abs(dx)*.75+abs(dy)*.9); zz=z*(1+(z1-z0)*.5*(d-.3)*e)
    mx=W/2+(gx-W/2)/zz-dx*W*k*(d-.45)*1.1-dx*W*k*.35; my=H/2+(gy-H/2)/zz-dy*H*k*(d-.45)*1.1-dy*H*k*.35
    MX=cv2.resize(mx,(W,H)); MY=cv2.resize(my,(W,H))
    f=cv2.remap(im,MX,MY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)/255
    return f,cv2.remap(d,mx/2,my/2,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),cv2.remap(wm,MX,MY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[...,None]
# ---------- the creature: silhouette only; hair, head, trailing viscera, swaying
CW,CH=1040,1100   # head centre sits at x=370 (or mirrored)
PROFILE=np.array([(372,108),(318,113),(276,138),(256,172),(250,200),(257,216),(243,240),(228,262),(236,271),(250,274),(241,287),(249,295),(243,308),(255,319),(249,338),(262,355),(290,358),(322,350),(334,368),(338,430),(400,436),(412,370),(440,318),(466,262),(472,200),(448,142),(412,116)],np.float32)
def spline(P,n=8):
    Q=np.vstack([P[-1:],P,P[:2]]); o=[]
    for i in range(len(P)):
        a,b,c,d=Q[i:i+4]
        for u in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o)
FACE=spline(PROFILE)
def creature(t,drift=0.):
    """alpha, rim. Faces left; drift>0 streams the trailing parts right (mirrored when drift<0)."""
    flip=drift<0; drift=abs(drift); r=np.random.default_rng(4); A=np.zeros((CH,CW),np.uint8)
    def tube(P,w0,w1,pw=1.):
        n=len(P)-1; q=[(int(x*8),int(y*8)) for x,y in P]
        for j in range(n): cv2.line(A,q[j],q[j+1],255,max(1,int(round(w1+(w0-w1)*(1-j/n)**pw))),cv2.LINE_AA,3)
    V=np.linspace(0,1,30)
    for k in range(190):                                # hair, rooted from brow over crown to nape
        g=r.random(); th=np.pi*(1.22-1.32*g); x0=368+104*np.cos(th)*.97; y0=212-104*np.sin(th)
        L=r.uniform(190,430)*(.55+.6*g); ph=g*3+r.uniform(0,1.1); back=(150*(1-g)+r.uniform(0,70))*(1-np.exp(-4*V))
        x=x0+back+drift*L*.85*V**1.25+(10+26*r.random())*np.sin(V*4.6+ph-t*1.7)*V; y=y0-26*(1-g)*np.sin(np.pi*np.minimum(1,V*2.2))+L*V**1.15*(1-.42*drift)
        tube(np.stack([x,y],1),r.uniform(4,7),1)
    cv2.fillPoly(A,[np.round(FACE*8).astype(np.int32)],255,cv2.LINE_AA,3)
    lean=lambda y:drift*np.maximum(0,y-420)**1.12*.30+7*np.sin(t*.9+y*.004)*np.clip((y-420)/200,0,1)
    def blob(x,y,a,b,ro): cv2.ellipse(A,(int((x+lean(y))*8),int(y*8)),(int(a*8),int(b*8)),ro+4*np.sin(t*1.1+x),0,360,255,-1,cv2.LINE_AA,3)
    y=420+170*V; tube(np.stack([369+lean(y)+4*np.sin(V*6+t),y],1),26,15)                    # gullet
    for x,y_,a,b_,ro in[(338,520,20,54,10),(402,528,20,58,-10),(352,612,46,30,24),(390,640,38,56,-30),(412,676,26,36,10)]: blob(x,y_,a,b_,ro)
    for k,(x0,am,w) in enumerate([(372,44,15),(390,34,13),(352,26,11)]):                      # coiling viscera
        v=np.linspace(0,1,110); y=655+(235+40*k)*v+9*np.cos(v*30+k); x=x0+am*np.sin(v*(21-3*k)+k*2+t*.8)*(1-.75*v)+lean(y)+14*np.sin(v*3-t*1.5+k)*v; tube(np.stack([x,y],1),w,4,.8)
    for k in range(6):                                                                       # thin trailing strands
        L=r.uniform(190,360); y=670+L*V; x=345+k*13+lean(y)+r.uniform(10,26)*np.sin(V*5+k*1.4-t*1.6)*V; tube(np.stack([x,y],1),6,1)
    a=cv2.GaussianBlur(A,(0,0),1.5).astype(np.float32)/255
    g=cv2.GaussianBlur(a,(0,0),9); rim=np.clip(a-np.roll(g,(-5,4),(0,1)),0,1)*a
    return (a[:,::-1],rim[:,::-1]) if flip else (a,rim)
def paste(f,cxy,h,t,drift,op,blur,tint=(.05,.035,.03),rimc=(.42,.30,.24),occ=None,eyes=0,glow=0):
    a,rim=creature(t,drift); w=int(h*CW/CH); h=int(h); ia=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); ir=cv2.resize(rim,(w,h),interpolation=cv2.INTER_AREA)
    if blur: ia=cv2.GaussianBlur(ia,(0,0),blur); ir=cv2.GaussianBlur(ir,(0,0),blur)
    x0,y0=int(cxy[0]-h*(CW-370 if drift<0 else 370)/CH),int(cxy[1]-h*.35); xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+w),min(H,y0+h)
    if xa>=xb or ya>=yb: return f
    ia=ia[ya-y0:yb-y0,xa-x0:xb-x0,None]*op; ir=ir[ya-y0:yb-y0,xa-x0:xb-x0,None]*op
    if occ is not None: o=cv2.resize(occ,(W,H))[ya:yb,xa:xb,None]; ia=ia*o; ir=ir*o
    if glow:
        G=np.exp(-(((gx-cxy[0])/(h*.5))**2+((gy-cxy[1]-h*.15)/(h*.6))**2)); f=f+cv2.resize(G,(W,H))[...,None]*np.array([.10,.10,.16],np.float32)*glow
    f[ya:yb,xa:xb]=f[ya:yb,xa:xb]*(1-ia)+np.array(tint,np.float32)*ia+ir*np.array(rimc,np.float32)*.55
    if eyes:
        for sx in(0,):                                   # one faint glint at the eye of the profile
            ex,ey=cxy[0]-np.sign(drift or 1)*h*(370-298)/CH,cxy[1]+h*(222/CH-.35); q=np.exp(-((gx-ex)**2+(gy-ey)**2)/(2*(h*.0075)**2)); f=f+cv2.resize(q,(W,H))[...,None]*np.array([.05,.10,.55],np.float32)*eyes
    return f
def do_creature(f,mode,sz,t,D,lead,d):
    u=t/D; h=sz*H; bob=12*np.sin(t*1.3)
    sky=np.clip((.42-d)/.12,0,1)
    if mode=="cross": v=(t-lead-.2)/(D-lead-.6); return paste(f,(W*(.86-.50*v),H*(.43+.03*np.sin(v*4))+bob),h,t,.32,.97*sm(v*5),1.0)
    if mode=="rise": v=sm((t-3.0)/(D-4)); return paste(f,(W*(.52+.03*np.sin(t*.6)),H*(1.18-.84*v)+bob),h*1.25,t,.14+.08*np.sin(t*.5),.93,3.2,tint=(.018,.012,.010),rimc=(.5,.36,.28),eyes=.8*sm((v-.75)*4),glow=.35*v)
    if mode=="fly": v=(t-.2)/(D-.2); return paste(f,(W*(-.08+1.1*v),H*(.44-.2*v)+bob),h*(1.25-.5*v),t,-.7,.96,1.2)
    if mode=="hover": v=t/D; return paste(f,(W*(.5+.035*np.sin(t*.45)),H*.26+bob),h,t,.15+.08*np.sin(t*.45),.95*sm(t/2.5),1.2,eyes=.45)
    if mode=="flee": v=(t-1)/(D-1); return paste(f,(W*(1.08-1.0*v),H*(.20+.22*v)+bob*.5),h*(1.1-.35*v),t,.9,.9,.8,occ=sky)
    if mode=="last": v=(t-D+5.5)/5.0; return paste(f,(W*(.98-.5*v),H*(.24-.06*v)+bob*.3),h,t,.8,.8*sm(v*5)*sm((1-v)*3),.7) if 0<v<1 else f
    return f
# ---------- map
LON0,LON1,LAT0,LAT1=80,140,-14,28; MW,MH=3840,2688
def proj(lo,la): return (lo-LON0)/(LON1-LON0)*MW,(LAT1-la)/(LAT1-LAT0)*MH
LAB=[("BAABALAN","Borneo Utara",116.9,5.6,0,"bersendirian",1),("BALAN-BALAN","Sabah",116.9,5.6,1,"Balan",1),("PENANGGALAN","Semenanjung Malaysia",102.3,4.3,1,"Penanggalan",-1),
 ("MANANANGGAL","Filipina",121.2,15.6,2,"Manananggal",1),("WAKWAK","Filipina",124.2,10.6,2,"Wakwak",1),("LEYAK","Bali",115.15,-8.4,3,"Leyak",1),("KUYANG","Kalimantan",114.0,-1.2,3,"Kuyang",1),
 ("PALASIK","Minangkabau, Sumatera",100.5,-.7,3,"Palasik",-1),("KRASUE","Thailand",101.0,15.6,4,"Krasue",-1),("KASU","Laos",102.9,18.6,4,"Kasu",1),("AP","Kemboja",104.9,12.6,4,"Ap.",1)]
@lru_cache(1)
def mapbase():
    T=json.load(open(f"{FD}/../world-atlas/countries-50m.json")); sc,tr=T["transform"]["scale"],T["transform"]["translate"]
    arcs=[np.cumsum(np.array(a,float),0)*sc+tr for a in T["arcs"]]
    land=np.zeros((MH,MW),np.uint8); edge=land.copy()
    for g in T["objects"]["countries"]["geometries"]:
        ps=g["arcs"] if g["type"]=="MultiPolygon" else [g["arcs"]] if g["type"]=="Polygon" else []
        for p in ps:
            R=[np.concatenate([arcs[i] if i>=0 else arcs[~i][::-1] for i in ring]) for ring in p]; R=[np.stack(proj(r[:,0],r[:,1]),1) for r in R]
            if max(r[:,0].max() for r in R[:1])<-900 or R[0][:,0].min()>MW+900: continue
            q=[np.round(r).astype(np.int32) for r in R]; cv2.fillPoly(land,q,255,cv2.LINE_AA); cv2.polylines(edge,q,True,255,2,cv2.LINE_AA)
    n=cv2.resize(vnoise(MH//4,MW//4,3,(6,12,24,48,96,192),.7),(MW,MH)); l=(land/255.).astype(np.float32)[...,None]; n=n[...,None]
    sea=np.array([.20,.145,.085],np.float32)*(.55+.6*n); gr=np.array([.30,.42,.50],np.float32)*(.5+.65*n)
    halo=cv2.GaussianBlur(land,(0,0),26).astype(np.float32)[...,None]/255; m=sea+halo*(1-l)*np.array([.10,.09,.06],np.float32); m=m*(1-l)+gr*l
    e=edge.astype(np.float32)[...,None]/255; m=m*(1-e*.75)+np.array([.10,.14,.17],np.float32)*e*.75
    for lo in range(85,140,5): x=int(proj(lo,0)[0]); m[:,x:x+2]*=1.25
    for la in range(-10,20,5): y=int(proj(0,la)[1]); m[y:y+2]*=1.25
    return np.clip(m*255,0,255).astype(np.uint8)
CAMK=[(114.5,3.5,1.25),(109.5,4.6,1.75),(119.5,11.2,1.85),(107.8,-4.0,1.62),(104.8,13.6,1.95)]
SIDE={"PENANGGALAN":-1,"PALASIK":-1,"KRASUE":-1}
def maptimes():
    o={}
    for n,_,_,_,st,w,_ in LAB:
        sid="c6"+"abcde"[st]
        for c in TL["cues"]:
            if c["shot"]==sid and w in c["ms"]: o[n]=c["a"]+(c["b"]-c["a"])*c["ms"].index(w)/len(c["ms"])*.95; break
    return o
MT=maptimes()
def mapframe(gt):
    sh=[s for s in TL["shots"] if s["id"] in("c6a","c6b","c6c","c6d","c6e")]; k=0
    for j,s in enumerate(sh):
        if gt>=s["a"]: k=j
    q=sm((gt-sh[k]["a"]+.3)/2.6) if k else 1; p=np.array(CAMK[max(0,k-1)]); c=p+(np.array(CAMK[k])-p)*q
    zoom=c[2]*(1+.004*(gt-sh[k]["a"]) ) if not k else c[2]*(1+.006*(gt-sh[k]["a"])*q); cx,cy=proj(c[0],c[1]); s=MW/W/zoom*1.0
    M=np.float32([[s,0,cx-W/2*s],[0,s,cy-H/2*s]]); f=cv2.warpAffine(mapbase(),M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
    items=[]
    for n,pl,lo,la,st,_,_ in LAB:
        v=sm((gt-MT[n])/.7)*(1-.55*sm((gt-sh[min(st+1,4)]["a"])/1.5) if st<4 else 1)
        if n=="BAABALAN": v=sm((gt-MT[n])/.7)*(1-sm((gt-MT["BALAN-BALAN"]+.5)/.5))
        x,y=proj(lo,la); x=(x-M[0,2])/s; y=(y-M[1,2])/s
        if gt>sh[min(st+1,4)]["a"] and st<4: v*=1-sm((y-700)/120)   # keep old labels clear of subtitles
        if v<=.01: continue
        if not(-50<x<W+50 and -50<y<H+50): continue
        G=np.exp(-((gx-x)**2+(gy-y)**2)/(2*(60+6*np.sin(gt*2))**2)); f+=cv2.resize(G,(W,H))[...,None]*np.array([.10,.32,.62],np.float32)*v*.8
        items.append((n,pl,x,y,v))
    if items:
        im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
        for n,pl,x,y,v in items:
            a=int(255*v); sd=SIDE.get(n,1); an="ls" if sd>0 else "rs"; X=x+sd*26
            d.ellipse((x-6,y-6,x+6,y+6),fill=(255,214,140,a)); d.text((X,y+4),n,font=font("cap",42),fill=(250,240,220,a),anchor=an); d.text((X,y+42),pl,font=font("it",32),fill=(226,206,168,a),anchor=an)
        a=np.asarray(im).astype(np.float32)/255; sh_=cv2.GaussianBlur(a[...,3],(0,0),6)[...,None]; f=over(f,(a[...,2::-1],a[...,3:4],np.clip(sh_*1.6,0,.8)),1)
    return f
# ---------- shot frame
def frame(i,t,gt):
    """t: seconds since shot start (may run past the end for crossfades)"""
    s=SHOTS[i]; D=TL["shots"][i]["b"]-TL["shots"][i]["a"]; fx=s["fx"]; L=s["lead"]
    if s.get("kind")=="end":
        f=np.zeros((H,W,3),np.float32); return over(over(f,card("end1"),sm((t-1)/1.2)*(1-sm((t-7.6)/.8))),card("end2"),sm((t-8.5)/1)*(1-sm((t-13.6)/1)))
    if s.get("kind")=="map": f=mapframe(gt)
    else:
        u=t/(D+XF); f,d,wm=warp(i,u)
        if "dawn" in fx: f=f*(.35+.75*sm(u*1.1))
        for x in fx:
            if x.startswith("creature"): _,m,z=x.split(":"); f=do_creature(f,m,float(z),t,D,L,d)
        if "orb" in fx:
            v=t/D; x,y=W*(.15+.6*v),H*(.42+.05*np.sin(v*7)); occ=np.clip((.40-d)/.10,0,1)+.06; r2=(gx-x)**2+((gy-y)*.85)**2
            g=(np.exp(-r2/(2*26**2))*.9+np.exp(-r2/(2*120**2))*.30)*occ*(.8+.2*np.sin(t*7)*np.sin(t*2.3))*sm(t/2); f=f+cv2.resize(g,(W,H))[...,None]*np.array([.42,.75,1.],np.float32)
        if "shadowpass" in fx: v=(t-D*.45)/(D*.4); x=W*(-.3+1.6*v); g=np.exp(-((gx-x-.25*(gy-H/2))/260)**2); f=f*(1-.8*cv2.resize(g,(W,H))[...,None])
        if "flicker" in fx or "flickersoft" in fx:
            k=(.20 if "flicker" in fx else .10)*(np.sin(t*7.1)+.7*np.sin(t*11.7+1)+.6*np.sin(t*3.3+2)+.5*np.sin(t*17.3))/2; f=f*(1+k*wm)
        if "fog" in fx or "haze" in fx:
            dens=.17 if "fog" in fx else .09; col=np.array([.50,.40,.30] if "fog" in fx else [.58,.72,.82],np.float32)
            def sc(sd,sp): x=fogtex(sd); q=int(sp*t+300)%x.shape[1]; fr=(sp*t+300)%1; a=np.roll(x,-q,1); return a*(1-fr)+np.roll(a,-1,1)*fr
            n=cv2.resize(sc(11,5.5)*.6+sc(12,-3.2)*.4,(W//2,H//2)); g=np.clip(n*1.9-.6,0,1)*(1-.65*d)*(.35+.65*gy/H)*dens; lum=.35+float(f.mean())*1.6
            f=f+cv2.resize(g,(W,H))[...,None]*col*lum
        if "sun" in fx: g=np.exp(-((gx-W*.5)**2+(gy-H*.3)**2)/(2*520**2))*(.07+.10*sm(u)); f=f+cv2.resize(g,(W,H))[...,None]*np.array([.35,.68,1],np.float32)
        if "fireflies" in fx or "dust" in fx:
            ff="fireflies" in fx; r=np.random.default_rng(i); lay=np.zeros((H//2,W//2),np.float32)
            for k in range(26 if ff else 60):
                x=(r.random()*W/2+t*r.uniform(-9,9)+14*np.sin(t*r.uniform(.2,.7)+k))%(W/2); y=(r.random()*(H/4 if ff else H/2)+(H/4 if ff else 0)-t*r.uniform(0,5)+9*np.sin(t*.5+k))%(H/2); b=max(0,np.sin(t*r.uniform(.8,1.8)+k*2.1))**(3 if ff else 1)*r.uniform(.4,1)
                cv2.circle(lay,(int(x*8),int(y*8)),int((1.6 if ff else .8)*8),float(b),-1,cv2.LINE_AA,3)
            lay=cv2.GaussianBlur(lay,(0,0),1.3)+cv2.GaussianBlur(lay,(0,0),5)*(2 if ff else .3); c=np.array([.30,.85,.80] if ff else [.30,.42,.52],np.float32)*(1 if ff else .28); f=f+cv2.resize(lay,(W,H))[...,None]*c
    f=f*VIG
    if "title" in fx: k=sm((t-1)/1.6)*(1-sm((t-6.6)/.8)); f=over(f*(1-.35*k),card("title"),k)
    if "chapter" in fx: k=sm((t-.6)/.8)*(1-sm((t-3.7)/.5)); f=over(f*(1-.45*k),chapterlayer(s["ch"]),k)
    return f
def isdip(i): return i==0 or "chapter" in SHOTS[i]["fx"] or SHOTS[i]["id"] in("title","end")
def final(i,n):
    a=TL["shots"][i]["a"]; b=TL["shots"][i]["b"]; gt=a+n/FPS; t=gt-a; f=frame(i,t,gt)
    if isdip(i): f=f*sm(t/(1.6 if i==0 else .9))
    elif t<XF and not(SHOTS[i].get("kind")=="map" and SHOTS[i-1].get("kind")=="map"): k=sm(t/XF); f=f*k+frame(i-1,t+a-TL["shots"][i-1]["a"],gt)*(1-k)
    if i+1<len(SHOTS) and isdip(i+1): f=f*sm((b-gt)/(1.6 if SHOTS[i+1]["id"]=="end" else .7))
    f=f+GRAIN[n%5]*(.4+f)
    for x,y,tx in SUBS:
        if x<=gt<y: f=over(f,sublayer(tx),min(1,(gt-x)/.12+.2))
    return (np.clip(f,0,1)*255+.5).astype(np.uint8)
if __name__=="__main__":
    for q in sys.argv[3:]:
        if sys.argv[2]=="still": k,t=q.split(":"); cv2.imwrite(f"{W_}/stills/{k}_{t}.jpg",final(IDX[k],int(float(t)*FPS)),[1,90]); continue
        i=IDX[q]; N=round((TL["shots"][i]["b"]-TL["shots"][i]["a"])*FPS); o=f"{W_}/seg/{i:02}_{q}.mp4"
        p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-preset","medium","-crf","20","-threads","1","-g","48",
            "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-video_track_timescale","24000",o+".tmp.mp4"],stdin=subprocess.PIPE)
        for n in range(N): p.stdin.write(final(i,n).tobytes())
        p.stdin.close(); assert p.wait()==0; os.rename(o+".tmp.mp4",o); print(q,N,flush=True)
