import {T,V,mat,clear,mesh,box,cyl,sph,canvasTex,buildWorld,buildRig,makeFish,lettuceGeo,leafM,RIG,SUN} from './world.js';
import {makeChar} from './chars.js';
import {buildPesisir} from './bakau.js';
const q=new URLSearchParams(location.search),RW=+(q.get('w')||720),RH=Math.round(RW*16/9),W=1080,H=1920;
const TL=await (await fetch('/timeline.json')).json(),L=TL.lines;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(RW,RH,false);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,9/16,.05,300);
const rig=buildPesisir(sc);{const pm=new T.PMREMGenerator(ren);const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=p.y>0.?mix(vec3(.9,.95,.95),vec3(.35,.6,.95),p.y):vec3(.34,.36,.22);float s=max(0.,dot(p,normalize(vec3(5.,8.,6.))));c+=vec3(6.,5.2,4.)*pow(s,60.);gl_FragColor=vec4(c,1.);}'})));sc.environment=pm.fromScene(e,.02).texture;sc.environmentIntensity=.55}
const sun=new T.DirectionalLight(0xfff0d2,2.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-4,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=3;sc.add(sun,sun.target);
sc.add(new T.HemisphereLight(0xcfe8ff,0x9a8a5a,.55));const rim=new T.DirectionalLight(0xbfdcff,.7);rim.position.set(-6,4,-5);sc.add(rim);const fill=new T.DirectionalLight(0xffe9d0,.5);fill.position.set(-4,3,8);sc.add(fill);
const R=makeChar('R'),B=makeChar('B');sc.add(R,B);
// ---- pose dasar
const idle={hl:[-.29,.85,.09],hr:[.29,.85,.09]},hips={hl:[-.235,.93,.06],hr:[.235,.93,.06],pl:[-1,.05,-.35],pr:[1,.05,-.35],cl:.7,cr:.7,tl:1.2,tr:1.2},cross={hl:[.13,1.15,.245],hr:[-.13,1.10,.265],pl:[-.9,-.5,.35],pr:[.9,-.5,.35],cl:.5,cr:.5,tl:.2,tr:.2};
const open2=t=>({hl:[-.33,1.08+.04*Math.sin(t*3),.3],hr:[.33,1.10+.05*Math.sin(t*3.4+1),.3],cl:.12,cr:.12,tl:-1.2,tr:-1.2});
const presentR=t=>({hl:[-.27,.92,.12],hr:[.42,1.28+.04*Math.sin(t*2.6),.22],cr:.06,tr:-1.0,pr:[.5,-.8,-.2]});
const presentL=t=>({hr:[.27,.92,.12],hl:[-.42,1.28+.04*Math.sin(t*2.6),.22],cl:.06,tl:-1.0,pl:[-.5,-.8,-.2]});
const laugh=t=>({hl:[-.07,1.04,.30],hr:[.1,.99,.31],cl:.25,cr:.25,lean:-.10+.05*Math.sin(t*13),pitch:-.16+.05*Math.sin(t*13),smile:1,lid:.5,brow:.6,bt:-.3});
const C=(a,b,ta,tb,fov=35)=>({a:V(...a),b:V(...b),ta:V(...ta),tb:V(...(tb||ta)),fov});
// tiap shot: cam, B:[x,z,rot,pose], R:[...]
const two={B:[-.42,1.25,.55],R:[.42,1.25,-.55]};
const point={cr:[.95,.95,.95,0]},holdB={hl:[-.28,.95,.12],hr:[.16,1.13,.36],cr:.7,tr:-.4};
const CB=C([0,1.53,3.0],[-.1,1.51,2.5],[-.4,1.43,1.25]),CR=C([0,1.55,3.3],[.15,1.53,2.8],[.4,1.43,1.2]),TW=C([0,1.68,5.2],[.03,1.64,4.8],[0,1.38,1.2]);
const S={
 h_laugh:{cuts:[[0,{cam:C([.15,1.5,3.2],[-.05,1.5,2.7],[-.38,1.42,1.25]),B:t=>({...laugh(t),big:1.3})}],[.16,{cam:C([-.1,1.75,5.3],[.1,1.66,4.7],[0,1.38,1.2]),B:t=>({...hips,hr:[.16,1.3+.03*Math.sin(t*6),.34],...point,pr:undefined,tr:0,smile:.5,brow:.9,bt:.1,big:1.25,yaw:.2,lid:.15}),R:t=>({...hips,smile:.15,brow:.3,yaw:-.2,gx:-.3})}],[.60,{cam:C([-.2,1.5,3.0],[-.25,1.5,2.5],[-.4,1.42,1.2]),B:t=>({...open2(t),smile:.3,brow:1.2,bt:-.3,lid:.05,big:1.3,yaw:.08*Math.sin(t*4)})}]]},
 h_raka:{cuts:[[0,{cam:CR,R:t=>({...idle,hr:[.2,1.34,.33],...point,smile:.5,brow:.5,yaw:.03})}],[.40,{stage:'under',cam:C([.9,.9,2.6],[-.5,.75,2.0],[.1,.75,-.5],[0,.7,-.5],42),hide:1}]]},
 h_tambak:{cuts:[[0,{cam:C([-.1,1.55,3.3],[-.3,1.52,2.7],[-.4,1.4,1.25]),B:t=>({hl:[-.3,1.1,.28],hr:[.34,1.25+.05*Math.sin(t*7),.28],cl:.1,cr:.05,tr:-1,tl:-1,smile:.55,brow:.9,lid:.3,big:1.25,ask:1,tilt:.08})}]]},
 h_nar:{cuts:[[0,{stage:'under',pred:1,cam:C([0,2.5,3.6],[0,1.05,1.9],[0,1.2,-.6],[0,.8,-.7],44),hide:1}]]},
 u_root:{cuts:[[0,{cam:C([1.1,1.5,2.4],[.5,.75,1.1],[-.9,.9,-1.6],[-1.1,.5,-1.7],38),hide:1,tag:1}],[.30,{stage:'under',pred:1,tag:1,cam:C([-.9,.8,2.3],[.6,.7,1.8],[-.2,.7,-.6],[.15,.72,-.6],42),hide:1}]]},
 u_tide:{cuts:[[0,{stage:'tide',tag:2,cam:C([-1.0,2.5,7.0],[.6,2.3,6.7],[0,1.12,0],[0,1.1,0],35),hide:1}]]},
 b_crab:{cuts:[[0,{cam:C([0,1.55,3.7],[-.2,1.52,3.2],[-.3,1.4,1.25]),B:t=>({hl:[-.34,1.34,.28],cl:0,tl:-1,hr:[.19+.03*Math.sin(t*23),1.24+.025*Math.sin(t*19),.35],cr:[0,.9,.9,.9],smile:-.5,brow:1.4,bt:-.7,lid:0,big:1.4,crab:1,yaw:.1+.08*Math.sin(t*17),lean:-.06})}]]},
 b_hide:{cuts:[[0,{cam:CB,B:t=>({...idle,hl:[-.1,1.33,.27],cl:.5,tl:.6,smile:.35,brow:.8,ask:1,lid:.15,yaw:.03,tilt:-.07})}]]},
 u_nurse:{cuts:[[0,{stage:'under',tag:3,cam:C([.6,.65,1.5],[-.5,.75,1.9],[.1,.72,-.7],[-.1,.75,-.7],42),hide:1}],[.56,{stage:'under',gone:1,tag:3,cam:C([-.6,.95,2.7],[.2,1.05,3.1],[0,.9,-.5],[.5,.95,-.4],44),hide:1}]]},
 r_note:{cuts:[[0,{cam:CR,tag:4,R:t=>({...idle,hr:[.19,1.4+.02*Math.sin(t*7),.32],...point,smile:.15,brow:.5,bt:.2,yaw:.03})}]]},
 d_leaf:{cuts:[[0,{cam:C([.9,1.2,1.5],[.4,.75,.5],[.05,1.5,-1.9],[.1,.05,-1.9],42),fall:1,hide:1,tag:5}],[.40,{stage:'leaf',tag:5,cam:C([.5,1.05,1.75],[-.25,.85,1.35],[0,.2,0],[0,.14,0],38),hide:1}]]},
 b_titus:{cuts:[[0,{cam:CB,B:t=>({...open2(t),smile:-.1,brow:1.1,bt:-.2,ask:1,lid:.05,big:1.2,yaw:.02,tilt:.1})}]]},
 d_chain:{cuts:[[0,{stage:'chain',chain:1,cam:C([0,1.42,4.45],[0,1.42,4.38],[0,1.42,0]),hide:1}]]},
 b_leaf:{cuts:[[0,{cam:CB,B:t=>({...idle,hl:[-.1,1.33,.27],cl:.5,tl:.6,smile:.2,brow:.9,lid:.05,yaw:.02,ask:1})}]]},
 r_link:{cuts:[[0,{cam:CR,R:t=>({...open2(t),smile:.8,brow:.5,yaw:.03})}]]},
 n_boat:{cuts:[[0,{boat:1,tag:6,cam:C([-1.0,1.35,1.3],[.5,1.15,.5],[.1,.5,-3],[.05,.5,-3],38),hide:1}],[.55,{boat:1,up:1,tag:6,cam:C([1.0,1.05,-.9],[.55,1.0,-1.15],[.1,.45,-3.0],[.05,.45,-3.0],38),hide:1}]]},
 n_wave:{cuts:[[0,{stage:'wave',tag:7,cam:C([1.6,4.1,5.6],[-.9,3.6,5.5],[0,.35,-.05],[0,.38,0],35),hide:1}]]},
 n_split:{cuts:[[0,{stage:'split',tag:8,cam:C([0,5.2,8.4],[.0,4.6,7.6],[0,.25,.1],[0,.28,.1],35),hide:1}]]},
 b_wallet:{cuts:[[0,{cam:C([0,1.55,3.3],[-.25,1.52,2.6],[-.4,1.42,1.25]),B:t=>({hl:[-.3,1.36,.25],hr:[.3,1.36,.25],cl:0,cr:0,tl:-.6,tr:-.6,smile:.3,brow:1.4,bt:-.3,lid:0,big:1.35,yaw:-.03})}]]},
 b_pond:{cuts:[[0,{cam:C([-.2,1.5,2.7],[-.3,1.5,2.5],[-.4,1.43,1.25]),B:t=>({hl:[-.08,1.3,.28],hr:[.08,1.3,.28],cl:.3,cr:.3,tl:.6,tr:.6,smile:-.3,brow:.8,bt:-.8,lid:.15,tilt:.08})}]]},
 r_pond:{cuts:[[0,{cam:TW,tag:9,R:t=>({hl:[-.2,1.2+.03*Math.sin(t*6),.34],hr:[.3,.9,.1],cl:0,tl:.1,smile:.45,brow:.35,yaw:-.15,gx:-.2}),B:t=>({...hips,smile:-.1,lid:.2,yaw:.2,brow:.4,ask:1})}]]},
 r_future:{cuts:[[0,{cam:CR,R:t=>({...presentR(t),smile:.7,brow:.4,yaw:.03})}]]},
 b_sorry:{cuts:[[0,{cam:C([0,1.62,5.1],[-.05,1.58,4.5],[0,1.38,1.2],[-.05,1.4,1.2]),B:t=>({hl:[-.1,1.02,.28],hr:[.1,1.02,.28],cl:.5,cr:.5,tl:.5,tr:.5,smile:-.35,brow:.5,bt:-.9,lid:.38,pitch:.2,gy:-.3,yaw:.1,lean:.05}),R:t=>({...idle,smile:.3,brow:.35,bt:-.3,yaw:-.35,gx:-.35})}]]},
 r_wise:{cuts:[[0,{cam:CR,R:t=>({...open2(t),smile:.45,brow:.35,bt:-.15,yaw:.03})}],[.50,{stage:'under',cam:C([.5,.55,1.3],[-.4,.7,1.7],[.1,.5,-.5],[0,.65,-.6],42),hide:1}]]},
 b_plant:{cuts:[[0,{cam:C([0,1.55,3.5],[-.25,1.52,2.9],[-.38,1.4,1.25]),B:t=>({...holdB,hl:[-.34,1.4+.04*Math.sin(t*8),.25],cl:0,tl:-.8,bibit:1,smile:.95,brow:1.2,bt:-.2,lid:.05,big:1.25})}]]},
 s_restore:{cuts:[[0,{cam:CR,R:t=>({hl:[-.24,1.3,.34],hr:[.24,1.3,.34],cl:0,cr:0,tl:.1,tr:.1,smile:-.1,brow:1,bt:.1,lid:.03,yaw:.02,big:1.1})}],[.17,{stage:'restore',tag:10,cam:C([1.2,2.7,4.7],[-.7,2.4,4.5],[0,.72,0],[0,.72,0],35),hide:1}]]},
 b_ready:{cuts:[[0,{cam:C([0,1.55,3.4],[-.25,1.52,2.8],[-.38,1.42,1.25]),B:t=>({hl:[-.28,.95,.12],hr:[.24,1.48+.03*Math.sin(t*7),.25],cr:1,tr:-1,smile:.85,brow:.8,bt:.3,lid:.1,big:1.2})}]]},
 r_end:{cuts:[[0,{cam:TW,R:t=>({...open2(t),smile:.7,brow:.4,yaw:-.15}),B:t=>({...hips,smile:.7,lid:.25,yaw:.25,brow:.4,pitch:.06*Math.sin(t*4)})}]]},
 end_drone:{cuts:[[0,{air:1,cam:C([-2,2.4,5.5],[3.5,8.5,9.5],[0,1.2,-3],[0,.5,-9],44),B:t=>({...presentL(t),smile:.8,yaw:-.2}),R:t=>({...presentR(t),smile:.8,yaw:.2}),sil:1}],[.50,{stage:'under',cam:C([-.8,.8,2.3],[.5,.9,1.9],[0,.75,-.6],[0,.8,-.6],42),hide:1}]]},
 end_kids:{cuts:[[0,{boat:1,up:1,cam:C([1.2,1.6,1.6],[-.7,1.9,2.2],[0,.7,-3],[0,1.0,-3.4],40),hide:1}],[.52,{stage:'restore',cam:C([.5,1.5,2.9],[-.3,1.4,2.6],[0,.72,0],[0,.72,0],36),hide:1}]]},
 end_pose:{cuts:[[0,{cam:C([0,1.72,5.5],[0,1.66,4.9],[0,1.55,1.2],[0,1.55,1.2],37),front:1,sil:1,B:t=>({...holdB,hl:[-.3,1.4,.2],cl:1,tl:.5,smile:1,brow:.7,lid:.2,bibit:1}),R:t=>({hl:[-.27,.92,.12],hr:[.2,1.16,.35],cr:.6,tr:-.5,smile:.95,brow:.5,satu:1})}]]},
};

const lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
function blendPose(a,b,k){if(k>=1||!a)return b;const o={...b};for(const n of['hl','hr'])o[n]=(b[n]||idle[n]).map((v,i)=>lerp((a[n]||idle[n])[i],v,k));for(const n of['yaw','pitch','tilt','brow','bt','smile','lean'])o[n]=lerp(a[n]||0,b[n]||0,k);return o}
function envAt(t,a){const f=t*TL.fps,i=Math.floor(f);return lerp(a[i]||0,a[i+1]||0,f-i)}
const listB=t=>({...idle,smile:0,yaw:.3}),listR=t=>({...idle,smile:.25,yaw:-.3});
// ------- lapisan 2D
const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d');document.body.appendChild(out);out.style.width='360px';
const F=(s,w=900)=>`${w} ${s}px "Inter Display","Inter",sans-serif`;
const YEL='#FFE11A';
L.forEach(l=>{const words=[];let on=false;l.sub.split(/(\*)/).forEach(p=>{if(p=='*'){on=!on;return}const a=p.split(' ');a.forEach((w,i)=>{if(!w)return;if(i==0&&!p.startsWith(' ')&&words.length&&/^[^\w]/.test(w)){words.at(-1).w+=w;return}words.push({w,y:on})})});
  const ch=[];let cur=[],n=0;words.forEach((w,i)=>{cur.push(w);n+=w.w.length+1;const nx=words[i+1];if((n>=22&&!(w.y&&nx&&nx.y))||(/[.!?]$/.test(w.w)&&n>4)||(/[,:]$/.test(w.w)&&n>11)||i==words.length-1){ch.push(cur);cur=[];n=0}});const ln=c=>c.map(w=>w.w).join(' ').length;for(let i=ch.length-1;i>0;i--)if((ln(ch[i])<10||ln(ch[i-1])<8)&&ln(ch[i])+ln(ch[i-1])<34&&!/[.!?]$/.test(ch[i-1].at(-1).w)||ln(ch[i])<9&&ln(ch[i])+ln(ch[i-1])<30&&!ch[i].some(w=>w.y)){ch[i-1].push(...ch[i]);ch.splice(i,1)}if(ch.length>1&&ch.at(-1).map(w=>w.w).join(' ').length<7){const x=ch.pop();ch.at(-1).push(...x)}
  const cost=c=>c.reduce((s,w)=>s+w.w.replace(/\W/g,'').length+1+(/[.!?]/.test(w.w)?3.5:/[,:]/.test(w.w)?2:0),0);const tot=ch.reduce((s,c)=>s+cost(c),0);let a=l.t0;l.ch=ch.map(c=>{const d=(l.t1-l.t0)*cost(c)/tot,o={c,a,b:a+d};a+=d;return o})});
function rr(x,y,w,h,r,f,s,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||4;g.stroke()}}
function otext(s,x,y,size,fill='#fff',lw=.2,al='center',w=900){g.font=F(size,w);g.textAlign=al;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*lw;g.strokeStyle='rgba(12,14,10,.95)';g.strokeText(s,x,y);g.fillStyle=fill;g.fillText(s,x,y)}
function subtitle(t,y0){const l=L.find(l=>t>=l.t0-.05&&t<l.t1+.25);if(!l)return;const c=l.ch.findLast(c=>t>=c.a-.05)||l.ch[0];let size=74;g.font=F(size);const sp=size*.27;const rows=[[]];let w=0;c.c.forEach(k=>{const m=g.measureText(k.w).width;if(w+m>860&&rows.at(-1).length){rows.push([]);w=0}rows.at(-1).push([k,m]);w+=m+sp});
  const pop=1+.10*Math.max(0,1-(t-c.a)/.12);g.save();g.translate(540,y0);g.scale(pop,pop);rows.forEach((r,i)=>{const tw=r.reduce((s,a)=>s+a[1],0)+sp*(r.length-1);let x=-tw/2;r.forEach(([k,m])=>{otext(k.w,x,(i-(rows.length-1)/2)*92,size,k.y?YEL:'#fff',.22,'left');x+=m+sp})});g.restore()}
