// Drawing toolkit: deterministic, every function depends only on time.
const W=1920,H=1080,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rnd=s=>{let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const noise=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i),hash(i+1),u)};
const fbm=(x,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x+i*37.3);x*=2.1;a*=.5}return s};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
const rgba=(c,a)=>{const[r,g,b]=hex(c);return`rgba(${r},${g},${b},${a})`};
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cache={};
const cached=(k,w,h,f)=>{if(!cache[k]){const c=mk(w,h);f(c.getContext('2d'),w,h);cache[k]=c}return cache[k]};
const lg=(g,x0,y0,x1,y1,st)=>{const G=g.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>Array.isArray(s)?G.addColorStop(s[0],s[1]):G.addColorStop(i/(st.length-1),s));return G};
function glow(g,x,y,r,c,a=1){const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,rgba(c,a));G.addColorStop(.25,rgba(c,a*.5));G.addColorStop(.6,rgba(c,a*.13));G.addColorStop(1,rgba(c,0));g.fillStyle=G;g.fillRect(x-r,y-r,2*r,2*r)}
function sky(g,cols,h=H){g.fillStyle=lg(g,0,0,0,h,cols);g.fillRect(-200,-200,W+400,h+200)}
function disc(g,x,y,r,c,gc){glow(g,x,y,r*7,gc||c,.55);glow(g,x,y,r*2.4,c,.8);g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function stars(g,t,n=240,a=1,hmax=700){const r=rnd(5);for(let i=0;i<n;i++){const x=r()*W,y=r()*hmax,s=r()*1.6+.5,p=r()*9;g.fillStyle=`rgba(255,246,225,${a*(.35+.5*(.5+.5*Math.sin(t*1.6+p*7)))*(1-y/hmax*.7)})`;g.fillRect(x,y,s,s)}}
// Painterly cloud bank sprite: many soft puffs lit from one side
function cloud(k,lit,shade,w=1100,h=360){return cached('cl'+k+lit+shade,w,h,(g)=>{const r=rnd(k*17+3),n=90;const P=[];for(let i=0;i<n;i++){const u=r(),e=Math.sin(u*Math.PI);P.push([lerp(120,w-120,u),h*.72-e*h*.42*r()*(.6+.8*noise(u*5+k)),30+e*62*r()])}
 P.sort((a,b)=>a[1]-b[1]);for(const[x,y,q]of P){let G=g.createRadialGradient(x,y-q*.3,0,x,y,q);G.addColorStop(0,rgba(lit,.5));G.addColorStop(.55,rgba(mix(lit,shade,.5),.26));G.addColorStop(1,rgba(shade,0));g.fillStyle=G;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()}
 g.globalCompositeOperation='destination-out';g.fillStyle=lg(g,0,h*.6,0,h*.95,['rgba(0,0,0,0)','rgba(0,0,0,1)']);g.fillRect(0,h*.6,w,h)})}
function clouds(g,t,list,lit,shade,sp=6,a=1){g.globalAlpha=a;for(const[k,x,y,s]of list){const c=cloud(k,lit,shade),w=c.width*s;let X=((x+t*sp*s+w)%(W+2*w))-w;if(X<-w)X+=W+2*w;g.drawImage(c,X,y,w,c.height*s)}g.globalAlpha=1}
function ridge(g,y,amp,f,seed,c,bot=H){g.beginPath();g.moveTo(-100,bot);for(let x=-100;x<=W+100;x+=8)g.lineTo(x,y-amp*fbm(x*f+seed,5));g.lineTo(W+100,bot);g.fillStyle=c;g.fill()}
// Forested ridge with a tree-crown edge
function forest(g,y,amp,f,seed,c,x0=-100,x1=W+100,cs=16,bot=H){const r=rnd(seed*7+1);g.fillStyle=c;g.beginPath();g.moveTo(x0,bot);for(let x=x0;x<=x1;x+=8){const e=ss(x0-1,x0+200,x)*ss(-x1-1,-x1+200,-x);g.lineTo(x,y-amp*fbm(x*f+seed,4)*(x0<0&&x1>W?1:x0<0?ss(-x1-1,-x1+300,-x):x1>W?ss(x0-1,x0+300,x):e))}g.lineTo(x1,bot);g.fill();
 for(let x=x0;x<=x1;x+=cs*.6){const e=(x0<0?1:ss(x0-1,x0+300,x))*(x1>W?1:ss(-x1-1,-x1+300,-x));const Y=y-amp*fbm(x*f+seed,4)*e;g.beginPath();g.arc(x,Y+cs*.2,cs*(.4+r()*.7)*(.4+.6*e),0,TAU);g.fill()}}
// Sea with perspective wave strokes and a light path
function sea(g,t,y0,cols,o={}){const{lx=W/2,lc='#ffe2a8',la=.8,lw=130,wc='#ffffff',wa=.10,dk='#000000',rough=0,y1=H,sp=1,n=60}=o;g.fillStyle=lg(g,0,y0,0,y1,cols);g.fillRect(-200,y0,W+400,y1-y0+200);
 g.lineCap='round';for(let i=0;i<n;i++){const u=i/n,p=u*u*.92+u*.08,y=y0+2+(y1-y0)*p,sc=.12+p*1.5,r=rnd(i*13+7),m=Math.round(lerp(34,11,u));
  for(let j=0;j<m;j++){const ph=r()*TAU,dir=(r()<.5?-1:1),x=((r()*(W+400)+t*dir*16*sc*sp)%(W+400)+W+400)%(W+400)-200,L=(40+r()*190)*sc,b=.5+.5*Math.sin(t*(1+r())*sp+ph),yy=y+Math.sin(t*1.2*sp+ph+x*.01)*(3+rough*16)*sc;
   const dx=(x+L/2-lx)/(lw*(.5+p*2.6)),near=Math.exp(-dx*dx);
   g.lineWidth=Math.max(.8,2.6*sc);
   if(near>.06&&la>0){g.strokeStyle=rgba(lc,clamp(near*la*b*1.1))}else g.strokeStyle=j%3?rgba(wc,wa*b*(1.1-p*.3)):rgba(dk,.13*b);
   g.beginPath();g.moveTo(x,yy);g.quadraticCurveTo(x+L/2,yy-(3+rough*14)*sc,x+L,yy);g.stroke()}}
 if(la>0){const G=g.createRadialGradient(lx,y0,0,lx,y0,420);G.addColorStop(0,rgba(lc,.35*la));G.addColorStop(1,rgba(lc,0));g.fillStyle=G;g.fillRect(lx-700,y0,1400,420)}}
function swell(g,t,y,amp,len,sp,c,foam,seed=0){const f=x=>y+Math.sin(x/len*TAU+t*sp+seed)*amp+Math.sin(x/len*2.7*TAU-t*sp*1.3+seed*2)*amp*.3+(fbm(x/90+t*.5+seed,3)-.5)*amp*.5;g.beginPath();g.moveTo(-50,H+50);for(let x=-50;x<=W+50;x+=10)g.lineTo(x,f(x));g.lineTo(W+50,H+50);g.fillStyle=c;g.fill();if(foam){g.beginPath();for(let x=-50;x<=W+50;x+=10)x<-40?g.moveTo(x,f(x)):g.lineTo(x,f(x));g.strokeStyle=foam;g.lineWidth=4;g.stroke()}}
function birds(g,t,x,y,n,c,s=1,sp=22){g.strokeStyle=c;g.lineCap='round';g.lineWidth=2.6*s;const r=rnd(n*3+1);for(let i=0;i<n;i++){const X=x+r()*260*s+t*sp*s,Y=y+r()*110*s+Math.sin(t*.7+i)*6,f=Math.sin(t*6+i*1.9)*7*s,w=(12+r()*7)*s;g.beginPath();g.moveTo(X-w,Y-f);g.quadraticCurveTo(X-w*.4,Y-5*s,X,Y);g.quadraticCurveTo(X+w*.4,Y-5*s,X+w,Y-f);g.stroke()}}
function palm(g,t,x,y,h,lean,c,seed=1){const sw=Math.sin(t*.9+seed)*h*.012,tx=x+lean*h+sw,ty=y-h;g.strokeStyle=c;g.lineCap='round';for(let i=0;i<14;i++){const a=i/14,b=(i+1)/14,q=u=>[x+(tx-x)*u*u,y-h*u];g.lineWidth=h*lerp(.045,.022,a);g.beginPath();g.moveTo(...q(a));g.lineTo(...q(b));g.stroke()}
 const r=rnd(seed*31);for(let k=0;k<14;k++){const A=-Math.PI/2+(k-6.5)*.4+(r()-.5)*.16,L=h*(.36+r()*.1),dr=L*(.35+.25*Math.abs(k-6.5)/6.5);const ex=tx+Math.cos(A)*L+sw,ey=ty+Math.sin(A)*L*.62+dr+Math.sin(t*1.3+k)*h*.008,cx=tx+Math.cos(A)*L*.55,cy=ty+Math.sin(A)*L*.75-h*.03;
  g.lineWidth=h*.008;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(cx,cy,ex,ey);g.stroke();g.lineWidth=h*.0065;g.beginPath();for(let i=2;i<22;i++){const u=i/22,v=1-u,px=v*v*tx+2*v*u*cx+u*u*ex,py=v*v*ty+2*v*u*cy+u*u*ey,l=h*.1*Math.sin(Math.PI*(u*.85+.12));const qx=2*v*(cx-tx)+2*u*(ex-cx),qy=2*v*(cy-ty)+2*u*(ey-cy),m=Math.hypot(qx,qy)||1,X=qx/m,Y=qy/m;for(const z of[-1,1]){g.moveTo(px,py);g.lineTo(px+(-Y*z*.62+X*.5)*l,py+(X*z*.5+Y*.5)*l+l*.42)}}g.stroke()}
 g.fillStyle=c;for(let k=0;k<4;k++){g.beginPath();g.arc(tx+(k-1.5)*h*.022,ty+h*.025,h*.018,0,TAU);g.fill()}}
// Stilt house. p = palette {wall,roof,dark,lit}
function house(g,x,y,s,p,o={}){g.save();g.translate(x,y);g.scale(s,s);const{light=0,old=0,build=1}=o;const c=(a)=>clamp(build*4-a);
 g.fillStyle=p.dark;if(c(0)>0)for(const X of[-150,-80,0,80,150]){const h=110*c(0);g.fillRect(X-6,-h,12,h)}
 if(c(1)>0){g.fillStyle=p.dark;g.fillRect(-178,-120,356*c(1),14)}
 if(c(1.6)>0){g.globalAlpha=c(1.6);g.fillStyle=p.wall;g.fillRect(-160,-245,320,126);g.strokeStyle=p.dark;g.lineWidth=2;g.globalAlpha*=.55;for(let i=0;i<20;i++){g.beginPath();g.moveTo(-160+i*16+(old?hash(i)*5:0),-245);g.lineTo(-160+i*16,-119);g.stroke()}g.globalAlpha=c(1.6);
  g.fillStyle=light?mix(p.dark,'#ffbf5e',light):p.dark;g.fillRect(-35,-225,62,106);g.fillRect(70,-215,52,46);g.fillRect(-125,-215,52,46);if(light){g.fillStyle=p.dark;for(const X of[70,-125]){g.fillRect(X+24,-215,4,46);g.fillRect(X,-194,52,4)}}}
 if(c(2.6)>0){g.globalAlpha=c(2.6);g.fillStyle=p.roof;g.beginPath();g.moveTo(-205,-232);g.quadraticCurveTo(-130,-290,-95,-372);g.lineTo(95,-372);g.quadraticCurveTo(130,-290,205,-232);g.closePath();g.fill();g.strokeStyle=p.dark;g.lineWidth=2;const a=g.globalAlpha;g.globalAlpha=a*.5;for(let j=1;j<8;j++){const u=j/8,hw=lerp(95,200,u*u*.5+u*.5);g.beginPath();for(let i=0;i<=40;i++){const X=-hw+i/40*hw*2,Y=-372+140*u+hash(i+j*50)*(old?12:5);i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}g.globalAlpha=a;g.strokeStyle=p.dark;g.lineWidth=7;g.beginPath();g.moveTo(-112,-396);g.lineTo(-84,-366);g.moveTo(-84,-396);g.lineTo(-112,-366);g.moveTo(84,-396);g.lineTo(112,-366);g.moveTo(112,-396);g.lineTo(84,-366);g.stroke()}
 if(c(3)>0){g.globalAlpha=c(3);g.strokeStyle=p.dark;g.lineWidth=7;g.beginPath();g.moveTo(-28,-112);g.lineTo(-62,0);g.moveTo(22,-112);g.lineTo(-10,0);for(let i=1;i<6;i++){const u=i/6;g.moveTo(-28-34*u,-112+112*u);g.lineTo(22-32*u,-112+112*u)}g.stroke()}
 g.restore()}
// ---- Great ship, bow to the right. origin = waterline centre, ~1000 wide at s=1
const hullPath=g=>{g.beginPath();g.moveTo(-470,-205);g.lineTo(-440,-205);g.quadraticCurveTo(-395,-150,-300,-128);g.quadraticCurveTo(-50,-80,210,-112);g.quadraticCurveTo(370,-135,505,-235);g.quadraticCurveTo(470,-60,370,40);g.lineTo(-390,40);g.quadraticCurveTo(-450,-60,-470,-205);g.closePath()};
function sailPath(g,x,yb,w,h,b){g.beginPath();g.moveTo(x-w*.42,yb-h*.92);g.quadraticCurveTo(x+w*.1,yb-h*1.06,x+w*.5,yb-h);g.quadraticCurveTo(x+w*(.56+b),yb-h*.5,x+w*.56,yb);g.quadraticCurveTo(x,yb+h*.05,x-w*.5,yb-h*.04);g.quadraticCurveTo(x-w*(.46-b),yb-h*.5,x-w*.42,yb-h*.92);g.closePath()}
const SAILS=[[-250,-205,230,330],[10,-175,300,480],[265,-205,210,330]];
function ship(g,t,x,y,s,o={}){const{p={hull:'#4a2b1a',dark:'#1d100a',sail:'#d9b27a',sailD:'#8d5a34',trim:'#d79a3c'},rot=0,furl=0,lamp=0,flip=1,crew}=o;g.save();g.translate(x,y);g.rotate(rot);g.scale(s*flip,s);
 g.strokeStyle=p.dark;g.lineCap='round';for(const[X,yb,w,h]of SAILS){g.lineWidth=13;g.beginPath();g.moveTo(X,-80);g.lineTo(X+4,yb-h*1.14);g.stroke()}
 g.lineWidth=2;g.globalAlpha=.7;g.beginPath();for(const[a,b,c,d]of[[-250,-580,-455,-205],[10,-720,-440,-205],[10,-720,490,-225],[265,-580,495,-230],[-250,-580,10,-690],[10,-720,265,-570]]){g.moveTo(a,b);g.lineTo(c,d)}g.stroke();g.globalAlpha=1;
 SAILS.forEach(([X,yb,w,h],i)=>{const hh=h*(1-furl*.86),top=yb-h,b=.07+.03*Math.sin(t*1.1+i);const y2=top+hh;sailPath(g,X,y2,w,hh,b);g.fillStyle=lg(g,X-w*.5,0,X+w*.6,0,[p.sailD,p.sail,mix(p.sail,p.sailD,.35)]);g.fill();g.save();g.clip();g.strokeStyle=rgba(p.dark,.55);g.lineWidth=4;for(let k=1;k<8;k++){const Y=top+hh*k/8;g.beginPath();g.moveTo(X-w*.6,Y+hh*.02);g.quadraticCurveTo(X,Y-hh*.02,X+w*.7,Y-hh*.01);g.stroke()}g.lineWidth=1.3;g.globalAlpha=.35;for(let k=-4;k<6;k++){g.beginPath();g.moveTo(X+k*w*.12,top-20);g.quadraticCurveTo(X+k*w*.13+w*b,top+hh/2,X+k*w*.12,y2+10);g.stroke()}g.restore();
  // pennant
  g.fillStyle=p.trim;g.beginPath();const Y=yb-h*1.14;g.moveTo(X+4,Y);for(let k=1;k<=8;k++)g.lineTo(X+4-k*11,Y+6+Math.sin(t*5-k*.8)*k*1.2);for(let k=8;k>=1;k--)g.lineTo(X+4-k*11,Y+18-k*.9+Math.sin(t*5-k*.8)*k*1.2);g.lineTo(X+4,Y+22);g.fill()});
 // stern house
 g.fillStyle=mix(p.hull,p.dark,.35);g.fillRect(-440,-262,190,140);g.fillStyle=p.sailD;g.beginPath();g.moveTo(-468,-258);g.quadraticCurveTo(-420,-290,-400,-320);g.lineTo(-285,-320);g.quadraticCurveTo(-265,-290,-225,-258);g.fill();
 g.fillStyle=lamp?mix(p.dark,'#ffb64d',lamp):p.dark;for(let i=0;i<4;i++)g.fillRect(-424+i*43,-236,24,36);
 if(crew)crew(g);
 hullPath(g);g.fillStyle=lg(g,0,-230,0,40,[mix(p.hull,p.sail,.25),p.hull,p.dark]);g.fill();g.save();g.clip();g.strokeStyle=rgba(p.dark,.6);g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(-480,-175+i*26);g.quadraticCurveTo(0,-62+i*17,520,-205+i*30);g.stroke()}g.strokeStyle=p.trim;g.lineWidth=7;g.beginPath();g.moveTo(-480,-186);g.quadraticCurveTo(0,-52,520,-215);g.stroke();g.fillStyle=p.trim;for(let i=0;i<22;i++){const u=i/21,X=lerp(-430,440,u),Y=-96-88*Math.pow(Math.abs(u-.5)*2,2);g.beginPath();g.arc(X,Y+26,5,0,TAU);g.fill()}g.restore();
 // rail
 g.strokeStyle=p.dark;g.lineWidth=5;g.beginPath();for(let i=0;i<=24;i++){const u=i/24,X=lerp(-250,420,u),Y=-122+Math.sin(u*Math.PI)*22-Math.pow(u,5)*38;g.moveTo(X,Y);g.lineTo(X,Y-24)}g.stroke();g.beginPath();for(let i=0;i<=24;i++){const u=i/24,X=lerp(-250,420,u),Y=-146+Math.sin(u*Math.PI)*22-Math.pow(u,5)*38;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();
 // bow carving
 g.strokeStyle=p.trim;g.lineWidth=9;g.beginPath();g.moveTo(498,-226);g.bezierCurveTo(545,-262,548,-312,512,-306);g.bezierCurveTo(490,-300,500,-274,518,-282);g.stroke();
 if(lamp){for(const[X,Y]of[[-455,-225],[470,-245]])glow(g,X,Y,90,'#ffb64d',lamp*.9)}
 g.restore();}
// ---- Supirak island, same footprint as the ship
function islandSprite(pal){return cached('isl'+JSON.stringify(pal),1300,900,(g)=>{g.translate(620,700);const R=rnd(77);
 const top=x=>{const u=(x+480)/1000;return -(95+150*ss(0,.55,u)+120*ss(.5,1,u))-18*fbm(x*.02,4)};
 const P=()=>{g.beginPath();g.moveTo(-500,10);for(let x=-500;x<=490;x+=8)g.lineTo(x,top(x)*ss(-505,-430,x));g.lineTo(505,-330);for(let y=-330;y<=-40;y+=10)g.lineTo(500+14*noise(y*.05)-(y>-130?(y+130)*.35:0)+((-y)/330)*22,y);g.lineTo(450,-26);g.lineTo(468,10);g.closePath()};
 P();g.fillStyle=lg(g,-500,0,520,0,[pal.rockD,mix(pal.rockD,pal.rock,.55),pal.rock,pal.rockL]);g.fill();g.save();g.clip();
 // blotchy weathering, strata and vertical cracks
 for(let i=0;i<900;i++){const x=-500+R()*1020,y=-R()*400,q=6+R()*34;g.fillStyle=rgba(R()<.5?pal.rockD:pal.rockL,.05+R()*.09);g.beginPath();g.ellipse(x,y,q,q*(.25+R()*.5),(R()-.5)*.5,0,TAU);g.fill()}
 g.lineCap='round';for(let i=0;i<13;i++){g.strokeStyle=rgba(pal.dark,.16+R()*.16);g.lineWidth=2+R()*4;g.beginPath();const y=-20-i*28;for(let x=-500;x<530;x+=14){const Y=y-(x+500)*.03+fbm(x*.018+i*9,4)*34;x<-490?g.moveTo(x,Y):g.lineTo(x,Y)}g.stroke()}
 for(let i=0;i<70;i++){let x=-470+R()*970,y=-R()*300-20;g.strokeStyle=rgba(pal.dark,.2+R()*.35);g.lineWidth=1+R()*5;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(R()-.5)*16;y+=10+R()*16;g.lineTo(x,y)}g.stroke()}
 g.fillStyle=lg(g,0,-90,0,10,[rgba(pal.dark,0),rgba(pal.dark,.85)]);g.fillRect(-520,-90,1060,110);
 g.fillStyle=lg(g,430,0,530,0,[rgba(pal.rockL,0),rgba(pal.rockL,.5)]);g.fillRect(420,-400,130,400);g.restore();
 // vegetation: back to front crowns
 for(let L=0;L<3;L++)for(let i=0;i<170;i++){const x=-490+R()*(L==2?900:950),Y=top(x)*ss(-505,-430,x)-(2-L)*26*R()*ss(-490,-250,x)+L*9,q=(12+R()*26)*(L==2?.75:1);const c=mix(pal.leafD,pal.leaf,clamp(L*.3+R()*.4));for(let k=0;k<5;k++){g.fillStyle=k<3?c:mix(c,pal.leafL,.45);g.beginPath();g.arc(x+(R()-.5)*q*1.5,Y-q*.5-k*q*.13+(R()-.5)*q*.5,q*(k<3?.62:.3),0,TAU);g.fill()}}
 for(let i=0;i<26;i++){const x=-400+R()*850,Y=top(x),h=50+R()*80;g.strokeStyle=pal.leafD;g.lineWidth=4;g.beginPath();g.moveTo(x,Y+10);g.quadraticCurveTo(x+6,Y-h*.5,x+(R()-.5)*18,Y-h);g.stroke();for(let k=0;k<12;k++){const c=mix(pal.leafD,pal.leaf,R());g.fillStyle=k>8?mix(c,pal.leafL,.4):c;g.beginPath();g.ellipse(x+(R()-.5)*56,Y-h+(R()-.5)*34-k*1.2,10+R()*13,7+R()*8,0,0,TAU);g.fill()}}
 // vines spilling over the cliff
 for(let i=0;i<60;i++){const x=-420+R()*890,Y=top(x);const l=20+R()*80;g.fillStyle=rgba(R()<.5?pal.leafD:pal.leaf,.85);for(let k=0;k<l/7;k++){g.beginPath();g.arc(x+(R()-.5)*12,Y+k*7,7*(1-k*7/l)+2,0,TAU);g.fill()}}
 })}
const DAY={rock:'#a98f6a',rockL:'#e0c696',rockD:'#4c4334',dark:'#1f1b16',leaf:'#3f7136',leafL:'#9db65a',leafD:'#17331f'};
const DUSK={rock:'#8a5b45',rockL:'#f0a468',rockD:'#33232b',dark:'#130d14',leaf:'#3b3f2c',leafL:'#b9733f',leafD:'#161a1c'};
const NIGHT={rock:'#46566b',rockL:'#93aabf',rockD:'#182230',dark:'#070b12',leaf:'#1d3236',leafL:'#5d8088',leafD:'#0a1419'};
function island(g,x,y,s,pal){g.drawImage(islandSprite(pal),x-620*s,y-700*s,1300*s,900*s)}
function reflect(g,y,h,a,f,t){// draw f mirrored below y, with ripple slices
 const c=cached('refl',W,H,()=>{}),q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);f(q);g.save();g.globalAlpha=a;for(let i=0;i<h;i+=5){const sy=y-i*1.15-6;if(sy<0)break;g.globalAlpha=a*(1-i/h);g.drawImage(c,0,sy,W,6,Math.sin(i*.16+t*2.4)*(1+i*.035),y+i,W,5)}g.restore()}
