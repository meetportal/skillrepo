#!/usr/bin/env bash
# The chat-story film, step by step:
#   tools/chat.sh setup                          python packages, scans, physics (once per machine)
#   tools/chat.sh new <id>                       reels/<id>/film.json from the starter film
#   tools/chat.sh check <id>                     the plan and every problem in it (seconds)
#   tools/chat.sh ui <id> <phone> <t,t,t>        a phone's screen alone at some moments (seconds)
#   tools/chat.sh look <id> [view,view]          small quick plates of views; runs only every 15th frame
#   tools/chat.sh sim <id>                       bake thrown things (acts with "how": "physics")
#   tools/chat.sh plates <id> [view,view] [quality]   Blender plates: draft, good (default), best
#   tools/chat.sh sheet <id> <frames>            stills side by side, from the best plates there are
#   tools/chat.sh stills <id> <frames>           full size stills, for example 0,30,45-60
#   tools/chat.sh film <id> [part,part]          develop all frames on all cores; or only some of the 20 parts again
#   tools/chat.sh finish <id> <file name>        sound, normal copy, small copy, reports
# Only one heavy step runs at a time; a stopped step goes on where it was.
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${CHAT_ENV:-/opt/mv/v}"
PY="$ENVDIR/bin/python"
LOCK="${CHAT_LOCK:-/tmp/chat-render.lock}"
CORES="$(nproc)"
step="${1:-help}"; id="${2:-}"
quiet() { grep --line-buffered -vE "INFO: |Fontconfig|^Fra:|^Saved|^[0-9:.]+ +(render|\|)|^ *$" || true; }
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm; then
    apt-get update -qq && apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1
  fi
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  VIRTUAL_ENV="$ENVDIR" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile OpenEXR pyoidn skia-python fonttools brotli
  mkdir -p out/chat/node && (cd out/chat/node && { [ -f package.json ] || npm init -y >/dev/null; } && npm i --silent @dimforge/rapier3d-deterministic-compat)
  "$PY" tools/chat_setup.py ;;
new)
  mkdir -p "reels/$id"
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  cp skills/motion-chat-story/starter-film.json "reels/$id/film.json"; echo "reels/$id/film.json" ;;
check) "$PY" tools/chat_check.py "$id" 2>&1 | quiet ;;
ui) "$PY" tools/chat_ui.py "$id" "$3" "$4" 2>&1 | quiet ;;
sim) "$PY" tools/chat_sim.py "$id" 2>&1 | quiet ;;
look) exec 9>"$LOCK"; flock 9; "$PY" tools/chat_plates.py "$id" --views "${3:-}" --quality look --threads "$CORES" 2>&1 | quiet ;;
plates) exec 9>"$LOCK"; flock 9; "$PY" tools/chat_plates.py "$id" --views "${3:-}" --quality "${4:-good}" --threads "$CORES" 2>&1 | quiet ;;
sheet) "$PY" tools/chat_film.py "$id" --frames "$3" --sheet "out/chat/$id/sheet.jpg" 2>&1 | quiet; echo "out/chat/$id/sheet.jpg" ;;
stills) "$PY" tools/chat_film.py "$id" --frames "$3" 2>&1 | quiet; echo "out/chat/$id/stills" ;;
film)
  exec 9>"$LOCK"; flock 9
  N=20
  if [ -n "${3:-}" ]; then echo "$3" | tr ',' '\n'; else rm -rf "out/chat/$id/parts"; seq 0 $((N - 1)); fi | xargs -P "$CORES" -I{} "$PY" tools/chat_film.py "$id" --part "{}/$N" 2>&1 | quiet
  for ((k = 0; k < N; k++)); do echo "file '$k.mp4'"; done > "out/chat/$id/parts/list.txt"
  ffmpeg -y -v error -f concat -i "out/chat/$id/parts/list.txt" -c copy "out/chat/$id/raw.mp4"
  echo "out/chat/$id/raw.mp4" ;;
finish) "$PY" tools/chat_finish.py "$id" "$3" 2>&1 | quiet ;;
*) sed -n '2,15p' "$0" ;;
esac
