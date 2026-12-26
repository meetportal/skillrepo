#!/bin/bash
# finish_b.sh FRAMES SOUND OUTDIR NAME : two copies, two-pass, same picture size
set -e
F=$1; S=$2; O=$3; N=$4; mkdir -p "$O"; T=$(mktemp -d)
enc() { # file video-kbps audio-kbps
  local c="-c:v libx264 -preset slow -pix_fmt yuv420p -b:v ${2}k -maxrate $(( $2 * 2 ))k -bufsize $(( $2 * 3 ))k -color_primaries bt709 -color_trc bt709 -colorspace bt709"
  local vf="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
  ffmpeg -y -v error -framerate 30 -i "$F/f%04d.jpg" -vf $vf $c -pass 1 -passlogfile $T/p -an -f null /dev/null
  ffmpeg -y -v error -framerate 30 -i "$F/f%04d.jpg" -i "$S" -vf $vf $c -pass 2 -passlogfile $T/p -c:a aac -b:a ${3}k -movflags +faststart -t 28.8 "$1"
}
enc "$O/$N.mp4" 6000 192
enc "$O/$N-drive.mp4" 1640 96
ls -l "$O"
