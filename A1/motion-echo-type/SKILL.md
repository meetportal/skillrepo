---
name: motion-echo-type
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one word says itself again and again in exact rows, and the repeats mean something. Rows of the same word stack up, open and shut like a blind, are pressed flat against a line, lag behind, follow a path, slide out one after the other, fill a wall, die away or run together into one crisp word; then one row differs. Use for echo type, repeated text, stacked type, kinetic text stack, word wall, text pattern, type poster that moves, "again and again", crowd, queue, too many, still waiting, louder, with a voice or with its own rhythm only.
---

# motion-echo-type

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/282-english-echo-type` (a crowd of BOARDING pressed flat against ONE DOMAIN; RE: with its echoes as the only crowd anybody wants; at the end the crowd opens, row after row, for the one that was stuck), `reels/283-hinglish-echo-type` (`pip` and all its echoes behind it; they lie down and wait, a few get up each day; one comes back, and the next row is no echo: "haan."). Starter: `studio/src/v4/starter-echo-type/` (five more minutes, 19 s). Kit: `studio/src/v4/kits/echo-type/`; every law and face on three sheets: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a crowd, a queue, a habit, a nag, a rumour, a chorus, a waiting time, too much of the same, one among many, somebody who finally answers.
- No: letters that change their own form (`motion-living-type`), empty bands (`motion-stripes`), a way through letters in depth (`motion-type-tunnel`), dots (`motion-dot-field`), running text (`motion-long-page`).
- **Test:** put a reason before the repeat: "again", "all of them", "louder", "still waiting", "and another", "nobody listens". If none fits, one row is enough and it is another skill.

## The look, as rules

1. **One heavy sans, one ink, one ground.** The accent belongs to the odd row and to nothing else (only the good crowd at the end may wear it: `ink: "accent"` on that stack). Follow that row through the whole film: it is the hero, and it may change its word at each station.
2. **Exact steps.** All gaps are one number (`step`). Never set rows by hand.
3. **A word must be worth saying twice.** Short, 2 to 9 letters, full of uprights and rounds. Two short words of equal weight (SOLD OUT, ONE LOAF) are fine. A sentence is never repeated.
4. **Crowd, then one.** After every wall comes an almost empty picture with one row. The empty one is where people read.
5. **The eye must find the one row** in under half a second: other colour, other word, other place or other height. One difference is enough, two are too many.
6. Rows run off the frame; a stack that ends inside the picture is a *short* stack and means "few".
7. No blur, no shadow, no gradient, no wobble. Flat letters only.

| Thing | Value |
|---|---|
| Row of a crowd | `width: 940`: BOARDING is 165 px high, SOLD OUT 190, LATER 300 in `block`; `step` 1.2 |
| Single word | `size` 190 to 330; the one big answer up to 560 |
| Label over a stack | 60 to 100 px high, one per picture |
| `step` | capitals 1.18 to 1.26; lower case with g, p, y 1.45 to 1.55; 0.4 to 0.6 only with `edge` |
| Rows | says "again" 2 to 3, "a few" 3 to 4, "a crowd" 8 and more, off the frame |
| `squeeze` | 0.9 gentle, 0.8 clear; rows under 10 px high are a hatch, keep them to three or four |
| Outline rows | 5 px at 150 px height; 3 is the least and a FAULT below it |
| Reading zone | x 70 to 1010, y 270 to 1300, edges of the letters, for the row that must be read; the crowd uses everything |
| Contrast | 3 to 1 for the accent, 7 for the ink |

## Motion

- **A new row pushes the others.** Move the whole stack one `step` in 8 to 10 frames, `soft`, on the stressed word of the voice; then 6 frames of nothing. Steady scrolling says nothing. `keys: pushed(y, size, 1.2, [15, 30, 45])` with `rows: 12`; raising `rows` alone only adds below.
- **Strobing**: rows look alike, so a stack that moves more than a third of its own step in a frame seems to stand still or run backwards. A step of 200 px allows 65 px a frame. The check counts it. Quicker moves only for under 5 frames, or with few, very large rows.
- Opening a stack: `rows` 1 to n in 8 to 14 frames. Rows open one after the other inside `len`, so rows below the frame use up time nobody sees: open as many as the picture holds. Shutting: 8 to 16, with `glide`.
- Wave of a new word: `each` 1.5 to 2.5 frames from row to row, `len` 8 or 9. It starts where the cause is (`from`).
- Rows that leave: `each` 1.5 to 2, `curve: "fall"`, 16 frames; the whole crowd is gone in 35 to 45.
- Echo on a path: `lag` 2 to 4, move 40 to 55 frames with `glide`; at the end they arrive on each other and are one word.
- Rest 10 frames plus 6 per word for the row to be read, counted from the end of its `change`; `flow_check` is the judge. Crowds rest as well: a wall that never stops is wallpaper.
- Camera: one or two moves in a film, 30 to 38 frames, `glide`, and always *with* a row. A zoom to 1.24 in 9 frames is "louder".
- First frame: the word stands and is pushed in frame 1. Last second: one more row arrives inside the picture; start it 20 to 22 frames before the end.
- **Ten seconds** hold one crowd, one turn and one answer, three or four different rows: crowd 0 to 100, turn 100 to 140, one row alone 140 to 200, answer 200 to 300; the last information must stand for 100 frames (`flow_check --scene` measures it from `rest_from`; a small joke after that is allowed).

## From a line of copy to a picture

1. Cross out every word of the line but one. Say it three times aloud. Does it become funnier, worse, louder, emptier? That is your stack.
2. Say what the repeat means, in one word. Then choose the law: louder is `rows`, tired is `taper` and `fade`, pressed is `gate`, late is `lag`, spreading is `change`, falling apart is `drift` or `odd` with `each`.
3. Say who the odd row is and give it the accent. It never changes its colour again.
4. Where does the crowd go? It must be pushed out, shut, pressed flat or turned into the next word. Never cut away from a wall.
5. Look for **the same device with the opposite meaning** for the end: the bad crowd comes back as a good one.

| Line | Bad | Good |
|---|---|---|
| "Everybody uses the same door." | many different words in rows | one word, each time pushed up by the next, until the first is flat against a line |
| "I said no." | NO in a huge wall | NO. alone; then rows 2, 4, 7 on the beat, each time the voice has to say it again |
| "Nobody answers." | grey rows that fade in | HELLO? with echoes that get smaller and paler, and a very long empty rest |
| "One of them was different." | one row in the accent from the start | all alike for two seconds; then row 6 simply stays when the others slide on (`still: true`) |
| "We cut the noise." | the wall fades out | the rows shut from below, one after the other, until the first one stands alone |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Pushed up by the next | more and more of us | 10 a push | `keys` on `y`, one `step` each |
| Pressed flat against a line | too many, stuck | 12 | `gate: { y, reach, flat: 0.02 }`, key on `reach` |
| Good crowd | and now everybody answers | 14 to 20 | same law as the bad crowd, in the accent |
| One stays | it was never like the others | 20 | `odd: [{ row: 5, at, still: true }]` |
| One is missing | somebody did not come | 1 | `odd: [{ row: 4, at, hide: true }]` |
| Echoes become one word | agreed, calm | 40 to 55 | `path`, `lag`, key `go` to 1, `edge` |
| Louder | said again | 7 a beat | `...loud([[0, 1], [20, 3], [44, 8]])` |
| Dies away | nobody listens | 20 to 30 | `taper: 0.72, fade: 0.2`, rows 1 to 6 |
| News runs through | it spreads | 2 a row | `change: [{ at, say, each: 2, from: 0 }]` |
| News with a hard push | next, next | 2 a row | `change` with `how: "push"` |
| Diverted | all gone, one after the other | 35 to 45 | `odd: [{ row: "all", at, each: 1.6, len: 16, x: 1300, curve: "fall" }]` |
| Falls apart | nobody agrees any more | 24 | key `drift` 0 to 70, or `odd` rows with own `rot` |
| Shuts like a blind | enough | 8 to 16 | key `rows` to 1 |
| Lies flat and waits | nothing happens | 12, then 20 of rest | `odd: [{ row: 0, at, len: 12, high: 0.05 }]` |
| Stands up again | not beaten | 12 | `odd` with `high: 1` |
| The line becomes the ground | new start | 16 | `grounds: [{ at, ground, ink, from: y, len: 16 }]` |
| The whole picture is said again | and another | 10 each | the same two stacks (label, one row) three times, 510 px apart |
| Let through | somebody runs this | 9 a gate | in a crowd with one free slot: `odd` `high: 0`, then `y` one slot down with `curve: "cut"`, then `high: 1`, while a second stack moves up one slot |
| Lands on a pile | arrived | 4 down, 12 back | key `y` of the pile + 16, then back with `hand` |
| It was them all the time | a small label gets its real size | 9 | label to `rows: 0`, its words as two stacks of `width: 940`, the hero flat under them |
| They were there all the time | you are not alone | 30 | a wall (`across`) hidden outside the frame, `camera` zoom 1 to 0.3, labels `fixed: true` |
| Word along a way | this way | 12 | `rot: -90`, `dir: "both"`; `step` is then the distance of the columns |
| Rides home on the echoes | look how many | 30 | `camera` along the stack while `rows` opens |
| Wall | everywhere | rest | `across: { gap: 44, shift: 130 }` |
| One place in the wall | there | 1, or 9 with a new word | `odd: [{ row: 5, col: 0, at, ink: "accent" }]`, `change: [{ row: 5, col: 0, at, say: "HA", how: "push" }]` |
| A way, then a crowd | and everybody joins in | 50, then 14 | `path` with `step: 0` and `lag`; when it has arrived keys `{ at, len: 1, lag: 0 }` and `{ at, len: 14, step: 1.2 }` |
| They lie down and wait | not today | 10 a pair | `lie: [0.16, 10]`, `awake: 0`, keys on `awake` |
| Up out of the floor | on its way | 14 | `blocks` and `behind: true`, key on `y` |
| The next row is no echo | an answer at last | 9 | two rows, `change: [{ row: 1, at, say }]` |
| Neighbours run against each other | confusion | 60 to 90 | `across: { alternate: true }`, key `run` |
| Above and below | out to all sides | 14 | `dir: "both"`, rows 1 to 9 |
| Hollow echoes | only the first is real | rest | `outline: 5` (row 0 stays solid) |
| Tight echoes | in a hurry, stammering | 10 | `step: 0.45, edge: 9` |

Taken by the example films, do not repeat as a signature: a crowd pressed flat against a label, a row let through between the rows of a name, RE: as wide as the frame with its echoes (282); a crowd that was there all the time when the camera pulls back, three upright ways with a word along each, sleepers that get up, "haan." as the row that is no echo (283). Taken palettes: warm sand, ink blue, orange (282); bright yellow, black, white (283); peach, wine, rust (starter). From the references, never rebuild: white capitals on black whose columns open one after another like a wave; one brand word in rows with a black and white bar running over it; a word with coloured mirrored trails; a cookie shaped sign that becomes stripes.

## Six structures

1. **Crowd, one, good crowd.** Too many; the one that was fine; the same law again with a happy word (282).
2. **Louder.** The same word four times, each time more rows. Then the answer, one row, small.
3. **The one that stays.** A wall runs; one row stops. The rest of the film belongs to it.
4. **Rumour.** One row changes its word, the news runs through all; at the end it comes back wrong.
5. **Dying away.** A word with many echoes, with fewer, with none. Silence. Another voice answers (283).
6. **Roll call.** Row after row arrives with the same word; one place stays empty until the last second.

## Colour, type, sound

- Ground first, a tone with a name (sand, peach, butter, chalk, slate), ink very dark with a hue, accent from the other side of the circle. A second ground is the same pair turned round and comes once or twice, each time with a reason.
- Faces: `block` tall heavy capitals, the loud one; `tight` heavy with friendly lower case, `step` 1.45; `round` wide and low (six letters at 940 px are only 120 high), for words of 2 to 5 letters; its B, E and R have pinched joints by design, take `block` if that disturbs you. Another open face: `tools/add_face.py`, then its name into `faces.ts`, the licence into `studio/public/fonts/`, one line into `CREDITS.txt`. One face in a film.
- `track: -10` closes a word at 400 px and more; leave it at 0 else. Look at A V, T A, L Y at full size.
- **Sound echoes too**: one note, `times`, `each`, `decay`: `{ f: 44, s: "tap", note: "E4", times: 5, each: 3, decay: 2 }`. Pushes are `thud`, a gate `rim` and `deep`, waves `tick`, an answer `pluck` on rising `notes: ["D5", "F#5", "A5"]`. All names: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink`. Bed -36 to -39; end it before the emptiest picture (`fall: 8`). Without a voice: pushes on a pulse of 15 or 20 frames, one bar of rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. One word per line of copy, its reason, its law. The hero row. The end. Then the voice cut and the word starts.
2. `new_reel.py`, write the stacks, `echo_check`, 40 small stills on one sheet. Here the film is decided: look for two crowds in a row, for empty halves, for a hero that gets lost.
3. Four stills at full size: first second, turn, signature, end. Would you hang them up?
4. Draft with sound, sheet of 6 frames a second, a fresh critic with stills and the rules above. Expect two or three rounds; both examples stood at about 8 after them, not higher.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 40 stills 20 s, a draft of 28 s film with sound 30 s, final with both copies 1 to 2 minutes. A film one to two hours, most of it words and order.

