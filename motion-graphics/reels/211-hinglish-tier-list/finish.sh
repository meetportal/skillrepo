#!/bin/bash
# frames + sound -> two copies.  finish.sh <work folder> <name>
set -e; W=$1; N=$2; D=$(cd "$(dirname "$0")" && pwd); P=/opt/work/venv/bin/python; cd "$W"
[ "$(ls frames/f*.png | wc -l)" = 861 ] || { echo "frames missing"; exit 1; }
$P "$D/sound.py" mix.wav
enc() { # out, video kbit, audio kbit
  for p in 1 2; do o="-an -f null /dev/null"; [ $p = 2 ] && o="-c:a aac -b:a $3k -ar 48000 -movflags +faststart -shortest $1"
  ffmpeg -y -v error -framerate 30 -i frames/f%04d.png -i mix.wav -map 0:v $( [ $p = 2 ] && echo "-map 1:a" ) -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -profile:v high -b:v $2k -maxrate $(( $2 * 2 ))k -bufsize $(( $2 * 3 ))k -pass $p -passlogfile "$1.log" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv $o; done; rm -f "$1".log*; }
enc "$N.mp4" 6000 192 & enc "$N-drive.mp4" 1690 96 & wait
ls -l "$N.mp4" "$N-drive.mp4"; for f in "$N.mp4" "$N-drive.mp4"; do ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,pix_fmt -of csv=p=0 "$f"; done
