cd "$(dirname "$0")"; export RW=1080
N=4224; C=264
worker(){ for ((i=$1;i<16;i+=4));do a=$((i*C));z=$((a+C)); node render.js seg $a $z seg/$(printf %02d $i).mp4; done; }
for k in 0 1 2 3;do worker $k & done; wait; echo SEMUA SELESAI
