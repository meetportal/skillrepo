#!/usr/bin/env bash
# Film a phone on a desk (motion-lock-screen), one step at a time. A reel is reels/<id>/film.py plus studio/src/v4/reel<NN>/entry.tsx.
#   tools/phone.sh setup                           once: Blender (shared with desk.sh) and the CC0 scans, about 110 MB
#   tools/phone.sh new    <id>                     start from reel 222: its film.py and entry.tsx under a new id
#   tools/phone.sh screen <id> <entry> <comp>      what the phone shows, every frame
#   tools/phone.sh check  <id>                     one small finished picture per shot, on a sheet
#   tools/phone.sh plates <id>                     the long step: the room, phone and glass; run it again after an interruption and it carries on
#   tools/phone.sh finish <id> <name> <cover s>    screen on glass, camera, sound, export; minutes, so words and timing can change late
#   tools/phone.sh light  <video> <mix> <out>      one small file to share (12 Mbit/s, -14 LUFS), without a master
set -euo pipefail
cd "$(dirname "$0")/.."
step="${1:-}" id="${2:-}" work="out/phone/${2:-}" py=out/desk/venv/bin/python
note() {  # the sticky note, from STICKY in film.py; delete note.png to write it again
  [ -f "$work/note.png" ] || python3 -c "import runpy; print(*runpy.run_path('reels/$id/film.py').get('STICKY', []), sep='\n')" | sed '/^$/d' | { lines=(); while IFS= read -r line; do lines+=("$line"); done; [ ${#lines[@]} = 0 ] || .venv/bin/python tools/hand_note.py "$work/note.png" "${lines[@]}"; }
}
case "$step" in
setup)
  [ -x "$py" ] || { uv venv --python 3.13 out/desk/venv && uv pip install --python "$py" bpy==5.3.1 pillow; }
  uv pip install -q --python .venv/bin/python OpenEXR pillow opencv-python-headless numpy
  python3 -I tools/phone_assets.py out/phone/assets
  ;;
new)
  n="${id%%-*}"
  [ ! -e "reels/$id" ] && [ ! -e "studio/src/v4/reel$n" ] || { echo "reel $n already exists"; exit 1; }
  mkdir -p "reels/$id" "studio/src/v4/reel$n"
  cp reels/222-english-lock-screen/film.py "reels/$id/"
  sed "s/222-english-lock-screen/$id/; s/PhoneScreen222/PhoneScreen$n/g" studio/src/v4/reel222/entry.tsx > "studio/src/v4/reel$n/entry.tsx"
  echo "voice it into studio/public/vo/$id, then rewrite SHOTS, SCREEN and CAPTIONS in reels/$id/film.py"
  ;;
screen)
  python3 "reels/$id/film.py"
  [ -n "${RESUME:-}" ] || rm -rf "$work/ui"
  mkdir -p "$work/ui"
  (cd studio && nice -n 5 node screen.mjs "$3" "$4" "../$work/ui" "../reels/$id/events.json")
  ;;
check)
  rm -rf "$work/test" "$work/check"
  mkdir -p "$work"
  note
  for i in 1 2 3; do nice -n 5 "$py" tools/phone_scene.py "$id" --test --scale 0.36 --samples 24 --threads 5 --part $i/3 > "$work/test$i.log" 2>&1 & done
  wait
  .venv/bin/python tools/phone_comp.py "$id" --plates "$work/test" --stills "$work/check" --frames "$(ls "$work/test" | grep -oE '^[0-9]+' | sed 's/^0*//;s/^$/0/' | paste -sd, -)"
  ffmpeg -v error -y -pattern_type glob -i "$work/check/*.jpg" -vf "scale=400:-1,tile=5x3" -frames:v 1 "$work/check.jpg"
  echo "look at $work/check.jpg"
  ;;
