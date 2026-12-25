#!/usr/bin/env bash
# A stitched film, step by step (run from motion-graphics/):
#   tools/stitch.sh setup                        python packages, Blender as a module, CC0 scans (once per machine)
#   tools/stitch.sh new <reel> <voice id>        reels/<reel>/film.json from the starter, voice copied from another reel
#   tools/stitch.sh tighten <from> <to> <secs>   shorten the silences of a voice track by that many seconds
#   tools/stitch.sh check <reel>                 timing, word sizes, safe zone, repeated framings (seconds)
#   tools/stitch.sh look <reel> [places] [shots] one small frame per shot at those places (0 to 1, default .75) on one sheet
#   tools/stitch.sh stills <reel> <frames>       full size, final quality, for example 0,45,90-93
#   tools/stitch.sh animatic <reel>              the whole film small, every third frame, with sound
#   tools/stitch.sh film <reel> [shots]          every missing frame at final quality; run it again after a stop and it carries on
#   tools/stitch.sh again <reel> <shots>         throw away the frames of these shots and render them anew
#   tools/stitch.sh finish <reel> <file name>    sound, master, small copy, reports
set -euo pipefail
cd "$(dirname "$0")/.."
PY=.venv/bin/python
step="${1:-help}"; id="${2:-}"
quiet() { grep --line-buffered -E "^(frame|shot|sheet)|Error|rror:|line [0-9]+, in|^cannot|^unknown" || true; }
case "$step" in
setup)
  ldconfig -p | grep -q libXxf86vm || { apt-get update -qq && apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg; }
  [ -x "$PY" ] || uv venv --python 3.13 .venv
  VIRTUAL_ENV="$PWD/.venv" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile
  "$PY" tools/stitch/setup.py ;;
new)
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  mkdir -p "reels/$id"; cp skills/motion-embroidery/starter-film.json "reels/$id/film.json"
  if [ -n "${3:-}" ]; then sed -i "s/\"voice\": \"[^\"]*\"/\"voice\": \"$3\"/" "reels/$id/film.json"; fi
  echo "reels/$id/film.json" ;;
tighten) "$PY" tools/stitch/tighten.py "$2" "$3" --remove "$4" ;;
check) "$PY" tools/stitch/check.py "$id" ;;
look)
  out="out/stitch/$id/look"; rm -rf "$out"
  frames=$("$PY" -c "
import sys; sys.path.insert(0,'tools/stitch'); import core
f=core.Film('$id'); on=[int(x) for x in '${4:-}'.split(',') if x]
print(','.join(str(int(s['f0']+(s['f1']-s['f0']-1)*u)) for i,s in enumerate(f.shots) if not on or i in on for u in [float(x) for x in '${3:-.75}'.split(',')]))")
  "$PY" tools/stitch/film.py "$id" --frames "$frames" --pct 30 --spp 8 --out "$out" 2>&1 | quiet
  "$PY" tools/stitch/sheet.py "out/stitch/$id/look.jpg" 6 330 "$out"/*.png ;;
stills) "$PY" tools/stitch/film.py "$id" --frames "$3" --again --out "out/stitch/$id/stills" 2>&1 | quiet ;;
animatic)
  out="out/stitch/$id/animatic"; mkdir -p "$out"
  for k in 0 1; do "$PY" tools/stitch/film.py "$id" --step 3 --pct 30 --spp 6 --threads "$(( ($(nproc) + 1) / 2 ))" --part "$k/2" --out "$out" 2>&1 | quiet & done; wait
  "$PY" tools/stitch/sound.py "$id"
  ffmpeg -y -v error -framerate 10 -pattern_type glob -i "$out/0*.png" -i "out/stitch/$id/mix.wav" -r 30 -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac "out/stitch/$id/animatic.mp4"
  echo "out/stitch/$id/animatic.mp4" ;;
film)
  exec 9>/tmp/stitch-render.lock; flock 9
  for k in 0 1; do "$PY" tools/stitch/film.py "$id" ${3:+--shots "$3"} --spp "${SPP:-10}" --threads "$(( ($(nproc) + 1) / 2 ))" --part "$k/2" 2>&1 | quiet & done; wait ;;
again)
  "$PY" -c "
import sys; sys.path.insert(0,'tools/stitch'); import core
f=core.Film('$id')
for i in map(int,'$3'.split(',')):
    for n in range(f.shots[i]['f0'],f.shots[i]['f1']): (f.out/'frames'/f'{n:05d}.png').unlink(missing_ok=True)"
  exec "$0" film "$id" "$3" ;;
finish) "$PY" tools/stitch/finish.py "$id" "$3" "${@:4}" ;;
*) sed -n '2,13p' "$0" ;;
esac
