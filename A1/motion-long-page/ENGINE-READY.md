# The kit works. Exact commands

```bash
cd A1/motion-long-page
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from long-page --id 275-hinglish-long-page --comp <Comp>
cd studio
bun ../tools/page_check.ts src/v4/reel275/film.ts --lines        # setting, stops, what can be read when; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel275/entry.ts <Comp> /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/275_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel275/entry.ts <Comp> <frames> 275 <file name> draft      # and without draft: final, both copies
```

`film.ts` of the starter (`studio/src/v4/starter-long-page/film.ts`) uses every block and most acts once. All names are those of `ENGINE-PLAN.md`; the types in `studio/src/v4/kits/long-page/page.ts` (blocks) and `film.ts` (shots, acts) carry a comment for each prop. Not built as planned: inline script digits do not exist, `entry` has no `cls` inside the line but under it. Extra: `head` with `fit: "each"` (every line fills the measure), `quote.rules: false`, `para.columns`, shot edges `left right top base`, `crop: true` for pictures that cut words on purpose.

Errors name the block and list what exists. Names stay; I add, I do not rename. Write what is missing into `reels/275-hinglish-long-page/ENGINE-ISSUES.md` on your branch, I read it every 20 minutes.
