import numpy as np, soundfile as sf, json
from scipy.signal import butter,sosfilt,fftconvolve
from lines import L
sr=44100; FPS=24; rng=np.random.default_rng(3)
A=[sf.read(f'tts/l{i:02d}.wav')[0] for i in range(len(L))]
T=[];t=0;END=[]
for i,l in enumerate(L):
    new=i and L[i-1][0]!=l[0]; last=i==len(L)-1
    if new: t+=.4; END.append(round(t*FPS)/FPS); t=END[-1]
    prev=t; t+=l[4]; T.append(dict(i=i,s=l[0],who=l[1],t0=round(t,3),t1=round(t+len(A[i])/sr,3),cut=round(prev if new or not i else t-min(.18,l[4]*.6),3),sub=l[3],shot=l[5])); t+=len(A[i])/sr
END.append(int(np.ceil(t+3.0)))
dur=END[-1]; N=dur*sr; voice=np.zeros(N)
env=np.zeros(dur*FPS); bright=np.zeros(dur*FPS)
for l,a in zip(T,A):
    k=int(l['t0']*sr); voice[k:k+len(a)]+=a
    for f in range(int(l['t0']*FPS),int(l['t1']*FPS)+1):
        w=voice[int((f-.3)*sr/FPS):int((f+1.3)*sr/FPS)]
        if len(w)<50: continue
        env[f]=min(1,np.sqrt((w**2).mean())/.17); S=abs(np.fft.rfft(w)); fr=np.fft.rfftfreq(len(w),1/sr); bright[f]=min(1,(S*fr).sum()/(S.sum()+1e-9)/4500)
json.dump(dict(ends=END[:-1],fps=FPS,dur=dur,lines=T,env=[round(float(x),2) for x in env],br=[round(float(x),2) for x in bright]),open('timeline.json','w'))
# ---------- musik ----------
mus=np.zeros(N+sr*6)
def note(t,midi,d,kind,g):
    f=440*2**((midi-69)/12); n=int((d+(1.2 if kind in('piano','pad') else .25))*sr); x=np.arange(n)/sr
    if kind=='pluck': y=sum(np.sin(2*np.pi*f*h*x)*np.exp(-x*(5+3*h))/h**1.3 for h in (1,2,3,4))
    elif kind=='mar': y=np.sin(2*np.pi*f*x)*np.exp(-x*7)+.3*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*18)
    elif kind=='piano': y=sum(np.sin(2*np.pi*f*h*(1+.0003*h*h)*x)*np.exp(-x*(1.3+.7*h))/h**1.5 for h in range(1,7))
    elif kind=='bass': y=(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x))*np.exp(-x*2.5)
    else:
        y=sum(np.sin(2*np.pi*f*h*x*(1+dt)+p)/h**1.7 for h in range(1,6) for dt,p in((.0015,0),(-.0015,1)))*.4
        e=np.minimum(1,x/.5)*np.minimum(1,np.maximum(0,(d+1-x)/1.0)); y*=e
    y*=np.minimum(1,x/.004)*np.minimum(1,(n/sr-x)/.05); k=int(t*sr)
    if k<len(mus): y=y[:len(mus)-k]; mus[k:k+len(y)]+=g*y
def drum(t,kind,g):
    n=int(.35*sr); x=np.arange(n)/sr
    if kind=='k': y=np.sin(2*np.pi*(45*x+7*(1-np.exp(-x*28))))*np.exp(-x*11)
    elif kind=='s': y=rng.normal(size=n)*np.exp(-x*70)*.35
    else: y=np.diff(rng.normal(size=n+1))*np.exp(-x*55)*.2
    k=int(t*sr); mus[k:k+n]+=g*y[:max(0,len(mus)-k)]
