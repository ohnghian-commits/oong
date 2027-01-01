#!/bin/bash
# usage: assemble.sh WORK OUT_DIR   Joins segments, normalises audio to -14 LUFS, adds selectable Malay/English subtitle tracks.
set -euo pipefail
W=$(realpath "$1"); O=$(realpath "$2")
ls "$W"/seg/[0-9]*_*.mp4 | grep -v tmp | sed "s/.*/file '&'/" > "$W/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -i "$W/mix.wav" -i "$O/baabalan.ms.srt" \
  -map 0:v -map 1:a -map 2:s -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -c:a aac -b:a 192k -c:s mov_text \
  -metadata:s:a:0 language=msa -metadata:s:s:0 language=msa -disposition:s:0 0 \
  -metadata title="The Baabalan: The Head That Flew in the Night" -movflags +faststart -shortest "$O/The_Baabalan_1080p.mp4"
