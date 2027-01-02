import {T,V,mat,clear,mesh,box,cyl,sph,canvasTex,buildWorld,buildRig,makeFish,lettuceGeo,leafM,RIG,SUN} from './world.js';
import {makeChar} from './chars.js';
import {buildKebun,sproutUbi,ubi} from './ubi.js';
const q=new URLSearchParams(location.search),RW=+(q.get('w')||720),RH=Math.round(RW*16/9),W=1080,H=1920;
const TL=await (await fetch('/timeline.json')).json(),L=TL.lines;
const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(RW,RH,false);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,9/16,.05,300);
const world=buildWorld(sc);{const pm=new T.PMREMGenerator(ren);const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=p.y>0.?mix(vec3(.9,.95,.95),vec3(.35,.6,.95),p.y):vec3(.34,.36,.22);float s=max(0.,dot(p,normalize(vec3(5.,8.,6.))));c+=vec3(6.,5.2,4.)*pow(s,60.);gl_FragColor=vec4(c,1.);}'})));sc.environment=pm.fromScene(e,.02).texture;sc.environmentIntensity=.55}
const sun=new T.DirectionalLight(0xfff0d2,2.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-4,near:1,far:30});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=3;sc.add(sun,sun.target);
sc.add(new T.HemisphereLight(0xcfe8ff,0x9a8a5a,.55));const rim=new T.DirectionalLight(0xbfdcff,.7);rim.position.set(-6,4,-5);sc.add(rim);const fill=new T.DirectionalLight(0xffe9d0,.5);fill.position.set(-4,3,8);sc.add(fill);
const rig=buildKebun(sc),R=makeChar('R'),B=makeChar('B');sc.add(R,B);
// koin & bak mandi
const coins=[];const cm=mat(0xffc93c,{metalness:.75,roughness:.25,emissive:0x6b4200,emissiveIntensity:.5});for(let i=0;i<46;i++){const c=mesh(cyl(.055,.055,.014,24),cm);sc.add(c);coins.push(c)}
const tub=new T.Group();{const pf=[[0,.05],[.5,.05],[.62,.15],[.7,.55],[.74,.62],[.78,.62],[.78,.58],[.72,.55]].map(p=>new T.Vector2(...p));const s=mesh(new T.LatheGeometry(pf,48),new T.MeshStandardMaterial({color:0xf7fbfb,roughness:.15,side:T.DoubleSide}));s.scale.set(1.35,1,.8);tub.add(s);for(const x of[-.6,.6])for(const z of[-.3,.3])tub.add(mesh(sph(.08),mat(0xd8b24a,{metalness:.8,roughness:.3}),x,.06,z));const w=mesh(new T.CircleGeometry(.69,40),clear(0x49bcd6,.75));w.rotation.x=-1.57;w.scale.set(1.34,.79,1);w.position.y=.5;tub.add(w);
 const d=new T.Group(),ym=mat(0xffd21f,{roughness:.3});const b=mesh(sph(.11),ym);b.scale.set(1.25,.85,1);d.add(b,mesh(sph(.075),ym,.09,.12,0));const bl=mesh(new T.ConeGeometry(.032,.07,12),mat(0xff7a1a),.18,.115,0);bl.rotation.z=-1.57;d.add(bl);for(const z of[-1,1])d.add(mesh(sph(.012),mat(0x111111),.145,.145,z*.035));d.position.set(.42,.58,.25);tub.add(d);tub.duck=d;
 tub.fish=[];tub.ub=[];for(let i=0;i<6;i++){const u=sproutUbi(.3,.08,5,.2);u.position.set(-.55+i*.2,.56,(i%2?.16:-.18));u.rotation.z=(i%3-1)*.22;tub.add(u);tub.ub.push(u)}
 const pipe=mesh(cyl(.03,.03,1,14),mat(0xd5dbe0,{metalness:.9,roughness:.2}),-1.12,.9,0);tub.add(pipe);const sh=mesh(cyl(.13,.1,.05,24),mat(0xd5dbe0,{metalness:.9,roughness:.2}),-.85,1.4,0);tub.add(sh);const ar=mesh(cyl(.025,.025,.3,12),mat(0xd5dbe0,{metalness:.9,roughness:.2}),-.98,1.41,0);ar.rotation.z=1.57;tub.add(ar);tub.position.set(4.9,0,3);tub.visible=false;sc.add(tub)}
