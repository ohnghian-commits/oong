import json,re,sys
D=sys.argv[1];tl=json.load(open('timeline.json'));L=tl['lines']
VIS=dict(h_laugh="Bambang tertawa di tepi hutan bakau. Papan: HUTAN TAK BERGUNA?!",h_raka="Raka menunjuk, lalu kamera masuk ke bawah air",h_tambak="Bambang mengejek. Papan: BABAT JADI TAMBAK?!",h_nar="Kamera turun ke sela akar. Teks: RAHASIA DI BALIK AKAR",u_root="Akar tunjang dari permukaan, lalu ikan, udang, dan kepiting di sela akar; pemangsa lewat di luar",u_tide="Potongan tanah: air pasang membawa ikan, air surut memunculkan kepiting",b_crab="Jari Bambang dicapit kepiting",b_hide="Bambang penasaran",u_nurse="Anak ikan di sela akar, yang sudah besar berenang keluar",r_note="Raka mengingatkan",d_leaf="Daun kuning gugur ke air, lalu hancur diurai mikroorganisme",b_titus="Bambang bingung",d_chain="Diagram rantai makanan dari detritus sampai ikan besar",b_leaf="Bambang mulai paham",r_link="Raka merentangkan tangan",n_boat="Nelayan di perahu mengangkat bubu berisi kepiting",n_wave="Diorama pantai: ombak mengecil di barisan bakau, lumpur tertahan",n_split="Perbandingan pantai terjaga dan rusak",b_wallet="Bambang kaget",b_pond="Bambang memelas",r_pond="Raka menjelaskan kepada Bambang",r_future="Raka menunjuk hutan bakau",b_sorry="Bambang menunduk di depan Raka",r_wise="Raka, lalu kehidupan di sela akar",b_plant="Bambang mengangkat seikat bibit. Papan: SEMBARANG TEMPAT?!",s_restore="Raka mencegah, lalu penanaman di lokasi pasang surut",b_ready="Bambang mengepalkan tangan",r_end="Raka dan Bambang berdua",end_drone="Kamera naik di atas hutan bakau, lalu bawah air",end_kids="Perahu nelayan, lalu bibit yang tumbuh",end_pose="Pose penutup, teks akhir, dan keterangan konten edukasi bebas")
WHO=dict(B='Juragan Bambang',R='Raka',N='Narator');T=['HOOK','RAHASIA AKAR BAKAU','DARI DAUN MENJADI MAKANAN IKAN','BAKAU DAN HASIL PERIKANAN','BAMBANG SADAR','PENUTUP']
m=lambda t:f"{int(t)//60}:{int(t)%60:02d}"
o=["# HUTAN TAK BERGUNA?! RAHASIA AKAR BAKAU","",f"Serial Raka dan Juragan Bambang. Animasi 3D, 9:16, 1080 × 1920, durasi {int(tl['dur'])//60} menit {int(tl['dur'])%60} detik. Kata tebal tampil kuning di subtitle.",""]
E=[0]+tl['ends']+[tl['dur']]
for s in range(6):
    o+=["",f"## BABAK {s+1}: {T[s]} ({m(E[s])}–{m(E[s+1])})","","| Waktu | Visual | Tokoh | Dialog |","|---|---|---|---|"]
    o+=[f"| {m(l['t0'])} | {VIS[l['shot']]} | {WHO[l['who']]} | {re.sub(r'[*]([^*]+)[*]',r'**\1**',l['sub'])} |" for l in L if l['s']==s+1]
o+=["",open('sumber.md').read()]
open(D+'/naskah.md','w').write('\n'.join(o))
f=lambda t:"%02d:%02d:%02d,%03d"%(t//3600,t%3600//60,t%60,round(t%1*1000)%1000)
open(D+'/subtitle.srt','w').write('\n'.join(f"{i+1}\n{f(l['t0'])} --> {f(l['t1'])}\n{l['sub'].replace('*','')}\n" for i,l in enumerate(L)))
