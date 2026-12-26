#!/usr/bin/env bash
# A slot machine film, step by step (python and scans live outside git):
#   tools/slot.sh setup                       packages, scans, fonts (once per machine)
#   tools/slot.sh voice <id>                  reels/<id>/voice.json -> studio/public/vo/<id>
#   tools/slot.sh new <id>                    reels/<id>/film.json from the starter film
#   tools/slot.sh check <id>                  the plan and every problem in it, in seconds
#   tools/slot.sh sim <id>                    token physics
#   tools/slot.sh look <id> <shots> [frames]  small quick pictures of shots (numbers from 0), stills in out/slot/<id>/look
#   tools/slot.sh plates <id> [shots] [quality]   traced plates: draft or good; a stopped run goes on where it was
#   tools/slot.sh stills <id> <frames>        full size stills, for example 0,30,45-60
#   tools/slot.sh film <id>                   all frames, on all cores
#   tools/slot.sh finish <id> <file name>     sound, both copies, contact sheets, reports
# One heavy step at a time: plates and film share a lock.
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${SLOT_ENV:-/opt/bl/v}"
PY="$ENVDIR/bin/python"
LOCK=/tmp/slot-render.lock
CORES="$(nproc)"
FILM="${SLOT_FILM:-film.json}"
step="${1:-help}"; id="${2:-}"
quiet() { grep --line-buffered -vE "^(Fra:|Saved|Info|INFO|[0-9:.]+ +(render|\|))|Deprecat|use_nodes|^ *$" || true; }
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm; then
    apt-get update -qq && apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick
  fi
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  VIRTUAL_ENV="$ENVDIR" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile numba OpenEXR pyoidn fonttools brotli
  "$PY" tools/slot_setup.py ;;
voice) "$PY" tools/slot_voice.py "$id" ;;
new) mkdir -p "reels/$id"; [ -e "reels/$id/film.json" ] && { echo "it exists"; exit 1; }; cp skills/motion-slot-machine/starter-film.json "reels/$id/film.json"; echo "reels/$id/film.json" ;;
check) "$PY" tools/slot_check.py "$id" --film "$FILM" ;;
sim) "$PY" tools/slot_sim.py "$id" --film "$FILM" 2>&1 | quiet ;;
look)
  "$PY" tools/slot_sim.py "$id" --film "$FILM" 2>&1 | quiet
  "$PY" tools/slot_plates.py "$id" --film "$FILM" --quality look --shots "$3" --only "${4:-}" --threads "$CORES" 2>&1 | quiet
  [ -n "${4:-}" ] && "$PY" tools/slot_film.py "$id" --film "$FILM" --quality look --frames "$4" --out "out/slot/$id/look" ;;
plates)
  exec 9>"$LOCK"; flock 9
  "$PY" tools/slot_sim.py "$id" --film "$FILM" 2>&1 | quiet
  "$PY" tools/slot_plates.py "$id" --film "$FILM" --shots "${3:-}" --quality "${4:-good}" --threads "$CORES" 2>&1 | quiet ;;
stills) "$PY" tools/slot_film.py "$id" --film "$FILM" --quality "${4:-good}" --frames "$3" ;;
film)
  exec 9>"$LOCK"; flock 9
  N=$((CORES * 4))
  seq 0 $((N - 1)) | xargs -P "$CORES" -I{} "$PY" tools/slot_film.py "$id" --film "$FILM" --quality "${3:-good}" --part "{}/$N" ;;
finish) "$PY" tools/slot_film.py "$id" --film "$FILM" --events && "$PY" tools/slot_finish.py "$id" "$3" ;;
*) sed -n '2,14p' "$0" ;;
esac
