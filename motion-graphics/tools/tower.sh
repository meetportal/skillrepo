#!/usr/bin/env bash
# The film of a block tower, step by step:
#   tools/tower.sh setup                     python, Blender, solver, fonts, scans (once per machine)
#   tools/tower.sh new <id> [place]          reels/<id>/film.json from the starter; places: nursery-morning veranda-tiles table-night
#   tools/tower.sh sim <id> [take,take]      solve the falls, choose the seeds, find the letters, print the moments
#   tools/tower.sh check <id>                the plan and every problem in it
#   tools/tower.sh look <id> 0,3.5,7.2       quick small stills at film seconds -> out/tower/<id>/look
#   tools/tower.sh draft <id>                small moving version with sound -> out/tower/<id>/draft.mp4
#   tools/tower.sh stills <id> 0,3.5         final quality at film seconds -> out/tower/<id>/stills
#   tools/tower.sh film <id> [a-b,c-d]       all frames (or these frame numbers); run it again and it goes on
#   tools/tower.sh clip <id> 45-194         these finished frames with their sound -> out/tower/<id>/clip.mp4
#   tools/tower.sh finish <id> <file name>   grade, sound, two copies, reports -> out/v4/final
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${TOWER_ENV:-/opt/towerenv}"; PY="$ENVDIR/bin/python"; step="${1:-help}"; id="${2:-}"
export PYTHONUNBUFFERED=1
quiet() { grep --line-buffered -vE "^(Fra:|Saved|Info: |[0-9:.]+ +(render|cycles|reports|\|))|CUEW|^ *Time: |^ *$" || true; }
frames() { "$PY" -c "import sys; print(','.join(str(round(float(x) * 30)) for x in sys.argv[1].split(',')))" "$1"; }
lock() { exec 9>/tmp/tower-render.lock; flock 9; }
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm || ! command -v ffmpeg >/dev/null; then
    apt-get update -qq || true
    apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg
  fi
  command -v uv >/dev/null || pip install -q uv
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  uv pip install -q --python "$PY" bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile OpenEXR fonttools brotli
  mkdir -p out/tower/node
  (cd out/tower/node && { [ -f package.json ] || npm init -y >/dev/null; } && npm i --silent @dimforge/rapier3d-deterministic-compat@0.21.0 @fontsource/{alfa-slab-one,holtwood-one-sc,ultra,rozha-one,bevan})
  "$PY" tools/tower_setup.py ;;
new)
  mkdir -p "reels/$id"
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  sed "s/\"base\": \"nursery-morning\"/\"base\": \"${3:-nursery-morning}\"/" skills/motion-tower-stack/starter-film.json > "reels/$id/film.json"
  echo "reels/$id/film.json" ;;
sim)
  "$PY" tools/tower_film.py "$id" --place 2>&1 | quiet
  "$PY" tools/tower_core.py "$id" ${3:+"$3"} ;;
check) "$PY" tools/tower_check.py "$id" ;;
look)
  rm -rf "out/tower/$id/look"                       # only pictures of the plan as it is now
  "$PY" tools/tower_film.py "$id" --size 432 --samples 12 --frames "$(frames "$3")" --again 2>&1 | quiet
  "$PY" tools/tower_grade.py "$id" --size 432 --stills --frames "$(frames "$3")" --out "out/tower/$id/look" ;;
draft)
  lock
  rm -rf "out/tower/$id/frames270"
  "$PY" tools/tower_film.py "$id" --size 270 --samples 6 --step 2 2>&1 | quiet
  "$PY" tools/tower_grade.py "$id" --size 270
  "$PY" tools/tower_sound.py "$id"
  ffmpeg -y -v error -i "out/tower/$id/raw270.mp4" -i "out/tower/$id/mix.wav" -map 0:v -map 1:a -vf scale=540:960:flags=lanczos -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest "out/tower/$id/draft.mp4"
  echo "out/tower/$id/draft.mp4" ;;
stills)
  lock
  "$PY" tools/tower_film.py "$id" --frames "$(frames "$3")" --out "out/tower/$id/still-frames" --again 2>&1 | quiet
  "$PY" tools/tower_grade.py "$id" --folder "out/tower/$id/still-frames" --stills --frames "$(frames "$3")" ;;
film)
  lock
  "$PY" tools/tower_film.py "$id" ${3:+--frames "$3"} 2>&1 | quiet ;;
clip)
  "$PY" tools/tower_grade.py "$id" --frames "$3" --out "out/tower/$id/clip-raw.mp4"
  "$PY" tools/tower_sound.py "$id"
  a="${3%-*}"; b="${3#*-}"
  ffmpeg -y -v error -i "out/tower/$id/clip-raw.mp4" -ss "$("$PY" -c "print($a / 30)")" -t "$("$PY" -c "print(($b - $a + 1) / 30)")" -i "out/tower/$id/mix.wav" -map 0:v -map 1:a -af "afade=t=in:d=0.05,afade=t=out:st=$("$PY" -c "print(($b - $a + 1) / 30 - 0.15)"):d=0.15" \
    -c:v libx264 -preset slow -profile:v high -b:v 8M -maxrate 16M -bufsize 24M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart "out/tower/$id/clip.mp4"
  echo "out/tower/$id/clip.mp4" ;;
finish)
  "$PY" tools/tower_grade.py "$id"
  "$PY" tools/tower_finish.py "$id" "$3" ;;
*) sed -n '2,12p' "$0" ;;
esac
