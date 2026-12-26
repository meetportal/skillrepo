#!/usr/bin/env bash
# A word-guess film, step by step:
#   tools/word.sh setup                       packages, scans, fonts, the tracer (once per machine)
#   tools/word.sh new <id>                    reels/<id>/{film.json,place.py} from the starter
#   tools/word.sh voice <id>                  cut the voice from recorded tracks (reels/<id>/cut.json)
#   tools/word.sh check <id>                  size and place of every word, framings, every problem
#   tools/word.sh sheet <id> [frames] [cols]  small pictures on one sheet, 0-863:14 style; out/word/<id>/sheet.jpg
#   tools/word.sh stills <id> <frames>        full size pictures in out/word/<id>/stills
#   tools/word.sh draft <id>                  the whole film small, with sound: out/word/<id>/draft.mp4
#   tools/word.sh film <id> [frames]          final frames, goes on where it stopped (add REDO=1 to render given frames again)
#   tools/word.sh sound <id>                  sound from the events
#   tools/word.sh finish <id> <name>          both copies and all reports
# Final frames share a lock: one heavy render at a time.
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${WORD_ENV:-/opt/bl/v}"; PY="$ENVDIR/bin/python"; step="${1:-help}"; id="${2:-}"; O="out/word/$id"
quiet() { grep --line-buffered -vE "INFO|^ *$|^Fra:|^Saved" || true; }
case "$step" in
setup)
  dpkg -s libembree-dev >/dev/null 2>&1 || { apt-get update -qq; apt-get install -y -qq g++ libembree-dev libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg; }
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  VIRTUAL_ENV="$ENVDIR" uv pip install -q bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile fonttools brotli pyoidn
  "$PY" tools/word_setup.py; "$PY" -c "import sys; sys.path.insert(0,'tools'); import word_core as c; c.build_tracer(); print('tracer ready')" ;;
new) [ -e "reels/$id/film.json" ] && { echo "reels/$id exists"; exit 1; }; mkdir -p "reels/$id"; cp skills/motion-word-guess/starter/film.json skills/motion-word-guess/starter/place.py "reels/$id/"; echo "reels/$id" ;;
voice) "$PY" tools/word_voice.py "$id" ;;
check) "$PY" tools/word_check.py "$id" 2>&1 | quiet ;;
sheet) mkdir -p "$O"; "$PY" tools/word_film.py "$id" --size "${SIZE:-0.25}" --spp 5 --frames "${3:-0-9999:14}" --cols "${4:-9}" --sheet "$O/sheet.jpg" 2>&1 | quiet; echo "$O/sheet.jpg" ;;
stills) "$PY" tools/word_film.py "$id" --frames "$3" --redo --out "$O/stills" 2>&1 | quiet ;;
draft) rm -rf "$O/draft"; "$PY" tools/word_film.py "$id" --size 0.25 --spp 4 --quality fast --out "$O/draft" --ext jpg 2>&1 | quiet
  [ -e "$O/mix.wav" ] || "$PY" tools/word_sound.py "$id" 2>&1 | quiet
  ffmpeg -y -v error -framerate 30 -i "$O/draft/%04d.jpg" -i "$O/mix.wav" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest "$O/draft.mp4"; echo "$O/draft.mp4" ;;
film) exec 9>/tmp/word-render.lock; flock 9; "$PY" tools/word_film.py "$id" ${3:+--frames "$3"} ${REDO:+--redo} 2>&1 | quiet ;;
sound) "$PY" tools/word_sound.py "$id" 2>&1 | quiet ;;
finish) "$PY" tools/word_finish.py "$id" "$3" 2>&1 | quiet ;;
*) sed -n '2,14p' "$0" ;;
esac
