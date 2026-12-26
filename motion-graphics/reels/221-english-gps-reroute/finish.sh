#!/bin/bash
# frames + sound -> two copies. usage: finish.sh framesdir mix_raw.wav outdir name
set -e; F=$1; M=$2; O=$3; NAME=$4; mkdir -p "$O/drive"
J=$(ffmpeg -hide_banner -i "$M" -af loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json -f null - 2>&1 | tail -12)
g() { echo "$J" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
G=$(python3 -c "print(-14-($(g input_i)))")
ffmpeg -v error -y -i "$M" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=disabled,aresample=48000" -c:a pcm_s24le "$O/mix.wav"
enc() { # bitrate audio out
  P="-framerate 30 -i $F/%04d.png -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset slow -b:v $1 -maxrate $2 -bufsize $3 -colorspace bt709 -color_primaries bt709 -color_trc bt709"
  ffmpeg -v error -y $P -pass 1 -passlogfile "$O/p$1" -an -f mp4 /dev/null
  ffmpeg -v error -y -framerate 30 -i "$F/%04d.png" -i "$O/mix.wav" ${P#*%04d.png} -pass 2 -passlogfile "$O/p$1" -c:a aac -b:a $4 -shortest -movflags +faststart "$5"; }
enc 6000k 9000k 12000k 192k "$O/$NAME.mp4"
enc 1690k 3400k 5000k 96k "$O/drive/$NAME.mp4"
ffmpeg -v error -y -i "$O/drive/$NAME.mp4" -i "$O/mix.wav" -map 0:v -map 1:a -c:v copy -af "volume=-0.5dB,aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=disabled,aresample=48000" -c:a aac -b:a 96k -shortest -movflags +faststart "$O/t.mp4" && mv "$O/t.mp4" "$O/drive/$NAME.mp4"  # 96k AAC overshoots
ls -l "$O"/*.mp4 "$O"/drive/*.mp4
