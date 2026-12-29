---
name: motion-shape-posters
description: Make a bold flat film (1080x1920, 30 fps, 18 to 28 s) in Remotion where every beat is a finished printed-poster composition of a few plain shapes (discs, half discs, quarters, bars, squares) in three or four strong flat colours, and the shapes of one poster split, turn, merge, fall or flood to build the next. The shapes say the line, the type stays small or becomes one huge word. Use for posters in motion, geometric or Bauhaus-like graphics, Swiss colour blocks, dot patterns, tile patterns, a poster series, shape morphs, a count or a proportion told without a chart, with a voice or with designed sound only. No characters, no icons, no gradients, no 3D.
---

# motion-shape-posters

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their word times, notes, sheets and code are. The other skills named in this text live in `motion-graphics/skills/` of this repository and are not needed.

> `motion-brief`, `motion-voice`, `motion-sound` and `motion-review` hold. `motion-build` holds except where this file differs: flat colour, large empty fields and a drawn end card are wanted here.

A film is **one data file**, `film.ts`: posters as lists of shapes and words. A solver finds how poster A becomes poster B. You write the resting pictures and their frames; you decide only the changes that matter.

Examples: `reels/246-english-shape-posters` (voice, discs on two fields), `reels/247-english-shape-posters` (no voice, a series that hangs on a wall and is one sentence), `reels/248-hinglish-shape-posters` (voice, a town map of blocks and discs). Code in `studio/src/v4/reel246`, `reel247`, `reel248`, always `film.ts`. Starter: `studio/src/v4/starter-shape-posters/` (eleven seconds, every part once). Kit: `studio/src/v4/kits/shape-posters/`.

## When, and when not

- Yes: a number, a share, a comparison, a rhythm, an order against a mess, a rule, one idea with three or four turns, a series, a brand whose mark is a plain form.
- No: a product demo, a face, a story with places, more than about 45 words. Then: a word that performs its own meaning is `motion-living-type` or `motion-word-objects`; one small sentence with a dot is `motion-dot-and-line`; a calm brand line on a soft field is `motion-gradient-flow`; a strict grid with captions is `motion-swiss-grid`; one glossy object that changes is `motion-one-shape`.
- Test: a still from the middle has at least a third of the frame in plain large shapes and would hang on a wall without the sentence before it.

## The look, as rules

1. **Three or four flat colours for the whole film**, one of them nearly black in a hue, one very light. No outline, shadow, gradient, grain or transparency.
2. **2 to 7 shapes, or one pattern** of equal shapes. A pattern counts as one shape.
3. **One measure.** Pick a module (1.5 units is one marble in reel 246) and let every shape, field and gap be a multiple of it.
4. **Touch or stay apart.** Two shapes are tangent, overlap clearly, or keep at least 11 px. The frame edge: flush, at least 30 px clear, or cropped by 15 percent and more.
5. **Tension.** Weight sits off centre and something small or empty holds it. A mirror symmetrical poster at most once per film (`still: true`).
6. **Two sizes of type in a poster, three at most**, all left aligned on one margin (x 0.6 units is 72 px). Huge words: one to four in a film, at 160 px and more.
7. **A colour means one thing.** In 246 orange is always the marbles, whatever the ground does.
8. **The shapes say the line.** Cover the words: does the poster still say "too many", "a few each day", "shut"? If it would suit another sentence too, start again. A thing may appear (a jar, a house) if it is built from two or three of the film's own plain forms and the story needs it; no fourth detail.

## Numbers

| Thing | Value |
|---|---|
| Frame | 9 x 16 units, 1 unit = 120 px. Positions and shapes in units, type size in px |
| Text safe area | x 0.6 to 8.4, y 2.25 to 10.8 units. The app covers the bottom: keep what matters above y 13.5 |
| Poster length | 45 to 90 frames; runs of quick ones 18 to 35; the breathing one 100 to 130 |
| Change between posters | `len` 13 to 22; `stagger` 1 to 4 between neighbours, whole change under 40 frames |
| Gravity | `ease: "fall"`, 12 to 16 frames for half a frame height; contact is exactly at `at + len` |
| Slam | 8 frames, `fall`, the word appears by `in: "cut"` on the contact frame |
| Rest | nothing moves for at least 20 frames before the next change; a voiceless line stays 10 frames plus 6 a word |
| Hard cuts (`len: 0`) | at most one or two, for a joke or a jump in time |
| Quiet type | 72 to 116 px, weight 600 |
| Huge type | 160 to 350 px, weight 600 to 700, tracking -0.045 em by default |

