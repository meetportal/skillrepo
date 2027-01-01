# Kit is ready (first version)

```bash
cd A1/motion-turning-tiles && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from turning-tiles --id 291-hinglish-turning-tiles --comp TurningTiles291     # copy of the starter
cd studio
SCALE=0.6 node stills.mjs src/v4/kits/turning-tiles/gallery.ts TilesGallery /tmp/g 0,35,65,100,135,196   # kinds, letters, figures, ways, moves
bun ../tools/tile_check.ts src/v4/reel291/film.ts                 # everything wrong in words; frames of each passage; film.json
SCALE=0.5 node stills.mjs src/v4/reel291/entry.ts TurningTiles291 /tmp/s 0,30,60
cd .. && .venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/291_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel291/entry.ts TurningTiles291 <frames> 291 turning-tiles-v2-hinglish [draft]
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/291_final.mp4
```
Differences from the plan: the kind for a crossing is `bridge`; `path` lays it by itself. Waves (`order`, solve, mess, swap) show the tile's own paper behind a turning tile, so only marks turn; single turns show the board's `bed`; `bed:` on an act decides otherwise ("own" or a colour).
- Runners queue: `count: 9, every: 14` with a shut tile ahead makes a jam by itself. `long: 120` makes a capsule. `go: ["E", "N"]` chooses at a tee, fork or cross.
- Turned tiles carry the runner inside them. `block: 2` turns two by two tiles as one.
- Words: a cell field, `in: "over"` (default), `"turn"`, `"cut"`; `plate: "sand"` turns the whole field over with the words; `stuck: true, lies: 1` prints the words on a tile and they come upright when it turns.
- All types with comments: `studio/src/v4/kits/turning-tiles/film.ts`. Example: `starter-turning-tiles/film.ts`.
Names will not change. Put wishes into `reels/<id>/ENGINE-ISSUES.md` on your branch.
