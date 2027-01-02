# Engine ready

```bash
cd A1/motion-lit-edge
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli skia-pathops
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/static_font.py <variable.ttf> studio/public/fonts/<Name>.ttf wght=500      # the kit needs static .ttf; put the licence beside it
.venv/bin/python tools/new_reel.py --from lit-edge --id 327-hinglish-lit-edge --comp LitEdge327
cd studio
bun ../tools/edge_check.ts src/v4/reel327/film.ts
SCALE=0.5 node stills.mjs src/v4/reel327/entry.ts LitEdge327 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/327-hinglish-lit-edge/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/327-hinglish-lit-edge/film.json --out out/v4/327_mix.wav --voice studio/public/vo/327-hinglish-lit-edge/vo.wav
tools/flow_render.sh src/v4/reel327/entry.ts LitEdge327 <frames> 327 lit-edge-v2-hinglish draft     # 540 frames: 36 s
.venv/bin/python tools/black_check.py out/v4/327_draft.mp4 '#070608'
```
Read `starter-lit-edge/film.ts` first: each part once. Keys are commented in `kits/lit-edge/film.ts`. New parts go into the kit in general form; tell me in `ENGINE-ISSUES.md`. Names stay as they are.
