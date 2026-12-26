#!/usr/bin/env bash
# Pixel stage. Run from motion-graphics/. Usage: tools/pixel.sh <step> <film id> [...]
set -euo pipefail
cd "$(dirname "$0")/.."
export PIXEL_VENV="${PIXEL_VENV:-$HOME/pq/.venv}" PYTHONPATH="$PWD/tools"
PY="$PIXEL_VENV/bin/python"
step="${1:-help}"; id="${2:-}"; shift 2 2>/dev/null || shift $#
case "$step" in
  setup)
    command -v ffmpeg >/dev/null || apt-get install -y ffmpeg
    [ -x "$PY" ] || { command -v uv >/dev/null || pip install uv; uv venv --python 3.13 "$PIXEL_VENV"; }
    uv pip install -q --python "$PY" numpy numba scipy opencv-python-headless pillow soundfile
    "$PY" -c "import pixel_core; print('ready')" ;;
  new)
    [ -e "reels/$id/film.py" ] && { echo "reels/$id/film.py exists"; exit 1; }
    mkdir -p "reels/$id" "studio/public/vo/$id"
    cp skills/motion-pixel-quest/starter/film.py skills/motion-pixel-quest/starter/voice.json "reels/$id/"
    "$PY" tools/pixel_voice.py "reels/$id/voice.json" "$id" ;;
  voice)  "$PY" tools/pixel_voice.py "reels/$id/voice.json" "$id" ;;
  check)  "$PY" tools/pixel_check.py "$id" ;;
  stills|shot|draft|film|sheet|raw|sound) "$PY" tools/pixel_film.py "$id" "$step" "$@" ;;
  cast)   "$PY" tools/pixel_cast.py ;;
  finish)
    name="${1:?name of the file}"; shift
    "$PY" tools/pixel_film.py "$id" raw; "$PY" tools/pixel_film.py "$id" sound
    "$PY" tools/pixel_finish.py "out/pixel/$id/raw.mkv" "studio/public/vo/$id/vo.wav" 0 "out/pixel/$id/sound.json" "out/pixel/$id/final" "$name" "$@" ;;
  *) sed -n 2p "$0"; echo "steps: setup new voice check stills shot draft film sheet raw sound cast finish" ;;
esac
