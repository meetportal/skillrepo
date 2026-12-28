# Engine ready

Kit: `studio/src/v4/kits/gradient-flow/` (`index.tsx` parts, `ease.ts` curves, `type.tsx` outlines, `field.tsx` ground). Starter: `studio/src/v4/starter-gradient-flow/`. A whole film: `studio/src/v4/reel232/`, `reels/232-english-gradient-flow/film.json`.

```bash
cd motion-graphics
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=/opt/pw-browsers/chromium-*/chrome-linux64/chrome     # write the real path, not the star

# stills, about 0.3 s each after the bundle
(cd studio && JOBS=4 SCALE=0.5 node stills.mjs src/v4/starter-gradient-flow/entry.ts StarterGradientFlow /tmp/s 0,30,60,90,120)
# check, sound, picture
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/<reel>/entry.ts <Comp> <frames> <id> <file name> [draft]      # needs out/v4/<id>_mix.wav for the final
# sheets
montage /tmp/s/*.jpg -tile 8x -geometry 216x+4+4 /tmp/sheet.png
ffmpeg -i out/v4/<id>_draft.mp4 -t 7 -vf "fps=6,scale=230:-1,tile=11x4" -frames:v 1 /tmp/sheet.png
.venv/bin/python tools/flashes.py out/v4/<id>_draft.mp4     # must list no flashes
```

- Type is outlines, not browser text: `layout()` gives exact ink edges, `Type` draws, `boxOf()` measures a selection box, `stopOf()` gives the full stop as a loose dot.
- `Field` takes `t` (position on the drift): add `glide()` terms to hurry it before a change. `lift` darkens or brightens, `warm` with `sun` puts a glow into it.
- `Field` is a canvas, not SVG: it stands beside `Stage`, never inside. To open a box into the field, put `Field` into an `AbsoluteFill` with `clipPath: inset(top right bottom left)` mixed from the box to -40 px, one `Stage` below, one above. Run past the frame edge: `glide` has a long tail and leaves a hairline.
- The outlines hold western European letters, quotes and dashes. A missing sign stops the render with its name.
- `film.json`: `{"frames":600,"rest_from":520,"texts":[{"say":"We draw less.","in":2,"out":56,"size":96,"box":[128,480,720,881]}],"grounds":[["card",0],["field",60]],"bed":[],"sounds":[]}`. `rest_from` is when the last information is in place, `last` on a text is when its last spoken word appears. No digits in `say`, `size` 44 or more. Sounds and bed: see the head of `tools/flow_sound.py`.
- Faults go to `reels/<your id>/ENGINE-ISSUES.md`.
