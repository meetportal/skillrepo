#!/usr/bin/env bash
# Make a motion-raw reel, one step at a time.
#   tools/desk.sh setup                             once: Blender and the CC0 scans (about 1 GB)
#   tools/desk.sh print <reel id>                   print the pages
#   tools/desk.sh check <reel id>                   sound timing, pages cutting through each other, amount of work, two small frames per beat
#   tools/desk.sh render <reel id>                  the long step; run it again after an interruption and it carries on
#   tools/desk.sh finish <reel id> <name> <cover s> flames, phone look, sound, export
set -euo pipefail
cd "$(dirname "$0")/.."
step="${1:-}" id="${2:-}"
py=out/desk/venv/bin/python
work="out/desk/$id"
[ "$step" = setup ] || [ -n "$id" ] || { sed -n '2,7p' "$0"; exit 1; }
reel() { "$py" tools/desk_reel.py "$id" "$@" 2>&1 | grep -E "^(SHOT|DRY|TIMING|PRINT|POKE)|Error|^  File" | grep -v CUEW; }

case "$step" in
setup)
  [ -x "$py" ] || { uv venv --python 3.13 out/desk/venv && uv pip install --python "$py" bpy==5.3.1 pillow; }
  python3 tools/desk_assets.py out/desk/assets
  ;;
print)
  "$py" tools/desk_reel.py "$id" --prints | grep ^PRINT | while read -r _ entry comp frames; do
    (cd studio && FORMAT=png SCALE=1 JOBS=3 node stills.mjs "$entry" "$comp" "../$work/prints/$comp" $frames < /dev/null)
  done
  ;;
check)
  rm -rf "$work/check"
  reel --timing --size 200
  python3 tools/beats.py "$id"
  reel --pokes --size 200
  reel --dry --size 200 --out "$work/check" &
  for i in 1 2 3; do reel --check --part $i/3 --size 432 --samples 10 --threads 5 --out "$work/check" & done
  wait
  ffmpeg -v error -y -pattern_type glob -i "$work/check/*.png" -vf "scale=360:-1,tile=6x$(( ($(ls "$work"/check/*.png | wc -l) + 5) / 6 ))" -frames:v 1 "$work/check.jpg"
  echo "look at $work/check.jpg"
  ;;
render)
  awake=(); systemd-inhibit --what=idle:sleep true 2>/dev/null && awake=(systemd-inhibit --what=idle:sleep --who=motion-raw --why="rendering $id")
  for i in 1 2; do nice -n 5 ${awake[@]+"${awake[@]}"} "$py" tools/desk_reel.py "$id" --part $i/2 --threads 8 --resume > "$work/render$i.log" 2>&1 & done
  wait
  want=$("$py" -c "import json; b = json.load(open('reels/$id/beats.json')); print(b['shots'][-1]['frame'] + b['end_len'])")
  have=$(find "$work/frames" -name '[0-9]*.png' | wc -l)
  echo "$have of $want frames"
  [ "$have" = "$want" ]
  ;;
finish)
  fire=$(python3 -c "import json; print(*(json.load(open('reels/$id/cuts.json'))['fire'] or []))")
  if [ -n "$fire" ]; then
    set -- "$@" $fire
    rm -rf "$work/fire"
    .venv/bin/python tools/desk_fire.py "$work/frames" --first "$5" --last "$6" --out "$work/fire"
  fi
  room="studio/public/music/$id/room.mp3"
  if [ ! -f "$room" ]; then
    mkdir -p "$(dirname "$room")"
    .venv/bin/python tools/raw_bed.py --seconds "$(( $(find "$work/frames" -name '[0-9]*.png' | wc -l) / 30 + 1 ))" --stop 0 --out "$room"
  fi
  tools/desk_finish.sh "$id" "$3" "$4" "$work/frames" ${fire:+"$work/fire"}
  ;;
*) sed -n '2,7p' "$0"; exit 1 ;;
esac
