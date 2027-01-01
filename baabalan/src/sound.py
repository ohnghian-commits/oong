"""Original synthesized score + foley (no samples). usage: sound.py WORK -> WORK/mix.wav"""
import sys,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
from script import SHOTS
W=sys.argv[1]; SR=48000; TL=json.load(open(f"{W}/timeline.json")); N=int(TL["dur"]*SR); T=np.arange(N,dtype=np.float32)/SR
R=np.random.default_rng(1963); AT={s["id"]:(s["a"],s["b"]) for s in TL["shots"]}
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],"band",fs=SR,output="sos"),x).astype(np.float32)
def lp(x,f,o=2): return sosfilt(butter(o,f,"low",fs=SR,output="sos"),x).astype(np.float32)
noise=lambda n=N:R.standard_normal(n).astype(np.float32)
K=["insect","wind","drone","strings","pulse","day","water","fire","gongs","reed"]
M=dict(night=[.8,.5,.55,.35,0,0,0,0,0,0],tension=[.28,.55,1,.9,.8,0,0,0,0,0],title=[.3,.6,1,1,.3,0,0,0,.5,0],
 dusk=[.45,.35,.3,.35,0,.25,0,0,.35,.25],indoor=[.35,.25,.4,.35,0,0,0,.45,.2,0],water=[.5,.35,.5,.45,0,0,.8,0,.2,0],
 day=[.05,.3,.12,.3,0,.7,0,0,.4,.35],mystic=[.15,.3,.7,.5,.15,0,0,.3,.55,0],search=[.45,.4,.9,.8,.9,0,0,.7,0,0],
 dawnrise=[.25,.5,.7,1,.6,.15,0,0,0,.2],map=[.12,.3,.55,.6,.1,0,0,0,.6,0],home=[.4,.25,.2,.35,0,0,0,.5,.5,.4],
 nightcall=[.7,.9,.55,.4,.2,0,0,0,0,0],sunrise=[.05,.3,.15,.7,0,.8,0,0,.5,.7],morning=[0,.25,.1,.5,0,.8,0,0,.5,.5],
 closing=[.25,.35,.35,.85,0,.1,0,0,.55,.45])
cf=50; n=int(TL["dur"]*cf)+1; C=np.zeros((n,10),np.float32)
for s,t in zip(SHOTS,TL["shots"]): C[int(t["a"]*cf):int(t["b"]*cf)+1]=M[s["snd"]]
k=np.hanning(3*cf); k/=k.sum(); ct=np.arange(n)/cf
G={q:np.interp(T,ct,np.convolve(np.pad(C[:,i],(75,75),"edge"),k,"same")[75:-75][:n]).astype(np.float32) for i,q in enumerate(K)}
def lfo(rate,ph=0,lo=0): return lo+(1-lo)*(.5+.5*np.sin(2*np.pi*rate*T+ph))
amb=np.zeros((2,N),np.float32); mus=np.zeros((2,N),np.float32); dry=np.zeros((2,N),np.float32)
def add(bus,t,x,g=1,pan=0):
    i=int(t*SR)
    if i>=N or i<0: return
    x=x[:N-i]; bus[0,i:i+len(x)]+=x*g*np.sqrt((1-pan)/2); bus[1,i:i+len(x)]+=x*g*np.sqrt((1+pan)/2)
# --- ambience
for c in(0,1):
    amb[c]+=G["wind"]*lp(noise(),420)*lfo(.07,c*1.3,.3)*lfo(.031,2,.4)*.55
    amb[c]+=G["insect"]*bp(noise(),4200,5600)*(lfo(31+c*2,0,.25))*lfo(.05,c*2,.5)*.05
    amb[c]+=G["insect"]*bp(noise(),6800,8200)*lfo(.09,c*3+1,.3)*.022
    amb[c]+=G["water"]*bp(noise(),250,1100)*lfo(.33,c*2)**3*lfo(.21,c)*.3
    amb[c]+=G["fire"]*lp(noise(),300)*lfo(5.3,c,.6)*.05
