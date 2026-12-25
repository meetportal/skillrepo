#!/usr/bin/env bash
set -euo pipefail
reel="$1"
comp="$2"
name="$3"
cover="$4"
out="${OUT:-out/v2}"
music="${MUSIC:-studio/public/music/arpent.mp3}"
music_start="${MUSIC_START:-2.3}"
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root/studio"
start=$(date +%s)
ss="${SS:-2}"
BX=(); [ -n "${REMOTION_BROWSER:-}" ] && BX=(--browser-executable "$REMOTION_BROWSER" --chrome-mode chrome-for-testing)
if [ -n "${SKIP_RENDER:-}" ] && [ -f "../${out}/${reel}_raw.mp4" ]; then
  :
elif [ "$ss" = "1" ]; then
  nice -n "${NICE:-5}" bunx remotion render "${ENTRY:-src/index.ts}" "$comp" "../${out}/${reel}_raw.mp4" --gl=${GL:-angle} --concurrency=${CONC:-6} --muted --log=error --timeout=240000 --crf=6 ${BX[@]+"${BX[@]}"}
else
  nice -n "${NICE:-5}" bunx remotion render "${ENTRY:-src/index.ts}" "$comp" "../${out}/${reel}_ss.mp4" --scale="$ss" --gl=${GL:-angle} --concurrency=${CONC:-6} --muted --log=error --timeout=240000 --crf=6 ${BX[@]+"${BX[@]}"}
  ffmpeg -v error -y -threads "${FFMPEG_THREADS:-0}" -i "../${out}/${reel}_ss.mp4" -vf "scale=1080:1920:flags=area" -c:v libx264 -preset slow -crf 6 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -threads "${FFMPEG_THREADS:-0}" -filter_threads "${FFMPEG_THREADS:-0}" "../${out}/${reel}_raw.mp4"
  rm -f "../${out}/${reel}_ss.mp4"
fi
echo "render ${ss}x $(( $(date +%s) - start ))s"
cd "$root"
.venv/bin/python -I tools/qa.py "${out}/${reel}_raw.mp4" --shots "reels/${reel}/shots.json" --out "${out}/qa_${reel}" | sed -n '4,20p' | cut -c1-220
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "${out}/${reel}_raw.mp4")
words="studio/public/vo/${reel}/words.json"
voend=$(python3 -c "import json;w=json.load(open('$words'));print(round(w[-1]['end']+0.25+${VO_AT:-0.2}-0.2,2))")
python3 -I tools/mix.py --vo-at "${VO_AT:-0.2}" --vo "$( [ -f studio/public/vo/${reel}/vo.wav ] && echo studio/public/vo/${reel}/vo.wav || echo studio/public/vo/${reel}/vo.mp3 )" --music "$music" --music-start "$music_start" --music-db "${MUSIC_DB:--13}" --lift-at "$voend" --cues "reels/${reel}/cues.json" --words "$words" --sfx-dir studio/public/sfx --duration "$dur" --drops "${DROPS:-}" --room-db "${ROOM_DB:--22}" --music-lift "${MUSIC_LIFT:-7}" --out "${out}/${reel}_mix.wav"
python3 -I tools/export.py "${out}/${reel}_raw.mp4" --audio "${out}/${reel}_mix.wav" --words "$words" --out "${out}/final/${name}.mp4" --cover-at "$cover"
