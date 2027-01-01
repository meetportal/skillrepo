# The kit runs

```bash
cd A1/motion-letter-tiles
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools uharfbuzz brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
.venv/bin/python tools/word_pairs.py --lang hinglish OK ERROR            # also --set, --phrase, --chain, --moves; tools/hinglish.txt takes more words
.venv/bin/python tools/new_reel.py --from letter-tiles --id 287-hinglish-letter-tiles --comp LetterTiles287
cd studio
bun ../tools/tiles_check.ts src/v4/reel287/film.ts                        # what stands when, collisions, size; writes reels/<id>/film.json with a sound for every contact
SCALE=0.5 node stills.mjs src/v4/reel287/entry.ts LetterTiles287 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/287_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel287/entry.ts LetterTiles287 <frames> 287 letter-tiles-v2-hinglish draft     # 20 s; without draft: final, two copies
```
The film file is as in ENGINE-PLAN.md, with these changes: `rest` takes "stay" "left" "right" "above" "below"; events need no order; `lie`, `out`, `move`, `turn` take a word, a tile or a list; `reads: [...]` lists what must stand, in order; `key: [...]` are the notes of the contacts; `line.how` is "set", "rise" or "cut"; `move` also takes `path: [[c, r], ...]`. Copy from `studio/src/v4/starter-letter-tiles/film.ts`, it uses every event.
Faces: `hanken` (film 286), `gothic`, `funnel` (starter), `parkin`; a new one in one call of `tools/type_outlines.py` and one line in `faces.ts`. Film 287: take `gothic` or `parkin`.
A tile stands still, moves on the ground (`slide` `round` `under`) or is lifted over others (`hop`); "auto" finds the cheapest clean way for all tiles of a word together.
Names stay as they are; I go on improving. Write what is missing into `reels/287-hinglish-letter-tiles/ENGINE-ISSUES.md`.
