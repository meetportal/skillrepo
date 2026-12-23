#!/usr/bin/env bash
# Finish a desk reel once its frames are complete: phone look, desk sounds and voice, export, a small copy to share.
# tools/desk_finish.sh <reel id> <output name> <cover seconds> <frames folder> [fire folder]
set -euo pipefail
cd "$(dirname "$0")/.."
id="$1" name="$2" cover="$3" frames="$4" fire="${5:-}" out=out/v4
words="studio/public/vo/$id/words.json"
.venv/bin/python tools/phone_look.py "$frames" ${fire:+--fire "$fire"} --cuts "reels/$id/cuts.json" --out "$out/${id}_raw.mp4"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out/${id}_raw.mp4")
python3 -I tools/mix.py --vo "studio/public/vo/$id/vo.wav" --vo-at 0.2 --music "studio/public/music/$id/room.mp3" --music-db -34 --music-lift 0 --cues "reels/$id/cues.json" --words "$words" --sfx-dir studio/public/sfx --duration "$dur" --out "$out/${id}_mix.wav"
EXPORT_TP=-2.4 python3 -I tools/export.py "$out/${id}_raw.mp4" --audio "$out/${id}_mix.wav" --words "$words" --out "$out/final/$name.mp4" --cover-at "$cover"
ffmpeg -v error -y -i "$out/final/$name.mp4" -c:v libx264 -preset fast -b:v 14M -maxrate 18M -bufsize 28M -pix_fmt yuv420p -c:a copy -movflags +faststart "$out/final/${name}_share.mp4"