## From a line of copy to a poster

1. Underline the one word that changes something. Is it an **amount** (many, all, few), a **speed**, a **place** (inside, apart), a **state** (shut, full, ready) or a **time** (each day, still)?
2. Give the subject one form for the whole film: a disc, a block, a quarter. Never explain it with a label.
3. Say the word with one property of that form: number, size, distance, crop, colour, order, moment of arrival.
4. Put the sentence where the shapes are not. If there is no room, the shapes are too many, not the words.
5. Ask what the last picture already holds that can become this one. Name it in `from`.

| Line | Bad | Good |
|---|---|---|
| "All of them, today." | an arrow to a full box | fifteen discs drop as one block and hit the floor in one frame |
| "It doesn't care how many." | a crossed out number | every disc becomes four, and four again, while the sentence does not move |
| "It watches how fast." | a speedometer | the same discs arrive as long streaks and are discs again where they stop |
| "Spam." | a warning triangle | the dark field above shuts down to the floor; the one marble left is the full stop |
| "A little each day." | a calendar page | columns of one, two, three, four, five discs rise, one column a beat |
| "Keep them apart." | two circles and a wall | two halves of one disc slide until the gap is as wide as they are |

## Devices

Each once per film. "Kit" is what to write in `film.ts`.

| Device | Says | Frames | Kit |
|---|---|---|---|
| One disc becomes many | the same thing, shared | 14 to 18 | `from: "one"` on every new disc (they flow apart) |
| Exact cut | divide, share fairly | 18 to 22 | two `half` or four `quarter` with `from: "disc"`; blocks cut into any cells |
| Multiply in place | more, still more | 9, stagger 0.1 to 0.4 | two `grid`s, each cell `from` its parent cell |
| Drop as one block | all at once, too much | 13 | poster `ease: "fall"`, or an `act` with `fall` |
| A few at a time | slowly, regular | 12 to 15 each, 7 apart | one `act` per shape, `ease: "fall"` |
| Streak and stop | speed, impact | 7 + 4 | tall round `bar`, act 1 `linear` to the pile, act 2 `soft` to a disc (`h`) |
| Panel shuts | refused, closed | 8 | a `bar` that grows to the frame, `ease: "fall"` |
| Stair | step by step, schedule | 13 each, 8 apart | `from: "bottom"` with `delay` per column |
| Flood | taken over, release | 14 to 20 | `groundFrom: "id"` |
| Ground shrinks to a shape | from everything to this | 16 to 22 | `from: "ground"` |
| Turning tiles | another view, order from chaos | 12 to 16, stagger 2 to 4 | same ids, `quarter` with another corner; `order: "diagonal"`; force with `spin` |
| Edge that inverts | before and after, both sides | 22, then 14 per crossing | `exchange: { region, swap }`; type inverts too |
| Shared part | in common, meet | 20 | `overlaps: [{ a, b, fill }]` |
| Discs trade width | attention, budget | 16 | `share("s", weights, ...)` in two posters |
| Floors change sides | two worlds | rest | two fields and two floor bars in swapped colours |
| Full stop is a shape | the end of the argument | 8 to 15 | a small `disc` beside a word without its stop |
| Nearer, further | from the plan to one block and back | 18 to 24 | `zoomed(shapes, k, from, to)`, same ids in both posters |
| A wall opens | a way out, a door | 10 | `gate(id, x, y, r, side, ground)`, before the act: `unbitten(gate, side)` |
| The series on a wall | these belong together, one of them is wrong | 24 to 26 for the view | `Wall`, `Hang` in `index.tsx`, see `reel247/index.tsx`; a sheet falls or slides away. Whole pixels for the sheets (306 x 544), or a grey line shows |
| One block unfolds into many | growth, sharing the work | 10 a block, 4 apart | `unfold(ids, places, parent, at)`, all stand at the first place |
| Things close up until solid | jam, full, no air | 30 | discs on a grid grow from r 0.4 to touching, then turn into squares of the same cells |
| Word inside the form | this thing is that | arrives with it | `rides`; x, y belong to the place where the shape comes to rest |
| Hard cut to stillness | meanwhile, dry | 0 | `len: 0`; type out on the same frame is cut with it |

