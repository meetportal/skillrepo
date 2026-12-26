#!/bin/bash
# frames -> raw.mp4 -> sound, loudness, both copies, checks. Run from motion-graphics/
set -e
ID=219-english-xray-scanner; OUT=${XRAY_OUT:-/home/user/work/out}; mkdir -p out/xray/$ID
ffmpeg -y -v error -framerate 30 -i $OUT/frames/%04d.png -c:v libx264 -preset fast -crf 8 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 out/xray/$ID/raw.mp4
python reels/$ID/sound.py | grep -v events
sed 's#run_py("xray_sound.py", a.id)#"own sound"#' tools/xray_finish.py > tools/.fin.py; python tools/.fin.py $ID xray-scanner-v4-english; rm tools/.fin.py
