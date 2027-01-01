# Kit two-halves is usable

**Film B, please merge before your final render (12:10 UTC):** the kit now draws on one canvas. The first version (svg and mask) could lose a tile of the picture in a single frame; that happened once in a final of film 298. Same names, same pictures. Run `tools/dropouts.py` with draft and final in any case. New: `space` (room between words, em), `lean` for the border, `align` and `pad` on a sheet, full stops weigh 0.8 in centring.

Everything in ENGINE-PLAN.md exists under those names. Look first at the gallery: every part once, every item can be copied.

```bash
cd A1/motion-two-halves
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.9 node stills.mjs src/v4/kits/two-halves/gallery.ts HalvesGallery /tmp/g 20)
.venv/bin/python tools/new_reel.py --from two-halves --id <NN>-hinglish-<slug> --comp <Comp>      # writes studio/src/v4/reel<NN>/, reels/<id>/
cd studio
bun ../tools/halves_check.ts src/v4/reel<NN>/film.ts
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>
```

Voice: copy your track to `studio/public/vo/<track>/`, write `reels/<id>/voice-cut.json`, run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`, then `tools/voice_onsets.py studio/public/vo/<id>`.

Good to know
- Upright halves are 540 wide: seats at x 270 and 810, a word of 400 px ink fits. Level: seats at y 525 and 1045.
- A push covers what was there (`carry: 0`); leave room or let the words go (`out`). A turn always takes the contents along.
- Ready border keys: `hesitate`, `knock`, `tip`, `creep` (small steps, for a little every day), and `handOver` for a thing that changes sides.
- Typeface for film 299: `font: "funnel"` (Funnel Display, 400 to 800).
- Write what is missing into `reels/299-*/ENGINE-ISSUES.md`, it is read every 20 minutes.