Taken, do not repeat. 246: two fields with marbles, hail that becomes a pile, the stair of fifteen, the stop that falls out of a large disc. 247: a no entry disc, round bars that fly, an iceberg and an envelope, six posters on a wall, the one that falls, houses with a light. 248: streets between blocks, the bite in the wall as a door, the jam that turns solid, offices that slide out of each other.

## Structures for a film

1. **Same things, two fates**: A and B side by side, A fails, back to B, B grows (246).
2. **Series**: five to seven posters, one short word each at the same place and size, one sentence; shown together once, then one of them changes the sentence (247).
3. **Plan and detail**: the whole seen from above, one part of it large, back to the whole, which has changed meanwhile (248).
4. **Count down**: a full pattern loses shapes until the one that matters is left.
5. **Assembly**: loose pieces in each poster, in the last one they are the mark.
6. **Loop**: the last poster is the first with one thing changed.

## The format

```ts
import { bar, disc, Film, grid, half, leaf, quarter, ring, share, square } from "../kits/shape-posters/data";
export const film: Film = {
  id: "300-english-example", frames: 600, face: "host",              // schibsted, host, bricolage
  palette: { ink: "#12343B", paper: "#F3EADB", hot: "#E2703A" },
  posters: [
    { name: "one", at: 0, ground: "paper", shapes: [disc("a", 6, 10, 4, "hot")],
      type: [{ text: "One loaf.", x: 0.6, y: 4, size: 84, fill: "ink", at: [4, 12] }],   // one frame per word
      acts: [{ id: "a", at: 0, len: 20, to: { y: 9.4 } }] },                              // moves inside the poster
    { name: "two", at: 60, len: 20, ground: "paper",
      shapes: [{ ...half("l", 4.5, 9, 4, "left", "hot"), from: "a" }, { ...half("r", 4.5, 13, 4, "right", "ink"), from: "a" }] },
  ],
};
```

- Builders: `disc(id, cx, cy, r, fill)`, `ring(id, cx, cy, r, hole, fill)` (hole is a share of r, 0 to 1), `half(id, cx, cy, r, side, fill)`, `quarter(id, cx, cy, r, corner, fill)` (cx, cy is the centre of the whole circle; corner `tl` is its top left piece, round towards the top left), `square(id, x, y, s, fill)`, `bar(id, x, y, w, h, fill, round?)` (`true` is a capsule, a number the corner radius), `leaf(id, x, y, s, "tl" | "tr", fill)` (x, y is the top left corner), `grid(id, cols, rows, fn)`, `share(id, weights, x, y, width, fills, gap)`, `zoomed(shapes, k, from, to)`, `gate(id, x, y, r, side, fill)`, `unbitten(gate, side)`.
- More builders: `diamond(id, cx, cy, h, fill)` (a square on its corner, h from centre to corner), `unfold(ids, places, parent, at)` (returns acts).
- Shape extras: `shift: [dx, dy]` (starts that many units away from its place, `[0, 10]` is ten lower; parts of one thing with the same shift and no `from` arrive as one), `sweep` (direction in degrees in which a new colour crosses it), `from` (id, ids, `"x*"`, `"ground"`, `"left" "right" "top" "bottom"`, `"point"`), `delay`, `spin` (quarter turns), `melt` (copies that flow instead of cut pieces).
- Poster: `at`, `len`, `stagger`, `order` (left right top bottom near far diagonal list), `path` (straight grid grid-y arc), `ease` (swing soft glide hand fall in linear), `ground`, `groundFrom`, `leave: { id: side }`, `overlaps`, `exchange`, `still`.
- **Acts** (`acts` in a poster): `{ id, at, len, ease, step, to }`. `at` is a film frame, `id` one, several or `"x*"`, `step` the frames between them in the order of your ids. `len: 1` switches a colour without a sweep, right for small dots. In `to`, x and y are the shape's **centre** (builders of blocks take the top left corner), `w`, `h`, `r`, `hole`, `turn`, `fill` can change too, `r: 4.5` grows a disc; `to: (s, i) => ({ y: s.y + 2 })` moves from where it is; `turn` is absolute, in degrees, clockwise round the shape's centre, so `(s) => ({ turn: s.turn + 90 })` is a quarter on. `tip: { over: [x, y], turn: 90 }` tips a block over its corner or swings a sheet round a nail. A series of acts on one shape runs in order.
- Words: one entry is **one line**, y is the baseline, the next line sits 1.05 to 1.15 x size lower; first baseline of a huge word at 3.6 (200 px) to 4.3 (290 px). `at` one frame or one per word, `out`, `in` (rise letter cut), `big`, `mask` (seen only inside a shape), `rides` (travels with a shape; x, y belong to the place where the shape comes to rest, acts included), `pairs` (kerning), `set` (may leave the safe area). A line with its own `out` may stay on over several posters.
- What the solver does without help: same id continues; the rest is matched by colour, distance and size; spare shapes split off or merge into the nearest of the same colour, or use the nearest edge. A hole or a mark that sits on another shape gets `from: "point"` and a `delay` of 4 to 10. Patterns of 1500 shapes are fine. Name `from` for everything the viewer should follow, and `leave` for everything that should go. For a new ground name `groundFrom`, `from: "ground"` or a block that covers it; `groundFrom` also takes an edge (`"top"`); without a name the new colour rises from the bottom. A flood runs beneath all shapes; to swallow the old poster add `groundOver: true` and `leave: { "*": "stay" }`, and give shapes that must be seen on top of it new ids.
- Cut pieces that wait for a `delay` show their cut: use `melt: true` for them. When many merge into a few, list all shapes of one colour, then all of the other, not in pairs.
- Later in the list is on top. A shape that comes or goes stays between its neighbours in the list: put a floor last and things sink behind it.