def near(t): return {q:float(G[q][min(N-1,int(t*SR))]) for q in K}
def chirp(f,p=3):
    x=np.zeros(int(.045*SR*p),np.float32); m=int(.022*SR); tt=np.arange(m)/SR
    for j in range(p): x[int(j*.042*SR):][:m]+=np.sin(2*np.pi*f*tt)*np.hanning(m)
    return x
for v in range(7):
    f=R.uniform(3600,5200); per=R.uniform(.55,1.5); pan=R.uniform(-.9,.9); g=R.uniform(.012,.04); t=R.uniform(0,2); c=chirp(f,R.integers(2,5))
    while t<TL["dur"]-1:
        add(amb,t,c,g*near(t)["insect"],pan); t+=per*R.uniform(.96,1.05)+(R.uniform(2,7) if R.random()<.05 else 0)
t=0
while t<TL["dur"]-2:                                             # birds, crackle
    q=near(t)
    if q["day"]>.05 and R.random()<.5*q["day"]:
        f=R.uniform(1900,4200); pan=R.uniform(-.9,.9)
        for j in range(R.integers(2,6)):
            m=int(R.uniform(.06,.16)*SR); tt=np.arange(m)/SR; fr=f*(1+R.uniform(-.25,.3)*np.linspace(0,1,m)+.03*np.sin(2*np.pi*28*tt))
            add(amb,t+j*.17,np.sin(2*np.pi*np.cumsum(fr)/SR)*np.hanning(m),.045*q["day"],pan)
    if q["fire"]>.05 and R.random()<.5: m=int(.006*SR); add(amb,t,noise(m)*np.exp(-np.arange(m)/60),.08*q["fire"],R.uniform(-.4,.4))
    t+=R.uniform(.12,.5)
# --- foley
def call(f0,f1,d,h=(1,.35,.12)):                                  # hollow distant animal call
    m=int(d*SR); u=np.linspace(0,1,m); fr=f0+(f1-f0)*np.sin(np.pi*u)**2; ph=2*np.pi*np.cumsum(fr)/SR
    return sum(a*np.sin((i+1)*ph) for i,a in enumerate(h))*np.sin(np.pi*u)**1.2
def rooster():
    o=[];
    for d,a,b,c in[(.16,520,760,700),(.05,0,0,0),(.2,620,840,760),(.05,0,0,0),(.26,700,900,820),(.03,0,0,0),(1.05,760,960,520)]:
        m=int(d*SR); u=np.linspace(0,1,m)
        if not a: o.append(np.zeros(m)); continue
        fr=np.interp(u,[0,.3,1],[a,b,c])*(1+.012*np.sin(2*np.pi*34*u*d)); ph=2*np.pi*np.cumsum(fr)/SR
        x=sum(np.sin(i*ph)*np.exp(-((i*fr-1900)/1500)**2) for i in range(1,8)); o.append((x+.12*noise(m))*np.minimum(1,np.minimum(u*12,(1-u)*5)))
    return bp(np.concatenate(o).astype(np.float32),500,6000)
def creak(d=1.1):
    m=int(d*SR); x=np.zeros(m,np.float32); p=0; u=R.uniform(70,110)
    while p<m-200: x[p]=R.uniform(.5,1); p+=int(SR/(u*(1+.5*np.sin(p/m*3.1))*R.uniform(.9,1.1)))
    return (bp(x,500,900)*3+bp(x,1300,2100)*2)*np.hanning(m)
