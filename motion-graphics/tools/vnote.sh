#!/usr/bin/env bash
# A voice-notes film, step by step:
#   tools/vnote.sh setup                        python packages, scans, fonts (once per machine)
#   tools/vnote.sh new <id>                     reels/<id>/film.json from the starter plan
#   tools/vnote.sh cut <id>                     voice from recorded tracks: studio/public/vo/<id>/takes.json -> vo.wav, words.json
#   tools/vnote.sh check <id>                   the plan and every problem in it (seconds)
#   tools/vnote.sh look <id> [views]            small quick plates and a sheet of every shot: out/vnote/<id>/look.jpg
#   tools/vnote.sh plates <id> [views] [quality] Blender plates (draft, good, best)
#   tools/vnote.sh stills <id> <frames> [quality] full size stills, for example 0,30,45-60
#   tools/vnote.sh film <id> [quality]          all frames on all cores; goes on where it was stopped
#   tools/vnote.sh fresh <id> <from-to>         forget these frames, so that film makes them again
#   tools/vnote.sh sound <id>                   the mix alone, with its measurements
#   tools/vnote.sh finish <id> <file name>      sound, normal copy, small copy, reports
# Plates and film share a lock: only one heavy step runs at a time.
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${VNOTE_ENV:-/opt/vnote-env}"
PY="$ENVDIR/bin/python"
LOCK="${VNOTE_LOCK:-/tmp/vnote-render.lock}"
CORES="$(nproc)"
step="${1:-help}"; id="${2:-}"
quiet() { grep --line-buffered -E "npz|spp|plates|Error|error|Traceback|line [0-9]+" || true; }
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm; then
    apt-get update -qq && apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick
  fi
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  VIRTUAL_ENV="$ENVDIR" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile numba OpenEXR pyoidn fonttools brotli
  "$PY" tools/vnote_setup.py ;;
new)
  mkdir -p "reels/$id"
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  cp skills/motion-voice-notes/starter-film.json "reels/$id/film.json"
  mkdir -p "studio/public/vo/$id"
  [ -e "studio/public/vo/$id/takes.json" ] || cp skills/motion-voice-notes/starter-takes.json "studio/public/vo/$id/takes.json"
  "$PY" tools/vnote_cut.py "$id"
  echo "reels/$id/film.json" ;;
cut) "$PY" tools/vnote_cut.py "$id" ;;
check) "$PY" tools/vnote_check.py "$id" ;;
look)
  exec 9>"$LOCK.look"; flock 9
  "$PY" tools/vnote_plates.py "$id" --quality look ${3:+--views "$3"} 2>&1 | quiet
  "$PY" tools/vnote_film.py "$id" --quality look --sheet ${3:+--views "$3"} ;;
plates)
  exec 9>"$LOCK"; flock 9
  "$PY" tools/vnote_plates.py "$id" ${3:+--views "$3"} --quality "${4:-good}" --threads "$CORES" 2>&1 | quiet ;;
stills) "$PY" tools/vnote_film.py "$id" --frames "$3" --quality "${4:-good}" ;;
film)
  exec 9>"$LOCK"; flock 9
  N=$((CORES * 4))
  seq 0 $((N - 1)) | xargs -P "$CORES" -I{} "$PY" tools/vnote_film.py "$id" --quality "${3:-good}" --part "{}/$N"
  ls "out/vnote/$id/frames" | wc -l ;;
fresh)
  for ((k = ${3%-*}; k <= ${3#*-}; k++)); do rm -f "out/vnote/$id/frames/f$(printf %04d "$k").jpg"; done ;;
sound) "$PY" tools/vnote_sound.py "$id" ;;
finish) "$PY" tools/vnote_finish.py "$id" "$3" ;;
*) sed -n '2,14p' "$0" ;;
esac
