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
  if(tag==4){step('2','SEMUA DIBIARKAN',RD,op);[['Air',.44,BL,195],['Hara',.52,YEL,490],['Cahaya',.60,OR,835]].forEach(m=>{const k=at(m[1]);if(k)chip('Berebut '+m[0].toLowerCase(),m[3],440,m[2],k,38)});const k=at(.78);if(k)chip('Tandan bisa lebih kecil',540,1650,RD,k,52)}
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
