cd "$(dirname "$0")"; export RW=1080
N=$(python3 -c "import json;print(json.load(open('timeline.json'))['dur']*24)"); C=$(((N+15)/16))
worker(){ for ((i=$1;i<16;i+=4));do a=$((i*C));z=$((a+C)); [ $z -gt $N ] && z=$N; node render.js seg $a $z seg/$(printf %02d $i).mp4; done; }
for k in 0 1 2 3;do worker $k & done; wait; echo SEMUA SELESAI
