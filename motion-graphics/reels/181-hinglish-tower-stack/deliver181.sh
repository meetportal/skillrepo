#!/usr/bin/env bash
# deliver181.sh <graded.mkv> <mix.wav> <out folder> : loudness, then two two-pass copies
set -e; V=$1; M=$2; O=$3; N=tower-stack-v3-hinglish; mkdir -p "$O"; T=$(mktemp -d)
L=$(ffmpeg -hide_banner -nostats -i "$M" -af ebur128 -f null - 2>&1 | awk '/Integrated/{f=1} f&&/I:/{print $2; exit}'); G=$(python3 -c "print(-14-($L)+0.6)")
ffmpeg -y -v error -i "$M" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=false,aresample=48000" -c:a pcm_s24le "$O/mix14.wav"
enc() { ffmpeg -y -v error -i "$V" -an -c:v libx264 -preset slow -b:v $1 -maxrate $2 -bufsize $3 -pix_fmt yuv420p -pass 1 -passlogfile $T/p -f null /dev/null
  ffmpeg -y -v error -i "$V" -i "$O/mix14.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -b:v $1 -maxrate $2 -bufsize $3 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -pass 2 -passlogfile $T/p -c:a aac -b:a $4 -movflags +faststart -shortest "$5"; }
enc ${VB:-5600k} 11000k 14000k 192k "$O/$N.mp4"; # the small copy: AAC at 96k overshoots, so it gets a lower ceiling and no top octave
ffmpeg -y -v error -i "$O/mix14.wav" -af "aresample=192000,alimiter=limit=0.66:attack=2:release=50:level=false,aresample=48000,lowpass=f=15000" -c:a pcm_s24le "$O/d.wav"; mv "$O/d.wav" "$O/mix14.wav"
enc ${DB:-1640k} 4200k 6000k 96k "$O/$N-drive.mp4"
for f in "$O/$N.mp4" "$O/$N-drive.mp4"; do ls -l "$f"; ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2; done
