#!/usr/bin/env bash
set -euo pipefail
reel="$1"
comp="$2"
name="$3"
cover="$4"
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root/studio"
start=$(date +%s)
nice -n 5 bunx remotion render src/index.ts "$comp" "../out/v2/${reel}_raw.mp4" --gl=angle --concurrency=6 --muted --log=error
echo "render $(( $(date +%s) - start ))s"
cd "$root"
.venv/bin/python -I tools/qa.py "out/v2/${reel}_raw.mp4" --shots "reels/${reel}/shots.json" --out "out/v2/qa_${reel}" | sed -n '4,20p' | cut -c1-220
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "out/v2/${reel}_raw.mp4")
words="studio/public/vo/${reel}/words.json"
voend=$(python3 -c "import json;w=json.load(open('$words'));print(round(w[-1]['end']+0.25,2))")
python3 -I tools/mix.py --vo "$( [ -f studio/public/vo/${reel}/vo.wav ] && echo studio/public/vo/${reel}/vo.wav || echo studio/public/vo/${reel}/vo.mp3 )" --music studio/public/music/arpent.mp3 --music-start 2.3 --music-db -13 --lift-at "$voend" --cues "reels/${reel}/cues.json" --words "$words" --sfx-dir studio/public/sfx --duration "$dur" --out "out/v2/${reel}_mix.wav"
python3 -I tools/export.py "out/v2/${reel}_raw.mp4" --audio "out/v2/${reel}_mix.wav" --words "$words" --out "out/v2/final/${name}.mp4" --cover-at "$cover"
