#!/usr/bin/env bash
# A live match on television. tools/cast.sh <step> <reel id> ...   (steps in skills/motion-sports-broadcast/SKILL.md)
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${CAST_PY:-/opt/bl/bin/python}
step=${1:?setup new check look draft sheet plates frames stills film sound finish}; shift || true
case $step in
  setup)                                       # once per machine
    command -v ffmpeg >/dev/null || (apt-get update -qq; apt-get install -y -qq ffmpeg)
    apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 >/dev/null || true
    [ -x "$PY" ] || uv venv -q -p 3.13 "$(dirname "$(dirname "$PY")")"
    uv pip install -q -p "$(dirname "$(dirname "$PY")")" bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile numba OpenEXR pocketsphinx
    A=/opt/assets; mkdir -p $A/ara/ara3d-data                         # people: plain CC0 data files, nothing in the package is run
    [ -f $A/ara/ara3d-data/package/assets/base.pack ] || (cd $A/ara/ara3d-data && npm pack ara3d-data@1.4.0 >/dev/null 2>&1 && tar xzf ./*.tgz)
    $PY tools/cast_setup.py tex:polar_fleece tex:scuba_suede tex:black_walnut_veneer_02 tex:white_maple_veneer tex:brown_leather tex:dirty_carpet ;;
  new)                                         # new <id>: copy the starter film
    mkdir -p "reels/$1"; for f in skills/motion-sports-broadcast/starter/*; do [ -e "reels/$1/$(basename "$f")" ] || cp "$f" "reels/$1/"; done; echo "reels/$1: film.json, place.py, play.py" ;;
  check)  $PY tools/cast_check.py "$@" ;;
  look)   $PY tools/cast_render.py "$1" look "${@:2}" --scale 0.35 --spp 10 > /tmp/cast_look.log 2>&1 || { tail -15 /tmp/cast_look.log; exit 1; }; grep '^look' /tmp/cast_look.log ;;
  draft)  $PY tools/cast_render.py "$1" all "${@:2}" --draft ;;
  sheet)  $PY tools/cast_film.py "$1" sheet "${@:2}" ;;
  plates|frames|all) $PY tools/cast_render.py "$1" "$step" "${@:2}" ;;
  stills) $PY tools/cast_film.py "$1" stills "${@:2}" ;;
  film)   $PY tools/cast_film.py "$1" film "${@:2}" ;;
  sound)  $PY tools/cast_events.py "$1" && $PY tools/cast_sound.py "$1" "${@:2}" ;;
  animatic) $PY tools/cast_film.py "$1" film --draft --out "out/cast/$1/animatic.mp4"; $0 sound "$1"; ffmpeg -y -v error -i "out/cast/$1/animatic.mp4" -i "out/cast/$1/mix.wav" -c:v libx264 -crf 24 -preset fast -c:a aac -shortest "out/cast/$1/animatic_sound.mp4" ;;
  finish) $0 sound "$1"; $PY tools/cast_finish.py "$1" "$2" --frames "out/cast/$1/raw.mp4" --threads 4 ;;
  *) echo "unknown step $step"; exit 1 ;;
esac
