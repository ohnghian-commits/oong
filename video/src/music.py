"""Original score + ambience, ducked under narration. Usage: music.py <builddir>"""
import json,sys,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;B=sys.argv[1];TL=json.load(open(B+"/timeline.json"));at={s["id"]:s for s in TL};END=TL[-1]["start"]+TL[-1]["dur"];N=int(END*SR)+1
rg=np.random.default_rng(7);T=lambda i,o=0:at[i]["start"]+o
f=lambda m:440*2**((m-69)/12)
filt=lambda x,k,c:sosfilt(butter(2,c,k,fs=SR,output="sos"),x).astype(np.float32)
mus=np.zeros((2,N),np.float32);wet=np.zeros((2,N),np.float32)
def put(bus,t,x,g=1,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];
    bus[0,i:i+len(x)]+=x*g*np.sqrt((1-pan)/2);bus[1,i:i+len(x)]+=x*g*np.sqrt((1+pan)/2)
def pad(m,d,br=.5):
    n=int((d+3)*SR);t=np.arange(n)/SR;x=np.zeros(n,np.float32)
    for det in(-.07,.04,.09):
        for h in range(1,7):x+=np.sin(2*np.pi*f(m+det)*h*t+rg.random()*6)*(br**(h-1))/h
    e=np.minimum(1,t/2.5)*np.clip((d+3-t)/3,0,1);return (x*e*(1+.12*np.sin(2*np.pi*.17*t+m))).astype(np.float32)/3
def gong(m,d=7):
    t=np.arange(int(d*SR))/SR;x=sum(a*np.sin(2*np.pi*f(m)*r*t)*np.exp(-t*k) for r,a,k in[(1,1,.6),(1.506,.45,.9),(2.02,.5,1.1),(2.74,.3,1.7),(3.76,.18,2.6),(5.1,.1,4)]);return (x*np.minimum(1,t/.006)).astype(np.float32)
def kul(m,d=3):  # kulintangan-like bell
    t=np.arange(int(d*SR))/SR;x=np.sin(2*np.pi*f(m)*t)*np.exp(-t*2)+.4*np.sin(2*np.pi*f(m)*2.01*t)*np.exp(-t*3.5)+.2*np.sin(2*np.pi*f(m)*3.9*t)*np.exp(-t*9);return (x*np.minimum(1,t/.003)).astype(np.float32)
def suling(m,d,m0=None):
    n=int((d+.35)*SR);t=np.arange(n)/SR;p=f(m)*np.ones(n)
    if m0:p=f(m0)+(f(m)-f(m0))*np.clip(t/.14,0,1)
    vib=1+.007*np.clip((t-.35)/.5,0,1)*np.sin(2*np.pi*5.1*t);ph=2*np.pi*np.cumsum(p*vib)/SR
    e=np.minimum(1,t/.09)*np.clip((d+.35-t)/.35,0,1);br=filt(rg.normal(size=n),"band",[1200,5000])*.1
    return ((np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+br)*e*(.85+.15*np.sin(2*np.pi*5.1*t))).astype(np.float32)
def drum(d=1.6,lo=52):
    t=np.arange(int(d*SR))/SR;ph=2*np.pi*np.cumsum(lo+70*np.exp(-t*28))/SR;return (np.sin(ph)*np.exp(-t*4)+.15*rg.normal(size=len(t))*np.exp(-t*50)).astype(np.float32)
# harmony per scene (D minor pentatonic colour)
Dm=[38,50,57,62,65];Bb=[34,46,53,62,65];F=[41,53,57,60,65];Gm=[43,50,55,58,62];C=[36,48,55,60,64];A=[33,45,52,57,62];D=[38,50,57,62,66]
H=dict(island=[Dm,Bb],islandclose=[Gm,A],title=[Dm],map=[F,C],village=[F,Dm],wait=[Gm,Dm],house=[F,C,Bb],arrive=[C,F],steps=[Bb,Gm],hair=[Dm,Bb],voyage=[F,C,Dm],palace=[D,Gm],**{"return":[F,C]},reject=[Gm,Dm,A],curse=[Dm,Bb],storm=[Dm,Gm,A],stone=[Bb,Dm],rocks=[Gm,Dm],region=[F,C],science=[Bb,F],end=[Dm,Bb,F],credits=[D])
lvl=dict(storm=1.5,stone=1.35,title=1.4,curse=1.15,credits=1.1)
for s in TL:
    ch=H[s["id"]];d=s["dur"]/len(ch)
    for i,c in enumerate(ch):
        for j,m in enumerate(c):put(wet,s["start"]+i*d,pad(m,d,.5 if s["id"] in("storm","curse","reject") else .36),(.075 if j else .11)*lvl.get(s["id"],1),(j-2)*.3)
# suling phrases, mostly in narration gaps and scene heads
P=[(74,1),(77,.5),(74,.5),(72,.7),(69,1.8)],[(69,.6),(72,.6),(74,1.2),(72,.4),(69,.4),(67,1.9)],[(74,.5),(77,.5),(79,1.3),(77,.5),(74,2)],[(65,.8),(67,.6),(69,1.4),(67,.5),(62,2.2)]
def phrase(t,k,g=.10,tr=0):
    p0=None
    for m,d in P[k]:x=suling(m+tr,d,p0);put(wet,t,x,g,.15);put(mus,t,x,g*.35,.15);t+=d;p0=m+tr
