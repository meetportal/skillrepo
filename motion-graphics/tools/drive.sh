#!/bin/bash
# All steps of a drive film. Python: set DRIVE_PY, or a venv at ~/venv.
set -e
cd "$(dirname "$0")/.."
PY=${DRIVE_PY:-$([ -x "$HOME/venv/bin/python" ] && echo "$HOME/venv/bin/python" || { [ -x /home/user/venv/bin/python ] && echo /home/user/venv/bin/python || echo python3; })}
what=$1; id=$2; shift 2 2>/dev/null || shift $#
case $what in
  setup) # system parts, python parts, scans, models, dashboard
    ldconfig -p | grep -q libEGL_mesa || apt-get install -y -qq libegl1 libgl1 libegl-mesa0 libgl1-mesa-dri libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1 ffmpeg imagemagick >/dev/null
    $PY -c "import moderngl, mapbox_earcut, fontTools, bpy, cv2, scipy, soundfile" 2>/dev/null || { [ -d "$HOME/venv" ] || uv venv -p 3.13 "$HOME/venv"; PY=$HOME/venv/bin/python; uv pip install -q --python "$PY" "bpy==5.3.1" numpy opencv-python-headless pillow scipy soundfile moderngl mapbox-earcut fonttools brotli matplotlib; }
    $PY tools/drive_setup.py
    [ -f out/drive/models/van.npz ] || $PY tools/drive_models.py
    [ -f out/drive/dash/sky.npy ] || [ "$id" = nodash ] || $PY tools/drive_dash.py ;;
  new)    mkdir -p "reels/$id"; cp skills/motion-gps-reroute/starter/film.json skills/motion-gps-reroute/starter/place.py "reels/$id/"; echo "reels/$id" ;;
  voice)  $PY tools/drive_voice.py "reels/$id/voice.json" ;;
  check)  $PY tools/drive_check.py "$id" "$@" ;;
  still)  $PY tools/drive_film.py "$id" stills "$@" ;;                 # still <id> 0,45,90 [--passes 8]
  sheet)  $PY tools/drive_film.py "$id" sheet "$@"; montage out/drive/$id/stills/*.jpg -tile 6x -geometry 360x640+3+3 -quality 88 "out/drive/$id/sheet.jpg"; echo "out/drive/$id/sheet.jpg" ;;
  film)   # film <id> [shot names] : two processes share the machine, frames already there are kept
    for k in 0 1; do $PY tools/drive_film.py "$id" shots "$@" --part $k/2 > "out/drive/$id.$k.log" 2>&1 & done; wait; tail -n 2 out/drive/$id.?.log ;;
  finish) $PY tools/drive_finish.py "$id" "$@" ;;
  *) sed -n 2,40p tools/drive.sh; exit 1 ;;
esac