// ---- Small perahu
function perahu(g,t,x,y,s,c,o={}){g.save();g.translate(x,y+Math.sin(t*1.6+x*.001)*4*s);g.rotate(Math.sin(t*1.25)*.018);g.scale(s*(o.flip||1),s);if(o.fig)o.fig(g);g.fillStyle=c.hull;g.beginPath();g.moveTo(-235,-62);g.quadraticCurveTo(-180,-22,-90,-20);g.lineTo(100,-20);g.quadraticCurveTo(190,-24,250,-74);g.quadraticCurveTo(215,10,130,26);g.lineTo(-130,26);g.quadraticCurveTo(-205,10,-235,-62);g.fill();g.strokeStyle=c.rim;g.lineWidth=4;g.beginPath();g.moveTo(-235,-62);g.quadraticCurveTo(-180,-22,-90,-20);g.lineTo(100,-20);g.quadraticCurveTo(190,-24,250,-74);g.stroke();g.strokeStyle=rgba(c.rim,.3);g.lineWidth=2;g.beginPath();g.moveTo(-205,-22);g.quadraticCurveTo(0,14,215,-26);g.stroke();if(o.front)o.front(g);g.restore()}
// ---- Human figure. origin = feet, height ~ 400 at s=1. Facing +x (flip to reverse)
function limb(g,pts,w0,w1,c){g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';const n=pts.length-1;for(let i=0;i<n;i++){const[a,b]=[pts[i],pts[i+1]];const k=8;for(let j=0;j<k;j++){const u=(i+j/k)/n,v=(i+(j+1)/k)/n;g.lineWidth=lerp(w0,w1,u);g.beginPath();g.moveTo(lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k));g.lineTo(lerp(a[0],b[0],(j+1)/k),lerp(a[1],b[1],(j+1)/k));g.stroke()}}}
const arm=(sx,sy,a,b,L=62)=>{const e=[sx+Math.sin(a)*L,sy+Math.cos(a)*L];return[[sx,sy],e,[e[0]+Math.sin(b)*L,e[1]+Math.cos(b)*L]]};
function head(g,x,y,s,c,tilt=0){g.save();g.translate(x,y);g.rotate(tilt);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(-10,34);g.lineTo(-13,16);g.bezierCurveTo(-34,8,-32,-32,-2,-33);g.bezierCurveTo(16,-33,23,-20,22,-8);g.lineTo(29,3);g.lineTo(23,6);g.lineTo(24,12);g.lineTo(21,15);g.quadraticCurveTo(21,25,8,24);g.lineTo(9,36);g.closePath();g.fill();g.restore()}
/* kind: ibu | ragam | nakhoda | puteri | kelasi ; pose {a1,b1,a2,b2,tilt,sit,bend} */
function person(g,kind,c,P={}){const{a1=.15,b1=.3,a2=-.1,b2=.1,tilt=0,bend=0,sit=0,preg=0,t=0}=P;const skin=c.skin;
 g.save();if(sit)g.translate(0,118);const hipY=-205,shY=-318;
 const top=()=>{g.save();g.translate(0,hipY);g.rotate(bend);g.translate(0,-hipY);};
 // legs / skirt
 if(kind=='ibu'||kind=='puteri'){const w=kind=='puteri'?1.25:1;if(sit){g.fillStyle=c.skirt;g.beginPath();g.moveTo(-34,-215);g.quadraticCurveTo(-52,-130,-40,-118);g.lineTo(120,-118);g.quadraticCurveTo(128,-165,92,-180);g.lineTo(30,-215);g.fill()}
   else{g.fillStyle=c.skirt;g.beginPath();g.moveTo(-31,-220);g.bezierCurveTo(-44,-140,-38*w,-60,-46*w,0);g.quadraticCurveTo(0,8,50*w,0);g.bezierCurveTo(38*w,-70,42,-150,30,-220);g.fill();g.strokeStyle=rgba(c.dark,.45);g.lineWidth=3;for(let i=-2;i<3;i++){g.beginPath();g.moveTo(i*9,-170);g.quadraticCurveTo(i*12,-80,i*17*w,-4);g.stroke()}if(kind=='puteri'){g.strokeStyle=c.gold;g.lineWidth=6;g.beginPath();g.moveTo(-54,-14);g.quadraticCurveTo(0,-6,58,-14);g.stroke()}}}
 else{if(sit){limb(g,[[-4,-200],[78,-196],[86,-110]],44,24,c.skirt);limb(g,[[86,-112],[88,-92],[108,-88]],16,12,skin)}
   else{limb(g,[[-12,-205],[-20,-100],[-24,-22]],42,25,mix(c.skirt,c.dark,.35));limb(g,[[10,-205],[16,-100],[16,-22]],44,26,c.skirt);limb(g,[[-24,-24],[-24,-6],[-6,-3]],15,11,skin);limb(g,[[16,-24],[16,-5],[36,-3]],16,11,skin)}
   if(kind=='nakhoda'||kind=='ragam'){g.fillStyle=c.gold||c.cloth;g.beginPath();if(!sit){g.moveTo(-36,-222);g.lineTo(-44,-128);g.lineTo(34,-118);g.lineTo(38,-222)}else{g.moveTo(-36,-222);g.lineTo(-34,-178);g.lineTo(46,-172);g.lineTo(40,-212)}g.fill();g.strokeStyle=rgba(c.dark,.4);g.lineWidth=2.5;if(!sit)for(let i=0;i<5;i++){g.beginPath();g.moveTo(-38,-205+i*18);g.lineTo(37,-200+i*18);g.stroke()}}}
 top();
 const sh=[2,shY+14];
 const A2=arm(sh[0]-14,sh[1],a2,b2);limb(g,A2,24,15,mix(c.cloth,c.dark,.45));g.fillStyle=mix(skin,c.dark,.3);g.beginPath();g.arc(...A2[2],9,0,TAU);g.fill();
 if(P.back)P.back(g,A2[2]);
 head(g,6,-360,1,skin,tilt);
 g.fillStyle=c.cloth;g.beginPath();if(kind=='ibu'){g.moveTo(-10,-332);g.bezierCurveTo(-46,-322,-44,-250,-42,-168);if(sit)g.lineTo(44,-178);else g.quadraticCurveTo(0,-156,44,-168);g.bezierCurveTo(40+preg*34,-220,34+preg*16,-270,30,-312);g.quadraticCurveTo(22,-330,12,-332)}
 else{g.moveTo(-10,-334);g.bezierCurveTo(-50,-326,-46,-290,-36,-208);g.lineTo(38,-208);g.bezierCurveTo(44,-270,44,-318,12,-333)}g.fill();
 if(kind=='nakhoda'||kind=='puteri'){g.strokeStyle=c.gold;g.lineWidth=5;g.beginPath();g.moveTo(10,-330);g.lineTo(16,-214);g.stroke();g.lineWidth=12;g.beginPath();g.moveTo(-37,-214);g.lineTo(38,-214);g.stroke()}
 g.save();g.translate(6,-360);g.rotate(tilt);
 if(kind=='ibu'){g.fillStyle=c.scarf;g.beginPath();g.moveTo(20,-16);g.bezierCurveTo(16,-44,-40,-46,-36,2);g.bezierCurveTo(-42,40,-58,66,-44,96);g.bezierCurveTo(-20,80,22,76,30,52);g.quadraticCurveTo(2,40,4,18);g.quadraticCurveTo(0,-8,20,-16);g.fill();g.strokeStyle=rgba(c.dark,.4);g.lineWidth=2.5;g.beginPath();g.moveTo(-20,-22);g.quadraticCurveTo(-28,30,-36,78);g.moveTo(-6,16);g.quadraticCurveTo(-12,44,14,62);g.stroke()}
 if(kind=='ragam'||kind=='kelasi'){g.fillStyle=c.dark;g.beginPath();g.moveTo(20,-20);g.bezierCurveTo(8,-46,-40,-40,-33,4);g.quadraticCurveTo(-26,14,-16,10);g.quadraticCurveTo(-8,-14,20,-20);g.fill();g.strokeStyle=c.band;g.lineWidth=9;g.beginPath();g.moveTo(21,-17);g.quadraticCurveTo(-8,-22,-32,-6);g.stroke();limb(g,[[-32,-6],[-46,8],[-44,22]],7,3,c.band)}
 if(kind=='nakhoda'){g.fillStyle=c.dark;g.beginPath();g.arc(-16,-2,17,0,TAU);g.fill();g.fillStyle=c.band;g.beginPath();g.moveTo(26,-10);g.lineTo(-34,-4);g.lineTo(-36,-26);g.lineTo(-12,-44);g.lineTo(4,-82);g.lineTo(18,-44);g.lineTo(28,-30);g.fill();g.strokeStyle=c.gold;g.lineWidth=4;g.beginPath();g.moveTo(26,-14);g.lineTo(-34,-8);g.moveTo(-10,-40);g.lineTo(16,-22);g.stroke()}
 if(kind=='puteri'){g.fillStyle=c.dark;g.beginPath();g.ellipse(-10,-16,28,24,-.3,0,TAU);g.fill();g.beginPath();g.arc(-30,-26,20,0,TAU);g.fill();g.strokeStyle=c.gold;g.lineWidth=6;g.beginPath();g.moveTo(20,-20);g.quadraticCurveTo(0,-38,-22,-36);g.stroke();g.lineWidth=3.5;for(let i=0;i<5;i++){const X=18-i*10,Y=-26-i*3;g.beginPath();g.moveTo(X,Y);g.lineTo(X-3,Y-26-8*Math.sin(i/4*Math.PI));g.stroke();g.fillStyle=c.gold;g.beginPath();g.arc(X-3,Y-28-8*Math.sin(i/4*Math.PI),5,0,TAU);g.fill()}g.beginPath();g.arc(-2,14,5,0,TAU);g.fill()}
 g.restore();
 const A1=arm(sh[0],sh[1],a1,b1);limb(g,A1,27,17,mix(c.cloth,c.rim||c.cloth,.12));g.fillStyle=skin;g.beginPath();g.arc(...A1[2],10,0,TAU);g.fill();if(P.hold)P.hold(g,A1[2]);
 g.restore();g.restore()}
// Draw with a rim light: f drawn to buffer, tinted edge offset
function rim(g,f,dx,dy,c,a=.9){const A=cached('rA',W,H,()=>{}),B=cached('rB',W,H,()=>{}),p=A.getContext('2d'),q=B.getContext('2d');for(const k of[p,q]){k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';k.globalAlpha=1;k.clearRect(0,0,W,H)}p.save();f(p);p.restore();q.drawImage(A,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,W,H);q.globalCompositeOperation='destination-out';q.drawImage(A,-dx,-dy);g.drawImage(A,0,0);g.globalAlpha=a;g.drawImage(B,0,0);g.globalAlpha=1}
function fig(g,x,y,s,kind,c,P={},flip=1){g.save();g.translate(x,y);g.scale(s*flip,s);person(g,kind,c,P);g.restore()}
function rain(g,t,n,a,sl=.22){g.strokeStyle=`rgba(190,210,235,${a})`;g.lineWidth=1.6;g.beginPath();const r=rnd(3);for(let i=0;i<n;i++){const z=.5+r(),L=46*z,v=1500*z,Y=((r()*H*1.3+t*v)%(H*1.3))-80,X=((r()*(W+500)-t*v*sl)%(W+500)+W+500)%(W+500)-100;g.moveTo(X,Y);g.lineTo(X-L*sl,Y+L)}g.stroke()}
function bolt(g,x,y0,y1,seed,a){const r=rnd(seed);const go=(x,y,e,w)=>{g.beginPath();g.moveTo(x,y);while(y<e){x+=(r()-.5)*70;y+=16+r()*30;g.lineTo(x,y);if(r()<.13&&w>2){g.stroke();go(x,y,y+120+r()*120,w*.5);g.lineWidth=w;g.beginPath();g.moveTo(x,y)}}g.stroke()};g.save();g.globalAlpha=a;g.shadowColor='#9fc4ff';g.shadowBlur=30;g.strokeStyle='#eaf3ff';g.lineWidth=5;go(x,y0,y1,5);g.restore()}
function mist(g,t,y,h,c,a,seed=0){for(let i=0;i<7;i++){const w=700+hash(i+seed)*600,x=((hash(i*3+seed)*(W+w)+t*(8+i*2))%(W+w*1.4))-w*.7,Y=y+hash(i*7+seed)*h*.5;g.save();g.translate(x,Y);g.scale(1,h/w*.6);glow(g,0,0,w*.6,c,a);g.restore()}}
function embers(g,t,n,c,y0=H,sp=26){const r=rnd(9);for(let i=0;i<n;i++){const x=r()*W+Math.sin(t*.5+i)*40,y=(y0+40)-((r()*y0+t*sp*(.5+r()))%(y0+40));g.fillStyle=rgba(c,.15+.35*(.5+.5*Math.sin(t*2+i*3)));g.beginPath();g.arc(x,y,1+r()*2.4,0,TAU);g.fill()}}
