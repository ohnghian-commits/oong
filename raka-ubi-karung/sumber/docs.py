import json,re,sys
D=sys.argv[1];tl=json.load(open('timeline.json'));L=tl['lines']
VIS=dict(h_laugh="Bambang mengangkat ubi bertunas lalu tertawa. Papan: UBI INI DIBUANG?!",h_raka="Raka memegang ubi, lalu deretan karung ubi",h_warn="Raka memperingatkan, lalu potongan karung: daun rimbun, ubi kerdil",b_shock="Close-up Bambang melongo",s_glass="Langkah 1: ubi setengah terendam di gelas",s_sprout="Tunas tumbuh, penghitung minggu berjalan",b_arms="Bambang bersedekap",r_root="Raka, lalu potongan tanah: akar yang membesar",b_disgust="Bambang kaget",s_plant="Langkah 2: stek masuk ke tanah, penanda 2/3",s_grow="Akar keluar dari ruas lalu membesar",s_sack="Langkah 3: karung berlubang, tanah gembur, air menetes keluar",b_urea="Bambang memeluk karung urea",s_nitro="Perbandingan kelebihan nitrogen dan seimbang",b_real="Bambang garuk kepala",s_vine="Langkah 4: ruas sulur berakar, sulur diangkat",b_know="Bambang sok tahu, telunjuk teracung",r_calm="Raka menenangkan",s_harvest="Langkah 5: kebun karung, lalu ubi ditarik dari tanah",b_pull="Bambang mengangkat serumpun ubi",r_data="Kartu data hasil penelitian",s_cure="Langkah 6: ubi diperam di tampah",b_sweet="Bambang tersipu",b_sorry="Bambang menunduk di depan Raka",b_ask="Bambang bersemangat",b_bath="Ubi bertunas di bak mandi, lalu keduanya tertawa",end_drone="Kamera naik di atas kebun, lalu ubi bertunas dan karung penuh",end_pose="Pose penutup dengan judul")
WHO=dict(B='Juragan Bambang',R='Raka',N='Narator');T=['HOOK','BANGUNKAN TUNAS','TANAM DAN KESALAHAN FATAL','RAWAT SULUR','PANEN DAN PERAM','PENUTUP']
m=lambda t:f"{int(t)//60}:{int(t)%60:02d}"
o=["# UBI BERTUNAS DIBUANG?! JADIKAN KEBUN DI KARUNG","",f"Serial Raka dan Juragan Bambang. Animasi 3D, 9:16, 1080 × 1920, durasi {int(tl['dur'])//60} menit {int(tl['dur'])%60} detik. Kata tebal tampil kuning di subtitle.",""]
E=[0]+tl['ends']+[tl['dur']]
for s in range(6):
    o+=["",f"## BABAK {s+1}: {T[s]} ({m(E[s])}–{m(E[s+1])})","","| Waktu | Visual | Tokoh | Dialog |","|---|---|---|---|"]
    o+=[f"| {m(l['t0'])} | {VIS[l['shot']]} | {WHO[l['who']]} | {re.sub(r'[*]([^*]+)[*]',r'**\1**',l['sub'])} |" for l in L if l['s']==s+1]
o+=["",open('sumber.md').read()]
open(D+'/naskah.md','w').write('\n'.join(o))
f=lambda t:"%02d:%02d:%02d,%03d"%(t//3600,t%3600//60,t%60,round(t%1*1000)%1000)
open(D+'/subtitle.srt','w').write('\n'.join(f"{i+1}\n{f(l['t0'])} --> {f(l['t1'])}\n{l['sub'].replace('*','')}\n" for i,l in enumerate(L)))
