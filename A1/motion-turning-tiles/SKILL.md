---
name: motion-turning-tiles
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion on a strict grid of square tiles in which the only thing that ever happens is that tiles turn. Tubes, quarter circles, bars and triangles in flat colours; turned one way they are chaos, turned another way a path, a letter, a ring, a wave. Something runs along the way the tiles make, waits at a shut one and goes on when it opens; words lie on their side and come upright; whole words are built of tiles. Use for turning tiles, Truchet pattern, pipe puzzle look, quarter circle pattern, geometric tile animation, grid of squares that rotate, modular lettering, a path that opens step by step, "one thing after the other", "it only works when every piece is right", with a voice or with the sound of the tiles only.
---

# motion-turning-tiles

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/290-english-turning-tiles` (six tiles make a lying loop; the last one turns by itself; drawn back, the whole loop turns a quarter and is the O of the address), `reels/291-hinglish-turning-tiles` (one tile serves two roads, until a whole list stands before it; the stuck roads are turned over and are the word JAM). Starter: `studio/src/v4/starter-turning-tiles/` (tea, 12 s). Kit: `studio/src/v4/kits/turning-tiles/`; every tile, letter, figure and move on sheets: `gallery.ts` (Commands).

## When to use, and when not

- Yes: things that have to be right one after the other; a way that is open or shut; order out of chaos; one that refuses; many that turn together; a word that was there all the time, only turned wrong.
- No: shapes that travel or grow (`motion-shape-posters`), a line that is drawn (`motion-dot-and-line`), pieces that are moved into place (`motion-jigsaw-puzzle`), a layout of boxes (`motion-bento-grid`).
- Test: could it be done with a tray of square tiles and two fingers, without lifting one out of its place? Then it belongs here.

## The look, as rules

1. **Nothing leaves its place.** A tile turns in the plane, or is turned over and shows its back. Only the runner and the camera travel.
2. **Two to four flat colours**, each with a job: ground, tile, ink, and one hot colour for what matters. No shadow, no outline, no texture.
3. **Large.** One scene is two to five tiles wide. Small tiles only as a field or as letters.
4. **A tile that is wrong must be seen to be wrong** before it turns: a way that stops, a word on its side.
5. **The wedge is a colour.** Behind a single turning square shows the `bed`. Take the ground colour when the marks are heavy or the film is dark (290), the ink when they are thin: dark corners give weight (starter). In waves only the marks turn, the paper stands still: the kit does both by itself.
6. **Type stands on plain tiles**, never on a mark, and comes as a tile comes: turned over, or round with its tile.

| Thing | Value |
|---|---|
| Tile on screen | scenes 360 to 540 px, letters 80 to 120, fields 60 to 120. `size` whole pixels, the camera does the rest |
| Tube | `width` 0.3 to 0.36 for ways, 0.44 to 0.52 for letters and for a film that ends in letters |
| Runner | `r` 0.3 to 0.36 of the tube; speed 24 to 36 px a frame on screen, slow under 6 |
| Key word in type | 120 to 200 px; second line 80 to 120; smallest 64 |
| Word in tiles | 9 columns of 90 px fill the width; break longer words (MAIL / INFRA). Count: I . ! space 1, M T W 3, all others 2 |
| Reading zone | x 70 to 1010, y 270 to 1300. Tiles use the rest: let the way begin in the lower third, let the block run off one side, let tall letters run off below |
| Tiles that move at once | 1 in a scene, a front of 10 to 25 in a wave |

## Motion

- One tile: 12 to 14 frames, ease `weight` (small draw back, quick, a little over). A big block 14 to 18.
- Wave: 10 to 13 a tile, `step` 1 to 3.5, whole wave 1 to 2 s. Ease `soft` by itself.
- A tile that turns by itself: `slow`, 24 to 32 frames, no click, half a second of nothing before it. Once in a film; only then it is somebody.
- Refusing: 14 to 18 frames, lean 9 to 16. Nearly: lean 58, `hold: 0.66`, 50 to 60 frames, falls shut on the word that says no.
- Words: 10 frames over, out in 6, one frame apart from line to line. In a frame stands either a new word or a turning tile, not both on the same frame: the tile 4 to 8 frames after the word.
- Camera `hand` 20 to 34 frames. It may leave a scene while the runner is still on its way. Draw back once, by a lot (zoom 3.6 to 1).
- First frame: words stand, the runner already rolls. Without a runner let a tile turn from frame 0. Last second: one tile turns.
- **Ten seconds** hold one way with two shut tiles and one word in tiles.

## From a line of copy to a picture

1. Draw the squares first. What is the one way through the film, and how many tiles is it? Each thing the copy lists is one tile.
2. For each line ask, stop at the first that works: **(a)** which tile is wrong, and how does it come right; **(b)** in what *manner* does it turn: quick, in clicks, back again, over, by itself; **(c)** what does the runner do there; **(d)** only the word, and how it comes upright.
3. No manner twice in a film. That is the whole drama: same squares, different tempers.
4. Look for **what the finished figure also is**: a loop is an O, two bends an S, a dome a sunrise, four quarters a wheel. Build the film towards it and show it by drawing back.
5. Say once, early, what the runner is: its name beside it in the first second.

| Line | Bad | Good |
|---|---|---|
| "Not that one." | a red cross on the tile | it leans open, nearly, and falls shut on "not"; then it is turned over |
| "A little every day." | a counter | the word lies on its side and comes up click by click, late clicks quicker |
| "Nobody sees it." | tile fades | a closed tile; the runner goes in under it, three ticks, it comes out |
| "And then it works." | everything flashes | nothing moves for a second, then the last tile turns and nobody touched it |
| "We do all of it." | logo | the picture draws back, a field of wrong tiles turns right from the middle out, and it is the name |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| The last one by itself | now it is right | 24 to 32 | `do: "turn", ease: "slow", tuck: 0, sound: false` after 15 frames of nothing |
| Drawn back: it is a letter | this was it all along | 28 to 36 | `loop(c, r, 2, 3)` is the O of `word("CO", ...)`; camera zoom 3.5 to 1 |
| The whole figure is one tile | it only lay on its side | 17 | `do: "turn", block: 3` on a loop of three by two: it stands up, the runner goes along |
| Chaos comes right as a word | order, a name | 40 to 60 | `scatter(word("TEA", 2, 6))` in `tiles`, then `do: "solve", goal: word("TEA", 2, 6)` |
| The word comes upright | understood | 13, or in clicks | `stuck: true, lies: -1` on a tile or block that turns by 1 |
| Turned with the runner in it | carried on | 13 | `turn` the tile it waits in |
| One word becomes another | the same, otherwise | 30 to 50 | `solve` with the other word: same tiles turn, the rest (mostly the larger part) is turned over |
| Shut, then open | go | 12 | runner waits by itself; `do: "turn", cells: [[2, 6]]` |
| Refuses | no | 14 to 18 | `do: "refuse", lean: 12` |
| Same place, other tile | not yours, this one | 18 | `over` while the runner waits in it: same turn, other colours, `ease: "slow"` |
| Nearly, and shut again | no, not that | 50 to 60 | `do: "refuse", lean: 58, hold: 0.66, len: 58` |
| Shakes | something goes on inside | 30 | `do: "refuse", lean: 3, tries: 3, len: 33` |
| Clicks | little by little | 50 to 80 | `do: "ratchet", beats: [244, 258, 271, 282]`, `grow: true` each click larger |
| Turned over | another one | 14 | `do: "over", cells: [[3, 3]], to: "bar0:ink/pale"` |
| Lid | nobody sees | 50 to 70 | `"bend2:ink/pale!"`, runner slow there: `speed: [[0, 7], [324, 1.2], [390, 7]]` |
| The tube fills | reached, all of it | 30 to 45 | `trail: "tomato"`, from a frame on: `trailFrom: 501` |
| The road is the word | that is what has happened | 40 to 60 | `over` with `...become(grid(..., [way]), grid(..., [word("JAM", 5, 11, { rows: 7 })]))`, `order: "ring"` from the tile that is to blame |
| Serves both sides | it works, one after the other | 12 each | the same tile by 1, by -1, a runner from each side; then quicker and quicker |
| Town | many small ways instead of one | 60 | nested bends, each ring one tile further out, their corners turned right from the middle outwards |
| Stuck | nobody gets through | 60 to 200 | `do: "refuse", lean: 40, hold: 0.95, len: 198, knocks: [330, 352]` |
| Jam | too many | 60 to 120 | `count: 9, every: 12` before a shut tile |
| Big squares turn small ones | the whole block | 14 to 18 | `do: "turn", block: 2, cells: [[0, 0], [2, 0]]` |
| Finer, coarser | closer look, many | 30 to 50 | `do: "swap", to: "fine", order: "diagonal"`, sizes that go into each other |
| Figure becomes figure | mood changes | 30 to 50 | `solve` from `pattern(..., "same")` to `pattern(..., "domes")`, `loose: true` |
| Closes to one ground | calm, room for a word | 20 to 40 | `do: "over", cells: rect(0, 3, 6, 2), to: ".:ink/pale", order: "up"` |
| All wrong again | it was all for nothing | 20 to 40 | `do: "mess", cells: "all", order: "ring", from: [3, 5]` |

Taken by the example films, do not repeat as a signature: the loop that stands up as the O of the address, the last tile of a loop that turns by itself, a last word that lies upside down and turns (290); a full road that is turned over and is JAM, one tile that serves two roads, nested ways round a name (291). Taken palettes: cream, pale blue, ink, tomato (290); mustard, off white, night blue (291); milk, dark leaf, amber, mist (starter). From the references, never rebuild: a white checkerboard on dark blue whose squares turn on edge; a block of two by two tiles with a disc, a square and triangles in red, ochre, petrol; a pink field of blue tubes that grow into green blocks; black line fields over each other on white.

## Six structures

1. **The way.** One runner, three to five shut tiles, each opened in another manner; what the way is, is seen at the end (290).
   Or **the one in the middle**: everything goes through a single tile; it is stuck; ways round it; it is free again (291).
2. **The word was there.** A field of wrong tiles from the first frame; part after part comes right; the last part makes it readable.
3. **The stubborn one.** All turn, one does not. Everything else is tried. Then it is the others that were wrong.
4. **Same tiles, other word.** Three words out of one block, each by a few turns.
5. **Closer.** Big tile, turned over into small ones, turned over into smaller ones; each step the word of that size.
6. **Weather.** No way, no runner: one field, a figure for each line (chaos, slope, waves, rings, one ground), for a quiet film.

## Colour, type, sound

- Ground light and warm or one deep tone; tile one step away from it; ink at least 7 to 1 against both; the hot colour at least 2.5 to 1 against ink *and* paper, for it runs on the ink. More than one hot thing at a time and it is none.
- A tile colour means something and keeps it (hot = wrong one, pale = right one).
- Faces: `parkinsans` (round, matches the tubes), `funnel` (drier, sharper). Both 400 to 800, key words 700, `track: -0.03`. Another: `tools/type_outlines.py` and `addFace`.
- Sound comes from the tiles themselves: `clack` with a soft `scrape` before it, `flap`, `ratchet`, `knock`, `bump` of the runner, and its roll. Notes come from `scale` by place. Levels: `tile_db` (-25), `roll_db` (-34, `false` for none). `sound: false` on an act and a hand made sound when it is the signature. By hand: notes of the same chord for what succeeds (`pluck`, `glass`), `tick` under a lid, `draw` for a slow turn. Bed -36 to -38, silent for the signature (`fall: 10`).
- Without a voice: turns are the drums. Put acts on a pulse of 15 or 20 frames, `tile_db: -19`, a bar of rest before the last tile.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The way and its figure on squared paper; the manner of each turn; the signature. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, then `tiles`, `does`, `runs`; `tile_check`: read when the runner passes where, and move acts until it fits the voice. Only then words, then camera.
3. Twelve stills, half size. Then sizes of type against the tiles at full size: first second, signature, end.
4. Draft, sheet of 6 frames a second, every turn frame by frame; a fresh critic with stills and the rules above. Two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 15 s, a draft of 28 s film 25 s, final with both copies 2 to 3 minutes. A film one to two hours, most of it the idea and when what turns.

## Commands

```bash
cd A1/motion-turning-tiles        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# kinds (0), letters (35), figures (65), ways (100), what tiles do (135, 196)
(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/turning-tiles/gallery.ts TilesGallery /tmp/g 0,35,65,100,135,196)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from turning-tiles --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/tile_check.ts src/v4/reel<NN>/film.ts           # names, values, open ends, passages of the runner, when each text can be read; writes reels/<id>/film.json. --quiet: only faults
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for about ten seconds (the starter has twelve): allows a short film, wants the last third of it at rest (full films: 75 frames after the last information)
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=170:-1,tile=14x12:padding=4" -frames:v 1 /tmp/sheet.jpg     # ten seconds: tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## The film file: `film.ts`

