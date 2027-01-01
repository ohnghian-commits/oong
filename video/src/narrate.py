"""Narration -> build/narration.wav + build/timeline.json. Usage: narrate.py <builddir>"""
import asyncio, json, os, subprocess, sys
import certifi
if os.environ.get("SSL_CERT_FILE"): certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts, numpy as np
SR=48000; B=sys.argv[1]; os.makedirs(B+"/tts",exist_ok=True)
here=os.path.dirname(os.path.abspath(__file__))
S=json.load(open(here+"/script.json"))
async def say(t,p):
    for k in range(4):
        try:
            await edge_tts.Communicate(t,"ms-MY-OsmanNeural",rate="-12%",pitch="-10Hz").save(p); return
        except Exception as e:
            if k==3: raise
            await asyncio.sleep(2)
def load(p):
    a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32)
    i=np.where(abs(a)>0.012)[0]; return a[max(0,i[0]-2400):i[-1]+7200].copy()
t=0; clips=[]; tl=[]
for s in S:
    start=t; t+=s["pre"]; subs=[]
    for j,l in enumerate(s["lines"]):
        p=f"{B}/tts/{s['id']}_{j}.mp3"
        if not os.path.exists(p): asyncio.run(say(l,p))
        a=load(p); d=len(a)/SR; clips.append((t,a)); subs.append([round(t-start,3),round(t-start+d,3),l]); t+=d+0.55
    t+=s["post"]; t=round(t*24)/24
    tl.append(dict(id=s["id"],start=start,dur=t-start,subs=subs))
out=np.zeros(int(t*SR)+SR,np.float32)
for s,a in clips: i=int(s*SR); out[i:i+len(a)]+=a
out.tofile(B+"/n.f32")
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i",B+"/n.f32",B+"/narration.wav"],check=True)
json.dump(tl,open(B+"/timeline.json","w"),ensure_ascii=False,indent=1); print(t,[(x["id"],round(x["dur"],1)) for x in tl])
