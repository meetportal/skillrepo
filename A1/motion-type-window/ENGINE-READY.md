# Engine ready

From `A1/motion-type-window`:
```bash
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from type-window --id 261-hinglish-type-window --comp <Comp>
cd studio && bunx tsc -p . && bun ../tools/window_check.ts src/v4/reel261/film.ts       # writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel261/entry.ts <Comp> /tmp/s 0,30,60 ; cd ..
.venv/bin/python tools/window_read.py src/v4/reel261/entry.ts <Comp> 40,130              # does the word read from its silhouette
.venv/bin/python tools/flow_check.py reels/<id>/film.json ; .venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/261_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel261/entry.ts <Comp> <frames> 261 type-window-v2-hinglish draft      # without draft: both final copies
```
- All types with a line each: `studio/src/v4/kits/type-window/film.ts` (top 90 lines). Every part once: `studio/src/v4/starter-type-window/film.ts`.
- Differences from the plan: a text world is `kind: "rows"`; soft colours are `kind: "blend"`; `threads: [{ points, width, color, draw: [from, to] }]` belongs to a world, lies in screen pixels and so runs from word to word behind the sheets; the kite string of 261 is this.
- `w` alone is the safest: the height follows. With `w` and `h` the width axis is solved; the check names the height that works if it cannot.
- Faces: `mona` (taken by 260), `anybody` (wdth 50 to 150: the tallest words), `rubik` (soft). Another: `tools/type_outlines.py` and `addFace`.
- `cutAt(film, "id", f)` gives letter boxes on the screen, for things that must meet a letter.
- New sounds: swell part shut slab through back stop go wash drop.
- Report in `reels/261-hinglish-type-window/ENGINE-ISSUES.md`.