const P3=(v)=>{const p=v.clone().project(cam);return[(p.x+1)/2*W,(1-p.y)/2*H]};
function chip(s,x,y,c,k=1,size=46){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.font=F(size,800);const w=g.measureText(s).width+56;rr(-w/2,-size*.85,w,size*1.7,size*.85,'rgba(14,24,18,.86)',c,5);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s,0,3);g.restore()}
const back=(k)=>{k=Math.min(1,Math.max(0,k));const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function step(n,title,c,k){if(k<=0)return;k=back(k);g.save();g.translate(540,300);g.scale(k,k);g.font=F(64);const w=Math.min(960,g.measureText(title).width+190);rr(-w/2,-66,w,132,66,'rgba(14,24,18,.88)',c,6);g.fillStyle=c;g.beginPath();g.arc(-w/2+66,0,50,0,7);g.fill();g.fillStyle='#10180f';g.textAlign='center';g.textBaseline='middle';g.font=F(66);g.fillText(n,-w/2+66,4);g.fillStyle='#fff';g.font=F(64);g.textAlign='left';g.fillText(title,-w/2+136,4);g.restore()}
function banner(s,k,size=84,y=290){if(k<=0)return;g.save();g.translate(540,y);g.rotate(-.03);g.scale(k,k);g.font=F(size);const w=Math.min(980,g.measureText(s).width+90);rr(-w/2,-86,w,172,26,'#e02b20','#fff',7);otext(s,0,6,size,'#fff',.14);g.restore()}
function card(x,y,w,h,c,k){g.save();g.translate(x,y);g.scale(k,k);rr(-w/2,-h/2,w,h,34,'rgba(14,24,18,.88)',c,6);g.textAlign='center';g.textBaseline='middle'}
function two2(x,y,a,b,c,k,w=470){if(k<=0)return;card(x,y,w,150,c,k);g.fillStyle=c;g.font=F(52);g.fillText(a,0,-27);g.fillStyle='#fff';g.font=F(36,700);g.fillText(b,0,36);g.restore()}
function overlay(t,l,cut,ct){
  const gr=g.createRadialGradient(540,900,700,540,960,1250);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(6,12,12,.45)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const lt=t-l.t0,d=l.t1-l.t0,tag=cut.tag,at=f=>back((lt-f*d)/.3)*(lt>f*d?1:0),OR='#ffb03a',GR='#7ee04a',BL='#3ec8ff',RD='#ff5a4a',op=lt/.3+.3;
  if(l.shot=='h_laugh'&&lt>1.3&&lt<7.8)banner('HUTAN TAK BERGUNA?!',at(1.4/d),80);
  if(l.shot=='h_raka'&&cut.stage)chip('RUMAH ikan, udang, kepiting',540,300,YEL,back(ct/.3),58);
  if(l.shot=='h_tambak')banner('BABAT JADI TAMBAK?!',at(.35),74);
  if(l.shot=='h_nar'){const k=at(.35);if(k){g.save();g.translate(540,330);g.scale(k,k);otext('RAHASIA',0,-60,150,YEL,.16);otext('DI BALIK AKAR',0,70,96,'#fff',.17);g.restore()}}
  if(tag==1){step('1','TEMPAT BERLINDUNG',GR,op);if(cut.stage){const k=at(.72);if(k)chip('Pemangsa lebih sulit masuk',540,440,YEL,k,50)}}
  if(tag==2){const f=ct/(d+.3),hi=f<.5;step('1',hi?'AIR PASANG':'AIR SURUT',hi?BL:OR,hi?op:(f-.5)*12);chip(hi?'Ikan kecil masuk ke sela akar':'Kepiting mencari makan',540,440,hi?BL:OR,hi?at(.12):back((f-.62)*9)*(f>.62),50)}
  if(tag==3){step('1','NURSERY GROUND',GR,op);const k=at(.24);if(k&&!cut.gone)chip('Tempat asuhan anak ikan',540,440,YEL,k,52);if(cut.gone){const q=back((ct-.5)/.3)*(ct>.5);if(q)chip('Sudah besar → perairan lain',540,440,BL,q,52)}}
  if(tag==4){const k=at(.2);if(k)chip('Tidak semua ikan laut!',540,290,RD,k,62)}
  if(tag==5){step('2','DAUN → DETRITUS',OR,op);if(cut.stage){const k=at(.62);if(k)chip('Mikroorganisme mengurai',540,440,GR,k,50)}}
  if(cut.chain){step('2','RANTAI MAKANAN',OR,op);const f=ct/(d+.25),K=a=>back((f-a)*9)*(f>a),px=(x,y)=>P3(V(x,y,0));
   [[.91,'Detritus + mikroba',OR,.02,92],[1.25,'Hewan kecil',YEL,.19,68],[1.66,'Udang & ikan kecil','#ff9fb0',.46,112],[2.14,'Ikan besar',BL,.80,128]].forEach(([y,s,c,a,oy],i)=>{const p=px(0,y),k=K(a);if(k)chip(s,540,p[1]+oy,c,k,40);if(i&&k)otext('↑',540,[0,1226,962,700][i]+6*Math.sin(t*6),72,YEL,.17)})}
  if(l.shot=='r_link')chip('Semua saling terhubung',540,290,GR,at(.35),60);
  if(tag==6){step('3','UNTUK NELAYAN',BL,op);const k=at(.55);if(k)chip('Ikan • Udang • Kepiting',540,440,YEL,k,52)}
  if(tag==7){step('3','PELINDUNG PANTAI',BL,op);[['Memerangkap lumpur',.10,OR],['Meredam tenaga ombak',.42,BL],['Mengurangi abrasi',.72,GR]].forEach((m,i)=>{const k=at(m[1]);if(k)chip('✓ '+m[0],540,436+i*98,m[2],k,46)})}
  if(tag==8){banner('KALAU BAKAU RUSAK?',at(.02),80);two2(275,1665,'TERJAGA','habitat dan pantai aman',GR,at(.15));two2(805,1665,'RUSAK','habitat hilang, terkikis',RD,at(.35))}
  if(tag==9){const k=at(.28),q=at(.66);if(k)chip('✓ Tambak di lokasi yang tepat',540,280,GR,k,50);if(q)chip('✗ Jangan membabat bakau',540,390,RD,q,50)}
  if(tag==10){step('4','TANAM DENGAN ILMU',GR,ct/.3+.3);[['Jenis cocok dengan lokasi',.20],['Pasang surut',.54],['Aliran air',.68],['Jenis tanah',.82]].forEach((m,i)=>{const k=at(m[1]);if(k)chip('✓ '+m[0],540,436+i*94,[YEL,BL,BL,OR][i],k,45)})}
  if(l.shot=='b_plant')banner('SEMBARANG TEMPAT?!',at(.62),80);
  if(l.shot=='b_ready')chip('Jaga yang sudah ada dulu',540,290,GR,at(.4),58);
  if(l.shot=='end_pose'){[['JAGA BAKAU,',.02,'#fff',-150,104],['JAGA IKAN,',.30,'#fff',-35,104],['JAGA MASA DEPAN',.50,YEL,85,98],['PERIKANAN!',.62,YEL,195,112]].forEach(m=>{const k=at(m[1]);if(k){g.save();g.translate(540,350+m[3]);g.scale(k,k);otext(m[0],0,0,m[4],m[2],.17);g.restore()}})}
  if(l.shot!='end_pose')subtitle(t,cut.chain?1590:1385);else if(t>l.t1+.5){g.globalAlpha=Math.min(1,(t-l.t1-.5)/.4);g.font=F(30,600);g.textAlign='center';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='rgba(0,0,0,.7)';['Konten edukasi bebas, bukan terbitan resmi','kementerian atau lembaga pemerintah'].forEach((s,i)=>{g.strokeText(s,540,1700+i*42);g.fillStyle='#fff';g.fillText(s,540,1700+i*42)});g.globalAlpha=1}
  if(t>TL.dur-.7){g.fillStyle=`rgba(0,0,0,${ease((t-TL.dur+.7)/.65)})`;g.fillRect(0,0,W,H)}
  const fl=TL.ends.find(x=>Math.abs(t-x)<.16);if(fl){g.fillStyle=`rgba(235,255,250,${.85*(1-Math.abs(t-fl)/.16)})`;g.fillRect(0,0,W,H)}
}

function placeProps(G,p,t){for(const k in G.prop)G.prop[k].visible=false;const h=p.hr||[0,1.2,.35];const on=(k,x,y,z)=>{const o=G.prop[k];o.visible=true;o.position.set(h[0]+x,h[1]+y,h[2]+z);return o};if(p.crab){const o=on('crab',.02,.07,.07);o.rotation.set(1.0,-.2,-.5+.25*Math.sin(t*15));o.anim(t*1.6,1.6)}if(p.bibit){const o=on('bibit',-.04,-.10,.05);o.rotation.set(.05,t*.1,.06*Math.sin(t*5))}if(p.satu){const o=on('satu',-.05,.02,.05);o.rotation.set(0,.4,.04*Math.sin(t*3))}}

window.frame=(t,o={})=>{
  let li=0;for(let i=0;i<L.length;i++)if(L[i].cut<=t+1e-6)li=i;const l=L[li],end=li+1<L.length?L[li+1].cut:TL.dur,sh=S[l.shot];
  const ld=l.t1-l.t0,cs=sh.cuts.map((c,i)=>i?l.t0+c[0]*ld:l.cut);let ci=0;cs.forEach((c,i)=>{if(c<=t+1e-6)ci=i});const cut=sh.cuts[ci][1],cb=cs[ci],ce=ci+1<cs.length?cs[ci+1]:end,ct=t-cb,k=ease(ct/(ce-cb)*.92+.04);
  const m=cut.cam;cam.fov=m.fov;cam.position.lerpVectors(m.a,m.b,k);const ta=V().lerpVectors(m.ta,m.tb,k);cam.position.x+=.006*Math.sin(t*1.3);cam.position.y+=.005*Math.sin(t*1.7);if(l.shot=='b_crab'&&ct<.4)cam.position.x+=.03*Math.sin(t*70)*(1-ct/.4);cam.updateProjectionMatrix();cam.lookAt(ta);cam.updateMatrixWorld();
  sun.target.position.set(ta.x*.7,.8,Math.min(ta.z,.8)*.7);sun.position.copy(sun.target.position).addScaledVector(SUN,1.2);
  const e=envAt(t,TL.env),br=envAt(t,TL.br);const ft=t-l.t0+.2;rig.update(t,cut,ct,ce-cb);
  B.visible=!cut.hide&&!cut.hideB;R.visible=!cut.hide;const bp=two.B,rp=cut.Rp||two.R;B.position.set(bp[0],0,bp[1]);B.rotation.y=bp[2];R.position.set(rp[0],0,rp[1]);R.rotation.y=rp[2];const one=!cut.hide&&!cut.sil&&!cut.shake&&m.ta.z>1&&Math.abs(m.tb.x)>.25?(m.tb.x<0?'B':'R'):null;if(one){B.visible=one=='B';R.visible=one=='R';B.rotation.y=.2;R.rotation.y=-.2}if(cut.Bp){B.position.set(cut.Bp[0],0,cut.Bp[1]);B.rotation.y=cut.Bp[2]}if(cut.front){B.rotation.y=.12;R.rotation.y=-.12}
  const pv=ci?sh.cuts[ci-1][1]:null,fade=ease(ct/.3);const mk=(w,d)=>{const f=cut[w]||d,a=f(t);return a};let pb=mk('B',listB),pr=mk('R',listR);
  if(cut.shake){const wave=.035*Math.sin(t*11)*ease(ct/.3)*(1-ease((ct-1.6)/.4));const wp=V(0,1.12+wave,1.45);B.rotation.y=.95;R.rotation.y=-.95;B.position.x=-.38;R.position.x=.38;B.updateMatrixWorld();R.updateMatrixWorld();const a=B.worldToLocal(wp.clone().add(V(-.03,0,0))),b=R.worldToLocal(wp.clone().add(V(.03,0,0)));pb.hr=a.toArray();pr.hr=b.toArray();pb.cr=pr.cr=.45;pb.tr=pr.tr=0;pb.yaw=-.25;pr.yaw=.25}
  // gerak masuk pose
  const start={...idle,smile:.1};pb=blendPose(start,pb,lerp(.6,1,fade));pr=blendPose(start,pr,lerp(.6,1,fade));
  const bo=l.who=='B'&&!cut.sil?e:(pb.op||0),ro=l.who=='R'&&!cut.sil?e:(pr.op||0);B.pose(pb,t,bo,br,1.3);R.pose(pr,t+.7,ro,br,4.1);placeProps(B,pb,t);placeProps(R,pr,t);
  ren.render(sc,cam);g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(ren.domElement,0,0,W,H);if(!o.clean)overlay(t,l,cut,ct);return out};
window.api={sc,cam,ren,B,R,rig,V,out,g,otext,rr,F,two,sun,S,placeProps,T};
await document.fonts.ready;window.frame(1);window.ready=1;
