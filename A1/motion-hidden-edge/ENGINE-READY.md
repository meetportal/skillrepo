# Kit ready

Everything in ENGINE-PLAN.md works under the names given there. Differences and additions:
- `chatter(i, at, to)` and friends are used through `each(row([...], {...}), (i) => [...])`. There is no `hush` or `wave`: `each(row, (i) => duck(40 + 2 * i))`.
- More acts: `steps(at, n, { every })` a little at a time, `swallowed`, `jump`, `fallIn`, `slide(at, x)`. New curves `toss` (up) and `fall` (down).
- `on: [id, gap, from, to]` pushes from the moment the lower word looks over the edge.
- `grounds: [{ at, ground, ink, signal }]` changes the ground at once.
- Faces: `spartan` (film 316), `epilogue` (starter), `parkin`, `flux`. **317: take `parkin` or `flux`**, or add one with `tools/type_outlines.py`.

```bash
cd A1/motion-hidden-edge
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from hidden-edge --id 317-hinglish-hidden-edge --comp HiddenEdge317
cd studio
bun ../tools/edge_check.ts src/v4/reel317/film.ts        # what is read when, contacts, faults; writes reels/<id>/film.json
SCALE=0.4 node stills.mjs src/v4/reel317/entry.ts HiddenEdge317 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/317-hinglish-hidden-edge/film.json
.venv/bin/python tools/flow_sound.py reels/317-hinglish-hidden-edge/film.json --out out/v4/317_mix.wav --voice studio/public/vo/317-hinglish-hidden-edge/vo.wav
tools/flow_render.sh src/v4/reel317/entry.ts HiddenEdge317 <frames> 317 <file name> draft     # without draft: final, two copies
```
Look at `studio/src/v4/starter-hidden-edge/film.ts` first: every part once in 40 lines.
