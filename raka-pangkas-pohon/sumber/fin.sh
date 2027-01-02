cd "$(dirname "$0")"; for i in $(seq -w 0 15);do echo "file 'seg/$i.mp4'";done > list.txt
LN=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | python3 -c "import json,sys;d=json.load(sys.stdin);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -i mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:$LN,aresample=48000" -c:v libx264 -preset medium -crf 25 -maxrate 5M -bufsize 10M -pix_fmt yuv420p -c:a aac -b:a 192k -t 172 -movflags +faststart fin/raka-pangkas-pohon.mp4
echo MUX SELESAI