## Type and colour

- One grotesque for the film, `face` in `film.ts`: `schibsted` (warm, sturdy, weight 400 to 900), `host` (clean, wide, 300 to 800), `bricolage` (characterful, 300 to 800, also `wdth` 75 to 100). Another one: `tools/type_outlines.py`, licence into `studio/public/fonts`, `addFace` in `kits/shape-posters/faces.ts`.
- Numbers are words ("ninety"): both checks call digits a fault. For a subject that lives by a figure pass `--digits`.
- Look at every huge word at full size. Set `pairs` where it needs it: `{ ra: 0.015, Pa: 0.015, Al: 0.012 }` in Schibsted.
- Type stands on ground or on one shape, not across an edge, except in an `exchange`.
- Palette: name what the main form is, give it the loudest colour, then a ground that vibrates a little against it, a near black in the family of the loud colour and a light. Starts nobody has used: ink `#12343B`, paper `#F3EADB`, crust `#E2703A`, butter `#F4C95D`; ink blue `#16264A`, sky `#BFD9EE`, clay `#C4492B`, sand `#F1E6D2`. Used up: oxblood, pink, tangerine (246), night green, lilac, lime (247), leaf, turmeric, brick (248). Contrast 4.5 for small type, 3 for huge.

## Voice and sound

- Voice first. `tools/voice_lines.py` cuts whole lines from recorded tracks (`"tempo": 1.05` speeds a speaker up a little), `tools/voice_onsets.py` gives word starts from the waveform; copy them into `at`.
- The shapes land on words: all on "all", the last disc on "tomorrow".
- One dry sound per contact, tuned to one key; a row of contacts climbs a scale. Heavy things get `deep` plus `thud`. Take bed and effects away after the slam. In `film.json`: `"sounds": [{"f": 114, "s": "thud", "note": "G1", "db": -16, "pan": -0.3}]` with s one of tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat (air, drag, draw, stretch take `len` in frames), -10 a slam, -22 a clear event, -34 a detail; `"bed": [{"from": 0, "to": 240, "chord": ["G2", "D3", "A3"], "db": -37, "bright": 0.34, "fade": 14, "fall": 30}]` (`fade` frames in, `fall` frames out, 3 is a sudden stop; `bright` 0.3 dull to 0.45 open). `events(film)` in the kit lists contact frames.
- Without a voice choose 96 to 112 beats a minute and put every contact on it; the change starts before the beat so that it lands on it.

## Steps

