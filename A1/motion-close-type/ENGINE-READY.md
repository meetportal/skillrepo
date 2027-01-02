# Kit is usable

```bash
cd A1/motion-close-type && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from close-type --id 311-hinglish-close-type --comp CloseType311
cd studio
bun ../tools/close_check.ts src/v4/reel311/film.ts                              # half a second; also writes reels/<id>/film.json
bun ../tools/close_check.ts src/v4/reel311/film.ts --places bread:B             # every place of a letter, with its size
SCALE=0.25 node stills.mjs src/v4/reel311/entry.ts CloseType311 /tmp/s 0,30,60
cd .. && .venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/311_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel311/entry.ts CloseType311 <frames> 311 <file name> [draft]
```
All of the plan is there, with these additions: `come: { at, len, x, y, s }` a word arrives from beside its place (`move` leaves it; shots always mean the place); `ride: { lane, at, len, from, to }` a word goes along a lane; lanes also as `through: ["town:n/stem", "town:n/0.5,0.5", ...]`; shot `high` instead of `px`; two things in `see: [a, b]`. There is no place `end`.
**Streets (film B)**: `lanes: { street: { of: "town:n", from: [u,v], to: [u,v], mid: true } }` is the middle of a stroke, with its width; `camera how: "follow", along: "street", lean: 1, hold: 700` keeps the street 700 px wide and turns with it; `queues` are full stops (or any text, `form: "car"`) that run into a jam at `stop` (share of the lane) and go on at `go`, one after another (`delay`).
Faces: `serif` (film A), `wide` (heavy, low contrast: broad streets), `round`, `slab`, `plain`. Another: `tools/make_face.py`.
**Scale**: dives of 8 to 30 times in 30 to 36 frames are good; under 1.34 a frame always (the check says so).
Trouble: write it into `reels/311-hinglish-close-type/ENGINE-ISSUES.md` on your branch.
