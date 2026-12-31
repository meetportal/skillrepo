# Kit ready

```bash
cd A1/motion-ribbed-glass && (cd studio && bun install) && python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/ribbed-glass/gallery.tsx RibbedGlassGallery /tmp/g 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17)   # every part once; the list is in the file
.venv/bin/python tools/new_reel.py --from ribbed-glass --id 271-hinglish-ribbed-glass --comp RibbedGlass271
cd studio && bun ../tools/glass_check.ts src/v4/reel271/film.ts        # when each word is broken and whole, contrast, faults; writes reels/<id>/film.json;  --at 120 prints one frame
SCALE=0.5 node stills.mjs src/v4/reel271/entry.ts RibbedGlass271 /tmp/s 0,30,60 && cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/271_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel271/entry.ts RibbedGlass271 <frames> 271 <file name> draft      # half size, about 1 minute; without draft the final
.venv/bin/python tools/shimmer.py out/v4/271_draft.mp4                   # flicker at 270 px
```
The film format is as in `ENGINE-PLAN.md`; all types with comments are at the top of `studio/src/v4/kits/ribbed-glass/film.ts`. Changes against the plan:
- `how`/`go`: `condense` (default, out of the glass), `cut`, `fade`. `slip` stands on words and forms: `slip: [{ at, from, to, step, len, order }]`.
- **Use `still: true` on a pane that travels over words**: ribs stay on the screen, only the edge moves. Without it a fast pane flickers (measured 10 percent of the pixels, with it none).
- profiles: `flute` (default, slices repeat), `reed` (round ribs, slices turn about), `split`.
- `facet: [{ at: 0, a: -1, b: 1 }, { at: 90, a: 1, len: 26 }]` on the old word and `[{ at: 0, a: -1, b: -1 }, { at: 90, b: 1, len: 26 }]` on the new one changes one word into the other, rib by rib, with far 0.
- `ribsToStems(film, word, { at, color, to, from })` gives forms: ribs that become the stems of the word. The lead's film ends with it, so choose another ending.
- word on the pane: `on: "door"`, x and y count from the middle of the pane.
Faces: `familjen` (lead), `gabarito` (free for 271), `bodoni` (starter). Issues: `reels/271-hinglish-ribbed-glass/ENGINE-ISSUES.md` on your branch.