plates)
  mkdir -p "$work"
  note
  awake=(); systemd-inhibit --what=idle:sleep true 2>/dev/null && awake=(systemd-inhibit --what=idle:sleep --who=phone --why="rendering $id")
  # one at a time: each needs about 3 GB
  nice -n 5 ${awake[@]+"${awake[@]}"} "$py" tools/phone_scene.py "$id" --scale "${SCALE:-0.6}" --samples "${SAMPLES:-32}" --threads "${THREADS:-10}" > "$work/plates.log" 2>&1
  tail -n 1 "$work/plates.log"
  ;;
finish)
  python3 - "$id" <<'P'
# a reel that shares its picture with another (BASE in its film.py) borrows the plates it does not render itself
import pathlib, runpy, sys
film = runpy.run_path(f"reels/{sys.argv[1]}/film.py")
if film.get("BASE"):
    own, mine = film["OWN_PLATES"], pathlib.Path(f"out/phone/{sys.argv[1]}/plates")
    for s in film["SHOTS"]:
        for name in [f"{f:05}.exr" for f in s.plates()] + [f"{s.name}_glow.exr"]:
            other = pathlib.Path(f"out/phone/{film['BASE']}/plates") / name
            if s.name not in own and other.exists() and not (mine / name).exists():
                (mine / name).symlink_to(other.resolve())
P
  out=out/v4 words="studio/public/vo/$id/words.json" room="studio/public/music/$id/room.mp3"
  at=$(python3 -c "import runpy; print(runpy.run_path('reels/$id/film.py')['VO_AT'])")
  from=$(python3 -c "import runpy; print(runpy.run_path('reels/$id/film.py').get('PLATES', '$id'))")  # a shorter cut (Shot.clip) uses the plates of the reel it is cut from
  .venv/bin/python tools/phone_comp.py "$id" --plates "out/phone/$from/plates" --jobs "${JOBS:-8}" --out "$out/${id}_raw.mp4"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out/${id}_raw.mp4")
  .venv/bin/python tools/phone_sound.py "$id" --room "$room"
  python3 -I tools/mix.py --vo "studio/public/vo/$id/vo.wav" --vo-at "$at" --music "$room" --music-db "${ROOM:--16}" --music-lift 0 --cues "reels/$id/cues.json" --words "$words" --sfx-dir studio/public/sfx --duration "$dur" --out "$out/${id}_mix.wav"
  EXPORT_TP=-2.4 python3 -I tools/export.py "$out/${id}_raw.mp4" --audio "$out/${id}_mix.wav" --words "$words" --out "$out/final/$3.mp4" --cover-at "$4" --vo-offset "$at"
  ffmpeg -v error -y -i "$out/final/$3.mp4" -c:v libx264 -preset fast -b:v 12M -maxrate 16M -bufsize 24M -pix_fmt yuv420p -c:a copy -movflags +faststart "$out/final/${3}_share.mp4"
  ;;
light)
  long=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$2")
  aim="I=-14:TP=-2.4:LRA=9"
  read -r i tp lra th off < <(ffmpeg -hide_banner -nostats -i "$3" -t "$long" -af "loudnorm=$aim:print_format=json" -f null - 2>&1 | python3 -c '
import json, sys
t = sys.stdin.read(); d = json.loads(t[t.rindex("{"):t.rindex("}") + 1])
print(d["input_i"], d["input_tp"], d["input_lra"], d["input_thresh"], d["target_offset"])')
  mkdir -p "$(dirname "$4")"
  ffmpeg -v error -y -i "$2" -i "$3" -map 0:v -map 1:a -t "$long" -c:v libx264 -preset slow -profile:v high -b:v 12M -maxrate 16M -bufsize 24M -pix_fmt yuv420p \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -af "loudnorm=$aim:measured_I=$i:measured_TP=$tp:measured_LRA=$lra:measured_thresh=$th:offset=$off:linear=true,aresample=48000,afade=t=out:st=$(python3 -c "print($long - 0.35)"):d=0.35" -c:a aac -b:a 192k -movflags +faststart "$4"
  ;;
*) sed -n '2,10p' "$0"; exit 1 ;;
esac