for t,k in[(T("island",.3),0),(T("title",.4),2),(T("village",.1),1),(T("wait",8.5),3),(T("house",0),0),(T("arrive",0),2),(T("steps",0),3),(T("hair",at["hair"]["dur"]-4.6),1),(T("voyage",0),2),(T("return",0),0),(T("reject",at["reject"]["dur"]-3.5),3),(T("stone",at["stone"]["dur"]-4),3),(T("rocks",0),1),(T("end",0),0),(T("end",at["end"]["dur"]-4),2),(T("credits",1.2),3)]:phrase(t,k)
# bell ostinato
for sc,step,g in[("map",.5,.05),("house",.5,.035),("voyage",.375,.05),("palace",.375,.07),("region",.5,.05),("arrive",.5,.03)]:
    pat=[62,69,65,72,69,74,72,69];i=0;t=T(sc,1)
    while t<T(sc)+at[sc]["dur"]-1:
        if i%8 not in(3,):put(wet,t,kul(pat[i%8]+(12 if i%16==12 else 0)),g,.5*np.sin(i));
        i+=1;t+=step
for t,m,g in[(T("title",.3),38,.34),(T("village"),38,.13),(T("palace",.2),43,.2),(T("palace",5),38,.16),(T("curse",at["curse"]["subs"][2][0]),33,.3),(T("stone",.6),26,.42),(T("stone",at["stone"]["subs"][1][0]),33,.3),(T("stone",at["stone"]["subs"][2][0]),38,.3),(T("end"),38,.16),(T("credits",.2),38,.22)]:put(wet,t,gong(m),g);put(mus,t,gong(m),g*.5)
t=T("curse",at["curse"]["subs"][2][0]);k=0
while t<T("stone",.4):
    put(wet,t,drum(),.13 if t<T("storm") else .3);put(mus,t,drum(),.1 if t<T("storm") else .22);k+=1;t+=(1.2 if t<T("storm") else[.75,.375,.375][k%3])
# reverb
ir=rg.normal(size=(2,int(3.2*SR)))*np.exp(-np.arange(int(3.2*SR))/SR*2.1);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
for c in(0,1):mus[c]+=wet[c]*.6+filt(fftconvolve(wet[c],ir[c])[:N],"low",6000)*.75
# ambience: surf everywhere, storm wind/rain/thunder
tt=np.arange(N)/SR;amb=np.zeros((2,N),np.float32);env=lambda pts:np.interp(tt,*zip(*pts)).astype(np.float32)
a,b=T("storm"),T("stone");se=env([(0,0),(a-3,0),(a+2.5,1),(b+2,.9),(b+7,0),(END,0)])
ind=env([(0,1),(T("title")-.5,1),(T("title")+.5,.5),(T("map"),.25),(T("village")-.5,.25),(T("village")+1,1),(T("curse")-.3,1),(T("curse")+.5,.3),(a-.5,.3),(a+1,1),(T("region"),1),(T("region")+1,.25),(T("science"),1),(T("credits"),1),(END,.3)])
for c in(0,1):
    w=rg.normal(size=N);sw=.45+.55*(.5+.5*np.sin(2*np.pi*tt/7.3+c*.6))**2
    amb[c]=filt(w,"band",[180,1900])*.05*sw*ind+filt(w,"low",420)*.05*ind*(1.2-sw*.5)
    w=rg.normal(size=N);amb[c]+=se*(filt(w,"band",[1500,7000])*.045+filt(w,"band",[90,500])*.16*(.6+.4*np.sin(2*np.pi*tt/3.1+c)))
for o in(2.6,6.4,10.2,13.6,17.2):
    n=int(5*SR);t=np.arange(n)/SR;x=filt(rg.normal(size=n),"low",170)*np.exp(-t*.9)*(1+.8*np.sin(2*np.pi*3.3*t+o)**2)*np.minimum(1,t/.02)+filt(rg.normal(size=n),"high",900)*np.exp(-t*14)*.25;put(amb,a+o+.25,x.astype(np.float32),.75,rg.uniform(-.4,.4))
fd=env([(0,0),(1.5,1),(END-3,1),(END,0)])
# narration chain
raw=subprocess.run(["ffmpeg","-v","error","-i",B+"/narration.wav","-af","highpass=f=70,equalizer=f=130:t=q:w=1:g=3,equalizer=f=350:t=q:w=1:g=-1.5,equalizer=f=3800:t=q:w=1.2:g=1.5,deesser=i=0.3,acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=5dB","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
v=np.zeros(N,np.float32);r=np.frombuffer(raw,np.float32)[:N];v[:len(r)]=r
ir2=rg.normal(size=int(.9*SR))*np.exp(-np.arange(int(.9*SR))/SR*7);ir2/=np.sqrt((ir2**2).sum());vr=filt(fftconvolve(v,ir2)[:N],"band",[250,4500])
duck=np.zeros(N,np.float32)
for s in TL:
    for x,y,_ in s["subs"]:duck[int((s["start"]+x-.3)*SR):int((s["start"]+y+.15)*SR)]=1
h=np.hanning(int(.7*SR));duck=np.clip(fftconvolve(duck,h/h.sum(),"same"),0,1)
mg=10**(-7.5*duck/20);ag=10**(-5*duck/20)
rms=lambda x:np.sqrt((x**2).mean());act=v[duck>.9]
mus*=.42*rms(act)/rms(mus)  # about -7.5 dB in the gaps, -15 dB under speech;print("voice rms",rms(act),"music",rms(mus),"amb",rms(amb))
o=np.stack([v+vr*.07+mus[c]*mg*fd+amb[c]*ag*fd*1.0 for c in(0,1)],1).astype(np.float32);o/=max(1,abs(o).max()/.95)
o.tofile(B+"/mix.f32")
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i",B+"/mix.f32","-af","loudnorm=I=-14:TP=-1.5:LRA=11",'-ar',str(SR),B+"/mix.wav"],check=True)
