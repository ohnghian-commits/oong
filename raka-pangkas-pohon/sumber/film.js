import {T,V,mat,clear,mesh,box,cyl,sph,canvasTex,buildWorld,buildRig,makeFish,lettuceGeo,leafM,RIG,SUN} from './world.js';
import {makeChar} from './chars.js';
import {buildKebunBuah} from './kebun.js';
const q=new URLSearchParams(location.search),RW=+(q.get('w')||720),RH=Math.round(RW*16/9),W=1080,H=1920;
const TL=await (await fetch('/timeline.json')).json(),L=TL.lines;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(RW,RH,false);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,9/16,.05,300);
const world=buildWorld(sc),rig=buildKebunBuah(sc);{const pm=new T.PMREMGenerator(ren);const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=p.y>0.?mix(vec3(.9,.95,.95),vec3(.35,.6,.95),p.y):vec3(.34,.36,.22);float s=max(0.,dot(p,normalize(vec3(5.,8.,6.))));c+=vec3(6.,5.2,4.)*pow(s,60.);gl_FragColor=vec4(c,1.);}'})));sc.environment=pm.fromScene(e,.02).texture;sc.environmentIntensity=.55}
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
const point={cr:[.95,.95,.95,0]};
const CB=C([0,1.53,3.0],[-.1,1.51,2.5],[-.4,1.43,1.25]),CR=C([0,1.55,3.3],[.15,1.53,2.8],[.4,1.43,1.2]),TW=C([0,1.68,5.2],[.03,1.64,4.8],[0,1.38,1.2]);
const snp=(t,o={})=>({hl:[.16,1.36,.34],cl:.5,tl:.4,hr:[.30,1.44+.012*Math.sin(t*4),.24],cr:.65,tr:-.3,pr:[.8,-.5,-.1],gt:1,smile:.2,brow:.15,bt:.1,yaw:.38,pitch:-.12,gx:.3,gy:.2,lid:.22,...o});
const gtH=t=>({hl:[-.28,.9,.1],hr:[.18,1.16,.35],cr:.7,tr:-.4,gt:1});
const S={
 h_laugh:{cuts:[[0,{pt:1,Rp:[.42,1.25,-.12],cam:C([.5,1.66,5.3],[.22,1.64,6.0],[.5,1.5,1.2],[.25,1.42,1.2]),R:t=>snp(t),B:t=>({...laugh(t),yaw:.2,big:1.25}),sil:0}],[.30,{cam:C([-.1,1.55,3.3],[-.28,1.52,2.6],[-.4,1.42,1.25]),B:t=>({hl:[-.28,.95,.12],hr:[.2,1.34+.04*Math.sin(t*7),.34],...point,smile:.6,brow:1,bt:-.1,lid:.1,big:1.3,yaw:.1+.05*Math.sin(t*5)})}]]},
 h_habis:{cuts:[[0,{pt:1,ps:9,cam:C([0,1.72,5.0],[.03,1.66,4.6],[0,1.4,1.2]),B:t=>({...open2(t),smile:.3,brow:1.1,big:1.25,yaw:.25,lid:.12}),R:t=>({...gtH(t),smile:.15,brow:.3,yaw:-.2,gx:-.3})}]]},
 h_raka:{cuts:[[0,{cam:CR,R:t=>({...gtH(t),hl:[-.3,1.12+.03*Math.sin(t*3),.3],cl:.1,tl:-1.1,smile:.5,brow:.4,yaw:.03})}]]},
 s_pilih:{cuts:[[0,{stage:'pilih',off:.6,ld:9.81,tag:1,cam:C([.5,1.8,7.6],[-.2,1.8,6.6],[0,1.6,0],[0,1.7,.2]),hide:1}]]},
 s_dua:{cuts:[[0,{stage:'dua',tag:2,cam:C([-.5,1.7,9.4],[.3,1.6,8.8],[0,1.05,0]),hide:1}]]},
 b_kumis:{cuts:[[0,{cam:CB,B:t=>({...open2(t),smile:0,brow:1,ask:1,lid:.1,big:1.2,yaw:.04,tilt:.06})}],[.42,{cam:C([-.3,1.5,2.5],[-.36,1.48,2.1],[-.4,1.45,1.25]),B:t=>({hl:[-.28,.95,.12],hr:[.13,1.445+.006*Math.sin(t*9),.25],cr:[.9,.9,.6,.1],tr:.7,pr:[.9,-.5,.1],smile:-.1,brow:1.2,bt:-.5,lid:.08,big:1.1,yaw:-.03})}]]},
 r_bantu:{cuts:[[0,{cam:CR,R:t=>({...gtH(t),hr:[.2,1.28,.33],smile:.5,brow:.4,yaw:.03})}]]},
 s_gelap:{cuts:[[0,{stage:'dua',mode:'cahaya',tag:3,cam:C([-.4,2.1,9.2],[-.5,2.0,7.0],[0,1.45,0],[-.5,1.4,0]),hide:1}],[.58,{stage:'satu',gelap:1,tag:3,cam:C([.5,.75,2.5],[.2,.7,2.2],[0,1.75,0],[0,1.8,0],50),hide:1}]]},
 s_terang:{cuts:[[0,{stage:'satu',tag:4,cam:C([.9,1.9,6.6],[-.6,1.8,6.0],[0,1.4,0],[0,1.35,0]),hide:1}]]},
 s_foto:{cuts:[[0,{stage:'foto',tag:5,cam:C([-.1,1.7,9.0],[.1,1.65,8.6],[-.02,1.22,0],[-.02,1.22,0]),hide:1}],[.60,{stage:'satu',gula:1,tag:6,cam:C([.5,1.6,5.9],[-.5,1.6,5.5],[0,1.25,0]),hide:1}]]},
 r_imbang:{cuts:[[0,{cam:CR,R:t=>({...open2(t),smile:.45,brow:.35,yaw:.03})}]]},
 s_lembap:{cuts:[[0,{stage:'dua',mode:'lembap',tag:7,cam:C([.4,1.9,9.2],[-.2,1.8,8.6],[0,1.15,0]),hide:1}],[.62,{stage:'sakit',tag:8,cam:C([.25,1.5,4.3],[-.12,1.46,3.8],[0,1.42,.2]),hide:1}]]},
 s_angin:{cuts:[[0,{stage:'dua',mode:'angin',tag:9,cam:C([-.4,1.75,9.2],[.35,1.7,8.6],[0,1.15,0]),hide:1}]]},
 b_sehat:{cuts:[[0,{cam:CB,B:t=>({...idle,hl:[-.1,1.33,.27],cl:.5,tl:.6,smile:.5,brow:.9,lid:.1,yaw:.03,tilt:-.05})}]]},
 r_betul:{cuts:[[0,{cam:C([.1,1.55,3.0],[.15,1.53,2.8],[.4,1.43,1.2]),R:t=>({...idle,hr:[.2,1.34,.33],cr:[.95,.95,.95,.95],tr:-.2,smile:.9,brow:.5,yaw:.03})}]]},
 s_vg:{cuts:[[0,{stage:'vg',tag:10,cam:C([0,1.45,5.3],[0,1.4,4.9],[0,1.05,0]),hide:1}]]},
 s_tunas:{cuts:[[0,{stage:'tunas',tag:11,cam:C([.3,1.6,4.6],[-.2,1.55,4.2],[0,1.2,0],[0,1.28,0]),hide:1}]]},
 b_gundul:{cuts:[[0,{cam:C([0,1.55,3.4],[-.3,1.52,2.5],[-.4,1.42,1.25]),B:t=>({hl:[-.24,1.28+.03*Math.sin(t*9),.3],hr:[.24,1.28+.03*Math.sin(t*9+1),.3],cl:.6,cr:.6,smile:1,brow:1.2,bt:.1,lid:.02,big:1.3,yaw:.05*Math.sin(t*6)})}]]},
 s_berat:{cuts:[[0,{cam:CR,tag:12,R:t=>({hl:[-.24,1.3,.34],hr:[.24,1.3,.34],cl:0,cr:0,tl:.1,tr:.1,smile:-.15,brow:1.0,bt:.15,lid:.03,yaw:.02})}],[.20,{stage:'berat',la:2.1,tag:13,cam:C([.3,1.8,9.3],[-.2,1.7,8.7],[0,1.1,0]),hide:1}]]},
 r_tahu:{cuts:[[0,{pt:2,cam:C([0,1.68,4.9],[.05,1.64,4.5],[.05,1.42,1.2]),R:t=>({...gtH(t),hr:[.28,1.38,.26],smile:.35,brow:.3,yaw:-.1,gx:-.2}),B:t=>({...hips,smile:.1,lid:.15,yaw:.25,brow:.6,ask:1,pitch:.04*Math.sin(t*4)})}]]},
 s_gunting:{cuts:[[0,{stage:'gunting',ld:4.36,tag:14,cam:C([.5,1.6,4.3],[.1,1.45,3.9],[.2,1.35,0],[.2,1.2,0]),hide:1}]]},
 b_malu:{cuts:[[0,{cam:C([0,1.62,5.0],[-.05,1.58,4.5],[0,1.4,1.2]),B:t=>({...idle,hr:[.25,1.58,.1],cr:.2,tr:1,smile:-.35,brow:.8,bt:-.8,lid:.25,yaw:.12,tilt:.06}),R:t=>({...gtH(t),smile:.4,brow:.35,yaw:-.3,gx:-.3})}],[.45,{cam:CB,B:t=>({...idle,hr:[.25,1.58,.1],cr:.2,tr:1,smile:-.3,brow:.9,bt:-.8,lid:.2,yaw:.02,tilt:.06,gy:-.15})}]]},
 r_beda:{cuts:[[0,{cam:C([0,1.55,3.5],[.12,1.53,3.0],[.4,1.45,1.2]),tag:15,R:t=>({...open2(t),smile:.45,brow:.35,yaw:.03})}]]},
 b_gergaji:{cuts:[[0,{cam:CB,B:t=>({...open2(t),smile:.8,brow:.9,lid:.1,big:1.2,yaw:.03})}],[.55,{cam:C([.0,1.6,4.0],[-.15,1.56,3.3],[-.3,1.45,1.25]),B:t=>({hl:[-.28,1.35,.25],cl:1,tl:-.6,hr:[.14,1.16,.38],cr:.9,saw:1,smile:1,brow:1.2,bt:.1,lid:.02,big:1.3})}]]},
 r_siap:{cuts:[[0,{cam:TW,R:t=>({hl:[-.22,1.24+.04*Math.sin(t*8),.36],hr:[.22,1.24,.34],cl:0,cr:0,tl:.1,tr:.1,smile:.4,brow:1,lid:.03,yaw:-.2,gx:-.2}),B:t=>({hl:[-.28,.95,.12],hr:[.14,1.1,.38],cr:.9,saw:1,smile:.9,brow:.8,yaw:.2,lid:.12})}],[.55,{cam:C([0,1.64,4.9],[0,1.6,4.5],[0,1.42,1.2]),R:t=>({...gtH(t),smile:.9,brow:.5,yaw:-.15}),B:t=>({...laugh(t),yaw:.15})}]]},
 end_drone:{cuts:[[0,{cam:C([-1.6,1.9,5.2],[2.6,4.4,8.4],[0,1.35,0],[0,1.2,-3],42),B:t=>({...presentL(t),smile:.8,yaw:-.2}),R:t=>({...presentR(t),smile:.8,yaw:.2}),sil:1}],[.56,{stage:'satu',gula:1,bersih:1,cam:C([.9,1.3,4.6],[-.5,1.7,5.2],[0,1.5,0],[0,1.35,0]),hide:1}]]},
 end_pose:{cuts:[[0,{cam:C([0,1.72,5.7],[0,1.68,5.35],[0,1.55,1.2],[0,1.55,1.2],37),front:1,sil:1,B:t=>({hl:[-.3,1.4,.2],cl:[.95,.95,.95,.95],tl:.5,hr:[.24,.95,.12],smile:1,brow:.7,lid:.2}),R:t=>({...gtH(t),smile:.95,brow:.5})}]]},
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
const cl2=(x,a,b)=>Math.min(b,Math.max(a,x));
function banner(s,k,size=84,y=290){if(k<=0)return;g.save();g.translate(540,y);g.rotate(-.03);g.scale(k,k);g.font=F(size);const w=Math.min(980,g.measureText(s).width+90);rr(-w/2,-86,w,172,26,'#e02b20','#fff',7);otext(s,0,6,size,'#fff',.14);g.restore()}
function card(x,y,w,h,c,k){g.save();g.translate(x,y);g.scale(k,k);rr(-w/2,-h/2,w,h,34,'rgba(14,24,18,.88)',c,6);g.textAlign='center';g.textBaseline='middle'}
function two2(x,y,a,b,c,k,w=470){if(k<=0)return;card(x,y,w,150,c,k);g.fillStyle=c;g.font=F(52);g.fillText(a,0,-27);g.fillStyle='#fff';g.font=F(36,700);g.fillText(b,0,36);g.restore()}
function overlay(t,l,cut,ct){
  const gr=g.createRadialGradient(540,900,700,540,960,1250);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(6,12,12,.45)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const lt=t-l.t0,d=l.t1-l.t0,tag=cut.tag,at=f=>back((lt-f*d)/.3)*(lt>f*d?1:0),OR='#ffb03a',GR='#7ee04a',BL='#3ec8ff',RD='#ff5a4a',op=lt/.3+.3;
  const list=(a,y0=436,dy=98,sz=46)=>a.forEach((m,i)=>{const k=at(m[1]);if(k)chip(m[0],540,y0+i*dy,m[2],k,sz)});
  if(l.shot=='h_laugh')banner('POHON KOK DIPOTONG?!',back(lt/.3+.1),76);
  if(l.shot=='h_habis')banner('BUAHNYA HABIS?!',at(.1),84);
  if(l.shot=='h_raka'){const k=at(.45);if(k){g.save();g.translate(540,310);g.scale(k,k);otext('INI RAHASIA',0,-50,92,'#fff',.17);otext('BUAH BERKUALITAS!',0,60,98,YEL,.16);g.restore()}}
  if(tag==1){step('✂','PEMANGKASAN',GR,op);[['✗ Cabang mati',.46,'#c9c4b8'],['✗ Cabang sakit',.58,OR],['✗ Bertumpuk',.70,YEL],['✗ Tumbuh ke dalam',.84,RD]].forEach((m,i)=>{const k=at(m[1]);if(k)chip(m[0],i%2?790:290,436+Math.floor(i/2)*98,m[2],k,43)})}
  if(tag==2){chip('Tujuan: atur tajuk & pertumbuhan',540,300,GR,at(.2),52);two2(275,1665,'RIMBUN','bagian dalam gelap',RD,at(.05));two2(805,1665,'TERATUR','tajuk lebih terbuka',GR,at(.3))}
  if(tag==3){step('1','CAHAYA MATAHARI',YEL,op);if(cut.gelap){const q=g.createRadialGradient(540,900,150,540,900,1200);q.addColorStop(0,'rgba(4,14,8,.62)');q.addColorStop(1,'rgba(4,14,8,.25)');g.fillStyle=q;g.fillRect(0,0,1080,1920);step('1','CAHAYA MATAHARI',YEL,1)}if(cut.gelap)chip('Bagian dalam kurang cahaya',540,440,RD,back(ct/.3),50);else{two2(275,1665,'RIMBUN','cahaya tertahan',RD,at(.28));two2(805,1665,'TERBUKA','cahaya tembus',GR,at(.38))}}
  if(tag==4){step('1','CAHAYA MATAHARI',YEL,1);const f=ct/(d+.3),b=f<.36;const k=b?back(ct/.3):back((f-.66)*9)*(f>.66);if(k>0)chip(b?'SEBELUM':'SESUDAH',540,440,b?RD:GR,k,56)}
  if(tag==5){step('1','FOTOSINTESIS',GR,op);[[V(.98,3.2,0),-20,125,'Cahaya',YEL,.10],[V(-.85,1.2,.3),0,110,'CO₂',' #fff',.16],[V(.9,.25,0),-30,235,'Air',BL,.24],[V(.66,.9,.2),-210,0,'Gula',OR,.44]].forEach(([p,dx,dy,s,c,f])=>{const k=at(f);if(k){const q=P3(p);chip(s,cl2(q[0]+dx,130,950),q[1]+dy,c,k,46)}})}
  if(tag==6){step('1','GULA HASIL DAUN',OR,1);list([['Sumber energi',.64,YEL],['Bahan pertumbuhan',.76,GR],['Pembentuk buah',.88,OR]])}
  if(tag==7){step('2','SIRKULASI UDARA',BL,op);two2(275,1665,'RIMBUN','lama kering',RD,at(.34));two2(805,1665,'TERBUKA','lebih cepat kering',GR,at(.44))}
  if(tag==8){step('2','LEMBAP TERLALU LAMA',RD,1);const k=at(.74);if(k)chip('Mendukung sejumlah penyakit',540,440,OR,k,50)}
  if(tag==9){step('2','ANGIN BISA LEWAT',BL,op);two2(275,1665,'RIMBUN','angin terhalang',RD,at(.1));two2(805,1665,'TERBUKA','angin mengalir',GR,at(.2));const k=at(.55);if(k)chip('Hama & penyakit lebih mudah dikelola',540,440,YEL,k,45)}
  if(tag==10){step('3','KESEIMBANGAN',YEL,op);two2(275,1665,'VEGETATIF','daun, batang, cabang',GR,at(.3));two2(805,1665,'GENERATIF','bunga dan buah','#ffb15c',at(.66))}
  if(tag==11){step('3','TUNAS BARU',GR,op);const k=at(.12);if(k)chip('Jenis & tahap tertentu',540,440,YEL,k,50)}
  if(l.shot=='b_gundul')banner('DIGUNDULI SAJA?!',at(.3),84);
  if(tag==12||tag==13)banner(tag==12?'TIDAK SELALU!':'JANGAN TERLALU BERAT!',tag==12?at(.06):back(ct/.3),tag==12?92:74);
  if(tag==13){two2(275,1665,'SELEKTIF','bunga dipertahankan',GR,at(.3));two2(805,1665,'TERLALU BERAT','bakal bunga terbuang',RD,at(.5))}
  if(tag==14){step('✂','MULAI DARI INI',GR,op);list([['✗ Cabang mati',.18,'#c9c4b8'],['✗ Cabang sakit',.36,OR],['✓ Gunting tajam & bersih',.62,GR]])}
  if(tag==15){list([['Jenis tanaman',.66,GR],['Umur pohon',.78,YEL],['Fase pertumbuhan',.87,BL]],280,100,52)}
  if(l.shot=='b_gergaji'&&ct<9&&lt>d*.55)banner('GERGAJI TERBESAR?!',at(.58),78);
  if(l.shot=='end_pose'){[['PRUNING YANG TEPAT,',.02,'#fff',-150,84],['TAJUK LEBIH SEHAT,',.28,'#fff',-45,88],['KUALITAS BUAH',.55,YEL,70,112],['LEBIH BAIK!',.66,YEL,190,120]].forEach(m=>{const k=at(m[1]);if(k){g.save();g.translate(540,350+m[3]);g.scale(k,k);otext(m[0],0,0,m[4],m[2],.17);g.restore()}})}
  if(l.shot!='end_pose')subtitle(t,1385);else if(t>l.t1-1.2){g.globalAlpha=Math.min(1,(t-l.t1+1.2)/.4);g.font=F(33,700);g.textAlign='center';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='rgba(0,0,0,.7)';['Video ini merupakan konten edukasi pertanian independen.','Informasi disajikan untuk tujuan pembelajaran dan bukan','merupakan produksi atau pernyataan resmi','Kementerian Pertanian.'].forEach((s,i)=>{g.strokeText(s,540,1620+i*44);g.fillStyle='#fff';g.fillText(s,540,1620+i*44)});g.globalAlpha=1}
  if(t>TL.dur-.7){g.fillStyle=`rgba(0,0,0,${ease((t-TL.dur+.7)/.65)})`;g.fillRect(0,0,W,H)}
  const fl=TL.ends.find(x=>Math.abs(t-x)<.16);if(fl){g.fillStyle=`rgba(235,255,250,${.85*(1-Math.abs(t-fl)/.16)})`;g.fillRect(0,0,W,H)}
}

function placeProps(G,p,t){for(const k in G.prop)G.prop[k].visible=false;const h=p.hr||[0,1.2,.35];const on=(k,x,y,z)=>{const o=G.prop[k];o.visible=true;o.position.set(h[0]+x,h[1]+y,h[2]+z);return o};if(p.gt){const o=on('gunting',-.01,.085,.065);o.rotation.set(-.1,0,p.yaw>.3?-.28:.1);o.buka(p.yaw>.3?rig.buka(window.CT||0):.35+.3*Math.sin(t*2)**8)}if(p.saw){const o=on('gergaji',-.02,.03,.075);o.rotation.set(0,.15,.95+.05*Math.sin(t*7))}}

window.frame=(t,o={})=>{
  let li=0;for(let i=0;i<L.length;i++)if(L[i].cut<=t+1e-6)li=i;const l=L[li],end=li+1<L.length?L[li+1].cut:TL.dur,sh=S[l.shot];
  const ld=l.t1-l.t0,cs=sh.cuts.map((c,i)=>i?l.t0+c[0]*ld:l.cut);let ci=0;cs.forEach((c,i)=>{if(c<=t+1e-6)ci=i});const cut=sh.cuts[ci][1],cb=cs[ci],ce=ci+1<cs.length?cs[ci+1]:end,ct=t-cb,k=ease(ct/(ce-cb)*.92+.04);
  const m=cut.cam;cam.fov=m.fov;cam.position.lerpVectors(m.a,m.b,k);const ta=V().lerpVectors(m.ta,m.tb,k);cam.position.x+=.006*Math.sin(t*1.3);cam.position.y+=.005*Math.sin(t*1.7);if(l.shot=='b_crab'&&ct<.4)cam.position.x+=.03*Math.sin(t*70)*(1-ct/.4);cam.updateProjectionMatrix();cam.lookAt(ta);cam.updateMatrixWorld();
  sun.target.position.set(ta.x*.7,.8,Math.min(ta.z,.8)*.7);sun.position.copy(sun.target.position).addScaledVector(SUN,1.2);
  const e=envAt(t,TL.env),br=envAt(t,TL.br);world.update(t);window.CT=ct;const ft=t-l.t0+.2;rig.update(t,cut,ct,ce-cb);
  B.visible=!cut.hide&&!cut.hideB;R.visible=!cut.hide;const bp=two.B,rp=cut.Rp||two.R;B.position.set(bp[0],0,bp[1]);B.rotation.y=bp[2];R.position.set(rp[0],0,rp[1]);R.rotation.y=rp[2];const one=!cut.hide&&!cut.sil&&!cut.shake&&m.ta.z>1&&Math.abs(m.tb.x)>.25&&!cut.pt?(m.tb.x<0?'B':'R'):null;if(one){B.visible=one=='B';R.visible=one=='R';B.rotation.y=.2;R.rotation.y=-.2}if(cut.Bp){B.position.set(cut.Bp[0],0,cut.Bp[1]);B.rotation.y=cut.Bp[2]}if(cut.front){B.rotation.y=.12;R.rotation.y=-.12}
  const pv=ci?sh.cuts[ci-1][1]:null,fade=ease(ct/.3);const mk=(w,d)=>{const f=cut[w]||d,a=f(t);return a};let pb=mk('B',listB),pr=mk('R',listR);
  if(cut.shake){const wave=.035*Math.sin(t*11)*ease(ct/.3)*(1-ease((ct-1.6)/.4));const wp=V(0,1.12+wave,1.45);B.rotation.y=.95;R.rotation.y=-.95;B.position.x=-.38;R.position.x=.38;B.updateMatrixWorld();R.updateMatrixWorld();const a=B.worldToLocal(wp.clone().add(V(-.03,0,0))),b=R.worldToLocal(wp.clone().add(V(.03,0,0)));pb.hr=a.toArray();pr.hr=b.toArray();pb.cr=pr.cr=.45;pb.tr=pr.tr=0;pb.yaw=-.25;pr.yaw=.25}
  // gerak masuk pose
  const start={...idle,smile:.1};pb=blendPose(start,pb,lerp(.6,1,fade));pr=blendPose(start,pr,lerp(.6,1,fade));
  const bo=l.who=='B'&&!cut.sil?e:(pb.op||0),ro=l.who=='R'&&!cut.sil?e:(pr.op||0);B.pose(pb,t,bo,br,1.3);R.pose(pr,t+.7,ro,br,4.1);placeProps(B,pb,t);placeProps(R,pr,t);
  ren.render(sc,cam);g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(ren.domElement,0,0,W,H);if(!o.clean)overlay(t,l,cut,ct);return out};
window.api={sc,cam,ren,B,R,rig,V,out,g,otext,rr,F,two,sun,S,placeProps,T};
await document.fonts.ready;window.frame(1);window.ready=1;