// ---- pose dasar
const idle={hl:[-.29,.85,.09],hr:[.29,.85,.09]},hips={hl:[-.235,.93,.06],hr:[.235,.93,.06],pl:[-1,.05,-.35],pr:[1,.05,-.35],cl:.7,cr:.7,tl:1.2,tr:1.2},cross={hl:[.13,1.15,.245],hr:[-.13,1.10,.265],pl:[-.9,-.5,.35],pr:[.9,-.5,.35],cl:.5,cr:.5,tl:.2,tr:.2};
const open2=t=>({hl:[-.33,1.08+.04*Math.sin(t*3),.3],hr:[.33,1.10+.05*Math.sin(t*3.4+1),.3],cl:.12,cr:.12,tl:-1.2,tr:-1.2});
const presentR=t=>({hl:[-.27,.92,.12],hr:[.42,1.28+.04*Math.sin(t*2.6),.22],cr:.06,tr:-1.0,pr:[.5,-.8,-.2]});
const presentL=t=>({hr:[.27,.92,.12],hl:[-.42,1.28+.04*Math.sin(t*2.6),.22],cl:.06,tl:-1.0,pl:[-.5,-.8,-.2]});
const laugh=t=>({hl:[-.07,1.04,.30],hr:[.1,.99,.31],cl:.25,cr:.25,lean:-.10+.05*Math.sin(t*13),pitch:-.16+.05*Math.sin(t*13),smile:1,lid:.5,brow:.6,bt:-.3});
const C=(a,b,ta,tb,fov=35)=>({a:V(...a),b:V(...b),ta:V(...ta),tb:V(...(tb||ta)),fov});
// tiap shot: cam, B:[x,z,rot,pose], R:[...]
const two={B:[-.42,1.25,.55],R:[.42,1.25,-.55]};
const PX=5,PZ=2.5,M=(a,b,ta,tb,f)=>C([PX+a[0],a[1],PZ+a[2]],[PX+b[0],b[1],PZ+b[2]],[PX+ta[0],ta[1],PZ+ta[2]],tb&&[PX+tb[0],tb[1],PZ+tb[2]],f);
const holdR={hl:[-.28,.9,.1],hr:[.17,1.1,.36],cr:.55,tr:-.5},point={cr:[.95,.95,.95,0]};
const S={
 h_laugh:{cuts:[[0,{cam:C([.1,1.5,3.3],[-.1,1.5,2.7],[-.36,1.38,1.25]),B:t=>({hl:[-.28,.95,.12],hr:[.17,1.1,.36],cr:.55,tr:-.5,ubi:1,smile:.5,brow:1.1,bt:-.2,lid:.05,big:1.2,yaw:-.02+.08*Math.sin(t*5)})}],[.42,{cam:C([0,1.72,5.2],[0,1.66,4.8],[0,1.36,1.2]),B:t=>({hl:[-.28,.95,.12],hr:[.17,1.1,.36],cr:.55,ubi:1,smile:.6,brow:.7,big:1.2,yaw:.15,lid:.2}),R:t=>({...hips,smile:.0,brow:.3,yaw:-.2,gx:-.3})}],[.72,{cam:C([-.2,1.48,3.1],[-.25,1.5,2.7],[-.4,1.42,1.2]),B:t=>({...laugh(t),big:1.35})}]]},
 h_raka:{cuts:[[0,{cam:C([0,1.55,3.3],[.15,1.52,2.8],[.4,1.38,1.2]),R:t=>({...holdR,ubi:1,smile:.6,brow:.4,yaw:.05})}],[.52,{cam:C([-2.4,1.9,4.6],[1.6,1.7,4.4],[-.9,1.15,-.45],[.7,1.15,-.45],40),hide:1}]]},
 h_warn:{cuts:[[0,{cam:C([.1,1.5,2.9],[.2,1.5,2.55],[.38,1.44,1.2]),R:t=>({...idle,hr:[.2,1.38,.32],...point,smile:-.05,brow:.1,bt:.35,yaw:.03,lid:.15})}],[.46,{stage:'nitro',cam:M([-.8,1.3,3.1],[-.52,1.15,2.7],[-.5,.88,0],[-.5,.84,0]),hide:1}]]},
 b_shock:{cuts:[[0,{cam:C([-.35,1.5,2.5],[-.36,1.5,2.15],[-.4,1.45,1.25]),B:t=>({hl:[-.3,1.38,.25],hr:[.3,1.38,.25],cl:0,cr:0,smile:-.2,brow:1.5,bt:-.4,lid:0,big:1.4,yaw:-.05})}]]},
 s_glass:{cuts:[[0,{stage:'glass',g0:.0,g1:.05,tag:1,cam:M([-.5,1.35,2.0],[.1,1.2,1.6],[0,1.03,0],[0,1.02,0]),hide:1}],[.52,{stage:'glass',g0:.05,g1:.12,tag:1,cam:M([.35,1.1,1.7],[.15,1.08,1.5],[0,1.03,0]),hide:1}]]},
 s_sprout:{cuts:[[0,{stage:'glass',g0:.1,g1:1,tag:2,cam:M([.35,1.2,1.5],[-.3,1.3,1.9],[0,1.08,0],[0,1.18,0]),hide:1}]]},
 b_arms:{cuts:[[0,{cam:C([-.15,1.5,3.4],[-.25,1.5,2.9],[-.4,1.38,1.2]),B:t=>({...cross,smile:-.45,brow:-.5,bt:.55,lid:.28,yaw:-.1,tilt:.06})}]]},
 r_root:{cuts:[[0,{cam:C([0,1.55,3.6],[.1,1.55,3.2],[.4,1.42,1.2]),R:t=>({...holdR,ubi:1,smile:.45,brow:.3,yaw:.04})}],[.38,{stage:'cut',cam:M([.3,1.2,3.0],[.05,1.1,2.6],[0,.95,0],[0,.92,0]),hide:1,full:1,vs:1}]]},
 b_disgust:{cuts:[[0,{cam:C([-.3,1.52,2.7],[-.34,1.5,2.2],[-.4,1.46,1.25]),B:t=>({hl:[-.24,1.34,.3],hr:[.24,1.36,.3],cl:0,cr:0,tl:.6,tr:.6,smile:-.2,brow:1.3,bt:-.5,lid:0,big:1.3,lean:-.08,yaw:.1*Math.sin(t*5)})}]]},
 s_plant:{cuts:[[0,{stage:'cut',plant:1,tag:3,cam:M([.35,1.35,2.9],[.1,1.2,2.5],[0,.92,0],[0,.88,0]),hide:1}]]},
 s_grow:{cuts:[[0,{stage:'cut',tag:4,cam:M([-.1,1.0,2.2],[.1,1.0,2.7],[0,.66,0],[0,.68,0]),hide:1}]]},
 s_sack:{cuts:[[0,{stage:'sack',tag:5,cam:M([-.6,.9,3.0],[-.2,.7,2.4],[0,.55,0],[0,.5,0]),hide:1}],[.45,{stage:'sack',tag:5,cam:M([.6,1.9,3.2],[.3,1.7,3.0],[0,.95,0],[0,.9,0]),hide:1}]]},
 b_urea:{cuts:[[0,{cam:C([-.1,1.55,3.4],[-.25,1.52,2.9],[-.4,1.34,1.25]),B:t=>({hl:[-.15,1.14+.04*Math.sin(t*9),.34],hr:[.15,1.14+.04*Math.sin(t*9),.34],cl:.4,cr:.4,tl:-.5,tr:-.5,smile:.9,brow:.9,bt:-.1,lid:.12,big:1.2,urea:1,yaw:-.03})}]]},
 s_nitro:{cuts:[[0,{cam:C([.1,1.5,2.9],[.25,1.5,2.4],[.39,1.44,1.2]),R:t=>({...idle,hr:[.15,1.34,.36],...point,smile:.35,brow:.7,bt:.1,yaw:.03,lid:.1})}],[.34,{stage:'nitro',tag:6,cam:M([0,1.35,6.4],[0,1.2,5.9],[0,1.0,0],[0,.98,0]),hide:1}]]},
 b_real:{cuts:[[0,{cam:C([-.3,1.5,2.9],[-.35,1.5,2.5],[-.4,1.44,1.25]),B:t=>({...idle,hr:[.07,1.62,.2],cr:.1,tr:1,smile:-.45,brow:.8,bt:-.8,lid:.2,yaw:.02,tilt:.06})}]]},
 s_vine:{cuts:[[0,{stage:'vine',la:9,tag:7,cam:M([-.5,.75,1.8],[.1,.6,1.35],[0,.25,.1],[.05,.24,.1]),hide:1}],[.56,{stage:'vine',la:.5,tag:8,cam:M([.3,.8,2.4],[.2,.75,2.1],[.0,.48,0],[.0,.52,0]),hide:1}]]},
 b_know:{cuts:[[0,{cam:C([-.3,1.5,2.9],[-.35,1.5,2.5],[-.4,1.44,1.25]),B:t=>({...hips,hr:[.17,1.36,.34],...point,smile:.5,brow:.5,lid:.35,ask:1,yaw:.0,tilt:-.06})}]]},
 r_calm:{cuts:[[0,{cam:C([0,1.68,5.2],[.05,1.65,4.9],[0,1.38,1.2]),R:t=>({hl:[-.2,1.2+.03*Math.sin(t*6),.34],hr:[.3,.9,.1],cl:0,tl:.1,smile:.5,brow:.3,yaw:-.15,gx:-.2}),B:t=>({...hips,smile:-.3,lid:.2,yaw:.2,brow:.3,ask:1})}],[.42,{cam:C([0,1.55,3.3],[.15,1.53,2.9],[.4,1.43,1.2]),R:t=>({...open2(t),smile:.5,brow:.3,yaw:.05}),study:1}]]},
 s_harvest:{cuts:[[0,{cam:C([-1.9,1.75,4.0],[1.3,1.7,4.0],[-.8,1.15,-.45],[.6,1.15,-.45],40),hide:1,tag:9}],[.60,{stage:'pull',la:.9,tag:9,cam:M([.1,1.45,4.0],[0,1.4,3.7],[0,1.05,0],[0,1.1,0]),hide:1}]]},
 b_pull:{cuts:[[0,{cam:C([-.1,1.55,4.1],[-.25,1.52,3.6],[-.38,1.2,1.25]),B:t=>({hl:[-.28,.95,.12],hr:[.12,1.2,.38],cr:.9,bunch:1,smile:.9,brow:1.4,bt:-.3,lid:0,big:1.3,yaw:-.03})}]]},
 r_data:{cuts:[[0,{cam:C([-.05,1.58,3.7],[.1,1.56,3.3],[.4,1.58,1.2]),R:t=>({...presentR(t),smile:.45,brow:.3,yaw:.02}),data:1}]]},
 s_cure:{cuts:[[0,{stage:'tray',tag:10,sw:9,cam:M([-.6,1.5,1.9],[.3,1.35,1.5],[0,.85,0],[0,.83,0]),hide:1}],[.62,{stage:'tray',tag:10,sw:.35,cam:M([.35,1.2,1.25],[-.2,1.15,1.15],[0,.88,0]),hide:1}]]},
 b_sweet:{cuts:[[0,{cam:C([-.3,1.52,2.9],[-.35,1.5,2.4],[-.4,1.45,1.25]),B:t=>({hl:[-.1,1.42,.24],hr:[.1,1.42,.24],cl:.2,cr:.2,tl:.9,tr:.9,smile:1,brow:.9,bt:-.5,lid:.4,tilt:.12*Math.sin(t*2.5),yaw:0})}]]},
 b_sorry:{cuts:[[0,{cam:C([0,1.62,5.1],[-.05,1.58,4.5],[0,1.38,1.2],[-.05,1.4,1.2]),B:t=>({hl:[-.28,.95,.12],hr:[.14,1.14,.34],cr:.55,ubi:1,smile:-.35,brow:.5,bt:-.9,lid:.38,pitch:.2,gy:-.3,yaw:.1,lean:.05}),R:t=>({...idle,smile:.3,brow:.35,bt:-.3,yaw:-.35,gx:-.35})}]]},
 b_ask:{cuts:[[0,{cam:C([-.25,1.55,3.1],[-.33,1.52,2.6],[-.4,1.43,1.25]),B:t=>({...open2(t),hr:[.3,1.36+.03*Math.sin(t*8),.3],cr:0,smile:.95,brow:1.1,bt:-.2,lid:.05,big:1.2,yaw:0})}]]},
 b_bath:{cuts:[[0,{tub:1,cam:C([5.3,1.9,8.2],[4.9,1.7,7.5],[4.9,.9,3]),hide:1}],[.58,{cam:C([0,1.66,5.2],[0,1.6,4.7],[0,1.38,1.2]),B:t=>({...laugh(t),op:.5+.35*Math.sin(t*13)}),R:t=>({...laugh(t+.13),hl:[-.26,.95,.1],hr:[.05,1.2,.3],cr:.3,smile:1})}]]},
 end_drone:{cuts:[[0,{cam:C([-1.3,1.8,5.2],[2.2,3.3,8.0],[0,1.25,0],[0,1.7,-2],42),B:t=>({...presentL(t),smile:.8,yaw:-.2}),R:t=>({...presentR(t),smile:.8,yaw:.2}),sil:1}],[.42,{stage:'glass',g0:.5,g1:1,cam:M([-.35,1.2,1.5],[.3,1.25,1.5],[0,1.05,0],[0,1.1,0]),hide:1}],[.72,{stage:'cut',full:1,cam:M([.35,1.15,2.5],[0,1.05,2.1],[0,.85,0]),hide:1}]]},
 end_pose:{cuts:[[0,{cam:C([0,1.72,5.3],[0,1.66,4.8],[0,1.5,1.2],[0,1.5,1.2],37),front:1,sil:1,B:t=>({hl:[-.28,.95,.12],hr:[.1,1.17,.38],cr:.9,smile:1,brow:.7,lid:.2,bunch:1}),R:t=>({...holdR,smile:.95,brow:.5,ubi:1})}]]},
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
function subtitle(t){const l=L.find(l=>t>=l.t0-.05&&t<l.t1+.25);if(!l)return;const c=l.ch.findLast(c=>t>=c.a-.05)||l.ch[0];let size=74;g.font=F(size);const sp=size*.27;const rows=[[]];let w=0;c.c.forEach(k=>{const m=g.measureText(k.w).width;if(w+m>860&&rows.at(-1).length){rows.push([]);w=0}rows.at(-1).push([k,m]);w+=m+sp});
  const pop=1+.10*Math.max(0,1-(t-c.a)/.12);const y0=1385;g.save();g.translate(540,y0);g.scale(pop,pop);rows.forEach((r,i)=>{const tw=r.reduce((s,a)=>s+a[1],0)+sp*(r.length-1);let x=-tw/2;r.forEach(([k,m])=>{otext(k.w,x,(i-(rows.length-1)/2)*92,size,k.y?YEL:'#fff',.22,'left');x+=m+sp})});g.restore()}
const P3=(v)=>{const p=v.clone().project(cam);return[(p.x+1)/2*W,(1-p.y)/2*H]};
function chip(s,x,y,c,k=1,size=46){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.font=F(size,800);const w=g.measureText(s).width+56;rr(-w/2,-size*.85,w,size*1.7,size*.85,'rgba(14,24,18,.86)',c,5);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s,0,3);g.restore()}
const back=(k)=>{k=Math.min(1,Math.max(0,k));const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function step(n,title,c,k){if(k<=0)return;k=back(k);g.save();g.translate(540,300);g.scale(k,k);g.font=F(64);const w=Math.min(960,g.measureText(title).width+190);rr(-w/2,-66,w,132,66,'rgba(14,24,18,.88)',c,6);g.fillStyle=c;g.beginPath();g.arc(-w/2+66,0,50,0,7);g.fill();g.fillStyle='#10180f';g.textAlign='center';g.textBaseline='middle';g.font=F(66);g.fillText(n,-w/2+66,4);g.fillStyle='#fff';g.font=F(64);g.textAlign='left';g.fillText(title,-w/2+136,4);g.restore()}
function card(x,y,w,h,c,k){g.save();g.translate(x,y);g.scale(k,k);rr(-w/2,-h/2,w,h,34,'rgba(14,24,18,.88)',c,6);g.textAlign='center';g.textBaseline='middle'}
function overlay(t,l,cut,ct){
  const gr=g.createRadialGradient(540,900,700,540,960,1250);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(8,10,6,.42)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const lt=t-l.t0,d=l.t1-l.t0,tag=cut.tag,at=(f)=>back((lt-f*d)/.3)*(lt>f*d?1:0),OR='#ff9a2e',GR='#7ee04a',BL='#3ec8ff',RD='#ff5a4a';
  if(l.shot=='h_laugh'&&t<4.4){const k=back((t+.25)/.3);g.save();g.translate(540,290);g.rotate(-.03);g.scale(k,k);rr(-460,-86,920,172,26,'#e02b20','#fff',7);otext('UBI INI DIBUANG?!',0,6,92,'#fff',.14);g.restore()}
  if(l.shot=='h_raka'){const k=at(.5);if(k)chip('1 UBI → KEBUN DI KARUNG',540,300,YEL,k,62)}
  if(l.shot=='h_warn'&&cut.stage){const k=back(ct/.25);g.save();g.translate(540,290);g.rotate(-.03);g.scale(k,k);rr(-430,-86,860,172,26,'#e02b20','#fff',7);otext('1 KESALAHAN FATAL',0,6,82,'#fff',.14);g.restore()}
  if(tag==1){step('1','BANGUNKAN TUNAS',OR,lt/.3+.3);[['Setengah terendam',.36,BL],['Tempat hangat',.58,OR],['Ganti air rutin',.80,GR]].forEach((m,i)=>{const k=at(m[1]);if(k)chip('✓ '+m[0],540,440+i*104,m[2],k,48)})}
  if(tag==2){step('1','BANGUNKAN TUNAS',OR,1);const u=Math.min(1,ct/(d*.95)),w=Math.round(u*6);rr(160,430,760,150,36,'rgba(14,24,18,.88)',GR,5);rr(200,530,680,22,11,'rgba(255,255,255,.22)');rr(200,530,Math.max(22,680*u),22,11,GR);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font=F(56);g.fillText('Minggu ke-'+w,540,482)}
  if(cut.vs){[['UBI JALAR','akar yang membesar','#ff7fa6',285,.40],['KENTANG','batang yang membesar','#e9c46a',795,.72]].forEach(m=>{const k=at(m[4]);if(!k)return;card(m[3],330,470,190,m[2],k);g.fillStyle=m[2];g.font=F(62);g.fillText(m[0],0,-32);g.fillStyle='#fff';g.font=F(42,700);g.fillText(m[1],0,44);g.restore()})}
  if(tag==3){step('2','TANAM TUNASNYA',GR,lt/.3+.3);const k=at(.22);if(k)chip('Stek 25–30 cm',540,440,YEL,k,54);const k2=at(.70);if(k2){const a=P3(V(PX-.24,.16+.67*1.25-.01,PZ+.03)),b=P3(V(PX-.24,.16+.67*1.25-.31,PZ+.03));g.strokeStyle=YEL;g.lineWidth=9;g.beginPath();g.moveTo(a[0]+30,a[1]);g.lineTo(a[0],a[1]);g.lineTo(a[0],b[1]);g.lineTo(a[0]+30,b[1]);g.stroke();chip('2/3 terbenam',760,(a[1]+b[1])/2,YEL,k2,50)}}
  if(tag==4){step('2','RUAS → AKAR → UBI',GR,lt/.3+.3)}
  if(tag==5){step('3','MEDIA GEMBUR',OR,lt/.3+.3);[['Karung berlubang',.16],['Gembur & lembap',.48],['Jangan becek',.80]].forEach((m,i)=>{const k=at(m[1]);if(k)chip((i==2?'✗ ':'✓ ')+m[0],540,440+i*104,i==2?RD:GR,k,48)})}
  if(tag==6){const k=back(ct/.3);g.save();g.translate(540,270);g.scale(k,k);rr(-440,-80,880,160,26,'#e02b20','#fff',7);otext('KELEBIHAN NITROGEN!',0,6,76,'#fff',.14);g.restore();[['KELEBIHAN N','daun rimbun, ubi sedikit',RD,-.58,.58],['SEIMBANG','ubi berkembang',GR,.58,.66]].forEach(m=>{const q=at(m[4]);if(!q)return;const p=P3(V(PX+m[3],0,PZ+.3));card(Math.max(265,Math.min(815,p[0])),1665,460,150,m[2],q);g.fillStyle=m[2];g.font=F(56);g.fillText(m[0],0,-26);g.fillStyle='#fff';g.font=F(36,700);g.fillText(m[1],0,36);g.restore()})}
  if(tag==7){step('4','PERIKSA SULUR',BL,lt/.3+.3);const k=at(.16);if(k)chip('Mulai umur 6 minggu',540,440,YEL,k,52)}
  if(tag==8){step('4','ANGKAT PELAN-PELAN',BL,1);const kb=at(.84);if(kb)chip('✗ Jangan dibalik',540,440,RD,kb,54);const a=P3(V(PX+.15,.52,PZ+.1));const k=at(.62);if(k){otext('↑',a[0]+170,a[1]-130+14*Math.sin(t*6),170,YEL,.16)}}
  if(cut.study){const k=at(.44);if(k)chip('Hasil penelitian: beragam',540,290,BL,k,56)}
  if(tag==9){step('5','PANEN!',YEL,lt/.3+.3);const k=at(.12);if(k&&!cut.stage){chip('Genjah: 3–3,5 bulan',540,440,GR,k,50);const q=at(.36);if(q)chip('Umur dalam: 4,5–5 bulan',540,544,OR,q,50)}}
  if(cut.data){const k=at(.42);if(k){card(540,400,800,370,YEL,k);g.fillStyle='#fff';g.font=F(50,800);g.fillText('Hasil uji di karung 40 kg',0,-122);g.fillStyle=YEL;g.font=F(150);g.fillText('± 1,4 kg',0,-6);g.fillStyle='rgba(255,255,255,.9)';g.font=F(36,600);g.fillText('10 stek per karung, panen 4 bulan',0,92);g.font=F(30,600);g.fillStyle='rgba(255,255,255,.75)';g.fillText('Sumber: Jurnal Daun 11(2), 2024',0,142);g.restore()}}
  if(tag==10){step('6','PERAM DULU',OR,lt/.3+.3);if(ct<d*.62||cut.sw<1){[['Jangan dicuci dulu',.04,RD],['Hangat ± 27–29 °C',.24,OR],['Lembap 85–90%',.34,BL],['1–2 minggu',.46,GR]].forEach((m,i)=>{if(cut.sw<1)return;const k=at(m[1]);if(k)chip((i?'✓ ':'✗ ')+m[0],540,440+i*100,m[2],k,46)})}if(cut.sw<1){const k=at(.64);if(k)chip('Luka menutup',540,440,GR,k,52);const q=at(.80);if(q)chip('Sebagian pati → gula',540,550,YEL,q,56)}}
  if(cut.tub)chip('BAK MANDI LAGI?!',540,330,YEL,back(ct/.3),68);
  if(l.shot=='end_pose'){const k=back((lt+.1)/.35);if(k>0){g.save();g.translate(540,300);g.scale(k,k);otext('SATU UBI DAPUR,',0,-50,104,'#fff',.17);otext('JADI KEBUN KARUNG!',0,70,92,YEL,.16);g.restore()}}
  subtitle(t);if(t>TL.dur-.7){g.fillStyle=`rgba(0,0,0,${ease((t-TL.dur+.7)/.65)})`;g.fillRect(0,0,W,H)}
  const fl=TL.ends.find(x=>Math.abs(t-x)<.16);if(fl){g.fillStyle=`rgba(255,250,225,${.85*(1-Math.abs(t-fl)/.16)})`;g.fillRect(0,0,W,H)}
}

function placeProps(G,p,t){for(const k in G.prop)G.prop[k].visible=false;const h=p.hr||[0,1.2,.35];const on=(k,x,y,z)=>{const o=G.prop[k];o.visible=true;o.position.set(h[0]+x,h[1]+y,h[2]+z);return o};if(p.ubi){const o=on('ubi',-.06,.035,.045);o.rotation.set(.05,t*.0+.6,.1+.03*Math.sin(t*3))}if(p.bunch){const o=on('bunch',-.05,-.04,.09);o.rotation.set(0,.25*Math.sin(t*1.6),.07*Math.sin(t*3.4))}if(p.urea){const o=on('urea',-.15,.03,.05);o.rotation.set(-.05,0,.04*Math.sin(t*9))}}

window.frame=(t,o={})=>{
  let li=0;for(let i=0;i<L.length;i++)if(L[i].cut<=t+1e-6)li=i;const l=L[li],end=li+1<L.length?L[li+1].cut:TL.dur,sh=S[l.shot];
  const ld=l.t1-l.t0,cs=sh.cuts.map((c,i)=>i?l.t0+c[0]*ld:l.cut);let ci=0;cs.forEach((c,i)=>{if(c<=t+1e-6)ci=i});const cut=sh.cuts[ci][1],cb=cs[ci],ce=ci+1<cs.length?cs[ci+1]:end,ct=t-cb,k=ease(ct/(ce-cb)*.92+.04);
  const m=cut.cam;cam.fov=m.fov;cam.position.lerpVectors(m.a,m.b,k);const ta=V().lerpVectors(m.ta,m.tb,k);cam.position.x+=.006*Math.sin(t*1.3);cam.position.y+=.005*Math.sin(t*1.7);if(l.shot=='b_shock'&&ct<.4)cam.position.x+=.03*Math.sin(t*70)*(1-ct/.4);cam.updateProjectionMatrix();cam.lookAt(ta);cam.updateMatrixWorld();
  sun.target.position.set(ta.x*.7,.8,Math.min(ta.z,.8)*.7);sun.position.copy(sun.target.position).addScaledVector(SUN,1.2);
  const e=envAt(t,TL.env),br=envAt(t,TL.br);world.update(t);const ft=t-l.t0+.2;rig.update(t,cut,ct,ce-cb);
  B.visible=!cut.hide&&!cut.hideB;R.visible=!cut.hide;const bp=two.B,rp=cut.Rp||two.R;B.position.set(bp[0],0,bp[1]);B.rotation.y=bp[2];R.position.set(rp[0],0,rp[1]);R.rotation.y=rp[2];const one=!cut.hide&&!cut.sil&&!cut.shake&&m.ta.z>1&&Math.abs(m.tb.x)>.25?(m.tb.x<0?'B':'R'):null;if(one){B.visible=one=='B';R.visible=one=='R';B.rotation.y=.2;R.rotation.y=-.2}if(cut.Bp){B.position.set(cut.Bp[0],0,cut.Bp[1]);B.rotation.y=cut.Bp[2]}if(cut.front){B.rotation.y=.12;R.rotation.y=-.12}
  const pv=ci?sh.cuts[ci-1][1]:null,fade=ease(ct/.3);const mk=(w,d)=>{const f=cut[w]||d,a=f(t);return a};let pb=mk('B',listB),pr=mk('R',listR);
  if(cut.shake){const wave=.035*Math.sin(t*11)*ease(ct/.3)*(1-ease((ct-1.6)/.4));const wp=V(0,1.12+wave,1.45);B.rotation.y=.95;R.rotation.y=-.95;B.position.x=-.38;R.position.x=.38;B.updateMatrixWorld();R.updateMatrixWorld();const a=B.worldToLocal(wp.clone().add(V(-.03,0,0))),b=R.worldToLocal(wp.clone().add(V(.03,0,0)));pb.hr=a.toArray();pr.hr=b.toArray();pb.cr=pr.cr=.45;pb.tr=pr.tr=0;pb.yaw=-.25;pr.yaw=.25}
  // gerak masuk pose
  const start={...idle,smile:.1};pb=blendPose(start,pb,lerp(.6,1,fade));pr=blendPose(start,pr,lerp(.6,1,fade));
  const bo=l.who=='B'&&!cut.sil?e:(pb.op||0),ro=l.who=='R'&&!cut.sil?e:(pr.op||0);B.pose(pb,t,bo,br,1.3);R.pose(pr,t+.7,ro,br,4.1);placeProps(B,pb,t);placeProps(R,pr,t);
  coins.forEach((c,i)=>{c.visible=!!cut.coins;if(cut.coins){const k=(ct*.75+i*.137)%1;c.position.set(-.4+Math.sin(i*12.9)*.75,2.75-k*2.6,1.15+Math.cos(i*7.7)*.55);c.rotation.set(t*6+i,i,t*4)}});
  tub.visible=!!cut.tub;if(cut.tub){tub.duck.position.y=.58+.015*Math.sin(t*4);tub.duck.rotation.z=.08*Math.sin(t*4);tub.ub.forEach((u,i)=>{u.position.y=.56+.025*Math.sin(t*3+i);u.rotation.x=.08*Math.sin(t*2.4+i*2)});tub.fish.forEach((f,i)=>{const k=(ct*.75+i*.5)%1;f.position.set(-.35+i*.15+k*.55,.35+Math.sin(k*3.14)*.75,.05+i*.15);f.rotation.z=1.0-k*2;f.tail.rotation.y=.6*Math.sin(t*22)})}
  ren.render(sc,cam);g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(ren.domElement,0,0,W,H);if(!o.clean)overlay(t,l,cut,ct);return out};
window.api={sc,cam,ren,B,R,rig,V,out,g,otext,rr,F,two,sun,S,placeProps,T,tub};
await document.fonts.ready;window.frame(1);window.ready=1;
