import * as T from '/node_modules/three/build/three.module.js';
import {mergeGeometries} from '/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
export {T};
let seed=7; export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
export const clear=(c,op,o={})=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:op,roughness:.08,depthWrite:false,...o});
export function mesh(g,m,x=0,y=0,z=0,cast=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;return o}
export const box=(w,h,d)=>new T.BoxGeometry(w,h,d), cyl=(a,b,h,s=24)=>new T.CylinderGeometry(a,b,h,s), sph=(r,a=28,b=20)=>new T.SphereGeometry(r,a,b);
export function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
export const tube=(pts,r,s=64,seg=12)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'centripetal'),s,r,seg);
export const SUN=V(5,8,6);

export function buildWorld(scene){
  scene.fog=new T.Fog(0xcfe6ee,16,95);
  const sky=new T.Mesh(new T.SphereGeometry(140,32,20),new T.ShaderMaterial({side:T.BackSide,fog:false,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=clamp(p.y*1.6,0.,1.);vec3 c=mix(vec3(.86,.93,.93),vec3(.20,.50,.86),pow(h,.6));gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
  const ct=canvasTex(256,128,(g)=>{for(let i=0;i<26;i++){const x=45+rnd()*166,y=78-rnd()*38*Math.sin((x-30)/200*3.14),r=14+rnd()*22;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,128)}});
  const clouds=[];for(let i=0;i<9;i++){const s=new T.Sprite(new T.SpriteMaterial({map:ct,fog:false,depthWrite:false,opacity:.9}));s.position.set(-60+i*15+rnd()*8,24+rnd()*22,-95);s.scale.set(34+rnd()*14,15+rnd()*6,1);scene.add(s);clouds.push(s)}
  // tanah
  const gt=canvasTex(512,512,(g)=>{g.fillStyle='#7fae4e';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){g.fillStyle=['#6c9c3f','#93c05c','#5f8e39','#a3c667'][i%4]+'88';g.fillRect(rnd()*512,rnd()*512,2,2+rnd()*5)}},[40,40]);
  const gr=mesh(new T.PlaneGeometry(260,200),mat(0xffffff,{map:gt,roughness:1}),0,0,-50,false);gr.rotation.x=-Math.PI/2;scene.add(gr);
  const pv=canvasTex(512,512,(g)=>{g.fillStyle='#b9956b';g.fillRect(0,0,512,512);for(let i=0;i<7000;i++){g.fillStyle=['#a58259','#caa87e','#94734d','#d6b88f'][i%4]+'77';g.beginPath();g.arc(rnd()*512,rnd()*512,1+rnd()*2.5,0,7);g.fill()}},[3,3]);
  const yard=mesh(new T.CircleGeometry(6.2,48),mat(0xffffff,{map:pv,roughness:1}),.5,.012,1,false);yard.rotation.x=-Math.PI/2;yard.scale.set(1,.8,1);scene.add(yard);
  // gunung
  const ridge=(z,h,c1,c2,sd)=>{const sh=new T.Shape();sh.moveTo(-120,-2);for(let i=0;i<=160;i++){const x=-120+i*1.5;let y=h*(.34+.26*Math.sin(x*.055+sd)+.12*Math.sin(x*.13+sd*2)+.05*Math.sin(x*.37+sd*3)+.02*Math.sin(x*.9));if(sd==1)y+=h*1.5*Math.exp(-Math.pow(Math.abs(x+13)/17,1.25))-(Math.abs(x+13)<2?.8:0);sh.lineTo(x,Math.max(1,y))}sh.lineTo(120,-2);const g=new T.ShapeGeometry(sh),p=g.attributes.position,c=[],A=new T.Color(c1),Bc=new T.Color(c2);for(let i=0;i<p.count;i++){const q=A.clone().lerp(Bc,p.getY(i)<0?1:Math.max(0,1-p.getY(i)/(h*.9)));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false}));m.position.z=z;scene.add(m)};
  ridge(-92,13,0x6f9fb8,0xc4dde2,1);ridge(-78,9,0x5d9a86,0xa9d0bd,2.4);ridge(-62,5,0x4c8a4a,0x8fbf7c,4.1);
  // sawah berundak
  const blades=new T.InstancedMesh(new T.ConeGeometry(.05,.5,4),mat(0x9ecb4a,{roughness:1}),5200),M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();let n=0;
  const col=new T.Color();
  const pad=(x,z,w,d,y)=>{scene.add(mesh(box(w+.5,y+.12,d+.5),mat(0x8a6b45),x,y/2,z,false));scene.add(mesh(box(w,.05,d),mat(0x7fb3b0,{roughness:.2}),x,y+.1,z,false));for(let a=-w/2+.2;a<w/2;a+=.33)for(let b=-d/2+.2;b<d/2;b+=.5){if(n>=5200)return;M.compose(V(x+a+rnd()*.08,y+.3,z+b),Q.setFromEuler(E.set(rnd()*.3-.15,rnd()*6,rnd()*.3-.15)),V(1.5,.8+rnd()*.5,1.5));blades.setMatrixAt(n,M);blades.setColorAt(n,col.setHSL(.22+rnd()*.05,.6,.42+rnd()*.12));n++}};
  pad(-7.5,-9,9,6,.15);pad(3,-10.5,9,6,.15);pad(13.5,-9,9,6,.2);pad(-6,-17,13,7,.6);pad(9,-18,14,7,.7);blades.count=n;scene.add(blades);
  // kelapa
  const trunk=mat(0x8d7350),lf=new T.MeshStandardMaterial({color:0x4f9438,side:T.DoubleSide,roughness:.8});
  const fg=new T.PlaneGeometry(2.7,.62,12,2);{const p=fg.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)+1.35)/2.7,w=p.getY(i);p.setXYZ(i,u*2.5,.55*Math.sin(u*2.2)-1.15*u*u-Math.abs(w)*.5,w*Math.sin(.25+u*2.7)*(i%2?.72:1.1))}fg.computeVertexNormals()}
  const palms=[];[[-5.2,-4.5,5.6],[6.4,-5,6.4],[-9.5,-12,6.5],[10.5,-13,7],[-3,-21,7],[4.5,-22,7.5],[16,-20,7],[-15,-18,7]].forEach(([x,z,h],k)=>{const b=(k%2?1:-1)*.6;scene.add(mesh(tube([V(x,0,z),V(x+b*.2,h*.4,z),V(x+b,h,z)],.13,20,8),trunk));const c=new T.Group();c.position.set(x+b,h,z);for(let i=0;i<13;i++){const f=mesh(fg,lf);f.rotation.set(0,i/13*6.283*1.0+rnd()*.3,(i%3)*.22-.1);c.add(f)}for(let i=0;i<5;i++)c.add(mesh(sph(.15,10,8),mat(0x7c9a35),Math.cos(i*1.3)*.2,-.18,Math.sin(i*1.3)*.2));scene.add(c);palms.push(c)});
  // rumah joglo
  const H=new T.Group(),wood=mat(0xa06a3c),dark=mat(0x6b4426),tile=mat(0xb5532f);H.add(mesh(box(5,2.3,3.4),wood,0,1.25,0));for(let i=-2;i<=2;i++)H.add(mesh(box(.12,2.4,.12),dark,i*1.2,1.2,2.4));H.add(mesh(box(5.6,.2,5),mat(0xb8b0a2),0,.1,.5));H.add(mesh(box(.9,1.7,.06),dark,0,1.1,1.72));for(const s of[-1.5,1.5]){H.add(mesh(box(.9,.8,.06),mat(0xf3e9cf),s,1.45,1.72))}
  const r1=mesh(new T.CylinderGeometry(2.1,4.6,.9,4,1),tile,0,2.8,.4);r1.rotation.y=Math.PI/4;r1.scale.z=.85;const r2=mesh(new T.CylinderGeometry(.5,2.1,1.5,4,1),tile,0,4,.4);r2.rotation.y=Math.PI/4;r2.scale.z=.85;H.add(r1,r2);H.position.set(-7.4,0,-4.4);H.rotation.y=.5;scene.add(H);
  // pagar & semak
  for(let i=0;i<22;i++){const x=-10+i;if(Math.abs(x)<30){scene.add(mesh(cyl(.035,.04,.9,8),mat(0xc9a866),x,.45,-4.3))}}for(const y of[.35,.7]){const p=mesh(cyl(.025,.025,22,8),mat(0xd3b573),.5,y,-4.3);p.rotation.z=Math.PI/2;scene.add(p)}
  for(let i=0;i<26;i++){const x=-12+rnd()*26,z=-3.6-rnd()*1.2,s=.25+rnd()*.35;if(Math.abs(x)<2.6)continue;const b=mesh(new T.IcosahedronGeometry(s,2),mat([0x4f8a35,0x649f3f,0x3f7a30][i%3]),x,s*.6,z);b.scale.y=.8;scene.add(b);for(let j=0;j<4;j++)b.add(mesh(sph(.045,8,6),mat([0xf25f5c,0xffd23f,0xffffff][i%3]),Math.sin(j*2)*s*.8,s*.55,Math.cos(j*2)*s*.75))}
  const tufts=new T.InstancedMesh(new T.ConeGeometry(.02,.2,3),mat(0x6ea843),1500);for(let i=0;i<1500;i++){let x,z;do{x=-10+rnd()*21;z=-4+rnd()*9}while(((x-.5)/6.3)**2+((z-1)/5.1)**2<1);M.compose(V(x,.08,z),Q.setFromEuler(E.set(rnd()*.6-.3,0,rnd()*.6-.3)),V(1,.7+rnd(),1));tufts.setMatrixAt(i,M)}scene.add(tufts);
  return {update(t){palms.forEach((p,i)=>{p.rotation.z=.03*Math.sin(t*1.1+i);p.rotation.x=.025*Math.sin(t*.9+i*2)});clouds.forEach((c,i)=>c.position.x+=0);}}
}
// ---- tanaman
function leafGeo(L,W,wave,bend,sg=4){const g=new T.PlaneGeometry(W,L,sg,sg+4),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getY(i)+L/2)/L,x=p.getX(i)*Math.sin(.35+u*2.5);p.setXYZ(i,x,u*L*(1-.25*bend*u),bend*L*u*u+Math.sin(u*14+x*30)*wave*(Math.abs(x)/W*2)+Math.abs(x)*.25)}g.computeVertexNormals();return g}
function paint(g,a,b){const p=g.attributes.position,c=[],A=new T.Color(a),B=new T.Color(b);g.computeBoundingBox();const h=g.boundingBox.max.y||1;for(let i=0;i<p.count;i++){const q=A.clone().lerp(B,Math.min(1,Math.max(0,p.getY(i)/h)));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
export function lettuceGeo(){const a=[];for(let i=0;i<17;i++){const k=i/17,g=paint(leafGeo(.17+.05*k,.15+.03*k,.012,.22+.6*k,8),0xd8eda0,i%2?0x69b52f:0x83c93c);g.rotateX(.15+k*.75);g.rotateY(i*2.4);a.push(g)}return mergeGeometries(a)}
export function kangkungGeo(){const a=[];for(let s=0;s<6;s++){const an=s*1.05,h=.26+.1*((s*37)%5)/5,l=.25;const st=new T.CylinderGeometry(.006,.009,h,6,1);st.translate(0,h/2,0);const grp=[paint(st.toNonIndexed(),0xb5d97a,0x8cc04f)];for(let j=0;j<5;j++){const g=paint(leafGeo(.15,.05,.002,.35),0x3f9132,0x58ad3c).toNonIndexed();g.rotateX(.75-j*.1);g.rotateY(j*2.3);g.translate(0,h*(.45+j*.14),0);grp.push(g)}grp.forEach(g=>{g.rotateX(l);g.rotateY(an);g.translate(Math.sin(an)*.02,0,Math.cos(an)*.02);a.push(g)})}return mergeGeometries(a)}
function rootGeo(){const a=[];for(let i=0;i<9;i++){const an=i*.7,l=.1+.06*((i*7)%5)/5;a.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),V(Math.cos(an)*.03,-l*.5,Math.sin(an)*.02),V(Math.cos(an)*.05+.03,-l*.85,Math.sin(an)*.025),V(Math.cos(an)*.05+.09,-l,Math.sin(an)*.03)]),8,.0035,4))}return mergeGeometries(a)}
export const leafM=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55});
// ---- ikan nila
const fishTex=canvasTex(256,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#4d5a5e');q.addColorStop(.45,'#9aa8a6');q.addColorStop(1,'#e6e2d6');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<9;i++){g.fillStyle='rgba(50,58,62,.33)';g.fillRect(i*w/9+4,10,11,72)}g.strokeStyle='rgba(255,255,255,.16)';for(let y=12;y<h;y+=7)for(let x=(y%2)*4;x<w;x+=8){g.beginPath();g.arc(x,y,4,0,3.14);g.stroke()}});
export function makeFish(s=1){
  const g=new T.SphereGeometry(1,28,18),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const u=(x+1)/2;const h=u>.35?1:.42+.58*Math.sin(u/.35*1.57);p.setXYZ(i,x*.155,y*.072*h+(x>.5?-.008*(x-.5):0),z*.032*h);uv.setXY(i,u,(y+1)/2)}g.computeVertexNormals();
  const f=new T.Group(),b=mesh(g,new T.MeshStandardMaterial({map:fishTex,roughness:.35,metalness:.15}));f.add(b);
  const fm=new T.MeshStandardMaterial({color:0x6f7b80,side:T.DoubleSide,transparent:true,opacity:.92,roughness:.5});const fin=pts=>new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))));
  f.add(mesh(fin([[-.11,.035],[-.12,.085],[-.05,.112],[.03,.115],[.08,.085],[.08,.06]]),fm));f.add(mesh(fin([[-.11,-.03],[-.12,-.075],[-.05,-.09],[-.03,-.06]]),fm));
  const tail=new T.Group();tail.position.x=-.145;tail.add(mesh(fin([[.01,.03],[-.05,.062],[-.082,.07],[-.07,0],[-.082,-.07],[-.05,-.062],[.01,-.03]]),new T.MeshStandardMaterial({color:0xb56a62,side:T.DoubleSide})));f.add(tail);
  for(const z of[1,-1]){f.add(mesh(sph(.0115,12,10),mat(0xf3d27a,{roughness:.2}),.115,.016,z*.0185,false));f.add(mesh(sph(.007,10,8),mat(0x0a0a0a,{roughness:.1}),.117,.0165,z*.0262,false));const pf=mesh(fin([[0,.01],[-.06,.016],[-.055,-.028]]),fm,.055,-.018,z*.032);pf.rotation.y=z*.5;f.add(pf)}
  f.scale.setScalar(s);f.tail=tail;return f}
