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
