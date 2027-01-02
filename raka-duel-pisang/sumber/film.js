import {T,V,mat,clear,mesh,box,cyl,sph,canvasTex,buildWorld,buildRig,makeFish,lettuceGeo,leafM,RIG,SUN} from './world.js';
import {makeChar} from './chars.js';
import {buildKebunPisang} from './pisang.js';
const q=new URLSearchParams(location.search),RW=+(q.get('w')||720),RH=Math.round(RW*16/9),W=1080,H=1920;
const TL=await (await fetch('/timeline.json')).json(),L=TL.lines;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(RW,RH,false);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,9/16,.05,300);
const world=buildWorld(sc),rig=buildKebunPisang(sc);{const pm=new T.PMREMGenerator(ren);const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=p.y>0.?mix(vec3(.9,.95,.95),vec3(.35,.6,.95),p.y):vec3(.34,.36,.22);float s=max(0.,dot(p,normalize(vec3(5.,8.,6.))));c+=vec3(6.,5.2,4.)*pow(s,60.);gl_FragColor=vec4(c,1.);}'})));sc.environment=pm.fromScene(e,.02).texture;sc.environmentIntensity=.55}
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
const ptR={hr:[.2,1.34,.34],...point};
const SK=(t,s)=>s<0?{hl:[-.05,1.3,.28],cl:.8,hr:[.2,1.3,.27],cr:.85}:{hr:[.06,1.3,.28],cr:.8,hl:[-.2,1.3,.27],cl:.85};
const S={
 h_laugh:{cuts:[[0,{gs:0,cam:C([.1,1.66,5.0],[.0,1.62,4.6],[.05,1.42,1.2]),B:t=>({...laugh(t),yaw:.2,big:1.25}),R:t=>({hl:[-.2,1.18,.36],cl:.75,tl:.2,an:1,hr:[.22,1.14,.34],cr:.75,tr:-.3,pg:1,smile:.25,brow:.3,yaw:-.2,gx:-.3}),sil:0}],[.36,{gs:0,cam:C([-.1,1.55,3.3],[-.28,1.52,2.6],[-.4,1.42,1.25]),B:t=>({hl:[-.28,.95,.12],hr:[.2,1.34+.04*Math.sin(t*7),.34],...point,smile:.7,brow:1,bt:-.1,lid:.1,big:1.3,yaw:.1+.05*Math.sin(t*5)})}]]},
 h_raka:{cuts:[[0,{gs:0,cam:CR,R:t=>({hl:[-.19,1.2+.02*Math.sin(t*2),.36],cl:.75,an:1,hr:[.22,1.1,.34],cr:.75,tr:-.3,pg:1,smile:.45,brow:.35,yaw:.03})}]]},
 h_bagi:{cuts:[[0,{gs:0,bersih:1,cam:C([0,1.72,5.3],[.03,1.66,4.7],[0,1.4,1.2]),B:t=>({hl:[-.3,1.2,.3],cl:0,tl:-.5,hr:[.26,1.25+.04*Math.sin(t*5),.34],cr:0,tr:-.5,smile:.4,brow:1,big:1.3,yaw:.2,lid:.1}),R:t=>({...idle,smile:.1,brow:.5,yaw:-.25,gx:-.3})}],[.62,{gs:0,bersih:1,cam:CB,B:t=>({hl:[-.28,.95,.12],hr:[.2,1.38+.03*Math.sin(t*8),.34],...point,smile:.8,brow:1,bt:-.2,lid:.12,big:1.3,yaw:.04})}]]},
 r_adil:{cuts:[[0,{gs:1,cam:C([0,1.68,5.2],[.02,1.64,4.9],[0,1.36,1.2]),R:t=>({...open2(t),smile:.5,brow:.4,yaw:-.12}),B:t=>({...hips,smile:.4,lid:.2,yaw:.2,brow:.5,pitch:.05*Math.sin(t*4)})}]]},
 h_nar:{cuts:[[0,{gs:1,pb:1,cam:C([0,1.5,3.9],[0,3.1,7.4],[0,1.3,0],[0,.7,-1.4],40),B:t=>({...presentL(t),smile:.7,yaw:.2}),R:t=>({...presentR(t),smile:.5,yaw:-.2}),sil:1}]]},
 s_bibit:{cuts:[[0,{stage:'bibit',tag:1,cam:C([.5,1.5,6.2],[-.3,1.45,5.4],[0,1.12,0]),hide:1}]]},
 s_tanam:{cuts:[[0,{stage:'tanam',tag:2,cam:C([.3,1.75,6.4],[-.2,1.65,5.9],[0,1.15,-.3]),hide:1}]]},
 r_akar:{cuts:[[0,{gs:1,cam:CR,R:t=>({...open2(t),smile:.3,brow:.45,yaw:.03})}]]},
 b_tidur:{cuts:[[0,{gs:1,cam:C([-.05,1.56,3.6],[-.2,1.52,2.9],[-.4,1.4,1.25]),B:t=>({hl:[-.1,1.36,.1],cl:.5,tl:.8,hr:[.12,1.42,.12],cr:.5,tr:.8,smile:.9,brow:.8,lid:.55,tilt:.14,big:1.15,yaw:.03})}]]},
 s_anak:{cuts:[[0,{stage:'duo',mode:'anak',only:'B',ld:7.82,off:.6,tag:3,cam:C([.5,1.6,7.2],[-.2,1.45,6.2],[0,1.25,0],[0,1.1,0]),hide:1}]]},
 s_rebut:{cuts:[[0,{stage:'duo',mode:'rebut',only:'A',tag:4,cam:C([-.5,1.5,6.8],[.3,1.4,6.2],[0,1.15,0]),hide:1}]]},
 r_cucu:{cuts:[[0,{stage:'duo',mode:'nama',only:'B',tag:5,cam:C([.1,1.5,6.4],[-.1,1.45,6.0],[0,1.2,0]),hide:1}]]},
 r_siap:{cuts:[[0,{gs:2,cam:CR,R:t=>({...open2(t),smile:.5,brow:.4,yaw:.03})}]]},
 b_rt:{cuts:[[0,{gs:2,cam:C([0,1.58,3.5],[-.2,1.54,2.9],[-.4,1.42,1.25]),B:t=>({...presentL(t),hr:[.2,1.1,.36],cr:0,tr:-.4,smile:1,brow:1,lid:.06,big:1.3,yaw:.04})}]]},
 s_daun:{cuts:[[0,{stage:'duo',mode:'daun',only:'B',ld:9.43,off:.6,tag:6,cam:C([.4,1.7,7.0],[-.2,1.6,6.4],[0,1.45,0]),hide:1}]]},
 s_parang:{cuts:[[0,{gs:2,tag:7,cam:C([.2,1.56,3.9],[.35,1.54,3.3],[.42,1.46,1.2],[.44,1.46,1.2]),R:t=>({hr:[.2,1.16,.36],cr:.75,tr:-.3,pg:1,hl:[.12,1.4+.07*Math.sin(t*5),.42],cl:.55,tl:.4,smile:.3,brow:.2,pitch:-.16,gy:-.3,lid:.2,yaw:.1})}]]},
 s_mulsa:{cuts:[[0,{stage:'duo',mode:'mulsa',only:'B',tag:8,cam:C([.4,1.5,5.2],[-.2,1.3,4.6],[0,.75,0],[0,.65,0]),hide:1}]]},
 b_hutan:{cuts:[[0,{gs:2,fg:1,cam:C([-.35,1.5,3.9],[-.38,1.48,3.4],[-.4,1.38,1.25]),B:t=>({hl:[-.32,1.25,.35],hr:[.32,1.25,.35],cl:.1,cr:.1,smile:-.2,brow:1.1,bt:-.5,lid:.03,big:1.2,yaw:.3*Math.sin(t*2.2)})}]]},
 s_jantung:{cuts:[[0,{stage:'tandan',pot:.55*7.13+.6,tag:9,cam:C([.3,1.5,5.0],[-.1,1.4,4.3],[0,1.6,0],[0,1.45,0]),hide:1}],[.76,{stage:'duo',mode:'topang',only:'B',tag:10,cam:C([.3,1.5,6.3],[0,1.45,5.9],[0,1.3,0]),hide:1}]]},
 b_mati:{cuts:[[0,{gs:3,cam:C([-.25,1.5,2.7],[-.34,1.48,2.2],[-.4,1.44,1.25]),B:t=>({...idle,hl:[.0,1.27,.28],cl:0,tl:.5,hr:[.08,1.25,.3],cr:0,tr:.5,smile:-.4,brow:1.5,bt:-.5,lid:0,big:1.3,yaw:.02})}]]},
 r_sayur:{cuts:[[0,{gs:3,pb:1,cam:TW,R:t=>({...open2(t),smile:.7,brow:.5,yaw:-.15}),B:t=>({...hips,smile:-.05,lid:.1,yaw:.25,brow:.9,ask:1})}]]},
 s_angin:{cuts:[[0,{stage:'duo',mode:'angin',malam:1,jatuh:99,tag:11,cam:C([.2,1.7,9.6],[-.2,1.6,8.8],[0,1.35,0]),hide:1}],[.64,{stage:'duo',mode:'angin',only:'A',malam:1,kilat:1,jatuh:.45,tag:17,cam:C([.1,1.5,8.0],[.6,1.3,7.8],[.3,1.1,0],[.7,.72,0]),hide:1}]]},
 b_rebah:{cuts:[[0,{gs:4,cam:C([-.2,1.64,4.9],[-.35,1.56,3.9],[-.45,1.3,1.2]),B:t=>({hl:[-.24,1.56,.14],cl:.1,tl:.6,hr:[.26,1.56,.14],cr:.1,tr:.6,smile:-.6,brow:1.2,bt:-1,lid:.1,tilt:.08*Math.sin(t*4),yaw:.02}),R:t=>({...idle,smile:-.1,brow:.7,yaw:-.3,gx:-.3})}]]},
 s_panen:{cuts:[[0,{stage:'tandan',mode:'isi',tag:12,cam:C([.3,1.45,5.0],[-.2,1.4,4.3],[0,1.5,0]),hide:1}],[.72,{stage:'duo',mode:'panen',tag:13,cam:C([0,1.7,9.2],[0,1.6,8.5],[0,1.3,0]),hide:1}]]},
 b_kurus:{cuts:[[0,{gs:4,cam:C([0,1.55,3.5],[-.2,1.52,2.8],[-.38,1.42,1.25]),B:t=>({hl:[-.28,1.1,.3],cl:0,tl:-.5,hr:[.17,1.42,.36],cr:.8,ku:1,smile:-.5,brow:1.2,bt:-.9,lid:.08,big:1.2,yaw:.06,gx:.3})}]]},
 r_sama:{cuts:[[0,{gs:3,tag:14,cam:C([0,1.55,3.5],[.12,1.53,3.0],[.4,1.45,1.2]),R:t=>({...open2(t),smile:.4,brow:.35,yaw:.03})}]]},
 s_ganti:{cuts:[[0,{stage:'duo',mode:'ganti',only:'B',ld:6.67,off:.3,tag:15,cam:C([.4,1.6,7.2],[-.2,1.5,6.6],[0,1.3,0]),hide:1}]]},
 b_kalah:{cuts:[[0,{gs:3,cam:CB,B:t=>({...idle,hr:[.25,1.58,.1],cr:.2,tr:1,smile:-.1,brow:.8,bt:-.7,lid:.2,yaw:.04,tilt:.05})}],[.52,{gs:3,pb:1,pikul:1,hadap:1,cam:C([0,1.62,5.2],[0,1.56,4.6],[0,1.22,1.3]),B:t=>({...SK(t,-1),smile:-.4,brow:1.1,bt:-.6,lid:.15,big:1.2,tilt:.07,yaw:.05}),R:t=>({...SK(t,1),smile:.4,brow:.5,yaw:-.1})}]]},
 r_pikul:{cuts:[[0,{gs:3,pb:1,pikul:1,hadap:1,cam:C([0,1.6,4.8],[0,1.56,4.5],[0,1.25,1.3]),R:t=>({...SK(t,1),smile:.9,brow:.6,yaw:-.12}),B:t=>({...SK(t,-1),smile:.5,brow:.8,lid:.12,yaw:.15})}]]},
 end_drone:{cuts:[[0,{gs:5,cam:C([-1.4,1.9,5.4],[2.2,4.0,8.6],[0,1.35,0],[0,1.1,-2.5],42),B:t=>({...presentL(t),smile:.8,yaw:-.2}),R:t=>({...presentR(t),smile:.8,yaw:.2}),sil:1}],[.5,{stage:'duo',mode:'panen',only:'B',tag:16,cam:C([.5,1.5,6.9],[-.3,1.5,6.4],[0,1.3,0]),hide:1}]]},
 end_pose:{cuts:[[0,{gs:5,cam:C([0,1.72,5.7],[0,1.68,5.35],[0,1.55,1.2],[0,1.55,1.2],37),front:1,sil:1,B:t=>({hl:[-.3,1.4,.2],cl:[.95,.95,.95,.95],tl:.5,hr:[.24,.95,.12],smile:1,brow:.7,lid:.2}),R:t=>({hl:[-.28,.9,.1],hr:[.2,1.34,.33],cr:[.95,.95,.95,.95],tr:-.2,smile:.95,brow:.5})}]]},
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
  const tg=(txt,p,dx,dy,c,k,z=46)=>{if(k>0){const q=P3(p);chip(txt,cl2(q[0]+dx,150,930),q[1]+dy,c,k,z)}};
  if(cut.malam){g.save();g.globalCompositeOperation='multiply';g.fillStyle='#7389c6';g.fillRect(0,0,W,H);g.restore();const f=Math.max(0,cut.kilat?0:1-Math.abs(ct-1.1)/.12,.8-Math.abs(ct-(cut.jatuh-.15))/.14);if(f>0){g.fillStyle=`rgba(225,235,255,${.55*f})`;g.fillRect(0,0,W,H)}}
  if(l.shot=='h_laugh')banner('KOK DIBUANG?!',back(lt/.3+.1),100);
  if(l.shot=='h_raka')banner('BELUM TENTU!',at(.2),96);
  if(l.shot=='h_bagi')banner(lt/d<.62?'KEBUN DIBAGI DUA!':'KALAH = PIKUL TANDAN!',lt/d<.62?at(.2):at(.64),lt/d<.62?84:74);
  if(l.shot=='r_adil')list([['✓ Tanah sama',.2,GR],['✓ Bibit sama',.45,YEL],['✓ Hari tanam sama',.68,BL]],280,100,52);
  if(l.shot=='h_nar'){[['SATU KEBUN',.02,'#fff',-50,112],['DUA CARA!',.3,YEL,75,136]].forEach(m=>{const k=at(m[1]);if(k){g.save();g.translate(540,1640+m[3]);g.scale(k,k);otext(m[0],0,0,m[4],m[2],.17);g.restore()}})}
  if(tag==1){step('1','ANAKAN PEDANG',GR,op);tg('Daun sempit',V(0,2.05,0),265,0,YEL,at(.58));tg('Bonggol besar',V(0,.5,0),285,-30,OR,at(.76))}
  if(tag==2){step('1','TANAM DENGAN BENAR',GR,op);tg('Kompos',V(0,.5,0),-300,-20,YEL,at(.08));const k=at(.66);if(k)chip('Air jangan menggenang',540,440,BL,k,50)}
  if(l.shot=='b_tidur')banner('TANCAP, TINGGAL, TIDUR!',at(.35),70);
  if(tag==3){step('2','ATUR ANAKAN',GR,op);const k=at(.36),n=at(.66);if(k)chip('1 induk + 1–2 penerus',540,440,YEL,k,52);if(n)chip('Umurnya berbeda',540,540,GR,n,48)}
  if(tag==4){step('2','SEMUA DIBIARKAN',RD,op);[['Air',.44,BL,250],['Hara',.52,YEL,540],['Cahaya',.60,OR,830]].forEach(m=>{const k=at(m[1]);if(k)chip('Berebut '+m[0].toLowerCase(),m[3],440,m[2],k,40)});const k=at(.78);if(k)chip('Tandan bisa lebih kecil',540,1650,RD,k,52)}
  if(tag==5){tg('INDUK',V(0,1.5,.1),-205,0,YEL,at(.02),54);tg('ANAK',V(.36,.75,.16),200,0,GR,at(.34),54);tg('CUCU',V(-.32,.45,.24),-165,0,BL,at(.68),54);step('2','SATU KELUARGA',GR,1)}
  if(l.shot=='b_rt')banner('CALON KETUA RT?!',at(.55),84);
  if(tag==6){step('3','RAWAT DAUN',GR,op);const k=at(.14),n=at(.60);if(k)chip('✗ Daun kering & sakit',540,440,OR,k,50);if(n)chip('✓ Daun hijau dipertahankan',540,540,GR,n,48)}
  if(tag==7){step('3','ALAT HARUS BERSIH',BL,op);const k=at(.55);if(k)chip('Cegah penyakit layu terbawa',540,440,YEL,k,48)}
  if(tag==8){step('4','TUTUP DENGAN MULSA',OR,op);list([['Tanah lebih lama lembap',.38,BL],['Gulma tertahan',.74,GR]])}
  if(l.shot=='b_hutan')banner('JADI HUTAN?!',at(.2),100);
  if(tag==9){step('5','BUANG JANTUNG',OR,op);const k=at(.24);if(k)chip('Setelah sisir terakhir terbentuk',540,440,YEL,k,46)}
  if(tag==10){step('5','TOPANG BATANG',GR,1);const k=back(ct/.3);chip('Supaya tidak roboh',540,440,YEL,k,50)}
  if(tag==11){two2(275,1665,'TANPA TOPANG','Bambang',RD,at(.5));two2(805,1665,'DITOPANG','Raka',GR,at(.4))}
  if(l.shot=='b_rebah')banner('TIDUR DULUAN!',at(.45),92);
  if(tag==17)banner('REBAH!',back((ct-cut.jatuh-.6)/.25)*(ct>cut.jatuh+.6),130,330);
  if(tag==12){step('6','TANDA SIAP PANEN',YEL,op);const k=at(.03);if(k)chip('± 3–5 bulan setelah berbunga',540,440,GR,k,48);const n=at(.56);if(n){const f=Math.min(1,Math.max(0,(lt-d*.60)/(d*.11)));g.save();g.translate(835,1060);g.scale(n,n);rr(-205,-215,410,430,40,'rgba(14,24,18,.9)',YEL,7);const shp=(R,c)=>{g.beginPath();for(let i=0;i<=120;i++){const a=i/120*6.283,m=((a+6.283/10)%(6.283/5))-6.283/10,pg=Math.cos(Math.PI/5)/Math.cos(m),r=R*(pg*.92*(1-f)+f*1.03);g.lineTo(Math.sin(a)*r,-28-Math.cos(a)*r)}g.closePath();g.fillStyle=c;g.fill()};shp(135,'#7fb23e');shp(112,'#fff3cf');g.fillStyle='#d9c48c';for(let i=0;i<3;i++){g.beginPath();g.arc(Math.sin(i*2.094)*26,-28-Math.cos(i*2.094)*26,9,0,7);g.fill()}g.font=F(40);g.textAlign='center';g.textBaseline='middle';g.fillStyle=f<.5?'#ffb03a':'#7ee04a';g.fillText(f<.5?'Bersudut':'Membulat',0,165);g.restore()}}
  if(tag==13){two2(275,1665,'DIBIARKAN','tandan kurus',RD,back(ct/.3));two2(805,1665,'DIRAWAT','tandan berisi',GR,back((ct-.3)/.3)*(ct>.3));banner('SAATNYA PANEN!',back((ct-.5)/.3)*(ct>.5),88)}
  if(l.shot=='b_kurus')banner('KURUS SEMUA!',at(.55),96);
  if(tag==14)list([['Jenis pisang',.72,GR],['Kesuburan tanah',.80,YEL],['Cuaca',.90,BL]],280,100,52);
  if(tag==15){step('7','BERBUAH SEKALI',YEL,op);const k=at(.48),n=at(.72);if(k)chip('Batang ditebang setelah panen',540,440,OR,k,46);if(n)chip('Anakan penerus menggantikan',540,540,GR,n,46)}
  if(tag==16){const a=l.t0;[['✓ Atur anakan',.56,GR],['✓ Rawat daun',.72,YEL],['✓ Jaga tanah',.86,BL]].forEach((m,i)=>{const k=at(m[1]);if(k)chip(m[0],540,290+i*105,m[2],k,56)})}
  if(l.shot=='end_pose'){[['SATU KEBUN, DUA CARA,',.0,'#fff',-150,80],['RAWAT YANG BENAR,',.25,'#fff',-45,94],['PANEN',.5,YEL,75,124],['LEBIH BAIK!',.62,YEL,205,136]].forEach(m=>{const k=at(m[1]);if(k){g.save();g.translate(540,345+m[3]);g.scale(k,k);otext(m[0],0,0,m[4],m[2],.17);g.restore()}})}
  if(l.shot!='end_pose')subtitle(t,1385);else if(t>l.t1-1.2){g.globalAlpha=Math.min(1,(t-l.t1+1.2)/.4);g.font=F(33,700);g.textAlign='center';g.lineJoin='round';g.lineWidth=6;g.strokeStyle='rgba(0,0,0,.7)';['Video ini merupakan konten edukasi pertanian independen.','Informasi disajikan untuk tujuan pembelajaran dan bukan','merupakan produksi atau pernyataan resmi','Kementerian Pertanian.'].forEach((s,i)=>{g.strokeText(s,540,1620+i*44);g.fillStyle='#fff';g.fillText(s,540,1620+i*44)});g.globalAlpha=1}
  if(t>TL.dur-.7){g.fillStyle=`rgba(0,0,0,${ease((t-TL.dur+.7)/.65)})`;g.fillRect(0,0,W,H)}
  const fl=TL.ends.find(x=>Math.abs(t-x)<.16);if(fl){g.fillStyle=`rgba(235,255,250,${.85*(1-Math.abs(t-fl)/.16)})`;g.fillRect(0,0,W,H)}
}

