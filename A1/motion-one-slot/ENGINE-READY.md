# The kit is ready

```bash
cd A1/motion-one-slot
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from one-slot --id 309-hinglish-one-slot --comp ThekHai
cd studio
bun ../tools/slot_check.ts src/v4/reel309/film.ts          # names, values, safe area, reading time; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel309/entry.ts ThekHai /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/309-hinglish-one-slot/film.json
.venv/bin/python tools/flow_sound.py reels/309-hinglish-one-slot/film.json --out out/v4/309_mix.wav --voice studio/public/vo/309-hinglish-one-slot/vo.wav
tools/flow_render.sh src/v4/reel309/entry.ts ThekHai <frames> 309 one-slot-v2-hinglish draft
```
Starter with every part: `studio/src/v4/starter-one-slot/film.ts`. The film file is as in `ENGINE-PLAN.md`; new since then:
- all words of a sentence may be slots, so that at the end the "fixed" words change and the slot stays
- `plate: "#..."` on a sentence: the slot is a coloured field with the word in it; `slot` is then the colour of the word
- `how: "empty", gap: 300` keeps the gap open, `line: true` draws the blank
- in an empty slot on a line of its own the full stop goes up to the end of the line above
- `share` does not exist: make the fixed words slots
Faces: dmsans (film A, please do not use), radio, reddit (starter), fraunces, gantari.
Write what is missing or odd into `reels/309-hinglish-one-slot/ENGINE-ISSUES.md` on your branch; I read it every 20 minutes.
