#!/usr/bin/env bash
# The split-flap film, step by step:
#   tools/flap.sh setup                          python packages, scans, fonts (once per machine)
#   tools/flap.sh new <id> <theme>               reels/<id>/film.json from the starter plan; themes in tools/flap_themes.py
#   tools/flap.sh check <id>                     the timing plan and every problem in it (seconds)
#   tools/flap.sh look <id> <view[,view]>        framing and light of a view, small and quick; still in out/flap/<id>/look
#   tools/flap.sh plates <id> [views] [quality]  Blender plates (draft, good, best), about 7 minutes a view on four cores
#   tools/flap.sh stills <id> <frames>           full size stills, for example 0,30,45-60
#   tools/flap.sh film <id>                      develop all frames on all cores
#   tools/flap.sh finish <id> <file name>        sound, normal copy, small copy, reports
# Only one heavy step runs at a time: plates and film share a lock, others wait.
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${FLAP_ENV:-/opt/flapenv}"
PY="$ENVDIR/bin/python"
LOCK="${FLAP_LOCK:-/tmp/flap-render.lock}"
CORES="$(nproc)"
step="${1:-help}"; id="${2:-}"
quiet() { grep --line-buffered -vE "^(Fra:|Saved|[0-9:.]+ +(render|\|))|INFO: |^ *$" || true; }
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm; then
    apt-get update -qq && apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1
  fi
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  VIRTUAL_ENV="$ENVDIR" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile numba OpenEXR pyoidn fonttools brotli
  "$PY" tools/flap_setup.py ;;
new)
  mkdir -p "reels/$id"
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  sed "s/\"theme\": \"[^\"]*\"/\"theme\": {\"base\": \"${3:-night-airport}\"}/" skills/motion-split-flap/starter-film.json > "reels/$id/film.json"
  echo "reels/$id/film.json" ;;
check) "$PY" tools/flap_check.py "$id" ;;
look)
  # quick looks take half the cores each: two at a time, or one while plates or a film are being made
  exec 7>"$LOCK.look" 8>"$LOCK.look2"
  while :; do
    flock -n 7 && break
    if flock -n "$LOCK" true 2>/dev/null && flock -n 8; then break; fi
    sleep 2
  done
  "$PY" tools/flap_plates.py "$id" --quality draft --look --threads "$(((CORES + 1) / 2))" --views "$3" 2>&1 | quiet
  for v in ${3//,/ }; do "$PY" tools/flap_film.py "$id" --look --view "$v" --at "${4:-1}" --out "out/flap/$id/look"; done ;;
plates)
  exec 9>"$LOCK"; flock 9
  "$PY" tools/flap_plates.py "$id" --views "${3:-}" --quality "${4:-good}" --threads "$CORES" 2>&1 | quiet ;;
stills) "$PY" tools/flap_film.py "$id" --frames "$3" ;;
film)
  exec 9>"$LOCK"; flock 9
  rm -rf "out/flap/$id/parts"
  N=$((CORES * 3))
  seq 0 $((N - 1)) | xargs -P "$CORES" -I{} "$PY" tools/flap_film.py "$id" --part "{}/$N"
  for ((k = 0; k < N; k++)); do echo "file '$k.mp4'"; done > "out/flap/$id/parts/list.txt"
  ffmpeg -y -v error -f concat -i "out/flap/$id/parts/list.txt" -c copy "out/flap/$id/raw.mp4"
  echo "out/flap/$id/raw.mp4" ;;
finish) "$PY" tools/flap_finish.py "$id" "$3" ;;
*) sed -n '2,12p' "$0" ;;
esac
