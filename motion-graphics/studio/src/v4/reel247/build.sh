#!/usr/bin/env bash
# posters checked, sound written and mixed, then the film: build.sh [draft]
set -euo pipefail
cd "$(dirname "$0")/../../../.."; id=247-english-shape-posters; F=studio/src/v4/reel247
bun tools/poster_check.ts $F/film.ts --write reels/$id/film.json
bun $F/sound.ts reels/$id/film.json
.venv/bin/python tools/flow_sound.py reels/$id/film.json --out out/v4/${id}_mix.wav
tools/flow_render.sh src/v4/reel247/entry.ts ShapePostersB 800 $id shape-posters-v2-english ${1:-}
