# The kit is ready

Merge `origin/claude/dot-and-line`. Names in `ENGINE-PLAN.md` hold. Additions: `letterOf` (a dot of the film becomes the point of an i, or the full stop), `toWorld`, `row`, `steps`, `dent`, `place`, `reverse`, `sounds` accept `hits` of `drop` and `hop`.

```bash
cd motion-graphics
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome)
.venv/bin/python tools/new_reel.py --from dot-and-line --id 244-english-dot-and-line --comp DotAndLineB      # copies the starter; script.json and beats.json it makes are placeholders
# the loop: score, test, look
bun tools/dot_film.ts studio/src/v4/reel244/score.ts reels/244-english-dot-and-line/film.json
(cd studio && JOBS=4 SCALE=0.3 node stills.mjs src/v4/reel244/entry.ts DotAndLineB /tmp/s 0,20,40)
montage /tmp/s/*.jpg -tile 12x -geometry 160x+4+4 -background '#888' /tmp/sheet.png
.venv/bin/python tools/flow_check.py reels/244-english-dot-and-line/film.json
.venv/bin/python tools/flow_sound.py reels/244-english-dot-and-line/film.json --out out/v4/244-english-dot-and-line_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel244/entry.ts DotAndLineB <frames> 244-english-dot-and-line dot-and-line-v2-english [draft]
```

- Look at `studio/src/v4/starter-dot-and-line/score.ts` first: every part once, in one chain. Do not imitate its scenes.
- Type: B `font: "outfit"`, C `font: "onest"`, weights 300 to 800. Another face: `tools/type_outlines.py`, then `addFace`.
- A dot whose key says `on: fn` stays with that function. `len: 0` is a hand-over at one place: only when both sides agree.
- Dots are in world coordinates, sentences on the frame (`world: true` to carry them along). `toWorld(view, tip)` when a dot lands on a letter and the camera is not at home.
- New since the first push, nothing renamed: `knock` (a local dent that swings out), `cues(words)` (word frames from the voice), `spell` (letters appear outwards from one), `inkOf`, on a `half` flood `rim`, `hug` and `thick` (a line of the film grows into a wall, band or horizon), `lockup({align: "l", offerAt, addressAt, letters})`. A dot that goes from `ring: 0` to `ring: 8` empties from the middle.
- Film A ends with a line that becomes the l and a full stop that jumps onto the i. Find another ending.
- What four critics said about film A, so you need not hear it again: one left edge for words and shapes; equal air on both sides of a word in a box; 40 px between a word and any shape; no picture held for five seconds without a change of scale; every turn of the story needs a visible cause; the product moment must show a yes.
- Something missing: write it into the kit in general form and tell me in `reels/<id>/ENGINE-ISSUES.md`.
