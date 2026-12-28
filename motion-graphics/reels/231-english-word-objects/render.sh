#!/bin/bash
# Render reel 231 with real motion blur: eight moments per frame, averaged. Run from motion-graphics/.
# render.sh <out folder>   PARTS=4 JOBS=1 REMOTION_BROWSER=<chrome>
set -e
export REEL_CONCURRENCY=${JOBS:-1}
OUT=$(realpath -m "$1"); mkdir -p "$OUT"; cd studio
B=${REMOTION_BROWSER:+--browser-executable=$REMOTION_BROWSER --chrome-mode=chrome-for-testing}
SERVE=$OUT/bundle; rm -rf "$SERVE"; npx remotion bundle src/v4/reel231/entry.ts --out-dir "$SERVE" --log=error
# whole frames only in every part, so a part never splits the eight moments of one frame
N=840; P=${PARTS:-4}
for ((i=0;i<P;i++)); do
  a=$((N*i/P*8)); b=$((N*(i+1)/P*8-1))
  npx remotion render "$SERVE" WordObjectsBMoments "$OUT/part$i.mkv" --frames=$a-$b --codec=h264-mkv --crf=4 --pixel-format=yuv444p --image-format=png --x264-preset=veryfast --color-space=bt709 --concurrency=${JOBS:-1} --log=error $B > "$OUT/part$i.log" 2>&1 &
done
wait
for ((i=0;i<P;i++)); do echo "file part$i.mkv"; done > "$OUT/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -vf "tmix=frames=8,select='eq(mod(n\,8)\,7)',setpts=N/30/TB" -r 30 -c:v libx264 -preset fast -crf 6 -pix_fmt yuv444p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv "$OUT/picture.mkv"
ffprobe -v error -count_packets -show_entries stream=nb_read_packets,width,height,r_frame_rate -of csv=p=0 "$OUT/picture.mkv"