```ts
import { Film, grid, loop, path, pattern, put, rect, scatter, tint, word } from "../kits/turning-tiles/data";

export const film: Film = {
  id: "300-english-my-film", frames: 300, face: "funnel",
  palette: { milk: "#F4EEDF", leaf: "#1F4A46", amber: "#E39A2D", mist: "#CFDDD3" }, ground: "milk",
  boards: [{
    id: "way", cols: 6, rows: 11, size: 180, x: 0, y: -30,        // px of its left top corner; the first picture is 0 to 1080 by 0 to 1920
    ink: "leaf", paper: "milk", width: 0.36,                       // bed: colour behind a single turning tile, default the ink
    tiles: grid(6, 11, ".", [path([[1, 9, "S"], [1, 4], [4, 4], [4, 6]]), put(1, 7, "bar1:leaf/mist")]),
    does: [{ at: 46, do: "turn", cells: [[1, 7]] }],
  }],
  runs: [{ id: "drop", board: "way", from: [1, 9, "S"], at: -6, speed: 17, r: 20, fill: "amber" }],
  words: [{ text: "Wait.", board: "way", cell: [2, 7, 4, 1], size: 150, fill: "leaf", at: 8, out: 84 }],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 60, v: [540, 900, 1.2], len: 24 }],
  rest_from: 200,                                                  // frame of the last information
  scale: ["D3", "F3", "A3", "C4"], bed: [{ from: 0, to: 300, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }], sounds: [{ f: 58, s: "pluck", note: "A4", db: -24 }],
};
```
Cells are `[column, row]` from 0 at the left top. All times are frames. Boards may lie over each other, later ones on top: a second small board gives single things their own size, place and gaps. `tile_db`, `roll_db`, `fx_db`, `bed_db` stand beside `scale`.

