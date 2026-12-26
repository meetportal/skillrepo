#!/usr/bin/env bash
# Every step of an x-ray film. Usage: tools/xray.sh <step> <id> [...]
set -euo pipefail
cd "$(dirname "$0")/.."
VENV=${XRAY_VENV:-$HOME/.xray-venv}
[ -x "$VENV/bin/python" ] && PY="$VENV/bin/python" || PY=${PY:-python3}
step=${1:?setup new check look trace stills film finish}; shift
case $step in
  setup)  # once per machine; more scans: setup model:rubber_duck_toy tex:name hdri:name
    if [ ! -x "$VENV/bin/python" ]; then
      command -v uv >/dev/null || python3 -m pip install -q uv
      uv venv -q -p 3.13 "$VENV"
      uv pip install -q -p "$VENV/bin/python" bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile numba fonttools brotli
    fi
    "$VENV/bin/python" tools/xray_setup.py "$@" ;;
  new)    # new <id>
    mkdir -p "reels/$1"; [ -e "reels/$1/film.py" ] && { echo "reels/$1/film.py exists"; exit 1; }
    cp skills/motion-xray-scanner/starter-film.py "reels/$1/film.py"; echo "reels/$1/film.py" ;;
  check)  "$PY" tools/xray_check.py "$@" ;;
  look)   # look <id> [frames]: a small still of every shot, real ones traced quickly
    id=$1; shift; "$PY" tools/xray_check.py "$id" --look "$@" ;;
  trace)  id=$1; shift; "$PY" tools/xray_film.py "$id" --feeds; "$PY" tools/xray_trace.py "$id" "$@" ;;
  stills) id=$1; fr=$2; shift 2; "$PY" tools/xray_film.py "$id" --frames "$fr" --out "out/xray/$id/stills" "$@" ;;
  film)   id=$1; shift; "$PY" tools/xray_film.py "$id" --video "$@" ;;
  finish) id=$1; name=$2; "$PY" tools/xray_check.py "$id" --events; "$PY" tools/xray_finish.py "$id" "$name" ;;
  *) echo "unknown step $step"; exit 1 ;;
esac
