#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
ffmpeg -v error -y -i "$root/studio/public/music/arpent.mp3" -af "lowshelf=f=110:g=5,equalizer=f=60:t=q:w=1:g=2,aresample=48000" -c:a pcm_s16le "$root/out/v4/08-english-globe-arcs_bed.wav"
echo "$root/out/v4/08-english-globe-arcs_bed.wav"