**A tile** is `kind` + quarters clockwise + `:ink/paper`: `"bend1"`, `"bar0:amber/mist"`, `"."` plain, `".:leaf/mist"` plain in mist, `!` at the end a lid in the ink colour. Turn 0 opens to (N up, E right):
`bar` N S · `bend` `corner` N E · `twin` N E and S W · `tee` N E S · `fork` two bends, N E and E S · `cross` · `bridge` N S over E W · `end` N, stops in the middle · `dot` · forms, all with their corner left below: `quarter` `ring` `rings` `tri`, `half` lower half, `leaf` falling to the right, `solid`. (`spur tail vee vane stop` are parts of letters.)

| Lists of tiles for `grid(cols, rows, base, [lists])`, later ones win | |
|---|---|
| `put(c, r, "bend1")`, `field(c, r, w, h, "twin0")` | one, many; `field` and `base` also take a rule `(c, r) => "..."` |
| `path([[1, 9, "S"], [1, 4], [4, 4, "E"]], "ink/paper", "bend")` | straight from stop to stop; a side opens the end, none stops it; meets itself: bridge. `"corner"`: square corners |
| `loop(c, r, w, h, "ink/paper")` | closed way round |
| `word("MAIL", c, r, { rows: 3, colours: "ink/paper" })`, `wordCols("MAIL")` | A to Z . ! space; `rows: 5` taller; `colours` may be `(letter) => "..."` |
| `pattern(c, r, w, h, "quarter", "domes", (c, r) => (c + r) % 2 ? "a/b" : "b/a", { turn: 2 })` | `turn` all tiles by so many quarters (domes hang), `shift: [1, 0]` begins one column later; figures: circles domes waves swells rolls mills fins same. By hand: a dome is `quarter3` left and `quarter0` right, a full round has `quarter2` and `quarter1` under them |
| `become(before, after, [[8, 14]])` | two whole `grid(...)`: cells and backs for an `over` that turns only what changes; last: cells left alone |
| `scatter(list, seed)`, `tint(list, "ink/paper")`, `rect(c, r, w, h)` | the same turned wrong; other colours; cells, for `cells` |

