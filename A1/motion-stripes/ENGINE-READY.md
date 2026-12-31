# Kit ready, motion-stripes

Names as in `ENGINE-PLAN.md`, now real. Read `studio/src/v4/starter-stripes/film.ts` (18 s, every part once) and the types at the top of `studio/src/v4/kits/stripes/film.ts`.

```bash
cd A1/motion-stripes && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from stripes --id 273-hinglish-stripes --comp StripesBelt
cd studio
bun ../tools/stripe_check.ts src/v4/reel273/film.ts          # writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel273/entry.ts StripesBelt /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/273-hinglish-stripes/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/273-hinglish-stripes/film.json --out out/v4/273_mix.wav --voice studio/public/vo/273-hinglish-stripes/vo.wav
tools/flow_render.sh src/v4/reel273/entry.ts StripesBelt <frames> 273 stripes-v2-hinglish draft   # without draft: final, both copies
```

Changed or added since the plan:
- Several acts: the act changes through `blinds` (slats, or `cut: true` for a hard change where both pictures fit together). A say belongs to the act of its band; a frame say to the act on screen at `in`, or name it: `act: "two"`, `"*"` for all.
- `spans` need `under: "<colour>"` on the band. In rows `from` and `to` run from the left.
- Rows: with `on` the `y` counts from the band's top edge (`side: "mid"`: from its middle), `x` from the frame's left. `fill` in a row fits the letters to the height of the band.
- `on: "<run id>"` with `ride: <px>` moves a word along a run, round its corners, letter by letter.
- `how` default: `rise` on the frame, `edge` (nothing but the edges uncover it) with `on` or `fill`. More: `drop cut wipe stems`. `leave` the same without `stems`.
- `inks: { l: "sun" }` gives single letters another ink.
- Curves also `brake` (runs, then stops softly) and `start`.
- Sounds: `slat slide stop run gong` and the old ones.
- Faces: 272 uses `archivo`, starter `encode`. `anybody` is yours.
- Lead's film: chocolate, sky blue, lemon, milk; the letters of the end grow out of the lines. Stay away from both.

## News
- Your parts (`shape`, `near`, `w` and `wdth` in keys, letters spaced in bends) are merged into `claude/stripes`. Merge that branch back when it suits you; nothing was renamed.
- New since your last merge: `bundle({ gap, swing })`, slats without seams, frame words drawn once for each ink, `pad` at most 16 percent of the band, `act: "*"` only in acts that have the band.
- 272 is finished: shutter that pushes words down, lines that swing round a corner into a light panel, stems of the name. Keep away from these.
