# Engine ready
```bash
cd A1/motion-type-rings
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from type-rings --id 281-hinglish-type-rings --comp <Comp>
cd studio
bun ../tools/ring_check.ts src/v4/reel281/film.ts        # what can be read, when; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel281/entry.ts <Comp> /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/281_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel281/entry.ts <Comp> <frames> 281 type-rings-v2-hinglish draft   # without "draft": final and Drive copy
```
A draft of 560 frames takes 20 s. All names of ENGINE-PLAN.md exist and stay. New since the plan:
- `flat: true` (round): the word at the reading place lies down on a straight line. `align: "out"` (spoke): short words end next to the ring outside them. `reads: false`: texture, not checked.
- helpers for `turns`: `...steps(ring, words, at, every, len)`, `...spin(ring, { at, speed, up, hold, brake, to })`, `...lineUp({ ringA: "word", ringB: "word" }, at, { len, lag, against })`; `fitRing`, `fitSize`, `placeOf`.
- `how` and `leave` of a level word: `cut`, `rise`, `fade`.
- sounds: `notch`, `lock`, `wheel` (len, rate, end), `whirr` (len) beside tap tick thud pluck glass pop air.
- bands that unroll with `open` need `from: -180`.
Missing something? Write it into the kit in general form and name it in `reels/<id>/ENGINE-ISSUES.md`.
