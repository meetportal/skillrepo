# The kit is usable

```bash
cd A1/motion-plain-list
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
(cd studio && SCALE=0.9 node stills.mjs src/v4/kits/plain-list/gallery.ts PlainListGallery /tmp/g 46,90)   # every event at work, and after
.venv/bin/python tools/new_reel.py --from plain-list --id 305-hinglish-plain-list --comp PlainList305
cd studio
bun ../tools/list_check.ts src/v4/reel305/film.ts      # plays the list, prints what can be read when, writes reels/<id>/film.json
SCALE=0.25 node stills.mjs src/v4/reel305/entry.ts PlainList305 /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_sound.py reels/305-hinglish-plain-list/film.json --out out/v4/305_mix.wav --voice studio/public/vo/305-hinglish-plain-list/vo.wav
tools/flow_render.sh src/v4/reel305/entry.ts PlainList305 <frames> 305 plain-list-v2-hinglish draft
```
Every event brings its own sound (`snd: false` silences it, `snd: { s: "tap", note: "D4", db: -24 }` replaces it); ticks climb `film.scale`.
Faces: `hanken` 400 to 900, `instrument` 400 to 700 (film 304), `madefor` 400 to 800 (take this one, or make another with tools/type_outlines.py and addFace).
Film 304 uses: a row that goes from first to last place, all ticks in one frame, the goal row of the first frame ticked at the end, a flood from that ring, a header renamed to the brand. Names of events and props stay as they are; more will be added.
