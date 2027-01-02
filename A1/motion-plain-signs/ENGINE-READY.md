# Ready to use
```bash
cd A1/motion-plain-signs
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from plain-signs --id 315-hinglish-plain-signs --comp PlainSigns315
cd studio
SCALE=0.8 node stills.mjs src/v4/kits/plain-signs/gallery.ts PlainSignsGallery /tmp/g 0,1,2,10,11      # all signs (0 to 2), changes in steps (10, 11)
bun ../tools/signs_check.ts src/v4/reel315/film.ts        # names, reading time, overlaps; adds small sounds; writes reels/<id>/film.json
bun ../tools/signs_check.ts --signs train case            # weight and gaps of signs
SCALE=0.5 node stills.mjs src/v4/reel315/entry.ts PlainSigns315 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/315_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel315/entry.ts PlainSigns315 <frames> 315 plain-signs-v2-hinglish draft    # without draft: final and both copies
```
Read `studio/src/v4/starter-plain-signs/film.ts` (18 s, uses every part once), then the types in `kits/plain-signs/film.ts`.
New signs: `addSign("name", { a: block(x0, y0, x1, y1), b: wedge(x, y, "up"), c: bar([[x, y], ...]) })` in your film, or better as an entry in `signs.ts`, listed in `ENGINE-ISSUES.md`. Station signs are there: train, platform, track, case, ticket, signal, signal:go, speaker, bench, clock.
Traps: `view` zooms the world, not the ground. `inside` needs its block to be there in every state of the outer sign. Blocks with `ink: "ground"` are cuts. Film 314 uses the faces atkinson, the signs folder, letter and arrow.
