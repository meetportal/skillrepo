# The kit works

Merge this branch. From `A1/motion-two-inks`:

```bash
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
bun tools/ink_pair.ts --list                                     # tested pairs; or stock, a, b, third
.venv/bin/python tools/new_reel.py --from two-inks --id 269-hinglish-two-inks --comp TwoInksB
cd studio
FORMAT=png SCALE=1 node stills.mjs src/v4/kits/two-inks/gallery.ts InkGallery /tmp/g 20      # every part on one sheet
bun ../tools/ink_check.ts src/v4/reel269/film.ts                 # writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel269/entry.ts TwoInksB /tmp/s 0,60,120
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/269_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel269/entry.ts TwoInksB <frames> 269 two-inks-v2-hinglish draft      # leave draft out for the final
```

Everything is data in `film.ts`; types with comments in `studio/src/v4/kits/two-inks/film.ts`; copyable items in `gallery-film.tsx`; a whole film in `starter-two-inks/film.ts`. Print sounds: `press slide peel pin`. Faces in the kit: `gabarito` (film 268), `epilogue` (free for B), `bitter` (starter); another one with `tools/type_outlines.py` and `addFace`. Film 268 takes raspberry and fern on cream, discs, and `split: "letters"`.
