# The kit is ready

Names in ENGINE-PLAN.md are as built. From the skill folder:

```bash
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/font_outline.py studio/public/fonts/<file>.woff2 --name <name> --wght 800     # your typeface; then font: "<name>", or setFont("<name>") at the top of film.ts
.venv/bin/python tools/new_reel.py --from flip-book --id 321-hinglish-flip-book --comp FlipBookHinglish
cd studio
bun ../tools/book_check.ts src/v4/reel321/film.ts                 # names, values, what lies open when, how large; writes reels/<id>/film.json with the sounds of the paper
SCALE=0.35 node stills.mjs src/v4/reel321/entry.ts FlipBookHinglish /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/321_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel321/entry.ts FlipBookHinglish <frames> 321 flip-book-v2-hinglish [draft]
```
Starter: `studio/src/v4/starter-flip-book/film.ts` (bound left, every kind of turn). Film 320 is bound at the top and set in Corben: take the left binding and another face.

- `text` size is px as in CSS, y the base line; page px, not screen px: at `shot({ book }, "spread")` with w 480 one page px is one screen px. `fit("Word", 440)` gives the size for a width.
- The front of leaf n+1 and the back of leaf n lie open together.
- `play` on a leaf (run sets 1.6) shifts its print a little, so a drawing that stands still still breathes in a flick.
- Flick: a new drawing every 1.6 to 3 frames.
- `grounds: [{ at, ink, len }]` changes the ground; a page with `fill("second")` and a camera key with zoom 3 makes the page the ground.
- Missing a part? Write it into the kit folder in general form and name it in `reels/<id>/ENGINE-ISSUES.md`.
