#!/usr/bin/env bash
# The verdict stage, step by step (run from anywhere):
#   tools/stage.sh setup                        packages, scans, letters (once per machine, 3 minutes)
#   tools/stage.sh new <id>                     reels/<id>/film.json from the starter film
#   tools/stage.sh check <id>                   judges the plan: views, word sizes, safe area, timing, digits (15 s)
#   tools/stage.sh stills <id> 0,45,90 [passes] [scale]   full pictures plus a sheet, out/stage/<id>/stills
#   tools/stage.sh draft <id>                   small moving version with sound, out/stage/<id>/draft.mp4 (about 5 minutes)
#   tools/stage.sh film <id> [passes]           all pictures on all cores; goes on where it stopped
#   tools/stage.sh again <id> 120-180 [passes]  renders these pictures again
#   tools/stage.sh sound <id>                   mix only
#   tools/stage.sh finish <id> <file name>      sound, normal copy, small copy, reports
# One heavy step at a time: film, again and draft share a lock.
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${STAGE_ENV:-/opt/stageenv}"
PY="$ENVDIR/bin/python"
LOCK=/tmp/stage-render.lock
N="$(nproc)"
export LP_NUM_THREADS=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
step="${1:-help}"; id="${2:-}"
many() { # frames passes scale out [jpg]: shares a list of pictures among the cores
  "$PY" - "$1" "$N" <<'P' | xargs -P "$N" -I{} "$PY" tools/stage_film.py "$id" --frames {} --passes "$2" --scale "$3" --out "$4" ${5:-} | { grep -v "^$" || true; }
import sys
r=[]
for p in sys.argv[1].split(","):
    a,_,b=p.partition("-"); r+=range(int(a),int(b or a)+1)
n=int(sys.argv[2])
for i in range(min(n,len(r))): print(",".join(map(str,r[i::n])))
P
}
case "$step" in
setup)
  apt-get install -y -qq libegl1 libegl-mesa0 libgl1-mesa-dri libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick >/dev/null || { apt-get update -qq; apt-get install -y -qq libegl1 libegl-mesa0 libgl1-mesa-dri libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick >/dev/null; }
  [ -x "$PY" ] || uv venv -q --python 3.13 "$ENVDIR"
  uv pip install -q -p "$PY" bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile moderngl fonttools brotli
  "$PY" tools/stage_setup.py ;;
new)
  mkdir -p "reels/$id"
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  cp skills/motion-myth-or-fact/starter-film.json "reels/$id/film.json"; echo "reels/$id/film.json" ;;
check) "$PY" tools/stage_check.py "$id" ;;
stills)
  O="out/stage/$id/stills"; mkdir -p "$O"
  many "$3" "${4:-12}" "${5:-1}" "$O" --jpg
  L=$("$PY" -c "
import sys
r=[]
for p in sys.argv[1].split(','):
    a,_,b=p.partition('-'); r+=range(int(a),int(b or a)+1)
print(' '.join(f'$O/{f:04d}.jpg' for f in r))" "$3")
  montage -label '%t' $L -tile "${COLS:-5}x" -geometry 380x+4+4 -background black -fill white "$O/sheet.jpg"; echo "$O/sheet.jpg" ;;
draft)
  exec 9>"$LOCK"; flock 9
  O="out/stage/$id/draft"; rm -rf "$O"; mkdir -p "$O"
  seq 0 $((N-1)) | xargs -P "$N" -I{} "$PY" tools/stage_film.py "$id" --part "{}/$N" --passes 5 --scale 0.3 --step 2 --jpg --out "$O" >"out/stage/$id/draft.log" 2>&1
  "$PY" tools/stage_sound.py "$id"
  ffmpeg -y -v error -framerate 15 -pattern_type glob -i "$O/*.jpg" -i "out/stage/$id/mix.wav" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest "out/stage/$id/draft.mp4"
  echo "out/stage/$id/draft.mp4" ;;
film)
  exec 9>"$LOCK"; flock 9
  mkdir -p "out/stage/$id/frames"
  seq 0 $((N*3-1)) | xargs -P "$N" -I{} "$PY" tools/stage_film.py "$id" --part "{}/$((N*3))" --passes "${3:-16}"
  ls "out/stage/$id/frames" | grep -c png ;;
again)
  exec 9>"$LOCK"; flock 9
  many "$3" "${4:-16}" 1 "out/stage/$id/frames" ;;
sound) "$PY" tools/stage_sound.py "$id" ;;
finish) "$PY" tools/stage_finish.py "$id" "$3" ;;
*) sed -n '2,13p' "$0" ;;
esac
