---
name: motion-dot-field
description: Make a graphic film (1080x1920, 30 fps, 18 to 28 s, or a scene of 5 to 12 s) in Remotion in which hundreds or thousands of equal flat dots are the whole picture. The same dots become a landscape, a crowd, a word, a wave, a ring, a flood that turns night into day. Two modes that change into each other, a still grid whose dots swell and a flock whose dots travel, with one accent dot to follow. Use for dot film, halftone, dot grid, dot matrix, dots become a word, particles form text, swarm, murmuration, crowd of dots, one among many, dots as people, dotted wave, dotted sphere, generative dots, with a voice or with designed sound only.
---

# motion-dot-field

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their word times, notes, sheets and code are. To put a voice in, save it as `studio/public/vo/<id>/vo.wav` with `words.json` (a list of `{ text, start, end, line }` in seconds) beside it. The other skills named here live in `motion-graphics/skills/` and `A1/` of this repository and are not needed.

Examples: `reels/254-english-dot-field` (voice; a nature film, the dots travel; code in `studio/src/v4/reel254/film.ts`) and `reels/255-hinglish-dot-field` (voice; a station announcement, no dot ever leaves its place; `studio/src/v4/reel255/film.ts`). Starter: `studio/src/v4/starter-dot-field/film.ts` (rain at night, 14 s, most parts once; its pictures are examples of parts, not a model of rhythm): read it before anything else. Kit: `studio/src/v4/kits/dot-field/`; every layout on one sheet with `gallery.ts` (Commands).

## When to use, and when not

- Yes: many and one, too much, a crowd that listens, order out of disorder, something that spreads, a rhythm, a place made of nothing but a horizon, a slow change of state.
- No: a few dots that act beside a sentence (`motion-dot-and-line`), a number that must be exact (a chart), a text that is edited (`motion-live-edit`), a departure board (`motion-split-flap`), a product's screens, a portrait or a photograph in dots.
- Test: take one dot out of a still. If the picture is broken, there are too few dots. Take a third out: if nothing changes, there are too many.

## The look, as rules

1. **Everything is dots, all dots are flat and round.** No glow, no blur, no opacity, no trails, no lines between them. Grey is made by size and distance.
2. **One mass.** The dots of the last picture make the next one. Nothing fades in. A dot that is not needed gets small, hides under another or goes back into the ground.
3. **One idea per picture**, and the rest of the frame is bare or a quiet field of small dots.
4. **One accent and one creature.** The accent belongs to the dot that is followed, or to what it did. It is never a decoration of a word.
5. **Two flat colours besides**: ground and dot. When they change places, dots do it (flood), once in the film.
6. **Words from dots are pictures.** One word, 860 to 900 wide, at most three or four in a film. Everything else that is read is small smooth type in the empty part: centred above a landscape, or set left like a sign on a still grid, never both in one film.
7. **Not a display.** No black panel, no letters of 5 by 7 dots, no scrolling, no glowing pixels.

| Thing | Value |
|---|---|
| Still grid | as a landscape `offset`, gap 28 to 40, resting dots 3 to 4.5; when it speaks and drives `square`, gap 20 to 24, resting 2.8. `grid({ gap })` without cols and rows fills the frame: 2,500 dots at gap 32, 5,600 at 20; `film.dots` is its `n` |
| Word by the flock | gap 10 to 15, weight 800, dots of 0.43 to 0.48 of the gap; three to nine letters |
| Word in the still grid | x height at least 7 gaps, strokes 2: across the frame four letters at gap 28 (30 at most), five at gap 20; a thin l or i fails first. Largest dot 0.44 of the gap (only a flood goes to `closed(gap)`), `soft` 0.8 to 1 gap; `snap_word.ts` puts the strokes on the columns |
| Crowd, herd, block | gap 24 to 34, dots 7 to 10; a leader or a followed dot 20 to 40 |
| Smooth type | 96 to 116 px, weight 600, two short lines at most, first baseline 410 to 490; the small line at the end 52 or more |
| Mass on the screen | centre near y 820, may run off the frame below and at the sides |
| Colours | dot on ground 4.5 to 1, accent on ground 2.4, accent against dot 1.5 in lightness |

## Motion

