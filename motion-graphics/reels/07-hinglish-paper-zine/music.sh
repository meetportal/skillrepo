#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
ffmpeg -v error -y -ss 96 -i "$root/studio/public/music/hear-what-they-say.mp3" -t 40 -af "extrastereo=m=1.5,alimiter=limit=0.95" -c:a pcm_s24le "$root/out/v4/07-music-wide.wav"
