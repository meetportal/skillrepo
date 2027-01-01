---
name: motion-focus-pull
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the focus of a camera tells the story. Words and plain forms stand at real distances in one empty space; what matters becomes crisp, everything else dissolves into true lens blur. Focus pull, rack focus, depth of field, bokeh discs, a word hidden behind another, looking through a letter, passing a word close to the lens, letters one behind the other, aperture that closes until everything is sharp, breathing lens. Use for depth of field typography, out of focus, blurred words, shallow focus, tilt between near and far, "the thing nobody saw", "look closer", hindsight, attention, priorities, with a voice or with designed sound only.
---

# motion-focus-pull (first version)

Kit: `studio/src/v4/kits/focus-pull/`. Starter: `studio/src/v4/starter-focus-pull/` (a lost key, 18 s, every part once). Check: `tools/focus_check.ts`.

## How the kit thinks
Lay each picture out **flat in screen px, as seen from a pose**, and give each thing a distance `z` in metres from that pose. When it is in focus it looks exactly as laid out. Blur, size change and parallax follow from lens and camera.

- Distances: near 0.5 to 2, middle 3 to 5, far 7 to 20. Blur radius in px = `mm² x 0.0225 / f x |1/focus - 1/z|`: at 85 mm and f 1.4 that is `116 x |1/a - 1/b|`. 2 m to 4 m is 29 px, 2 m to 9 m 45 px, 0.5 m to 3 m 193 px, 4 m to 9 m only 16 px (too little for big type).
- A thing `z` metres away whose stroke is thinner than half the blur radius has dissolved.
- Pose: `x`, `y` in px that a thing 4 m away shifts (nearer shifts more), `z` metres forward. Pushes go towards x 540, y 820.
- `text`: `x, y` base line, `size` px (em) or `wide` px from ink to ink, `align`, `track`, `lead`, `\n` for lines. `form`: `disc(r)`, `ring(r, w)`, `box(w, h, r)`, `bar(w, h)`, `rule(w, h)`, `path(d, [l, t, r, b])`, scaled with `s`.
- `z: [2, 9]` on a text: its letters stand one behind the other.
- `in`, `out` with `gather: 14`, `scatter: 12`: out of complete blur, into complete blur.
- `move`: names only what changes; a change of `z` alone really brings the thing nearer and makes it larger.
- Curves: `pull hunt glide hand soft fall even cut`.

## Commands
```bash
cd A1/motion-focus-pull
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless        # for face.py also: fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from focus-pull --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/focus_check.ts src/v4/reel<NN>/film.ts
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>
.venv/bin/python tools/face.py <font.woff2> --name <name> --wght 600 --license <OFL.txt>
```
