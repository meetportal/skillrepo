# Engine ready

```bash
cd A1/motion-peel-off
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless uharfbuzz fonttools brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=1 node stills.mjs src/v4/kits/peel-off/gallery.ts PeelGallery /tmp/g 40)      # every outline and peel on one sheet
.venv/bin/python tools/new_reel.py --from peel-off --id 323-hinglish-peel-off --comp PeelOff323
cd studio && bun ../tools/peel_check.ts src/v4/reel323/film.ts                                       # faults, reading times, reels/<id>/film.json with all glue sounds
SCALE=0.5 node stills.mjs src/v4/reel323/entry.ts PeelOff323 /tmp/s 0,30,60 ; cd ..
.venv/bin/python tools/flow_check.py reels/323-hinglish-peel-off/film.json
.venv/bin/python tools/flow_sound.py reels/323-hinglish-peel-off/film.json --out out/v4/323_mix.wav --voice studio/public/vo/323-hinglish-peel-off/vo.wav
tools/flow_render.sh src/v4/reel323/entry.ts PeelOff323 <frames> 323 peel-off-v2-hinglish draft      # without `draft`: both finished copies
```
Props are commented in `studio/src/v4/kits/peel-off/film.ts` (Sticker, Text, Move, Look, Film), moves in `moves.ts`, outlines in `shapes.ts`. Changes to the plan: a tape is `clear: 0.45` (share you see through) with `takes: "<text id>"`; `rip` has `slow`, `grip`, `len`; `press` comes in from outside, `in: false` holds it up at its place; x and y are always those of the picture, also with `on`; a new ground is a `sheet()` with everything `on` it, under it lies the next scene.
More faces: `tools/type_outlines.py <font> --name x --wght 800`, then one line in `type.ts`.
