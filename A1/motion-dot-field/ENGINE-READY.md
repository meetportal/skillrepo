# Engine ready, motion-dot-field

The kit renders, the starter shows every part, the check reads the words. Names in `ENGINE-PLAN.md` hold, except: `reads` is `{ word, p: Lettering, from, to, ink }`, `looks` replaces `grounds`, `star` is a list, drop shapes are `disc box pill polygon union minus wordShape`.

```bash
cd A1/motion-dot-field
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)
(cd studio && SCALE=1 node stills.mjs src/v4/kits/dot-field/gallery.ts DotFieldGallery /tmp/g 0)     # every layout on one sheet
.venv/bin/python tools/new_reel.py --from dot-field --id 255-hinglish-dot-field --comp <Comp>
cd studio
bun ../tools/dot_check.ts src/v4/reel255/film.ts          # reads the words like a phone does; writes reels/<id>/film.json
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel255/entry.ts <Comp> /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4]
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/255_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel255/entry.ts <Comp> <frames> 255 <file name> draft       # 420 frames in 20 s
.venv/bin/python tools/shimmer.py out/v4/255_draft.mp4 && .venv/bin/python tools/flashes.py out/v4/255_draft.mp4
```

Learned while building:
- Read `studio/src/v4/starter-dot-field/film.ts` first: still grid, ripples, word by flock, word in the grid, flood into a new ground, ball, word, followed dot.
- A word in a still grid needs an x height of 9 gaps and strokes of 2 gaps: at gap 32 that is four or five letters across the frame. Longer words: let the flock make them (`word`, gap 11 to 15).
- Flood: all dots swell to `closed(gap) + 1`; then on one frame `looks` changes and a turn with `len: 0` puts the dots at 0.1 on the new ground. Both on the same frame, or there is a flash.
- A followed dot is taken out of the mass. Give it back with `{ at, home: true }`, or it leaves a hole.
- Keep a clear box for the smooth type: `keep(field, minus(all, box(..)))`.
- Typeface for 255: Overpass is already there (`face: "overpass"`).

Added since (names above unchanged): `SKILL.md` is there, read it. `band()` a leader with a band of dots that follows its path; turn option `under: true` (dots sink and come up elsewhere: from a word to a flood); star option `twin: true` (no hole in a dense field); letters now have a dot on every corner and an even filling; `counterOf`, `letterDot`; `intact` in `reads`.
Taken by 254 as finished: one leader alone, then seven bands that travel, close ranks and become the name. Keep 255's blocks standing or stepping, not flowing.

Changed after the first blind test, look at these when you merge: `says.in` as one number now brings the whole line at once (a list still brings word by word); a say with `out: film.frames` stands to the last frame; a star key with `len: 0` holds from its own frame; `hand(f, from, to)` refuses `to < from`; in every turn a dot whose place is wanted again stays where it is; `word(.., { strokes: 3 })`; `release()` lets single dots go at a beat; the draft gets the mix as `<NN>_draft_sound.mp4`.