## Commands

```bash
cd motion-echo-type        # this folder; in the repository A1/motion-echo-type
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every law at rest (30), half way (45), the faces (60)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/echo-type/gallery.ts EchoTypeGallery /tmp/g 30,45,60)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from echo-type --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/echo_check.ts src/v4/reel<NN>/film.ts           # names, values, strobing, accent, when each word can be read; writes reels/<id>/film.json
SCALE=0.25 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,15,30,45        # f0015.jpg ...; SCALE=1 full size (0.4 if left out), FORMAT=png for png
cd ..
ffmpeg -v error -y -pattern_type glob -i '/tmp/s/*.jpg' -vf "tile=10x4:padding=4" -frames:v 1 /tmp/stills.jpg
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound; hear it in out/v4/<NN>_mix.wav
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; needs the mix
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<NN>_draft.mp4 [--scene]   # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # after the final only
ffmpeg -v error -y -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=190:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # ten seconds: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 560,
  look: { ground: "#F2C9B4", ink: "#4A1526", accent: "#B8360F", face: "block" },
  grounds: [{ at: 318, ground: "#4A1526", ink: "#F2C9B4", accent: "#FFF6DC", from: 700, len: 22 }],   // opens from the line y 700; without from: a hard change
  stacks: [
    { id: "no", say: "NO.", x: 540, y: 420, width: 620, rows: 1, step: 1.2, out: 150, keys: [{ at: 20, len: 8, rows: 3 }, { at: 120, len: 12, rows: 1, curve: "glide" }] },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 200, v: [540, -960, 1], len: 36, curve: "glide" }],
  rest_from: 470,          // frame of the last information
  bed: [{ from: 0, to: 560, chord: ["E3", "B3", "G#4"], db: -37, fade: 30 }], sounds: [{ f: 20, s: "tap", note: "E4", times: 2 }],
};
```
World pixels, y down, the first picture is 0 to 1080 by 0 to 1920. A later place may lie anywhere else; the camera goes there. Later stacks in the list lie on top.

