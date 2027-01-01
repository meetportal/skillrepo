# The kit is ready (echo type)

```bash
cd A1/motion-echo-type
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from echo-type --id 283-hinglish-echo-type --comp EchoType283
cd studio
bun ../tools/echo_check.ts src/v4/reel283/film.ts
SCALE=0.4 node stills.mjs src/v4/reel283/entry.ts EchoType283 /tmp/s 0,30,60,90
SCALE=0.6 node stills.mjs src/v4/kits/echo-type/gallery.ts EchoTypeGallery /tmp/g 30,45,60
cd ..
.venv/bin/python tools/flow_sound.py reels/283-hinglish-echo-type/film.json --out out/v4/283_mix.wav --voice studio/public/vo/283-hinglish-echo-type/vo.wav
tools/flow_render.sh src/v4/reel283/entry.ts EchoType283 <frames> 283 echo-type-v2-hinglish draft   # without draft: final, two copies
.venv/bin/python tools/flow_check.py reels/283-hinglish-echo-type/film.json out/v4/283_draft.mp4
```

Props: `SKILL.md`, types in `kits/echo-type/film.ts`. Names will not change. Film B: face `tight`, lower case (pip), `step` about 1.45. What is missing: write it in general form into the kit and name it in `reels/283-hinglish-echo-type/ENGINE-ISSUES.md`.
Taken by film 282: crowd pressed flat against one gate, BOARDING to DELAYED, "RE: RE: RE:" as the good echo.
