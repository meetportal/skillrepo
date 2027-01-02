# The kit is usable

Names are as in ENGINE-PLAN.md. Every field with its comment: `studio/src/v4/kits/one-bit/types.ts` (read this). Starter with most parts: `studio/src/v4/starter-one-bit/film.ts`.

```bash
cd A1/motion-one-bit && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && FORMAT=png node stills.mjs src/v4/kits/one-bit/gallery.ts OneBitGallery /tmp/g 0,1,2,3,4,5,6,7,8)     # all bodies, all laws
.venv/bin/python tools/new_reel.py --from one-bit --id 331-hinglish-one-bit --comp OneBitHinglish
cd studio && bun ../tools/bit_check.ts src/v4/reel331/film.ts          # 5 s, no browser: names, safe area, flicker, what is read when; writes reels/<id>/film.json
SCALE=0.5 FORMAT=png node stills.mjs src/v4/reel331/entry.ts OneBitHinglish /tmp/s 0,30,60 && cd ..
.venv/bin/python tools/flow_sound.py reels/331-hinglish-one-bit/film.json --out out/v4/331_mix.wav --voice studio/public/vo/331-hinglish-one-bit/vo.wav
tools/flow_render.sh src/v4/reel331/entry.ts OneBitHinglish <frames> 331 one-bit-v2-hinglish [draft]
```
- For 331: `face: "baloo"`; `tryAndFall(slope, r, { at, up, hang, down, from, to })` gives the keys of one try, spread several for try after try; `onSlope(slope, share, r)` a place; `steps` has the same w and h as a slope, so one can stand for the other; `bounce`.
- `points: "shade"` on light grounds, `"light"` on dark ones. Small text needs calm ground: `clear: 24` cuts it free.
- Cell 8, step 3. Look at stills as PNG, never as small JPG.
- New parts: a new body is one `case` in `build()` in `engine.ts`, one line in `types.ts`, one in `KINDS` in `tools/bit_check.ts`.