- **Row 0 is the voice, rows 1, 2, 3 are its echoes.** Everything is a law over the row number.
- **Stack**: `id say x y` (middle of the letters of row 0), `size` (height of a capital in px) *or* `width` (px at the start), `rows` (1), `step` (1.25, heights of a capital from row to row), `dir` "down" "up" "both" (row 0 in the middle, 1 above, 2 below, 3 above; `rows` is the sum), `align` "c" "l" "r" (what `x` is), `at` and `out` (frames it exists), `ink` "ink" "accent" "ground" or "#14244F", `face`, `track`, `justify: 940` (opens the tracking until each word is that wide), `front: "last"` (later rows on top), `read` (which rows count for the reading check: a number, a list such as `[1, 5]` when the crowd moves, `false` for a crowd nobody needs to read), `last` (frame of the last spoken word).
- All laws and `run`, `awake` may be given as start values on the stack and again in `keys`.
- **Laws**: `squeeze` 0.86 each row flatter, `taper` 0.8 each smaller, `fade` 0.2 each paler, `drift` px to the side, `lag` frames later (delays every key of the stack, also `size`; the last row arrives (rows - 1) times `lag` after the first), `rot` degrees, `outline` px, `edge` px rim of ground round each row.
- **keys**: `{ at, len, curve, ... }` with any of `x y size rows step squeeze drift taper rot lag fade go run gateY reach flat`. Each starts from where the last has come. `rows` may be 0: the word is shut; 0 to 1 opens it.
- **change**: `{ at, say, how, len, each, from, row, col, ink }`; `how` "blind" (default), "push", "cut"; `from` the row where the wave starts (0), `row` which rows change at all: a number, a list, `{ not: 5 }` or `{ not: [5, 6] }`.
- **odd**: `{ row, at, ... }`, `row` a number, a list, "all" or `{ not: 3 }`, in a wall also `col` (0 is the middle one). `x y` px added to its place, `rot`, `s` times its size, `high` times its height (0.05 is a line), `ink`, `outline`, `hide`, `still` (stops as it is at that frame), `each` frames from row to row by distance from row 0, with a list in the order of the list; `len`, `curve`. Several follow each other.
- **gate**: `{ y, reach: 300, flat: 0.04, side: "below", past: "hide" }`. The nearer to the line y, the flatter; `reach` is how far back it is felt; a word that already stands inside it is flat from its first frame, so start with `reach: 1` and key it up. Rows beyond the line are gone, with `past: "free"` they come out whole on the other side.
- **path**: `[[x, y], ...]` a smooth way for row 0; key `go` 0 to 1 sends it, `lag` lets the others follow, `lean: true` turns with the way. `x` and `y` are then not used but must be there.
- **across**: `{ gap, shift, alternate }` repeats each row from side to side; col 0 of row 0 stands on `x`, of row n `n * shift` further right; slide with key `run`.
- **Waiting rows**: `lie: [share of their height, px of air]`, `awake` how many from row 0 on stand upright. `hold: "last"`: `y` is the place of the last row, the stack grows away from its foot (upright, row 0 stands at y - (rows - 1) * step * size).
- `fixed: true` the stack stays on the screen while the camera moves; `behind: true` it is drawn under all blocks, `behind: "bar"` only under the block `bar` and those after it in the list.
- **blocks** (on the film): `[{ id: "floor", ink: "ink", y0: 1200, keys: [{ at: 20, len: 14, y0: 900 }] }]` flat fields with edges `x0 y0 x1 y1` on the screen: floor, door, shutter; also `at`, `out` (take it out when the ground has its colour). `ink: "ink"` turns with `grounds`, a hex colour does not. A word on a block that moves is a `fixed` stack with the same keys on `y`. `fade` goes towards the ground, not towards a block. A block hides what comes to it, a `gate` presses it: use one of them, not both on one edge.
- **Curves**: `even glide soft hand fall cut`. Keys and odd rows take `soft` if you say nothing, the camera `glide`.
- **Helpers**: `sizeFor("BOARDING", 940)` size at which it is 940 wide, `widthOf("NO.", 300)`, `loud([[frame, rows], ...])` and `pushed(y, size, step, [frames])` (`y` where it starts, each frame one step up) give `keys`, `centred(820, size, rows, 1.2)` the `y` of row 0 so that the block stands round 820. Both first ones take a face as third value.
- `<EchoFilm film={film} f={f}>` draws all, its children lie above; `<Echo film={film} f={f} only={["no"]} />` some stacks.

