#!/usr/bin/env bash
# The film of the judging machine, step by step:
#   tools/tier.sh setup                      python, Blender, scans, letters (once per machine)
#   tools/tier.sh new <id>                   reels/<id>/film.json from the starter
#   tools/tier.sh voice <id>                 cuts the voice from reels/<id>/voice.json
#   tools/tier.sh check <id>                 the plan and every problem in it
#   tools/tier.sh look <id> 0,3.5,7.2        small stills at film seconds -> out/tier/<id>/look.png (one sheet)
#   tools/tier.sh draft <id>                 the whole film small, with sound -> out/tier/<id>/draft.mp4
#   tools/tier.sh stills <id> 0,3.5          full size stills -> out/tier/<id>/stills1080
#   tools/tier.sh film <id> [frames]         renders everything that is missing, then develops -> out/tier/<id>/raw.mp4
#   tools/tier.sh develop <id>               only the developer step: grade, camera breath, haze, beams
#   tools/tier.sh finish <id> <file name>    sound, two copies, reports -> out/v4/final
set -euo pipefail
cd "$(dirname "$0")/.."
ENVDIR="${TIER_ENV:-/opt/tierenv}"; PY="$ENVDIR/bin/python"; step="${1:-help}"; id="${2:-}"
export PYTHONUNBUFFERED=1
quiet() { grep --line-buffered -vE "INFO|WARN|^(Fra:|Saved|Info: )|cycles  |render  |use_nodes|^ *$" || true; }
frames() { "$PY" -c "import sys; print(','.join(str(round(float(x) * 30)) for x in sys.argv[1].split(',')))" "$1"; }
lock() { exec 9>/tmp/tier-render.lock; flock 9; }
case "$step" in
setup)
  if ! ldconfig -p | grep -q libXxf86vm || ! ldconfig -p | grep -q libtbb.so.12 || ! command -v ffmpeg >/dev/null || ! command -v montage >/dev/null; then
    apt-get update -qq || true
    apt-get install -y -qq libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 libtbb12 ffmpeg imagemagick
  fi
  command -v uv >/dev/null || pip install -q uv
  [ -x "$PY" ] || uv venv --python 3.13 "$ENVDIR"
  uv pip install -q --python "$PY" bpy==5.3.1 numpy opencv-python-headless pillow scipy soundfile OpenEXR fonttools brotli oidn==0.2.1
  "$PY" tools/tier_setup.py ;;
new)
  mkdir -p "reels/$id"
  [ -e "reels/$id/film.json" ] && { echo "reels/$id/film.json exists"; exit 1; }
  cp skills/motion-tier-list/starter-film.json "reels/$id/film.json"; echo "reels/$id/film.json" ;;
voice) "$PY" tools/tier_voice.py "$id" ;;
moments) "$PY" tools/tier_core.py "$id" ;;
check) "$PY" tools/tier_check.py "$id" ;;
look)
  f="$(frames "$3")"; lock
  "$PY" tools/tier_render.py "$id" --size 360 --frames "$f" 2>&1 | quiet
  rm -rf "out/tier/$id/look"
  "$PY" tools/tier_develop.py "$id" --size 360 --stills "$f" --out "out/tier/$id/look"
  montage -label '%t' "out/tier/$id/look/"*.png -tile "${4:-6}x" -geometry +4+4 "out/tier/$id/look.png"; echo "out/tier/$id/look.png" ;;
draft)
  lock
  "$PY" tools/tier_render.py "$id" --size 270 2>&1 | quiet
  "$PY" tools/tier_develop.py "$id" --size 270
  "$PY" -c "import sys; sys.path.insert(0,'tools'); import tier_core, tier_sound; tier_sound.build(tier_core.Film('$id'))"
  ffmpeg -y -v error -i "out/tier/$id/raw270.mp4" -i "out/tier/$id/mix.wav" -map 0:v -map 1:a -vf scale=540:960:flags=lanczos -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest "out/tier/$id/draft.mp4"
  echo "out/tier/$id/draft.mp4" ;;
stills)
  f="$(frames "$3")"; lock
  "$PY" tools/tier_render.py "$id" --frames "$f" 2>&1 | quiet
  "$PY" tools/tier_develop.py "$id" --stills "$f" ;;
film)
  lock
  "$PY" tools/tier_render.py "$id" ${3:+--frames "$3"} 2>&1 | quiet
  "$PY" tools/tier_develop.py "$id" ${3:+--frames "$3" --out "out/tier/$id/part.mp4"} ;;
develop) "$PY" tools/tier_develop.py "$id" ${3:+--frames "$3" --out "out/tier/$id/part.mp4"} ;;
finish) "$PY" tools/tier_finish.py "$id" "$3" ;;
*) sed -n '2,13p' "$0" ;;
esac