def whoosh(d): m=int(d*SR); u=np.linspace(0,1,m); return (bp(noise(m),120,520)*np.sin(np.pi*u)**2+.5*bp(noise(m),500,1600)*np.sin(np.pi*u)**6).astype(np.float32)
def step(): m=int(.25*SR); return (lp(noise(m),170)*np.exp(-np.arange(m)/2200)*3+bp(noise(m),300,900)*np.exp(-np.arange(m)/700)*.3).astype(np.float32)
A=lambda i,o=0:AT[i][0]+o
for i,o,d in[("h3",1,6),("c3c",5,6),("c3d",.5,5),("c4c",2,6),("c4d",4,5),("c5d",6,4),("c5e",1,5)]: add(amb,A(i,o),whoosh(d),.5,R.uniform(-.5,.5))
for i,o in[("c1b",5),("c1d",1),("c3b",2.5),("c3c",1),("c5a",2),("c5d",1.5),("c7d",1)]: add(amb,A(i,o),creak(),.09,R.uniform(-.6,.6))
for i,o,c in[("c1c",1,8),("c2c",1,10),("c5b",1,14)]:
    for j in range(c): add(amb,A(i,o)+j*.56+R.uniform(-.03,.03),step(),.16,(-1)**j*.2)
for i,o in[("c3a",3),("c3f",4),("h2",1.5),("c4a",2)]: add(amb,A(i,o),call(330,390,.5),.06,-.6); add(amb,A(i,o+.75),call(310,350,.9),.07,-.6)
w=max(c["b"] for c in TL["cues"] if c["shot"]=="c7c"); add(amb,w-2.0,call(420,900,1.3,(1,.5,.3,.2)),.12,.5); add(amb,w-.3,call(400,760,1.5,(1,.5,.3)),.06,.7)
rx=rooster(); add(amb,A("c8a",1.2),rx,.10,-.3); add(amb,A("c8a",5.8),rx,.045,.6); add(amb,A("c8b",3),rx,.03,.7)
m=int(.12*SR)
for c in(0,1):
    for i,o in[("c1c",6.5)]: add(amb,A(i,o),lp(noise(m),400)*np.exp(-np.arange(m)/900),.5)
# --- score
def tone(f,d,a=3,r=4,harm=9,bright=1.5,det=.0025):
    m=int(d*SR); tt=np.arange(m,dtype=np.float32)/SR; x=np.zeros(m,np.float32)
    for dt in(-det,0,det):
        ph=2*np.pi*f*(1+dt)*tt+R.uniform(0,6)+.02*f/50*np.sin(2*np.pi*4.6*tt+R.uniform(0,6))
        for h in range(1,harm+1): x+=np.sin(h*ph)/h**bright
    return x*np.minimum(1,np.minimum(tt/a,np.maximum(0,(d-tt))/r))/3
hz=lambda n:440*2**((n-69)/12)
dr=np.zeros(N,np.float32)
for f,a,l in[(36.71,1,.05),(55,.5,.037),(73.42,.45,.061),(73.9,.3,.043),(110.3,.12,.083)]: dr+=a*np.sin(2*np.pi*f*T)*lfo(l,f,.35)
dr=np.tanh(dr*1.3); mus+=dr*G["drone"]*.16
mus+=np.stack([bp(noise(),180,700)*lfo(.045,c*2)**2 for c in(0,1)])*G["drone"]*.06
dark=[(38,45,53,57),(38,46,53,58),(36,43,51,55),(38,45,50,56)]; warm=[(38,45,54,57,62),(43,50,55,59,62),(40,47,55,59,64),(45,49,52,57,61)]
t=0;i=0; bright={"day","sunrise","morning","home","closing"}; S_=[(s["a"],s["b"],q["snd"]) for s,q in zip(TL["shots"],SHOTS)]
st=np.zeros((2,N),np.float32)
while t<TL["dur"]-4:
    sn=next(q for a,b,q in S_ if a<=t<b or b>=TL["dur"]); ch=(warm if sn in bright else dark)[i%4]
    for j,p in enumerate(ch): add(st,t,tone(hz(p),11),.05/(1+.15*j),(-1)**j*.5)
    if sn in("tension","search","dawnrise"): add(st,t+1,tone(hz(74+i%2),8,5,3,6),.012,.3); add(st,t+1,tone(hz(75+i%2),8,5,3,6),.011,-.3)
    t+=7.5;i+=1
