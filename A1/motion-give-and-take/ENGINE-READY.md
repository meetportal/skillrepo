# Kit is usable

```bash
cd A1/motion-give-and-take
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools uharfbuzz brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/give-and-take/gallery.ts GiveAndTakeGallery /tmp/g 24,50)      # every part; copy from kits/give-and-take/gallery-film.tsx
.venv/bin/python tools/new_reel.py --from give-and-take --id 329-hinglish-give-and-take --comp GiveAndTakeHinglish
cd studio
bun ../tools/row_check.ts src/v4/reel329/film.ts           # names, sum, contact, when each word can be read; writes reels/<id>/film.json
SCALE=0.4 node stills.mjs src/v4/reel329/entry.ts GiveAndTakeHinglish /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/329-hinglish-give-and-take/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/329-hinglish-give-and-take/film.json --out out/v4/329_mix.wav --voice studio/public/vo/329-hinglish-give-and-take/vo.wav
tools/flow_render.sh src/v4/reel329/entry.ts GiveAndTakeHinglish <frames> 329 give-and-take-v2-hinglish draft      # without `draft`: both copies in out/v4/final
```

All types with comments: `row.ts` (circles, keys) and `film.ts` (words, letters, texts, flood, view, sing). Typefaces there: `gantari` (starter), `radio` (gallery), `urbanist` (taken by film 328). Film 329: take `radio`, or bring another with `tools/type_outlines.py` and `addFace`.

What is good to know:
- `length` 1080 and `x` 540: the frame itself is the fixed sum. Words stay inside x 70 to 1010 by themselves from about 0.9 of the width.
- `off` minus is up in a level row. A circle comes INTO the row the same way: `off: -600` in `circles`, then a key `off: { big: 0 }`; the others are pushed aside by its round side, in contact, and shrink.
- `curve: "try"` pushes, holds a third of its len, and goes back: one that does not fit, or one that will not give.
- `tone: "ground"`: an empty place that pushes.
- Sounds: `of: "row.a"` takes the note from the size of the circle; `sing` is a tone that follows it.