**What tiles do** (`does`), all with `at`, `len`; with more than one cell `order` (`list left right up down diagonal ring spiral reading random`; left = begins left), `step`, `from: [c, r]`; also `ease`, `tuck` (draws in while turning), `bed`, `sound: false`:
`turn` `cells`, `by` (1; minus is the other way; or a rule `(c, r) => c % 2 ? 1 : -1`), `block` · `over` `cells`, `to` (a tile or a rule), `axis` x or y · `refuse` `cells`, `lean`, `tries`, `hold` (up to 0.97: stuck), `knocks: [frame, ...]` (it trembles when something hits it) · `ratchet` `cells`, `by`, `beats`, `grow`, `block` · `mess` `cells`, `seed` · `solve` `goal`, `rest` (what all others become), `loose` (open ends are meant) · `swap` `to` another board, which then needs no `from`.
`cells` is a list, `rect(...)` or `"all"`. With `block: 2` the cells are left top corners.

**runs**: `from: [c, r, side it comes in by]`, `start` 0 to 1 within the first tile, `speed` px of the board a frame or `[[frame, speed], ...]`, `go: ["E", "N"]` where to leave at each tee, fork or cross in turn (without it: straight on, else the first open edge), `count`, `every`, `long` (a capsule), `trail`, `trailFrom`, `tail` (px), `turns: [[frame, colour]]`, `until` (gone, the road is free again), speed 0 stands still at `start`. With `trail` the front is round and as wide as the tube. They wait, queue, bump and are carried by themselves; when their tile is turned over they go on by the way on its back. Nothing else to time.

