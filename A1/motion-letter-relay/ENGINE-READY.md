# The kit is usable
```bash
cd A1/motion-letter-relay && (cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)     # in every new shell
.venv/bin/python tools/new_reel.py --from letter-relay --id 313-hinglish-letter-relay --comp LetterRelayTwo
cd studio
bun ../tools/relay_check.ts src/v4/reel313/film.ts
SCALE=0.5 node stills.mjs src/v4/reel313/entry.ts LetterRelayTwo /tmp/s 0,30,60
SCALE=0.75 node stills.mjs src/v4/kits/letter-relay/gallery.ts RelayGallery /tmp/g 0,1,2,3,4,5      # the three faces, words, what turns into what
cd .. && .venv/bin/python tools/flow_check.py reels/313-hinglish-letter-relay/film.json
tools/flow_render.sh src/v4/reel313/entry.ts LetterRelayTwo <frames> 313 letter-relay-v2-hinglish draft
```
All names as in `ENGINE-PLAN.md`; everything is used once in `studio/src/v4/starter-letter-relay/film.ts`. `strokes` come in order with `enter: { how, each, order }`. `arrivals(relayForm)` gives the frames for sounds. `fit(text, 900, film.look)` the size for a width; round face: five letters at 250, use `tall` for larger words.
Lead film: face `round`. Film B: `tall` or `square`.
