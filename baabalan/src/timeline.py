"""Build timeline.json, narration stem and SRTs. usage: timeline.py WORK OUT"""
import sys,json,subprocess,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from script import SHOTS
W,OUT=sys.argv[1:3]; SR=48000
def load(f):
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-af",
      "highpass=f=55,equalizer=f=130:t=q:w=0.9:g=4,equalizer=f=320:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=2",
      "-ar",str(SR),"-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).copy()
    n=SR//100; e=np.sqrt(np.mean(a[:len(a)//n*n].reshape(-1,n)**2,1)); k=np.where(e>.004)[0]
    a=a[max(0,k[0]-4)*n:(k[-1]+12)*n]; f=min(480,len(a)//4)
    a[:f]*=np.linspace(0,1,f); a[-f*3:]*=np.linspace(1,0,f*3); return a
fs=[f"{W}/vo/{s['id']}_{i}.mp3" for s in SHOTS for i in range(len(s["lines"]))]
with ThreadPoolExecutor(3) as ex: clips=dict(zip(fs,ex.map(load,fs)))
t=0; tl=[]; cues=[]; place=[]
for s in SHOTS:
    t0=t; t+=s["lead"]
    for i,(ms,en,p) in enumerate(s["lines"]):
        a=clips[f"{W}/vo/{s['id']}_{i}.mp3"]; d=len(a)/SR
        place.append((t,a)); cues.append(dict(a=t,b=t+d+min(.35,p*.6),ms=ms,en=en,shot=s["id"])); t+=d+p
    t+=s["hold"]; t=round(t*24)/24
    tl.append(dict(id=s["id"],ch=s["ch"],a=t0,b=t))
vo=np.zeros(int(t*SR)+SR,np.float32)
for a,x in place: i=int(a*SR); vo[i:i+len(x)]+=x
sf.write(f"{W}/vo.wav",vo[:int(t*SR)],SR,subtype="FLOAT")
json.dump(dict(dur=t,shots=tl,cues=cues),open(f"{W}/timeline.json","w"),ensure_ascii=False,indent=1)
# split long subtitles into timed halves, max ~84 chars each
def split(c,k):
    x=c[k]
    if len(x)<=84: return [(c["a"],c["b"],x)]
    w=x.split(); n=-(-len(x)//84); out=[];cur=[];tgt=len(x)/n
    for q in w:
        cur.append(q); L=len(" ".join(cur))
        if len(out)<n-1 and (L>=tgt*.95 or (L>tgt*.6 and q[-1] in ",.…")): out.append(" ".join(cur));cur=[]
    if cur: out.append(" ".join(cur))
    T=sum(map(len,out)); a=c["a"]; r=[]
    for o in out: b=a+(c["b"]-c["a"])*len(o)/T; r.append((a,b,o)); a=b
    return r
def ts(v): m=round(v*1000); return f"{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}"
subs={}
for k in("en","ms"):
    subs[k]=[r for c in cues for r in split(c,k)]
    open(f"{OUT}/baabalan.{k}.srt","w").write("".join(f"{i+1}\n{ts(a)} --> {ts(b)}\n{x}\n\n" for i,(a,b,x) in enumerate(subs[k])))
json.dump(subs["en"],open(f"{W}/subs.json","w"))
print(f"{t:.1f}s = {int(t//60)}:{t%60:04.1f}", len(subs["en"]),"cues; longest",max(len(x[2]) for x in subs["en"]))