- **A turn of the flock** takes 20 to 30 frames for each dot and 8 to 14 between the first and the last departure. It has a direction with a reason (`order`): down when it falls, right when they travel, out from the place where it happened. `chance` crumbles or rises like a flock of birds: for a loss of order, or for the one great take-off; not twice in a row.
- `spread: 0` means all at once. Keep it for the one line that says so.
- **Rest.** A word stands 24 frames after its last dot has landed, or 10 frames plus 6 for each word if that is longer. A flock at rest breathes with `drift` of 2 to 4 px; a word does not move at all.
- **Swelling** in the grid takes 12 to 20 frames; a wave travels 500 to 700 px long with a period of 70 to 100 frames, that is 6 to 8 px a frame; one that passes once may do 15 to 18. Nothing pulses in time with the voice.
- **What travels, travels**: at 2 to 3 px a frame a thing goes slowly, under 1 it stands still and looks like a mistake.
- **The followed dot** has manners: quick and straight (12 frames) when it rushes, 34 to 40 when it is calm. It hops with weight (12 to 15 frames up and down), at most twice.
- **Camera.** At most two moves in: nearer when one matters among many, zoom 1.3 to 1.7, 40 frames, and back during the next turn so that nobody notices.
- The first frame is a finished picture in which something already moves. The last picture still has a slow wave, a drift or one last hop 20 frames before the end.

## From a line of copy to a picture

1. Ask what the mass is in this film: a plain, a flock, a hall of people, a mailbox, a night. It stays that.
2. For each line, in this order, stop at the first that works: **(a)** something happens to the one dot; **(b)** the mass answers it (makes room, turns its colour, closes in); **(c)** the mass changes its form; **(d)** the mass says a word; **(e)** only the smooth line changes.
3. Look at the still without the line. If a stranger would say "some dots", go back to (a).
4. Two lines in a row never get the same kind of answer.

| Line | Bad | Good |
|---|---|---|
| "He sends to the whole list. All at once." | dots fly out like fireworks | his colour runs over the whole plain; then every dot leaves on the same frame and they are **All** |
| "The filter is watching." | an eye, a shield | a ring of swollen dots wanders over the quiet field and is always where the quick one was |
| "It lands in spam." | red dots, a bin | the word **spam**, with the one in the open bowl of the p; the bowl closes |
| "The next morning." | the ground fades to a light colour | dots swell from one place until they touch and are the day |
| "They go separately." | arrows, coloured groups | five large dots walk over the plain by day, wide apart, the near ones larger, each at the same calm pace |
| "Slowly." | everything in slow motion | from one large dot single small ones go out: one, a gap, one; all else stands |
| "Somebody answers." | a tick, a heart | the last one that went out turns into the accent and comes back; the others are gone |
| "Nobody noticed." | dots shake their heads | one dot goes out in a field of two thousand; hold |

## Devices

