# Engine ready: motion-one-control

Kit `studio/src/v4/kits/one-control/`, starter `studio/src/v4/starter-one-control/` (every part once), check `tools/control_check.ts`.

```bash
cd motion-graphics
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
.venv/bin/python tools/new_reel.py --from one-control --id 250-english-one-control --comp OneControl250
cd studio
bun ../tools/control_check.ts src/v4/reel250/film.ts          # writes reels/<id>/film.json
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel250/entry.ts OneControl250 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel250/entry.ts OneControl250 <frames> <id> <file name> [draft]
```

How it is meant to be used
- `film.ts` holds every number; `index.tsx` only draws parts. Name your frames in `T`, use the same names for forms, words and sounds.
- Words: `in: T.x + 5`, `out: T.next + 2` when the form changes at `T.x` and `T.next`. Same for `<Part f from to>`, which wraps anything drawn into the control.
- `hug(film, say, air)` gives the width of a form that holds a text. Air at the ends of a pill about 0.45 of its height.
- `Control` draws form and `says`; `children(form)` draws on top, `under(form)` beneath the words. `own: true` on a say means your part draws it (`Typed`, `Wheel`), it is only measured.
- Split: draw `Pair a b` for these frames instead of `Control`. Start `b` inside `a`: no jump.
- `keysOf(edits)` and `clicksOf(stops)` give the frames of typing and of a wheel, for `sounds`.
- Typefaces in the kit: `onest` (film A), `figtree` (suggested for B), `schibsted` (suggested for C). Another one: `tools/type_outlines.py`, then `addFace` in `kits/one-control/film.ts`.

Changed since the plan: `Says` is drawn by `Control`; `Wheel` takes `items stops start row open style pick`; `Typed` takes `edits`; new `Part`. Report faults in `reels/<id>/ENGINE-ISSUES.md` on your branch.
