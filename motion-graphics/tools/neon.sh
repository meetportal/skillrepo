#!/usr/bin/env bash
# Shoot a neon sign (motion-neon-sign), one step at a time. A reel is reels/<id>/film.py: the sign, the camera, the timing.
#   tools/neon.sh setup                          once: Blender as a Python module and the rest, about 1.3 GB, no sudo
#   tools/neon.sh new    <id>                    start from reel 224
#   tools/neon.sh check  <id>                    small plates of every view, then a sheet of finished frames
#   tools/neon.sh plates <id>                    the long step; run it again after an interruption and it carries on
#   tools/neon.sh film   <id>                    light, camera, rain, sound; minutes, so words, flicker and timing can change late
#   tools/neon.sh finish <id> <name> <cover s>   mix and export
set -euo pipefail
cd "$(dirname "$0")/.."
step="${1:-}" id="${2:-}" py=out/neon/venv/bin/python
work="out/neon/$id"
# a laptop that falls asleep stops the render: hold sleep off while this script runs
if [ -z "${NEON_AWAKE:-}" ] && command -v systemd-inhibit > /dev/null && systemd-inhibit --what=idle:sleep true 2> /dev/null; then
  NEON_AWAKE=1 exec systemd-inhibit --what=idle:sleep --who=neon --why="neon.sh $step $id" "$PWD/tools/neon.sh" "$@"
fi
case "$step" in
setup)
  ldconfig -p | grep libEGL.so.1 > /dev/null || echo "Blender needs libEGL: apt-get install -y libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxxf86vm1 libxfixes3 libxrender1"
  [ -x "$py" ] || uv venv --python 3.13 out/neon/venv
  uv pip install --python "$py" bpy==5.3.1 numpy scipy opencv-python-headless OpenEXR pillow shapely
  "$py" -c "import bpy, cv2, OpenEXR, shapely, scipy; print('Blender', bpy.app.version_string)"
  ;;
new)
  [ ! -e "reels/$id" ] || { echo "$id already exists"; exit 1; }
  mkdir -p "reels/$id"
  sed "s/224-english-neon-sign/$id/" reels/224-english-neon-sign/film.py > "reels/$id/film.py"
  echo "put vo.wav and words.json in studio/public/vo/$id, then change the sign (build), VIEWS, SHOTS and the word numbers in reels/$id/film.py"
  ;;
check)
  rm -rf "$work/check" "$work/stills"
  mkdir -p "$work"
  half() { nice -n 5 "$py" tools/neon_scene.py "$id" --scale .33 --samples 20 --threads "$(( ($(getconf _NPROCESSORS_ONLN) + 1) / 2 ))" --out "$work/check" --part "$1" > "$work/check${1%/*}.log" 2>&1 || { tail -5 "$work/check${1%/*}.log"; return 1; }; }
  half 1/2 & a=$!; half 2/2 & b=$!; wait $a; wait $b
  frames=$("$py" -c "import runpy; print(*[f for s in runpy.run_path('reels/$id/film.py')['SHOTS'] for f in (s.start, (s.start + s.end) // 2, s.end - 1)], sep=',')")
  for j in 0 1 2 3; do
    "$py" tools/neon_comp.py "$id" --plates "$work/check" --stills "$work/stills" --frames "$(tr ',' '\n' <<< "$frames" | awk -v j=$j 'NR % 4 == j' | paste -sd, -)" &
  done
  wait
  ffmpeg -v error -y -pattern_type glob -i "$work/stills/*.jpg" -vf "scale=300:-1,tile=9x$(( ($(tr ',' '\n' <<< "$frames" | wc -l) + 8) / 9 ))" -frames:v 1 "$work/sheet.jpg"
  echo "look at $work/sheet.jpg"
  ;;
plates)
  mkdir -p "$work"
  nice -n 5 "$py" tools/neon_scene.py "$id" --resume --samples "${SAMPLES:-160}" --scale "${SCALE:-1}" --threads "${THREADS:-0}" > "$work/plates.log" 2>&1 || { tail -5 "$work/plates.log"; exit 1; }
  grep -c ^PLATE "$work/plates.log"
  ;;
film)
  nice -n 5 "$py" tools/neon_comp.py "$id" --out "out/v4/${id}_raw.mp4" --jobs "${JOBS:-$(( ($(getconf _NPROCESSORS_ONLN) + 1) / 2 > 6 ? 6 : ($(getconf _NPROCESSORS_ONLN) + 1) / 2 ))}"
  ;;
finish)
  "$py" tools/neon_sound.py "$id"
  raw="out/v4/${id}_raw.mp4" vo="studio/public/vo/$id"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$raw")
  at=$("$py" -c "import runpy; print(runpy.run_path('reels/$id/film.py')['VO_AT'])")
  python3 -I tools/mix.py --vo "$vo/vo.wav" --vo-at "$at" --music "studio/public/music/$id/bed.wav" --music-db "${BED:-2}" --music-lift 3 --lift-at "$(python3 -c "import json; print(json.load(open('$vo/words.json'))[-1]['end'] + $at + .2)")" \
    --cues "reels/$id/cues.json" --words "$vo/words.json" --sfx-dir studio/public/sfx --duration "$dur" --out "out/v4/${id}_mix.wav"
  python3 -I tools/export.py "$raw" --audio "out/v4/${id}_mix.wav" --words "$vo/words.json" --vo-offset "$at" --out "out/v4/final/$3.mp4" --cover-at "$4"
  ffmpeg -v error -y -i "out/v4/final/$3.mp4" -c:v libx264 -preset medium -b:v 12M -maxrate 16M -bufsize 24M -pix_fmt yuv420p -c:a copy -movflags +faststart "out/v4/final/${3}_share.mp4"
  ;;
*) sed -n '2,9p' "$0"; exit 1 ;;
esac