Use each once in a film.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Half sun behind a horizon, light on the plain; later the same plain by day | begin, a place, calm | 70 | a grid whose radius is your function of x, y, f (`dawn` in reel254) |
| One dot gets up out of the plain | somebody | 14 | `star` with `near`, `x y r c` |
| Colour runs out from a point | he has told everyone | 40 | `ripple` or a distance, into `c2` and `v` |
| All dots leave on one frame and are a word | all, at once, crash | 13 | `turns` with `spread: 0`, `order: "all"` |
| A ring of swollen dots searches | control, attention | 24 a way | a radius from the distance to a circle, its place from `track` |
| The ring closes | caught, found | 12 | the same, smaller `r` |
| The bowl of a letter closes over a dot | gone, in dry words | 7 | `counterOf`, then a turn to `inside(union(wordShape(..), disc(..)))` |
| Flood: dots swell until they are the ground | morning, turn, too much | 18 to 24 | `flood`, `looks`, a turn with `len: 0` |
| A dot passes and the word stands behind it | somebody writes, swims, sweeps | 40 to 70 | the word times `soft(x, dotX(f) + 10, 110)`, `dotX` the place of the star |
| A word stands up out of the grid | the grid speaks, notice | 14 | `swell` with `textSource`, `turnTo` |
| A wave crosses and leaves another word | change of mind, next | 20 | `turnTo(a, b, at, len, sweep(..))` |
| Wind, breath, sea | time, patience | 70 to 100 a period | `waveSource` |
| Knock: one ring runs out | contact, news, a drop | 30 | `ripple` |
| Large ones walk over the plain, near ones larger, each on its way | grown up, calm, separate | 34 in, then slow | a `star` each with `to`, the field makes room by its radius |
| A leader and its band go through the frame | a team, a train of anything | long | `band` |
| One, a gap, one: single dots leave at a steady beat | patience, the right dose, a drip | 25 a beat | `release` |
| One goes out, turns into the accent, comes back on the same way | an answer | 34 | `star` with `to`, `c2` and `v`; the others get out of the picture |
| A flock rises out of the resting field and is a word; the field stays | birth of a name | 36 | a turn from the field to `join(word, field)`, `order: "chance"`: dots whose place is wanted again stay |
| The lines close up into a block, and the name is what stays of it | together | 26 + 16 | a turn to a fine `grid`, then to `word` in its place |
| One crowd parts into groups | plan, teams | 30 + 10 | a turn from `crowd` to a `join` of crowds, `order: "right"` |
| The mass makes room | respect, danger, privacy | 14 | up to 60 px `avoid` in `live`; for a larger room make the dots there small by their distance |
| Rings that fill one after the other | seats, days, done | 4 each | `rows` or `grid` with `h`, `swell` with `ring` |
| Blocks drive along a track through the still grid, turn corners, are hooked on, stop on one frame | traffic, load, order, on time | 16 to 170 | `convoy`, `rail`, in a `board` |
| Letters drain to empty rings | over, nobody there | 6 each | `h` in a state of `board` |
| Rings from a mouth, and back again | an announcement, its answer | every 20 or slower | `ripple` in `board` |
| A ball that turns | the whole, the world, everyone | long | `ball` |
| The word lacks one dot; the last one hops into its place | complete, welcome | 14 | `letterDot`, `keep(word, disc(..), true)`, `star` with `bend` |
| One goes out | loss, nobody noticed | 8 | `star` with `r: 0`, then `home: true` later |

Taken by the example film, do not repeat as a signature: the sun behind the plain, **All**, the ring that searches, the closing bowl of the p, large ones on the plain that stand together under the name, the flock that rises into the name, the reply that becomes the dot of the i (254); the train that winds through the frame, carriages knocked into **spam**, three trains on time, the invoice on its own line, the time table (255). Taken palettes: petrol, shell, persimmon; marigold, ink, rail blue. From the references, never rebuild: a white swarm on black that runs through signs, a fine dotted ball over a line of black type, a dark wall of flip dots, print inks that overlap.

## Six structures

1. **Night and day.** A place in the first half, a flood, the same place by day in which it is done right (254).
2. **One among many.** One dot from the first to the last frame; the mass answers it in every scene; at the end it is part of something.
3. **The field that speaks.** The grid never moves. Blocks, words and waves run through it, one state after the other behind a front (255).
4. **Too many.** Each picture has twice as many dots as the one before until the frame is closed. Then one.
5. **The shuffle.** One crowd stands in four orders (by age, by use, by who came back, by nothing) and the last order is the point.
6. **The long arrival.** One dot after another comes in through the whole film; words pass above; at the end one sees what they were building.

## Colour, type, sound

- Ground and dot first, as a pair that can change places: petrol and shell, ink blue and mist, aubergine and butter, bottle green and bone. The accent must differ from the dots in **lightness**, not only in hue, or it is lost at phone size.
- One typeface for smooth type and words: `redhat` (round, friendly), `overpass` (road signs, announcements), `rethink` (quiet, wide). Another: `tools/type_outlines.py`, then `addFace("name", json)`. Letters with open forms and even strokes; no serif, no thin weight in dots. Look at a, e, s and g at full size.
- A turn lands with one dry sound for the whole flock (`tap`, `tom`, `deep`), never one for each dot of the mass; a few followed dots that land one by one may each have a soft `tick`. The followed dot has its own note, the same in the whole film (`pluck` or `tap` high up). `air` under a flood. The bed is away in the moment of loss. Everything in one key.

## Steps

