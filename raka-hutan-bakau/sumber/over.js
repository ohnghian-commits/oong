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
