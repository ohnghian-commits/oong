import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from supertonic import TTS
from lines import L
import sys
t=TTS(); sr=t.sample_rate; V={'R':('M1',1.0),'B':('M5',1.03),'N':('M4',0.98)}
only=set(map(int,sys.argv[1:]))
tot={}
for i,l in enumerate(L):
    if only and i not in only: continue
    v,s=V[l[1]]; x,_=t.synthesize(l[2],t.get_voice_style(v),lang='id',speed=s,total_steps=12,silence_duration=.15)
    x=np.asarray(x).squeeze(); 
    # buang hening di ujung dan padatkan jeda > 0.32s
    n=int(sr*.01); e=np.array([np.sqrt((x[k:k+n]**2).mean()) for k in range(0,len(x)-n,n)]); on=e>.012*max(1,e.max()/.3)
    a=on.argmax(); b=len(on)-on[::-1].argmax(); keep=[];q=0
    for k in range(a,b):
        q=0 if on[k] else q+1
        if q<=38: keep.append(x[k*n:(k+1)*n])
    x=np.concatenate(keep); x=x/np.sqrt((x[abs(x)>.02]**2).mean())*.14; x=np.tanh(x*1.1)/1.1
    sf.write(f'tts/l{i:02d}.wav',x,sr); d=len(x)/sr; tot[l[0]]=tot.get(l[0],0)+d+l[4]; print(i,l[1],round(d,2),l[2][:40])
print(tot,sum(tot.values()))