function placeProps(G,p,t){for(const k in G.prop)G.prop[k].visible=false;const h=p.hr||[0,1.2,.35],hl=p.hl||[0,1.2,.35];const on=(k,H,x,y,z)=>{const o=G.prop[k];o.visible=true;o.position.set(H[0]+x,H[1]+y,H[2]+z);return o};if(p.pg){const o=on('parang',h,-.005,.05,.065);o.rotation.set(-.1,-.2,-.12)}if(p.an){const o=on('anakan',hl,0,-.1,.075);o.rotation.set(.1,t*.0,.12+.03*Math.sin(t*3))}if(p.ku){const o=on('kurus',h,-.05,-.09,.045);o.scale.setScalar(.55);o.rotation.z=.08*Math.sin(t*3)}}

window.frame=(t,o={})=>{
  let li=0;for(let i=0;i<L.length;i++)if(L[i].cut<=t+1e-6)li=i;const l=L[li],end=li+1<L.length?L[li+1].cut:TL.dur,sh=S[l.shot];
  const ld=l.t1-l.t0,cs=sh.cuts.map((c,i)=>i?l.t0+c[0]*ld:l.cut);let ci=0;cs.forEach((c,i)=>{if(c<=t+1e-6)ci=i});const cut=sh.cuts[ci][1],cb=cs[ci],ce=ci+1<cs.length?cs[ci+1]:end,ct=t-cb,k=ease(ct/(ce-cb)*.92+.04);
  const m=cut.cam;cam.fov=m.fov;cam.position.lerpVectors(m.a,m.b,k);const ta=V().lerpVectors(m.ta,m.tb,k);cam.position.x+=.006*Math.sin(t*1.3);cam.position.y+=.005*Math.sin(t*1.7);if(l.shot=='b_crab'&&ct<.4)cam.position.x+=.03*Math.sin(t*70)*(1-ct/.4);cam.updateProjectionMatrix();cam.lookAt(ta);cam.updateMatrixWorld();
  sun.target.position.set(ta.x*.7,.8,Math.min(ta.z,.8)*.7);sun.position.copy(sun.target.position).addScaledVector(SUN,1.2);
  const e=envAt(t,TL.env),br=envAt(t,TL.br);world.update(t);window.CT=ct;const ft=t-l.t0+.2;rig.update(t,cut,ct,ce-cb);
  B.visible=!cut.hide&&!cut.hideB;R.visible=!cut.hide;const bp=two.B,rp=cut.Rp||two.R;B.position.set(bp[0],0,bp[1]);B.rotation.y=bp[2];R.position.set(rp[0],0,rp[1]);R.rotation.y=rp[2];const one=!cut.hide&&!cut.sil&&!cut.shake&&m.ta.z>1&&Math.abs(m.tb.x)>.25&&!cut.hadap?(m.tb.x<0?'B':'R'):null;if(one){B.visible=one=='B';R.visible=one=='R';B.rotation.y=.2;R.rotation.y=-.2}if(cut.Bp){B.position.set(cut.Bp[0],0,cut.Bp[1]);B.rotation.y=cut.Bp[2]}if(cut.front){B.rotation.y=.12;R.rotation.y=-.12}
  const pv=ci?sh.cuts[ci-1][1]:null,fade=ease(ct/.3);const mk=(w,d)=>{const f=cut[w]||d,a=f(t);return a};let pb=mk('B',listB),pr=mk('R',listR);
  if(cut.shake){const wave=.035*Math.sin(t*11)*ease(ct/.3)*(1-ease((ct-1.6)/.4));const wp=V(0,1.12+wave,1.45);B.rotation.y=.95;R.rotation.y=-.95;B.position.x=-.38;R.position.x=.38;B.updateMatrixWorld();R.updateMatrixWorld();const a=B.worldToLocal(wp.clone().add(V(-.03,0,0))),b=R.worldToLocal(wp.clone().add(V(.03,0,0)));pb.hr=a.toArray();pr.hr=b.toArray();pb.cr=pr.cr=.45;pb.tr=pr.tr=0;pb.yaw=-.25;pr.yaw=.25}
  // gerak masuk pose
  const start={...idle,smile:.1};pb=blendPose(start,pb,lerp(.6,1,fade));pr=blendPose(start,pr,lerp(.6,1,fade));
  const bo=l.who=='B'&&!cut.sil?e:(pb.op||0),ro=l.who=='R'&&!cut.sil?e:(pr.op||0);B.pose(pb,t,bo,br,1.3);R.pose(pr,t+.7,ro,br,4.1);placeProps(B,pb,t);placeProps(R,pr,t);
  ren.render(sc,cam);g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(ren.domElement,0,0,W,H);if(!o.clean)overlay(t,l,cut,ct);return out};
window.api={sc,cam,ren,B,R,rig,V,out,g,otext,rr,F,two,sun,S,placeProps,T};
await document.fonts.ready;window.frame(1);window.ready=1;