1. What is the mass, who is the one dot. Copy, then the voice: `voice_lines.py` cuts whole lines, `voice_onsets.py` gives word starts in frames. Without a voice: a pulse of 14 to 18 frames, landings on it.
2. `new_reel.py`. Put all frames into `T` in `film.ts` and use the same names for turns, star, lens, says and sounds.
3. Write the layouts, one by one, with a still of each. Then the turns between them.
4. `dot_check` after every change: it reads the words like a phone does. Four stills at full size: first frame, turn, signature, end.
5. Draft, `shimmer`, a sheet of 6 frames a second, every turn frame by frame. A fresh critic with stills and the rules above.
6. Final, all checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, twenty stills 15 s, draft of 28 s with sound and checks 45 s, final with both copies 2 to 3 minutes. A film 1 to 2 hours.

## Commands

```bash
cd A1/motion-dot-field        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
# export REMOTION_BROWSER=/path/to/chrome     only for a Chrome of your own: one in /opt/pw-browsers is found, otherwise Remotion downloads one

# every layout of the kit on one sheet, with its name
(cd studio && SCALE=1 node stills.mjs src/v4/kits/dot-field/gallery.ts DotFieldGallery /tmp/g 0)
# new film
.venv/bin/python tools/new_reel.py --from dot-field --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/dot_check.ts src/v4/reel<NN>/film.ts              # words readable, dots in the type, contrast, sizes; writes reels/<id>/film.json, so a check of the starter makes a folder you can delete
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
bun ../tools/snap_word.ts late 400 74 800 20 overpass 800      # word, size, left edge, middle, gap: a Lettering whose strokes lie on the columns of a still grid
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for 14 s or less: `rest_from` then has to lie in the first two thirds
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft     # out/v4/<NN>_draft.mp4, half size; run flow_sound first and <NN>_draft_sound.mp4 lies beside it
.venv/bin/python tools/shimmer.py out/v4/<NN>_draft.mp4 ; .venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
setsid nohup tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> > /tmp/render.log 2>&1 &    # out/v4/final/, with sound, two copies; `encode` at the end of the line when only the sound has changed
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4        # needs both, from the same sources
.venv/bin/python tools/qa.py out/v4/final/<file name>.mp4 --shots reels/<id>/shots.json --out out/qa      # shots: [{ "id": "1_open", "from": 0, "to": 69 }, ..]; size, sound, jumps, stills of every cut
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=230:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg      # 7 seconds a sheet, then -ss 7, 14, 21; ten seconds in one: -t 10, tile=10x6
```

A line that begins with FAULT has to go; NOTE is for your eye.

## How the kit thinks

- A dot is `{ x, y, r, c, h, c2, v }`: colour name of `look` or hex, `h` a hole (0.7 is a ring), `c2` a second colour that swells inside by `v`.
- A **layout** is `{ n, at(i, f) }`. `film.start` is the first, `film.turns` leads to the next: `{ at, to, len: 24, spread: 10, order: "out", about: [x, y], bend: 0.08, curve }`. `order`: `left right up down out in all chance` or your function of a dot. A layout with fewer dots than `film.dots` is filled up with dots that lie exactly under others; with more it is an error. The ways are found by the kit, short and without crossing. `own: true` keeps each dot on its number: for two states of the same grid. `under: true`: dots sink where they are and come up in the new place (or `under: (to) => to.y > 1300` for some of them); the only clean way from a word to a flood or to a field with nearly nothing in it.
- `film.star` is a list of followed dots: `{ near: [x, y], keys: [{ at, x, y, r, c, len, curve, bend }] }`. A key names only what changes. `to: (f) => ({ y: .. })` with `len: 0` for a motion of your own, `len: 0` holds at once: use it for a dot that is there from frame 0. `home: true` lets it fly to where its dot is in the mass now; in a still grid that is the place it came from, so to end elsewhere use a last key with `r: 0`, and a second star to come back. `f` is always the frame of the film. While it is followed, the mass lacks it; `twin: true` leaves a dot in its place, needed in a dense field. Several are fine (`star: PLACES.map(([x, y], k) => ({ near: [x, y], twin: true, keys: [..] }))`, up to about twenty); write where each one is as one function `(k, f) => ({ x, y, r })` and use it for the star and for the room in the field.
- **Flood**: `flood(gridLayout, { at, len: 22, x, y })` round the grid that stands there; a word in it stays until the front comes. On D = at + len: `looks: [{ at: D, look }]` with ground and dot changed over, and a turn `{ at: D, to: the next field, len: 0 }`, whose dots begin at 0 and grow (`r * lin(f, D, D + 12)`). Same D twice. Give followed dots back before D. If a word of the flock stands before it: first `{ at, to: flood(grid({ gap: 32, kind: "offset", dot: 0 }), { at, .. }), len: 8, spread: 12, order: "out", about: [x, y], under: true }`.
- `film.lens`: `{ at, v: [x, y, zoom], len, curve }`, x, y is the point in the middle of the frame. Smooth type stays on the glass.
- `film.says`: `{ say, in, out, y, size }`, y is the baseline, `in` a frame for the whole line or a list with one for each word, `out: film.frames` stands to the last frame, `cut: true` stands from the first frame, `x align color wght last over`.
- `film.reads` (may be empty, like `turns`): every word made of dots, `{ word, p, from, to }` with the same lettering `p` as in `word()` or `textSource()`; the check needs it. `ink: "ground"` when the dots leave the word open; `intact` when something happens to a letter later.
- `film.last` is a function on every dot after everything else: `(d, i, f) => d`.
- `rest_from` is the frame of the last information. `bed: [{ from, to, chord: ["D2", "A2", "F3"], db: -36, fade: 30 }]`, `sounds: [{ f, s: "tap", note: "D4", db: -22 }]`, names in `tools/flow_sound.py`.