# tegang 0-15
S1=END[0]; S5=END[-2]; bt=60/112; t=0; b=0
while t<S1-.2:  # jenaka: petik + marimba
    root=[48,48,53,43][(b//4)%4]; note(t,root-12+(7 if b%2 else 0),.3,'bass',.17); note(t+bt/2,root+12+[4,7,4,9][b%4],.2,'pluck',.09); note(t+bt/2,root+7,.2,'pluck',.07)
    if b%4 in(0,1,3): note(t,[76,75,76,79,72,74,72,67][b%8],.2,'mar',.08); note(t+bt*.5,[72,72,79,76,69,70,71,67][b%8],.2,'mar',.05)
    drum(t+bt/2,'h',.3); t+=bt; b+=1
    if b%2==0: drum(t,'k',.3)
# ceria 15-135, 104 bpm
bt=60/92; prog=[(48,52,55),(43,47,50),(45,48,52),(41,45,48)]; t=S1;bar=0
mel=[7,4,2,4,7,9,7,4]; penta=[60,62,64,67,69,72,74,76,79,81]
while t<S5-2:
    c=prog[bar%4]; quiet=(bar//8)%3==2
    note(t,c[0]-12 if c[0]>45 else c[0],bt*1.5,'bass',.13); note(t+2*bt,c[0]-5 if c[0]>45 else c[0]+7,bt,'bass',.10)
    for q in range(4):
        for j,m in enumerate(c): note(t+(q+.5)*bt+j*.012,m+12,.3,'pluck',.045)
        drum(t+(q+.5)*bt,'h',.16)
        if q%2==0: drum(t+q*bt,'k',.28)
        elif not quiet: drum(t+q*bt,'s',.09)
    for m in c: note(t,m+12,4*bt,'pad',.022)
    if not quiet:
        r=np.random.default_rng(bar%8)
        for q in range(8):
            if r.random()<.55: note(t+q*bt/2,min(penta,key=lambda p:abs(p-(c[r.integers(3)]+24))) ,.3,'mar',.07)
    t+=4*bt; bar+=1
# inspiratif 135-176
t=S5+.3;bar=0; bt=60/84; pr=[(48,55,60,64),(43,55,59,62),(45,57,60,64),(41,53,57,60)]
while t<dur-5:
    c=pr[bar%4]
    for m in c: note(t,m,4*bt,'pad',.035+.0015*bar)
    for q,k in enumerate([0,1,2,3,2,1,2,3]): note(t+q*bt/2,c[k]+12,bt,'piano',.05)
    note(t,c[0]-12 if c[0]>45 else c[0],3*bt,'bass',.10); note(t+bt*2,[79,74,76,72][bar%4],bt*2,'piano',.06)
    if bar>=3:
        for q in range(4): drum(t+q*bt,'k' if q%2==0 else 's',.22)
    t+=4*bt; bar+=1
for m in (36,48,55,60,64,72): note(t,m,2.5,'piano',.08); note(t,m,2.5,'pad',.03)
mus=mus[:N]
# ---------- efek ----------
fx=np.zeros(N+sr*3)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
water=bp(rng.normal(size=N),300,1400)*.0035*(1+.4*np.sin(np.arange(N)/sr*1.7)); fx[:N]+=water
for t in []:
    f=rng.uniform(350,1100); x=np.arange(int(.07*sr))/sr; fx[int(t*sr):int(t*sr)+len(x)]+=rng.uniform(.0005,.002)*np.sin(2*np.pi*(f*x+f*4*x*x))*np.exp(-x*50)
for t in np.cumsum(rng.exponential(2.3,110)):  # burung
    if t>dur-2: break
    f=rng.uniform(2600,4200)
    for j in range(rng.integers(2,5)):
        x=np.arange(int(.09*sr))/sr; k=int((t+j*.14)*sr); fx[k:k+len(x)]+=.012*np.sin(2*np.pi*(f*x+300*np.sin(40*x)/40*6))*np.sin(np.pi*x/.09)
def whoosh(t,g=.10):
    n=int(.45*sr); k=max(0,int((t-.25)*sr)); fx[k:k+n]+=g*bp(rng.normal(size=n),500,3500)*np.sin(np.pi*np.arange(n)/n)**3
def ding(t,g=.07,f=1320):
    x=np.arange(int(.9*sr))/sr; k=int(t*sr); fx[k:k+len(x)]+=g*(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*1.5*x))*np.exp(-x*6)
def boom(t,g=.5):
    x=np.arange(int(.9*sr))/sr; k=int(t*sr); fx[k:k+len(x)]+=g*np.sin(2*np.pi*(48*x+5*(1-np.exp(-x*20))))*np.exp(-x*5)
def snip(t,g=.22):
    for d,a in((0,1),(.055,.7)):
        n=int(.05*sr); x=np.arange(n)/sr; k=int((t+d)*sr); fx[k:k+n]+=g*a*(bp(rng.normal(size=n),2500,9000)*np.exp(-x*90)+.35*np.sin(2*np.pi*3100*x)*np.exp(-x*120))
    n=int(.22*sr); x=np.arange(n)/sr; k=int((t+.45)*sr); fx[k:k+n]+=g*.5*bp(rng.normal(size=n),600,4000)*np.exp(-x*16)*(.6+.4*np.sin(x*260))
def wind(a,b,g=.05):
    n=int((b-a)*sr); x=np.arange(n)/sr; k=int(a*sr); fx[k:k+n]+=g*bp(rng.normal(size=n),250,1100)*np.sin(np.pi*x/(b-a))*(1+.4*np.sin(x*2.2))
for l in T:
    sh=l['shot']; d=l['t1']-l['t0']
    if sh[0]=='s': whoosh(l['cut']); ding(l['t0']+.1)
    if sh in('b_rt','b_mati','b_kurus'): boom(l['t0'],.3)
    if sh=='s_anak': [snip(l['t0']+f*d,.22) for f in(.34,.42,.50,.58)]
    if sh=='s_daun': [snip(l['t0']+f*d,.2) for f in(.12,.20,.28,.36)]
    if sh=='s_jantung': snip(l['t0']+d*.55,.3); boom(l['t0']+d*.92,.15)
    if sh=='s_ganti': snip(l['t0']+d*.50,.3); boom(l['t0']+d*.50+.8,.4)
    if sh=='s_angin': wind(l['cut'],l['t1']+1,.17); wind(l['cut']+2,l['t1']+1,.12); boom(l['t0']+d*.90,.7)
    if sh in('s_mulsa','h_nar','end_drone'): wind(l['cut'],l['t1'],.05)
for t in END[:-1]: whoosh(t,.16)
boom(0.05,.4)
fx=fx[:N]
sm=np.convolve(np.abs(voice),np.ones(6000)/6000,'same'); duck=1-.62*np.clip(sm/.05,0,1)
duck=np.convolve(duck,np.ones(9000)/9000,'same')
ir=rng.normal(size=int(.25*sr))*np.exp(-np.arange(int(.25*sr))/sr*22)*.012
v=voice+fftconvolve(voice,ir)[:N]*.5
m=v*1.25+mus*duck*.62+fx*.9
f=np.ones(N); f[-sr*2:]=np.linspace(1,0,sr*2); m=np.tanh(m*f*1.05)*.93
d=int(.011*sr); side=(mus*duck*.62); R=m.copy(); R[d:]+=.15*side[:-d]; R*=.97
sf.write('mix.wav',np.stack([m,R],1),sr); print('puncak',abs(m).max())
for l in T: print(l['cut'],l['t0'],l['t1'],l['shot'])
