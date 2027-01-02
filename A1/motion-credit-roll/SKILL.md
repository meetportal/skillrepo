---
name: motion-credit-roll
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion that is told as the closing credits of a film. One narrow column of fine type rolls up at an even speed; roles, names, groups, thanks and small print tell the story, and the comedy sits in the text and in the one break of the speed. Use for end credits, credit roll, cast list, "in order of appearance", rolling titles, open letter that moves up, scene after the credits, with a voice or with sound only.
---

# motion-credit-roll (first version, grows)

Kit `studio/src/v4/kits/credit-roll/`, starter `studio/src/v4/starter-credit-roll/` (The Loaf, 20 s). Every path starts in this folder.

## Commands
```bash
cd A1/motion-credit-roll
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own
.venv/bin/python tools/new_reel.py --from credit-roll --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/credit_check.ts src/v4/reel<NN>/film.ts          # names, values, when each line can be read, reader's pace; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/sheet.py /tmp/s /tmp/s.jpg
.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>     # only with a voice
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<NN>_draft.mp4
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
```

## film.ts
See the starter. `rolls: [{ id, y, lines, keys }]`. `y` is the base line of the first line at frame 0; `gap` is the clear space above a line (base line to the top of the capitals); `to: "id", y` brings the base line of that line to y.
- **keys**: `{ at, v, len }` px a frame, upwards; whole numbers; `len: 0` a dead stop, `give: 14` with a small recoil. `{ at, to, y, v, len }` travels to a line without a jolt; without `len` it takes the natural time. `{ at, to, y, len, even: true }` one even speed that has the line there on the frame, and rolls on with it.
- **lines**: `text` (with `\n`; `fit: 620` px wide), `role` + `name`, `names`, `cast`, `crowd`, `rule`, `space`, `ground`, `empty`. `set: "hinge", hinge: 440`.
- **acts** in `do`: stay gate strike late drop fill leave aside swap nod grow show hide tint; values in `ENGINE-PLAN.md`. `gate` alone is enough, it includes `stay`; after `until` it is thrown up by what was pressed against it, or opens by itself when the roll goes back.
- Faces: `caslon` (Libre Caslon Condensed, roman and italic), `anek` (Anek Latin, sans, roman), `ibarra` (Ibarra Real Nova). Weights 400 to 700, anek 300 to 800. Another one: `tools/type_cuts.py`.
- `ticks: [{ roll, y, s, notes, db, from, to }]` a small sound each time a line passes the height y.