**The still grid as a stage.** When no dot is to leave its place, do not use `turns`: tell the film as states of one grid, each taking over behind a front. A state gives size, colour and hole of the dot at x, y; `turns: []`.

```ts
import { board, convoy, over, rail, roomFor } from "../kits/dot-field/convoy";
const path: [number, number][] = [[-300, 700], [980, 700], [980, 900], [-300, 900]];      // right angles; edges of a block between two columns
const train = convoy({ path, wide: 140, cars: [{ len: 220 }, { len: 220, c: "accent" }], head: (f) => 14 * f });   // len, gap, c, push(f), on(f)
const says = [..], room = roomFor(says, face);                                              // the grid makes room for the type while it stands
start: live(board(grid({ cols: 54, rows: 96, gap: 20, dot: 2.8 }), [
  { at: 0, state: (x, y, f) => over({ r: 2.8 }, train(x, y, f, 2.8, 9)) },                  // the largest wins
  { at: 90, by: sweep({ at: 90, len: 16 }), state: (x, y, f) => ({ r: 2.8 + 6.2 * letters(x, y, f) }) },   // letters = textSource(..)
]), (d, _, f) => ({ ...d, r: d.r * (1 - room(d.x, d.y, f)) })),
```

## Parts, one line each

```ts
import { grid, word, swell, .. } from "../kits/dot-field/core";      // film.ts takes everything from core
grid({ cols: 36, rows: 72, gap: 32, kind: "offset", dot: 3.4 })       // the whole frame
word("Late", { font: "redhat", width: 880, y: 820, wght: 800, gap: 13 })   // or dots: 2400, or strokes: 3 (rows in an upright stroke, cleanest for a name) instead of gap
inside(minus(disc(540, 820, 300), box(540, 820, 80, 700)), { gap: 20 })     // any flat form; way: "grid" for a plain honeycomb
crowd({ n: 400, x: 540, y: 900, gap: 32, dot: 9, wide: 1.2 })
band({ head: (f) => 200 + f * 2.4, path: (x) => 820 + 24 * Math.sin(x / 150), n: 40, rows: 3, gap: 23, lead: 40 })
release({ head: (f) => 240, y: 820, at: 20, beat: 25, pace: 5.2, dot: 13 })        // dots leave one by one
ring({ r: 260, rows: 3, gap: 22 })      ball({ n: 1500, r: 290, dot: 6.5 })
rows([{ n: 48, x: 120, y: 700, cols: 12, gap: 34 }, { n: 48, x: 120, y: 900, cols: 12, gap: 34, h: 0.7 }])
join(a, b)      keep(field, disc(540, 820, 300), true)      placed(a, { x: (f) => f * 2, scale: 1.2 })
live(a, drift(3))      live(a, (d, i, f) => avoid(d, 540, 820, 160 * soft(f, 40, 14)))
swell(field, textSource("wait", { font: "redhat", width: 900, y: 820, wght: 800, soft: 30 }), { min: 3.4, max: 14 })
swell(field, waveSource({ angle: 90, length: 700, period: 80 }), { min: 3, max: 12 })
swell(field, turnTo(sourceA, sourceB, 120, 20, sweep({ at: 120, len: 20, angle: 0 })), { min: 3, max: 14 })
swell(field, most(ripple({ at: 30, x: 540, y: 820 }), lightSource({ x: (f) => 200 + f * 4, y: 700, r: 150 })), { min: 3, max: 15 })
swell(seats, shapeSource(box(300, 820, 500, 900), 40), { max: 14, ring: 0.72 })        // empty rings that fill
const p = counterOf("open", 0, lettering), i = letterDot("wait", 2, lettering);         // the inside of a letter; the dot of an i; both { x, y, r }; letterBox("cold", 2, lettering) gives { x0, y0, x1, y1 }
```

