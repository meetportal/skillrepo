# Ready to use

Everything in ENGINE-PLAN.md works under the names given there. Look at `studio/src/v4/starter-water-line/film.ts` and `studio/src/v4/kits/water-line/gallery/film.ts` (pipes, tilting, bulk, sink, marks, small vessels); every prop with a comment is in `studio/src/v4/kits/water-line/film.ts`.

```bash
cd A1/motion-water-line
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/new_reel.py --from water-line --id 319-hinglish-water-line --comp WaterLineRozThoda
cd studio
bun ../tools/tide.ts src/v4/reel319/film.ts        # levels, overflows, landings, when each word can be read, faults; writes reels/<id>/film.json with the sounds of the water
SCALE=0.5 node stills.mjs src/v4/reel319/entry.ts WaterLineRozThoda /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/319-hinglish-water-line/film.json
.venv/bin/python tools/flow_sound.py reels/319-hinglish-water-line/film.json --out out/v4/319_mix.wav --voice studio/public/vo/319-hinglish-water-line/vo.wav
tools/flow_render.sh src/v4/reel319/entry.ts WaterLineRozThoda <frames> 319 water-line-v2-hinglish draft      # leave out draft for the final and both copies
```
Good to know
- `y` of a word is the base line of its LAST line. A floating word stands on its own `y` as on a floor until the liquid lifts it.
- A word with `water: "id"` gets wet only there; without it, in every vessel.
- `color: "ground"` cannot be seen until it is wet. `wet: "water"` cannot be seen under the surface.
- `{ at, level, len }` moves a level without a stream; while it runs, what flows in from elsewhere does not count.
- `bulk` of a word raises the level when it goes in and can send a full vessel over its rim.
- Missing something? Write it into the kit in general form and name it in `ENGINE-ISSUES.md`; I read that file every 20 minutes.