1. Thought, copy, voice. Write the posters as a list of sentences: "fifteen discs, all on the floor, left".
2. `python3 tools/new_reel.py --from shape-posters --id <NN>-english-<slug> --comp <Name>`. Fill `film.ts` with resting posters only. `poster_sheet.tsx ... rest`. Redesign until each one hangs on the wall.
3. Add `from`, `leave`, `acts`, words from the voice. Look at every change with step 2.
4. `poster_check.ts --write` makes `film.json` and keeps the `sounds` and `bed` you write into it by hand; then `flow_sound.py`.
5. A fresh critic with sheets and rules only; the examples got 7.4 to 7.9, and every round found real faults, mostly in the middle posters and the end card. Fix. Draft, `flashes.py`, `flow_check.py`, final.

Times on 4 cores: a sheet 2 s, draft 1 minute, final with both copies 3 to 4. A film takes one to three hours, nearly all of it choosing pictures.

## Commands

```bash
cd A1/motion-shape-posters        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=/opt/pw-browsers/chromium-*/chrome-linux64/chrome     # write the real path, not the star
bun tools/poster_sheet.tsx studio/src/v4/starter-shape-posters/film.ts /tmp/s.jpg rest 300          # every poster at rest
bun tools/poster_sheet.tsx studio/src/v4/starter-shape-posters/film.ts /tmp/s.jpg 90-116:2 170 12   # one change, 12 columns
bun tools/poster_sheet.tsx studio/src/v4/starter-shape-posters/film.ts /tmp/p.png 89 1080           # one frame, full size
bun tools/poster_check.ts studio/src/v4/starter-shape-posters/film.ts [--write reels/<id>/film.json]
.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <id> <file name> [draft]
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<id>_draft.mp4 --flat && .venv/bin/python tools/flashes.py out/v4/<id>_draft.mp4
```

A `draft` is half size and silent. Flat films need few bits: `CRF=` and `DRIVE_MB=` before `tools/flow_render.sh` set both copies. `flow_check.py --flat` allows an end that stands still (last word 75 frames before the end); `--flat --scene` is for films under 18 s (25 frames, any length). A word counts as read 8 frames after it appears. For work outside `reels/`: copy the starter folder, rename the composition in `entry.ts` (the component in `index.tsx` may keep its name), set `id` and `frames` in `film.ts`; `--write` makes a new `film.json` wherever you point it.

Own drawing beside the kit: `index.tsx` exports `Film: FC<{ f: number }>` that returns `<Posters film={film} f={f} under={...} over={...}>...</Posters>`; the sheet tool uses it.

## Traps

- **A row of round-ended bars of different height is a hand.** Bars that hang from the top are dripping paint. Let streaks have both ends free and be gone in a second.
- **The label on the wrong side.** In a split poster people read the word as the name of the thing beneath it.
- Two different sentences on the same picture: "many" and "fast" may not rest as the same tidy pattern.
- The action below y 13.5 is hidden by the app. Build a floor there and let things stand on it.
- Falling shapes through a line of type: let the type go first, or arrive when the last one has landed.
- A shape in the colour of the ground that waits for its entry still covers what passes beneath. Keep it at size nought (`from: "point"` with a `delay`) until its frame.
- A run of quick posters under 45 frames each gets a fault from `flow_check.py` about grounds; look at its brightness list instead, no more than two strong changes in a second.
- A disc made `from` the same parent as a tiny one starts as a cloud. Give the tiny one `from: "point"` and a `delay`.
- Four things change at once: ground, floor, shapes, type. Clear the type first (`out` 5 to 8 frames before the next `at` when an edge or a shape crosses it), move one edge, then the shapes.
- `rest` and `poster_check.ts` take the last frame of a poster. If acts run to the end, give the sheet tool frames by hand (`54,114,170`) and look yourself; moving shapes are not measured.
- The end card is the poster people rework most. Bring the film's main form to it at the largest size of the film and let the name stand clear of it.

## Not email: three films

- **A bakery.** Structure 2. One loaf (disc), cut in two (halves), or four (quarters), better shared (two discs, shared part dark). The starter is its first draft.
- **Rent control vote.** Structure 4. A block of 7 x 9 squares is the city; a colour sweeps through all that got dearer; the few left in the first colour come forward and fill the frame. Words: "Most of it." "This is what is left." "Keep it."
- **A string quartet's season.** Structure 5. Four bars of different length and colour; in each poster they lie differently (a chord, a fugue in stagger, a rest: empty ground), in the last they stand side by side as four seats and the date line stands on them.
