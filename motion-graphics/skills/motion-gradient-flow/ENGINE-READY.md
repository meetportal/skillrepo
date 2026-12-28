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
(cd studio && bunx remotion render src/v4/<reel>/entry.ts <Comp> ../out/v4/<id>_raw.mp4 --gl=angle --concurrency=4 --muted --image-format=png --crf=8 --browser-executable=$REMOTION_BROWSER --chrome-mode=chrome-for-testing)
```

- Type is outlines, not browser text: `layout()` gives exact ink edges, `Type` draws, `boxOf()` measures a selection box, `stopOf()` gives the full stop as a loose dot.
- `Field` takes `t` (position on the drift): add `glide()` terms to hurry it before a change. `lift` darkens or brightens, `warm` with `sun` puts a glow into it.
- Faults go to `reels/<your id>/ENGINE-ISSUES.md`.
