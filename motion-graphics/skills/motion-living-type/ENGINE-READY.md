# Kit is usable

```bash
cd motion-graphics
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=/opt/pw-browsers/chromium-*/chrome-linux64/chrome     # write the real path
python3 tools/new_reel.py --from living-type --id <NN>-english-<slug> --comp <Name>       # or copy studio/src/v4/starter-living-type by hand
(cd studio && JOBS=4 SCALE=0.5 node stills.mjs src/v4/starter-living-type/entry.ts StarterLivingType /tmp/s 24,88,135,165,200,250,300,315)
(cd studio && node living_probe.mjs src/v4/starter-living-type/entry.ts StarterLivingType /tmp/p.json)      # 25 s: every letter in every frame
.venv/bin/python tools/living_check.py /tmp/p.json [reels/<id>/film.json --write]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<id>_draft.mp4       # reads the texts that --write put there
tools/flow_render.sh src/v4/<reel>/entry.ts <Comp> <frames> <id> <file name> [draft]
```

Everything in ENGINE-PLAN.md exists under the names given there. Added: `both(...acts)` joins acts on one letter; `drop` arrives from above; `topple`; `PartWord` with `growIn` (instead of `Parts`, `PartLetter`); `zoomTo` for going into a letter; `Scene name` groups words in the report; `touch` and `set` on a `Word` tell the check what is meant.
Read the starter first: 90 lines, every part once. Wishes and faults: `reels/<your id>/ENGINE-ISSUES.md` on your branch, read every 20 minutes.
