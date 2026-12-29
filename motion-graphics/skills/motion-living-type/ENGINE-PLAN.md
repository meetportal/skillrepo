# motion-living-type: engine plan

Read this to design against. Names below stay; more parts may be added.

**Look.** The letters act and nothing else is on screen: no object, line, icon, cursor. Flat ground, one ink, at most one accent. One variable family per film. Scale runs from one 60 px word in an empty frame to a block packed edge to edge. Letters are **redrawn** by the axes (weight, width, slant), never scaled in one direction.

**Typefaces** (one per film, all open licence, all drawn from outlines, no browser text):
- reel 240: `science` Science Gothic, wght 100 to 900, wdth 50 to 200, slnt -10 to 0
- reel 241: `roboto` Roboto Flex, wght 100 to 1000, wdth 25 to 151, slnt -10 to 0
- reel 242: `google` Google Sans Flex, wght 1 to 1000, wdth 25 to 151, slnt -10 to 0
Another one: `tools/living_outlines.py` makes the outline file from any variable font.

**Kit** `studio/src/v4/kits/living-type/` (import everything from `"../kits/living-type"`; curves `soft glide leave hand land press track lin mix clamp` and `Stage`, `Camera` come through from gradient-flow):

| Part | What it is |
|---|---|
| `Look` | `{ face, size, wght, wdth, slnt, track, pairs }` the state of a word or a letter |
| `setRow(text, look, per?)` | exact outlines, ink edges and spacing of one line. `per(i, ch)` returns other axis values, `size`, `gap` for one letter: neighbours make room by themselves |
| `Word` | `text x y align look per act hide fill in out` draws a row. `act(i, ch)` moves a letter: `{dx, dy, rot, s, o, px, py}` (pivot at foot, `s` always uniform) |
| `stemOf(look)`, `keepStem(look, px)` | stem width in px, and the weight that keeps it when size or width changes |
| `fitRow(text, look, width, per?)` | finds the wdth (then a hair of tracking) so that the ink is exactly `width` px wide |
| `packBlock(rows, box, opts)`, `Block` | justified block: `rows: [{ text, h, open?: number[] }]`; `h` are shares of the height, `open` shares of the width per letter. Outer edges never move, stems stay even |
| `wave(i, pos, spread)` | 0 to 1 bell that travels along the letters; feed it to `per` |
| acts: `leaveRow wait duck lean fall swell hop nudge arrive` | `(f, at, ...) => act value` for one letter, each comes to rest |
| `Parts`, `PartLetter` | letters built from dot, bar, bowl with one stroke width and round ends, each part with its own arrival |
| `Morph` | one letter flows into another (`from`, `to`, both with a look, `t` 0 to 1), counters open and close cleanly |
| `inkOf(row, i, x, y)` | ink box of one letter in the frame; `dotOf` centre and radius of a full stop or i dot |
| `Ground` | flat ground, `cuts: [[frame, colour]]`; `flood` a stop or counter grows until it is the next ground |

**Film file** `reels/<id>/film.json`: as in gradient-flow (`frames rest_from grounds bed sounds`), sounds by `tools/flow_sound.py`. `texts` is not written by hand: `tools/living_probe.mjs` renders the film small and writes down every letter's ink box, size and stem in every frame; `tools/living_check.py` reads it: collisions, spacing jumps, stems, block edges, safe area, size, reading time, digits.

**Look of each film, so they stay apart**
- 240 Waiting: warm grey paper and near-black, one green for the moment it arrives. Lower case, wide and slow; the dots of "sending..." wait. Signature: the three dots.
- 241 Loud and quiet: please avoid paper grey and green; capitals packed edge to edge against one tiny word. Owns the packed block.
- 242 First day at the gym: please avoid both of the above; hairline to very heavy in one word, one family member per day. Owns the weight.
