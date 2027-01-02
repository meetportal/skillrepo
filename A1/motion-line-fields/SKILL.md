---
name: motion-line-fields
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which two fields of bold even lines lie over each other and a picture exists only where they meet: slide one by a hair and a word, a wave or a door appears. Use for moire, line pattern, interference, engraving lines, lines that swell or bend round something unseen, hidden word in stripes, tuning, patience, precision, signal and noise, in step and out of step, with a voice or with sound only.
---

# motion-line-fields

(First version, grows while the example films are made. Starter: `studio/src/v4/starter-line-fields/`, every part once. All fields with their types stand at the top of `studio/src/v4/kits/line-fields/film.ts`.)

## Commands
```bash
cd A1/motion-line-fields
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own
.venv/bin/python tools/new_reel.py --from line-fields --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/line_check.ts src/v4/reel<NN>/film.ts
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>
.venv/bin/python tools/calm_check.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
```

## What to know
- The strongest picture: a field, and a second one in another ink exactly under it (`like`). Nobody sees it. In its `relief` a word goes `by` 0 to 0.5: the word grows out of the lines by hairs.
- Two fields in one ink with pitches 6 to 10 percent apart make broad bands; bring the pitches together and the bands get wider until the field is still.
- Letters in the lines: size 380 and more, pitch 28 to 36, heavy weight, lower case or capitals with level lines.
- Solid words never stand on lines: end the `box` of the field before them, use `outside: { rect: [w, h], x, y }`, or `bend: round`.
