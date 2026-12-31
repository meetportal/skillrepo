# The kit is ready

```bash
cd A1/motion-plain-chart
(cd studio && bun install); python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)
# every part once, with a block to copy in gallery-sheet.tsx
(cd studio && SCALE=0.9 node stills.mjs src/v4/kits/plain-chart/gallery.ts PlainChartGallery /tmp/g 30,64,86,150)
.venv/bin/python tools/new_reel.py --from plain-chart --id 267-hinglish-plain-chart --comp PlainChartB
cd studio
bun ../tools/chart_check.ts src/v4/reel267/film.ts          # honest scale, words, contrast, overlaps, sounds; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel267/entry.ts PlainChartB /tmp/s 0,30,60
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/267_mix.wav --voice studio/public/vo/<id>/vo.wav
tools/flow_render.sh src/v4/reel267/entry.ts PlainChartB <frames> 267 plain-chart-v2-hinglish draft
```
- `film.ts` in `starter-plain-chart` is the shortest full example. All types stand at the top of `kits/plain-chart/film.ts`.
- `x`, `v`, `w`, `base` of bars and `data`, `draw.to`, `recent` of lines are data units; `size`, `width`, `reach`, `plot`, `box` are pixels; all times are frames.
- New against the plan: `erase` takes a line back from its start; `says.flip: { by, color }` changes the colour of a word where an area or bar passes under it; `says.words: [frames]` sets word after word with the voice; `says.go` moves a text; `look.source` allows real figures; a bar with `over: true` lies above the lines.
- Order of painting: spans, areas, ranges, bars, axis, dots, lines, bars with `over`, dots with `over`, marks, notes, says, counters.
- Clear the stage before a bar becomes the ground: `out` on axis and lines, `over: true` on that bar.
- Film 266 takes: pale lilac, bottle green, tangerine; Newsreader; a long fall with the view following; one bar cut in pieces.