// ---- instalasi akuaponik
export const RIG={tank:V(-.25,.93,-.55),mech:V(1.5,.9,-.45),bio:V(2.35,.9,-.45)};
export function buildRig(scene){
  const R=new T.Group();scene.add(R);const steel=mat(0xc7ced3,{metalness:.7,roughness:.3}),pvc=mat(0xf4f6f4,{roughness:.35}),wood=mat(0xa9794a),glass=clear(0xcfeff5,.13);
  const W=2.3,Hh=1.0,D=1.05,c=RIG.tank;
  R.add(mesh(box(W+.1,.07,D+.1),wood,c.x,.38,c.z));for(const x of[-1,0,1])for(const z of[-1,1])R.add(mesh(box(.09,.36,.09),wood,c.x+x*1.08,.18,c.z+z*.45));
  R.add(mesh(box(W,Hh,.03),mat(0x1d7fa8),c.x,c.y,c.z-D/2));R.add(mesh(box(W,.03,D),mat(0x2b8db0),c.x,c.y-Hh/2+.015,c.z));
  const gl=mesh(box(W,Hh,.02),glass,c.x,c.y,c.z+D/2,false),gs=mesh(box(.02,Hh,D),glass,c.x-W/2,c.y,c.z,false);R.add(gl,gs,mesh(box(.02,Hh,D),glass,c.x+W/2,c.y,c.z,false));gl.renderOrder=6;
  for(const x of[-1,1])for(const z of[-1,1])R.add(mesh(box(.05,Hh+.05,.05),steel,c.x+x*W/2,c.y,c.z+z*D/2));for(const y of[-1,1]){for(const z of[-1,1])R.add(mesh(box(W+.05,.05,.05),steel,c.x,c.y+y*Hh/2,c.z+z*D/2));for(const x of[-1,1])R.add(mesh(box(.05,.05,D),steel,c.x+x*W/2,c.y+y*Hh/2,c.z))}
  const water=mesh(box(W-.03,Hh-.13,D-.04),clear(0x3fb6cf,.30),c.x,c.y-.05,c.z,false);water.renderOrder=4;R.add(water);
  const sg=new T.PlaneGeometry(W-.03,D-.04,40,18);sg.rotateX(-Math.PI/2);const surf=mesh(sg,clear(0xa9ecf4,.55,{side:T.DoubleSide,roughness:.05,metalness:.2}),c.x,c.y+Hh/2-.11,c.z,false);surf.renderOrder=5;R.add(surf);const sy=sg.attributes.position;
  for(let i=0;i<60;i++){const s=.02+rnd()*.03;R.add(mesh(sph(s,8,6),mat([0xb9b2a3,0x8f8a80,0xd8cfbd][i%3]),c.x+(rnd()-.5)*2.1,c.y-Hh/2+.04,c.z+(rnd()-.5)*.9,false))}
  const fish=[];for(let i=0;i<13;i++){const f=makeFish(.95+rnd()*.4);f.userData={r:.35+rnd()*.55,rz:.1+rnd()*.24,y:-.3+i/13*.58,sp:(.35+rnd()*.3)*(i%2?1:-1),ph:rnd()*6.28,cx:(rnd()-.5)*.35};R.add(f);fish.push(f)}
  // saringan mekanis
  const drum=(p,tint)=>{R.add(mesh(cyl(.42,.42,.3,32),mat(0x5d6b73),p.x,.15,p.z));R.add(mesh(cyl(.37,.37,.05,32),mat(0x2f4858),p.x,.33,p.z));R.add(mesh(cyl(.375,.375,.05,32),mat(0x2f4858),p.x,1.5,p.z));const g=mesh(new T.CylinderGeometry(.35,.35,1.15,32,1,true),glass,p.x,p.y+.02,p.z,false);g.renderOrder=6;R.add(g);const w=mesh(cyl(.335,.335,1.0,32),clear(tint,.28),p.x,p.y-.03,p.z,false);w.renderOrder=4;R.add(w);return w};
  drum(RIG.mech,0xb98b4a);drum(RIG.bio,0x58b7a0);
  const pad=(y,c1)=>{const t=canvasTex(128,128,g=>{g.fillStyle=c1;g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=i%2?'rgba(0,0,0,.25)':'rgba(255,255,255,.22)';g.beginPath();g.arc(rnd()*128,rnd()*128,1+rnd()*2.5,0,7);g.fill()}},[3,1]);R.add(mesh(cyl(.325,.325,.11,32),mat(0xffffff,{map:t,roughness:1}),RIG.mech.x,y,RIG.mech.z))};pad(1.18,'#3e8fc4');pad(.97,'#3aa66b');pad(.76,'#e0c23c');
  const solids=[];for(let i=0;i<46;i++){const o=mesh(new T.IcosahedronGeometry(.012+rnd()*.014,0),mat(0x6b4a25),0,0,0,false);o.userData={a:rnd()*6.28,r:Math.sqrt(rnd())*.28,ph:rnd(),sl:i<20};R.add(o);solids.push(o)}
  R.add(mesh(cyl(.3,.3,.07,24),mat(0x5b3d1e,{roughness:1}),RIG.mech.x,.40,RIG.mech.z));const valve=mesh(cyl(.035,.035,.22,12),pvc,RIG.mech.x,.3,RIG.mech.z+.46);valve.rotation.x=1.57;R.add(valve);R.add(mesh(box(.14,.03,.03),mat(0xe03c31),RIG.mech.x,.36,RIG.mech.z+.52));
  // biofilter: bioball
  const bg=mergeGeometries([0,1,2].map(i=>{const g=new T.TorusGeometry(.043,.011,6,14);if(i==1)g.rotateX(1.57);if(i==2)g.rotateY(1.57);return g}));const balls=new T.InstancedMesh(bg,mat(0xffffff,{roughness:.5}),120),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler();const C=new T.Color();let n=0;const bp=[];
  for(let y=0;y<8;y++)for(let k=0;k<15;k++){const a=k*2.4+y*.5,r=.275*Math.sqrt((k+.5)/15);bp.push([a,r,.45+y*.095,rnd()*6]);balls.setColorAt(n++,C.set([0x2d3b45,0x3d7fb5,0x3c4b52][k%3]))}R.add(balls);
  const bact=[];const bgm=mat(0x6ede5a,{emissive:0x2c8a1e,emissiveIntensity:.6,roughness:.4}),bgm2=mat(0xffb84d,{emissive:0xa05a00,emissiveIntensity:.5,roughness:.4});
  for(let i=0;i<14;i++){const b=new T.Group();b.add(mesh(new T.CapsuleGeometry(.02,.03,6,14),i%2?bgm:bgm2,0,0,0,false));for(const s of[-1,1]){b.add(mesh(sph(.0065,8,6),mat(0xffffff),s*.009,.014,.0175,false));b.add(mesh(sph(.0035,6,5),mat(0x111111),s*.009,.014,.0235,false))}const sm=mesh(new T.TorusGeometry(.006,.0016,5,10,3.14),mat(0x222222),0,.003,.0198,false);sm.rotation.z=3.14;b.add(sm);b.userData={a:-1.0+((i*.618)%1)*2,y:.5+i/14*.72,ph:rnd()*6};R.add(b);bact.push(b)}
  // talang NFT
  const pipes=[];const PX=-.25,PL=2.9;[[2.0,-.1],[2.2,-.5],[2.4,-.9]].forEach(([y,z],k)=>{if(k==0){const g=new T.CylinderGeometry(.085,.085,PL,24,1,true);g.rotateZ(1.57);const m=mesh(g,clear(0xe6fbff,.22,{side:T.DoubleSide}),PX,y,z,false);m.renderOrder=6;R.add(m);const w=new T.CylinderGeometry(.078,.078,PL-.05,24,1,false,0,Math.PI);w.rotateX(0);w.rotateZ(Math.PI/2);w.scale(1,.62,1);const wm=mesh(w,clear(0x5fd0e0,.45),PX,y-.005,z,false);wm.renderOrder=4;R.add(wm)}else{const g=cyl(.085,.085,PL,24);g.rotateZ(1.57);R.add(mesh(g,pvc,PX,y,z))}for(const s of[-1,1]){const e=cyl(.1,.1,.09,24);e.rotateZ(1.57);R.add(mesh(e,pvc,PX+s*PL/2,y,z))}});
  for(const x of[-1.45,.95]){R.add(mesh(box(.05,2.35,.05),steel,x-.0+(x<0?-.05:.1),1.17,-1.12));const b=mesh(box(.04,.04,1.05),steel,x+(x<0?-.05:.1),2.1,-.55);b.rotation.x=.46;R.add(b);R.add(mesh(box(.05,1.9,.05),steel,x+(x<0?-.05:.1),.95,-.02-.02))}
  const lg=lettuceGeo(),kg=kangkungGeo(),rg=rootGeo(),Nn=12;const mk=(g,m,c)=>{const o=new T.InstancedMesh(g,m,c);o.castShadow=true;o.receiveShadow=true;R.add(o);return o};const let_=mk(lg,leafM,Nn*2),kk=mk(kg,leafM,Nn),rt=mk(rg,mat(0xfff6e0,{roughness:.8}),Nn),cups=mk(cyl(.042,.03,.06,14),mat(0x2b2f31),Nn*3);
  const slots=[];[[2.0,-.1,0],[2.2,-.5,1],[2.4,-.9,0]].forEach(([y,z,ty],r)=>{for(let i=0;i<Nn;i++)slots.push([PX-PL/2+.14+i*(PL-.28)/(Nn-1),y+.085,z,ty,r,i,rnd()])});
  // pipa antar-unit
  const P=[V(.55,1.28,-.55),V(1.05,1.33,-.5),V(1.5,1.38,-.45)],P2=[V(1.5,.5,-.45),V(1.95,.5,-.45),V(2.35,.5,-.45)];
  const pipeM=clear(0xf2fbff,.42);R.add(mesh(tube([V(.8,1.30,-.5),V(1.0,1.33,-.5),V(1.25,1.34,-.45)],.045),pipeM));R.add(mesh(tube([V(1.8,.5,-.45),V(1.95,.5,-.45),V(2.05,.5,-.45)],.045),pipeM));
  const up=[V(2.35,1.3,-.45),V(2.35,1.75,-.45),V(2.33,2.45,-.5),V(2.2,2.62,-.55),V(1.5,2.62,-.55),V(1.27,2.55,-.5),V(1.23,2.3,-.3),V(1.2,2.0,-.12)];R.add(mesh(tube(up,.042,120),pipeM));
  const down=[V(-1.72,2.0,-.1),V(-1.84,1.96,-.12),V(-1.86,1.75,-.25),V(-1.7,1.58,-.5),V(-1.3,1.54,-.55),V(-1.2,1.47,-.55)];R.add(mesh(tube(down,.042,90),pipeM));
  for(const [y,z] of[[2.2,-.5],[2.4,-.9]])R.add(mesh(tube([V(1.2,y,z),V(1.27,y-.02,z+.03),V(1.25,y-.1,z+.2),V(1.2,2.0,-.12)],.035,30),pvc));for(const [y,z] of[[2.2,-.5],[2.4,-.9]])R.add(mesh(tube([V(-1.7,y,z),V(-1.8,y-.03,z+.05),V(-1.84,1.95,-.16)],.035,30),pvc));
  const spout=mesh(cyl(.028,.04,.2,14),clear(0xbdf3fb,.75),-1.2,1.37,-.55,false);R.add(spout);
  // aliran partikel
  const path=new T.CatmullRomCurve3([V(-.9,.75,-.3),V(-.2,.8,-.2),V(.5,1.2,-.4),...P,V(1.5,1.1,-.25),V(1.5,.75,-.25),V(1.5,.5,-.35),V(1.95,.5,-.45),V(2.35,.5,-.3),V(2.35,.8,-.12),...up,V(.9,1.985,-.08),V(0,1.985,-.08),V(-1.2,1.985,-.08),...down,V(-1.2,1.2,-.55),V(-1.15,.8,-.4)],false,'centripetal');path.arcLengthDivisions=600;
  const PN=230,flow=new T.InstancedMesh(sph(.019,10,8),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),PN);flow.frustumCulled=false;flow.renderOrder=3;R.add(flow);
  const key=[[0,0xff8a1f],[.2,0xff8a1f],[.29,0xffb13d],[.35,0xffc93d],[.42,0x8be04e],[.6,0x5fe04a],[.72,0x52d98a],[.84,0x3ec8ff],[1,0x3ec8ff]].map(([a,c])=>[a,new T.Color(c)]);
  const colAt=u=>{for(let i=1;i<key.length;i++)if(u<=key[i][0])return C.copy(key[i-1][1]).lerp(key[i][1],(u-key[i-1][0])/(key[i][0]-key[i-1][0]));return C.copy(key.at(-1)[1])};
  // gelembung
  const bub=new T.InstancedMesh(sph(.012,8,6),clear(0xffffff,.7),90);bub.frustumCulled=false;bub.renderOrder=4;R.add(bub);
  const pel=new T.InstancedMesh(sph(.011,8,6),mat(0x9c5a22),40);pel.frustumCulled=false;R.add(pel);
  const stone=mesh(cyl(.05,.05,.04,14),mat(0x3b6ea5),.55,.47,-.75);R.add(stone);
  return {group:R,fish,path,update(t,o={}){
    for(let i=0;i<sy.count;i++)sy.setY(i,.008*Math.sin(t*3+sy.getX(i)*9)+.006*Math.sin(t*2.3+sy.getZ(i)*13+sy.getX(i)*4));sg.computeVertexNormals();
    fish.forEach((f,i)=>{const u=f.userData,a=u.ph+t*u.sp*(o.feed?1.6:1);f.position.set(c.x+u.cx+Math.cos(a)*u.r,c.y-.07+(o.feed?u.y*.5+.16:u.y)+.02*Math.sin(t+i),c.z+.06+Math.sin(a)*u.rz);const dx=-Math.sin(a)*u.r*u.sp,dz=Math.cos(a)*u.rz*u.sp;f.rotation.set(0,Math.atan2(-dz,dx)+.1*Math.sin(t*9+i*2),o.feed?.18:0);f.tail.rotation.y=.55*Math.sin(t*9+i*2+1)});
    solids.forEach(s=>{const u=s.userData;let y;if(u.sl){const k=(t*.09+u.ph)%1;y=1.36-k*.12}else{const k=(t*.07+u.ph)%1;y=.70-k*.27}s.position.set(RIG.mech.x+Math.cos(u.a+t*.25)*u.r,y,RIG.mech.z+Math.sin(u.a+t*.25)*u.r);s.rotation.set(t+u.a,t,0)});
    bp.forEach((b,i)=>{M.compose(V(RIG.bio.x+Math.cos(b[0]+t*.1)*b[1],b[2]+.008*Math.sin(t*2+b[3]),RIG.bio.z+Math.sin(b[0]+t*.1)*b[1]),Q.setFromEuler(E.set(b[3]+t*.3,b[3],0)),V(1,1,1));balls.setMatrixAt(i,M)});balls.instanceMatrix.needsUpdate=true;
    bact.forEach((b,i)=>{const u=b.userData,a=u.a+.12*Math.sin(t*.9+u.ph);b.visible=!!o.bact;b.position.set(RIG.bio.x+Math.sin(a)*.3,u.y+.02*Math.sin(t*2.5+u.ph),RIG.bio.z+Math.cos(a)*.3);b.rotation.set(0,a,.35*Math.sin(t*4+u.ph));b.scale.setScalar(1.25+.1*Math.sin(t*5+i))});
    let a=0,b=0,k=0;slots.forEach((s,i)=>{const sw=.04*Math.sin(t*1.6+s[0]*3+s[4]);M.compose(V(s[0],s[1],s[2]),Q.setFromEuler(E.set(sw,s[6]*6,sw)),V(1,1,1).multiplyScalar((s[3]?.88:.78)+s[6]*.2));if(s[3])kk.setMatrixAt(b++,M);else let_.setMatrixAt(a++,M);M.makeTranslation(s[0],s[1]-.005,s[2]);cups.setMatrixAt(i,M);if(s[4]==0){M.compose(V(s[0],s[1]-.03,s[2]),Q.setFromEuler(E.set(0,3.14,sw)),V(1,.72,.9));rt.setMatrixAt(k++,M)}});[kk,let_,cups,rt].forEach(x=>x.instanceMatrix.needsUpdate=true);
    flow.visible=!!o.flow;if(o.flow)for(let i=0;i<PN;i++){const u=(i/PN+t*.022)%1,p=path.getPointAt(u),j=i*2.4;const inT=u<.07||u>.97?.05:.016;p.x+=Math.cos(j)*inT;p.y+=Math.sin(j*1.3)*inT;p.z+=Math.sin(j)*inT;M.compose(p,Q.identity(),V(1,1,1).multiplyScalar(.8+.35*Math.sin(t*5+i)));flow.setMatrixAt(i,M);flow.setColorAt(i,colAt(u))}flow.instanceMatrix.needsUpdate=true;if(flow.instanceColor)flow.instanceColor.needsUpdate=true;
    for(let i=0;i<90;i++){const k=(t*(.35+(i%7)*.03)+i*.137)%1,inB=i>=60,x=inB?RIG.bio.x+Math.cos(i*2.4)*.25:.55+Math.sin(i*5+t*3)*.05*(.3+k),z=inB?RIG.bio.z+Math.sin(i*2.4)*.25:-.75+Math.cos(i*3)*.05;M.compose(V(x,inB?.42+k*.95:.5+k*.8,z),Q.identity(),V(1,1,1).multiplyScalar(.5+k*.8+(i%3)*.2));bub.setMatrixAt(i,M)}bub.instanceMatrix.needsUpdate=true;
    pel.visible=!!o.feed;if(o.feed)for(let i=0;i<40;i++){const k=Math.max(0,o.ft*.9-i*.04),x=-.35+Math.sin(i*7.1)*.5,z=-.4+Math.cos(i*4.7)*.25;let y=2.0-k*k*2.4;if(y<1.33)y=1.33-Math.min(.5,(k-.5)*.14*(1+(i%4)*.3));M.compose(V(x,y,z),Q.identity(),V(1,1,1).multiplyScalar(k>1.6+(i%9)*.3?0.001:1));pel.setMatrixAt(i,M)}pel.instanceMatrix.needsUpdate=true;
  }}
}