## Checks and traps

- The list "when each word stands and can be read" is the film with the sound off. Read it aloud.
- **Digits are a FAULT**: write numbers as words.
- **The hero jumps**: use one stack for it through the whole film with `keys` and `change`, not a new stack in each scene.
- **A word gets wider when it changes**: `size` stays, not `width`. Take the widest word: `size: sizeFor("KEPT FOR", 940)`. Words of like length look best.
- **Two things change a row at once** (`change` while `high` is small): the new word is not seen. First up, then change.
- **`y` and `odd.y`**: `odd` adds to the place the stack has now. If the stack itself moves later, the row moves with it.
- **A label stands in the way of rows that leave**: put it at the foot and let them leave upward (`dir: "up"`).
- **Empty frame for an instant** between `rows: 0` and the next stack: let them overlap by 4 frames.
- **Large type and a dark second ground**: the accent needs a lighter version there, give it in `grounds`.
- **"the last frames are frozen"**: nothing visible moves in the last 20 frames. Start the last row 20 to 22 before the end with `len: 10`; a row that opens below the frame does not count.
- **It looks like wallpaper**: crowds follow each other. Between two of them one row stands alone; each crowd has its own law and its own word.
- **The flat row looks like a fault**: under 20 px nobody knows that it was a word. `high: 0.15` or `flat: 0.09`, with 10 px of air above and below.
- **A new size while the word is long**: set the size with `curve: "cut"` in the frame in which the row is flat (4 frames after the start of a `change`).

## Other subjects

- **A bakery, "Still warm."** Butter ground, dark brown, brick. WAIT in rows, pushed up every 15 frames; the last push brings WARM in the accent from below, the WAITs shut above it one after the other.
- **A night train, "Everybody sleeps."** Slate, chalk, yellow. SHH with echoes that die away, three times, each time fewer. One row is left and is ARRIVED, in lower case.
- **A choir, "We need one more voice."** Chalk, bottle blue, coral. A roll call of LA on a strict pulse, eight rows; row five is missing (`hide`), and so is its note. In the last second it comes in.