**words**: `cell: [c, r, cols, rows]`, `size` px of the board (on screen times the zoom) or `"fit"`, `align` l c r, `valign` t m b, `pad`, `dx`, `dy`, `at` one frame or one for each word, `out`, `in` `over` `turn` `cut`, `plate: "mist"` (the whole field turns over as one tile), `stuck` and `lies` (printed on the tile; on a block: `cell: [c, r, 2, 2]`), `wght`, `track`, `set: true` not checked, `last`. `screen: [[frame, left, top, size], ...]` with `set: true` pins a text to the picture while the camera moves under it. `bed`: colour behind a `plate`.

**camera**: `v: [x, y, zoom]`, the point in the middle; `curve` `hand glide soft even cut`. Where a line stands on *screen* while zoomed in: `onScreen(board, [405, 950, 6], "Domain.", 72, 300, 180, { at: 137, out: 227, fill: "ink" })` in `words`: the board as data (`{ id, cols, rows, size, x, y }`), the camera, left edge, top of the capitals, size in the picture.

In React: `<Tiles film={film} f={useCurrentFrame()} />`; children are drawn above in px of the world; `runnerAt(film, tracks(film)[0], f)` where a runner is, `toScreen(film, f, x, y)`.

## Checks and traps

- The list "when each text can be read" is the film as a reader gets it. Read it aloud.
- **The runner is late**: the check prints every passage. Do not push the runner, open the tile earlier, or raise `speed` from a frame on.
- **A tile that is turned right says nothing when it was not seen wrong.** Hold the wrong state 20 frames.
- **Words in tiles are slow to read**: nine letters need a second at rest. Never two words in tiles in one picture, never a sentence. No digits.
- **Scattered letters that can already be read** are no surprise: try another `seed`.
- **Open ends** after a solve: a letter beside a way, or a figure with cut edges. `loose: true` only when you have looked.
- **Words under a turning block**: its corners sweep 0.21 of its side beyond its edge. Keep that free.
- **The board ends inside the picture** when the camera draws back, or exactly on the edge of the frame (a hairline may show): make it larger than the frame, ground and paper in the same colour.
- **A ring that stands beside a word reads as a zero**, a loop with a gap as a G, two quarters as a D. Lay it on its side, or let it be that letter.
- **Everything in the middle**: with one way at the side, words have a place to stand. Change the side halfway.
- **"still moving until frame"**: one tile, two acts. The second starts when the first is done.
- **Stuck says nothing when it was never seen working**: let it serve three times first.
- **Runner in nearly the colour of the ground** reads as a hole in the tube: one clear step lighter or another colour.
- **The same framing all through** was the critics' first point in both films: once very near, once far, once the type below the way.
- **Too restless**: a wave over more than 150 tiles in under a second, in strong colours. Quieter ink for the field, `step` up.

## Other subjects

- **A water utility, "Every night, one valve."** Deep green ground, chalk tubes, one yellow. A way through the whole frame, dark; one tile a beat turns, yellow fills it, the last end opens over the word "Good morning."
- **A choir, "We start together."** Blush ground, oxblood quarters. A field of quarters all askew, each click a voice; row by row they come to domes, the whole field breathes one wave; "Tuesdays." stands where four tiles close to a plain ground.
- **A physiotherapist, "A bit further."** Chalk, ink, orange. One huge bend that only leans; each day's click goes further; at the end it meets the next tile, a runner goes through and the word BEND stands there, made of the same tiles.