mus+=np.stack([lp(c,1700) for c in st])*G["strings"]*1.5
t=0                                                                # heartbeat pulse
while t<TL["dur"]-2:
    g=near(t)["pulse"]; m=int(.5*SR); tt=np.arange(m)/SR; x=np.sin(2*np.pi*(48*tt+1.2*(1-np.exp(-tt*25))))*np.exp(-tt*9)
    if g>.08: add(mus,t,x,.28*g); add(mus,t+.28,x,.17*g)
    t+=1.5
def gong(f,d,k=1):
    m=int(d*SR); tt=np.arange(m,dtype=np.float32)/SR
    return sum(a*np.sin(2*np.pi*f*r*tt+p)*np.exp(-tt*q*k/d*5) for r,a,q,p in[(1,1,1,0),(1.006,.6,1,1),(1.52,.45,1.4,2),(2.02,.5,1.7,0),(2.74,.3,2.4,1),(3.9,.15,4,2)])*np.minimum(1,tt*300)
pen=[62,64,67,69,71,74]; pend=[62,65,67,69,72,74]; t=2; pos=2       # kulintangan-style gong-row motif
while t<TL["dur"]-5:
    g=near(t)["gongs"]
    if g>.12:
        sn=next((q for a,b,q in S_ if a<=t<b),"closing"); sc=pen if sn in bright else pend
        for j in range(R.integers(3,6)): pos=int(np.clip(pos+R.integers(-2,3),0,5)); add(mus,t+j*.42,gong(hz(sc[pos]),2.2),.05*g,R.uniform(-.5,.5))
    t+=R.uniform(4,7)
for s,q in zip(TL["shots"],SHOTS):
    if "chapter" in q["fx"]: add(mus,s["a"]+.3,gong(73.4,9),.26); add(mus,s["a"]+.3,gong(110,7),.10,.3)
add(mus,A("title",.8),gong(55,11),.5); add(mus,A("title",.8),gong(82.5,9),.2,-.3); add(mus,A("end",1.5),gong(73.4,12),.22)
t=1                                                                # free-reed (sompoton-like) breaths
while t<TL["dur"]-6:
    g=near(t)["reed"]
    if g>.12:
        for p,pn in zip([62,69,74] if R.random()<.5 else [64,67,71],(-.4,0,.4)): add(mus,t,bp(tone(hz(p),4.5,.5,1.2,12,1.0,.0012),300,3500),.022*g,pn)
    t+=R.uniform(5,8)
# --- space
m=int(3.2*SR); ir=np.stack([lp(noise(m),3800)*np.exp(-np.arange(m)/SR*2.1) for _ in(0,1)]); ir/=np.sqrt((ir**2).sum(1,keepdims=True))
mus+=np.stack([fftconvolve(mus[c],ir[c])[:N] for c in(0,1)])*.55
amb+=np.stack([fftconvolve(amb[c],ir[c])[:N] for c in(0,1)])*.22
vo=sf.read(f"{W}/vo.wav",dtype="float32")[0]; vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]
vo*=.11/np.sqrt(np.mean(vo[np.abs(vo)>.01]**2))
e=np.convolve(np.abs(vo[::480]),np.hanning(90)/45,"same"); duck=np.interp(T,np.arange(len(e))*.01,1-.45*np.clip(e/.05,0,1)).astype(np.float32)
room=fftconvolve(vo,ir[0][:SR])[:N]*.06
rms=lambda x:np.sqrt(np.mean(x**2)); print("rms vo/mus/amb",rms(vo),rms(mus),rms(amb),"peak",np.abs(mus).max())
mus*=.050/rms(mus); amb*=.022/rms(amb)
fade=np.minimum(1,np.minimum(T/1.5,(TL["dur"]-T)/5)).clip(0)
mix=((mus+amb)*duck+vo+room)*fade; mix=np.tanh(mix*1.1)/1.1
sf.write(f"{W}/mix.wav",mix.T,SR,subtype="PCM_24"); sf.write(f"{W}/music_fx.wav",((mus+amb)*fade).T,SR,subtype="PCM_24")
