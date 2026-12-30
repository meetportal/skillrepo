# The kit works

```bash
cd A1/motion-soft-light
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
.venv/bin/python tools/new_reel.py --from soft-light --id 259-hinglish-soft-light --comp SoftLightTwo
cd studio
bun ../tools/light_check.ts src/v4/reel259/film.ts          # contrast from the real light, safe area, strobing; writes reels/<id>/film.json
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel259/entry.ts SoftLightTwo /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/259-hinglish-soft-light/film.json
.venv/bin/python tools/flow_sound.py reels/259-hinglish-soft-light/film.json --out out/v4/259_mix.wav --voice studio/public/vo/259-hinglish-soft-light/vo.wav
tools/flow_render.sh src/v4/reel259/entry.ts SoftLightTwo <frames> 259 soft-light-v2-hinglish draft    # then without draft
.venv/bin/python tools/band_check.py out/v4/final/soft-light-v2-hinglish-drive.mp4
```
Names are as in `ENGINE-PLAN.md`. Learned while building:
- Window: `dir` is both the slope of the patch and the way every shadow falls. Verticals stay vertical, like sun on a side wall. `dir` over 90 comes from the right.
- `as: "shade", by: "sun"`: the word is a shadow in the window light. It needs `ambient` below about 0.13 in the room or it is pale.
- Lamps have `in` and `out`, the frames in which they hang there, lit or not. `room` keys have `eye` (exposure, 1 to 2).
- A warm lamp on a green or blue wall goes olive. Warm or neutral walls stay clean.
- Contrast near a lamp falls because the wall is bright too: a darker wall helps more than more light.
- Lead film (258) uses: hanging lamps on cords, brick wall, night blue dark, face `jost`. Please use the window, the day and another face and wall.

Later: shadows no longer show bands (merge `render.ts`), a later key may name a value for the first time, `light_check` finds one frame jumps and the safe area.
