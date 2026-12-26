#!/bin/bash
# frames + mix -> the two delivery copies
set -e; cd "$(dirname "$0")/../.."; D=out/verdict/205; N=myth-or-fact-v4-english; mkdir -p $D/deliver
enc() { # bitrate audio out
  local C="-c:v libx264 -preset slow -b:v $1 -maxrate $4 -bufsize $5 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -passlogfile $D/$3"
  ffmpeg -v error -y -framerate 30 -i $D/frames/%04d.png $C -pass 1 -an -f null /dev/null
  ffmpeg -v error -y -framerate 30 -i $D/frames/%04d.png -i $D/mix.wav $C -pass 2 -c:a aac -b:a $2 -movflags +faststart -shortest $D/deliver/$3.mp4; }
enc 6000k 192k $N 10M 12M; enc 1650k 96k $N-drive 3000k 4000k
ls -l $D/deliver; for f in $D/deliver/*.mp4; do ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size -of compact $f; ffmpeg -nostats -i $f -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; done
