#!/usr/bin/env bash
# The marker board film, step by step:
#   tools/board.sh setup                    python packages (once per machine)
#   tools/board.sh new <id>                 reels/<id>/ from the starter
#   tools/board.sh voice <id>               cut the voice from recorded tracks, reels/<id>/voice.json
#   tools/board.sh place <name> [--draft]   paint the pictures of a place with Blender (loft-night, or reels/<id>/place.py)
#   tools/board.sh check <id>               judge the plan: views, word size, safe area, timing (seconds)
#   tools/board.sh look <id> 1.5,3.0        half size stills at these seconds, about 1 s each
#   tools/board.sh stills <id> 0,45,90-99   full size stills by frame
#   tools/board.sh draft <id>               half size film with sound, for timing
#   tools/board.sh film <id> [frames]       all frames; goes on where it stopped; "120-180" renders these again
#   tools/board.sh finish <id> <file name>  sound, normal copy, small copy, reports
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${BOARD_ENV:-/home/user/venv}"
PY="$ENVDIR/bin/python"
LOCK="${BOARD_LOCK:-/tmp/board-render.lock}"
step="${1:-help}"; id="${2:-}"
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm || ! command -v ffmpeg >/dev/null; then
    apt-get update -qq && apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick
  fi
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  VIRTUAL_ENV="$ENVDIR" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile numba ;;
new)
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  mkdir -p "reels/$id" && cp skills/motion-marker-board/starter/* "reels/$id/" && echo "reels/$id" ;;
voice) "$PY" tools/board_voice.py "$id" ;;
place)
  exec 9>"$LOCK"; flock 9
  if [ -f "reels/$id/place.py" ]; then "$PY" "reels/$id/place.py" "${@:3}"; else "$PY" tools/board_places.py "$id" "${@:3}"; fi ;;
check) "$PY" tools/board_check.py "$id" ;;
look) "$PY" tools/board_film.py "$id" --half --at "$3" ;;
stills) "$PY" tools/board_film.py "$id" --frames "$3" ;;
draft)
  exec 9>"$LOCK"; flock 9
  "$PY" tools/board_film.py "$id" --draft
  "$PY" tools/board_sound.py "$id"
  ffmpeg -y -v error -i "out/board/$id/draft.mp4" -i "out/board/$id/mix.wav" -c:v copy -c:a aac -b:a 160k "out/board/$id/animatic.mp4"
  echo "out/board/$id/animatic.mp4" ;;
film)
  exec 9>"$LOCK"; flock 9
  "$PY" tools/board_film.py "$id" --film ${3:+--redo "$3"} ;;
finish) "$PY" tools/board_finish.py "$id" "$3" ;;
*) sed -n '2,13p' "$0" ;;
esac
