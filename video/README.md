# Sumpahan Supirak: dokumentari animasi (BM, 6 minit, 1080p24)

Karya baharu yang diilhamkan oleh ["Mitos Sumpahan Supirak (Versi Si Tanggang)" – KITAURANG](https://youtu.be/eMqEtNJZoU4). Tiada rakaman, audio atau skrip video asal digunakan.

## Bina semula
Perlu: `ffmpeg`, Node + `playwright`, Python + `edge-tts numpy scipy`.

```sh
cd video/src
python narrate.py build          # narasi (ms-MY-OsmanNeural) + timeline.json
python music.py build            # muzik, ambien, adunan akhir
node render.js build video 4     # bingkai -> build/video.mp4
ffmpeg -i build/video.mp4 -i build/mix.wav -vf hqdn3d=2:1.5:5:4 -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart sumpahan-supirak.mp4
```
`node render.js build sheet storm:.5,end:.8` menghasilkan bingkai semakan. Ubah narasi di `script.json` (padam `build/tts` dan `build/seg` selepas itu).

## Sumber cerita
- https://thepatriots.asia/sumpahan-supirak-asal-kapal-menjadi-batu/
- https://www.iloveborneo.my/lagenda-pulau-supirak-sumpahan-ibu-ke-anaknya/
- https://malaysiaaktif.my/2017/04/legenda-kapal-nakhoda-supirak-singkap-kisah-si-tanggang/
- http://orangsabahan.blogspot.com/p/pulau-supirak.html

Peta: Natural Earth (domain awam). Fon: Cinzel, Source Sans 3 (SIL OFL 1.1).