A source is `(x, y, f) => 0..1`; angle 0 runs to the right, 90 down. Defaults: wave length 520, period 90; ripple speed 26, width 130 px; light soft 90; sweep len 20, soft 160. **Water** is two waves, `times(waveSource({ angle: 78, length: 620 }), waveSource({ angle: 118, length: 800 }))`; one alone gives stripes. Sources join with `most times flip scaled turnTo`; shapes are `disc box pill polygon union minus wordShape`. For a surface of your own: `live(field, (d, i, f) => ({ ...d, r: myRadius(d.x, d.y, f) }))`, a dot under 0.25 is not drawn. Curves, 0 to 1: `soft(f, at, len) glide(f, at, len) settle(f, at, len) land(f, at, len)`, but `hand(f, from, to) lin(f, from, to)`; `mix(a, b, t)`; `track(f, [{ at, v: [x, y], len, ease }])` for a place that goes from key to key. Components, only for something the data cannot say: `<Stage f film>` draws all; `<Scene> <Field> <Says> <Dots dots look>` are its pieces.

## Checks and traps

- **A word that reads on your screen and not on the phone.** `dot_check` compares each letter at 270 px with the alphabet. Under 0.72 make the word larger or the gap smaller, not the dots fatter.
- **A flash of one frame at the flood**: `looks` and the turn with `len: 0` are not on the same frame; `flashes.py` finds it. A hole in it: a followed dot was not given back.
- **A torn curtain.** A word that turns into a field pulls its dots through the frame. Use `under`.
- **Letters come in one by one** in a centred line and hang to the left while it grows. Bring the whole line on its first word; lines of a pair 6 to 20 frames apart; a list for `in` only when the words are far apart in time.
- **A swarm.** `chance`, long `spread` and a bend above 0.15 together. Take away two of them.
- **Beating.** A grid with a gap under 18 px on the screen, or a whole grid that slides. Let the dots swell instead of moving the grid.
- **The mass covers the line.** Start the field below the type: `live(field, (d) => ({ ...d, r: d.r * soft(d.y, 540, 120) }))` fades it in from y 540 on; do not cut a box into it. The type stays on the glass: when the camera goes nearer, look where the horizon goes.
- **The accent is everywhere** by the middle of the film, and then says nothing.
- **Pretty and empty.** Waves for their own sake. Every movement needs a cause one can name.
- **An LED sign after all.** Letters in a still grid whose strokes fall between two columns get a grey edge of half swollen dots. `snap_word.ts`, gap 20, full dots.
- **A gap in a bend.** While a train drives round a corner its blocks are cut like wedges; let it come to rest with the gaps on straight track.
- **Rings that hum.** Ripples every 12 frames shimmer, every 20 do not.
- Two renders at once on one machine: one of them hangs.

## Other subjects

- **A blood donation service, "Someone like you."** The mass is a town: two thousand quiet dots, bone on dark bottle green. One goes out; nobody notices. A knock runs out from it; here and there one swells, far apart. They come, not many, twelve, and stand around the gap. It comes back. "It takes twelve strangers."
- **A swimming bath in winter, "Not in here."** Mist on ink blue, **cold** in the still grid. One dot stands on the l, hops, dives into the o: from there the flood, warm cream. It swims a length, turns, and writes **open** behind it. Structure 3.
- **A school choir, "We need basses."** A crowd in four rows, butter on aubergine. When it sings, a swell goes through it and there is a gap at the lower left, every time. The word **ah** with a hole in the a. One late dot hurries in along the edge. The swell is whole.
