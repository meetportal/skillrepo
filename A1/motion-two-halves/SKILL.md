---
name: motion-two-halves
description: Make a flat, exact film (1080x1920, 30 fps, 18 to 28 s, or a scene of ten) in Remotion in which the frame is cut once by one straight border and the two halves answer each other. The same layout on both sides in exact register so that the one difference jumps out; the border pushes, creeps, hesitates, leans, turns from upright to level and wins the argument; words come out of the border, cross it and change their ink on it; things are handed over or swallowed. Two flat grounds, one heavy face. Use for split screen, two halves, comparison, before and after, same thing two fates, question and answer, this or that, us and them, two customers, two mornings, drag the divider, side by side, with a voice or with sound only.
---

# motion-two-halves

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/298-english-two-halves` (one sheet is two, two fates, and laid on the border they are one again), `reels/299-hinglish-two-halves` (who asks for everything gets "mana."; the border creeps through it letter by letter until it says "bharosa"). Starter: `studio/src/v4/starter-two-halves/` (two people, one blanket, 18 s). Kit: `studio/src/v4/kits/two-halves/`; every part on one sheet: `gallery.ts` (Commands), every item on it can be copied from `gallery-film.tsx`.

## When to use, and when not

- Yes: one thing with two outcomes; a question and its answer; two people who want the same; before and after; now and later; a balance that shifts; something that holds while the other side falls.
- No: fighters with scores (`motion-versus-split`), many bands (`motion-stripes`), a meaning that lies in the overlap (`motion-two-inks`), claim and verdict with a stamp (`motion-myth-or-fact`), three or more options (`motion-plain-list`).
- Test: say the film as "the same X, but here ... and there ...". If you cannot name what is **the same**, there is no register and no reason for two halves. If you cannot name what the border **is** (a domain, a duvet, midnight), it will only be a layout.

## The look, as rules

1. **One border, straight and exact.** No drawn line on it, no handle, no arrows, no glow. It is the edge between two colours.
2. **Two flat grounds that are both worth living in.** Opposite in temperature, 2.5 to 5 to 1 against each other. One ink a half. Never red against green, never grey for the loser: the words decide who is right.
3. **Register.** What is the same stands at the same place from the seat of its half (`side: "both"`), to the pixel, and moves in the same frame. Then one difference at a time.
4. **One object is foreign to both grounds** (white paper, one accent) and looks the same on both. It is what the film is about.
5. **The border is the only camera** and it always means something: more room is more power, a lean is doubt, level is settled.
6. **One half speaks at a time.** The other stands still. It does not fade and does not wait visibly; stillness is its part.
7. Nothing fades in. It comes out of the border, over the edge, or is uncovered by the border.

| Thing | Value |
|---|---|
| Level border | y 785: both halves get 515 px of the reading zone; seats at y 525 and 1045 (`apart` 260) |
| Upright border | `angle: 90`, x 540; seats at x 270 and 810, y 785; words 400 px wide, x 70 to 470 and 610 to 1010, so 5 letters at 150 to 190, stacked words 0.96 of the size apart. Figures and furniture may stand below the reading zone, a table edge near y 1500 |
| Slant | `angle` or `lean` 8 to 30; under 6 it looks like a mistake |
| Key word | 200 to 400 px, one measure for all: `fit(say, 900, 400, style)`, flush left at x 90 or centred |
| Word across the border | 190 to 430 px; capitals' middle on the border: base line = border + 0.35 of the size |
| Second text | 86 to 130 px with `track` -0.018; smallest 44 |
| Sheet | 720 by 270 px with one word at 180; on the border `s` 1.15 |
| Room to the border | 60 px, or exactly on it: a word without tails whose base line lies 5 px above stands on it |
| Reading zone | x 70 to 1010, y 270 to 1300, tails included; the lower third takes what falls and what comes |
| Sizes | three in a film, plus the one across |

## Motion

- Out of the border: 9 to 14 frames, `soft`; back into it 7 to 10, `leave`. Word by word with `beats`.
- A push of the border: 16 to 24 `glide`; uncovering lines one after the other 26 to 36 `hand`, so that each line is free when it is spoken. Turn by ninety degrees 26 to 30 `hand`. `heavy` for the one move that decides: it goes 3 percent too far and settles. At most one border move in two seconds.
- The same thing in both halves: same frame, same curve. A delay (`late`) of 6 to 14 frames reads as echo, over 20 as answer.
- Joining on the border: both parts come to it 50 px out of line (18 frames), stand for half a second, `snap` in 7 on the word. The only overshoot of a word.
- Falling: tip 11 degrees with `snap` 14, hang 12 to 20, then `leave` 20 with more turn, out below.
- First frame: a slanting border that comes level in 20 frames behind something that already stands. Last second: one small act in one half, the other still.
- Rest 10 frames plus 6 per word, counted from when the word can be read (about 7 frames after `in.at` of an arrival of 12), not from `in.at`. **Ten seconds** hold one difference, two moves of the border and about ten words; the last information stands for a third: in 300 frames it can be read from 200 on at the latest (`rest_from: 200`), and one small act comes near 270, or the rest is dead. A timetable that works: 0 the same thing stands in both halves, 45 the difference above, 75 below, 110 the border moves, 150 the joining, 186 the name arrives, 270 the small act.

## From a line of copy to a picture

1. Write the line twice, one under the other, and cross out what is equal. What is left is the difference: it gets the movement. What is equal gets the register.
2. For each line ask, and stop at the first that works: **(a)** the same picture stays and only the ground under it changes; **(b)** something happens in one half and pointedly not in the other; **(c)** the border does what the line says; **(d)** one half asks, the other answers in the same place; **(e)** only the word, across the border.
3. Plan the joining of the two halves once: the moment they turn out to be one. That is the signature, near the first third or at the end.
4. Say early what each half stands for, in words, and keep grounds and sides from first to last frame.

| Line | Bad | Good |
|---|---|---|
| "Same email, two results." | left red cross, right green tick | one sheet becomes two in register; one is driven into the border, the other gets an answer |
| "Nothing in the copy changed." | a list of equal signs | the upper half of one sheet and the lower half of the other are laid together and fit |
| "Your domain, or its own domain?" | two columns of bullet points | the border sweeps over three lines: two change, "domain." stays and only changes its ground |
| "It never touches you." | a shield | below, "wrong" tips and falls out of the frame; above, a word stands on the border and does not move a pixel |
| "He wants it all today." | a big man and a small man | his half pushes the border over the other one's sentence in the middle of a word |
| "We agree." | two hands | the border is gone: both grounds turn to one colour (`tones`), the sentence has been one all the time |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| One becomes two | same thing, twice | 16 | `side: "both"`, a `y: 260`, b `y: -260`, keys to the seats |
| Two halves make one | nothing was different | 18, rest, 7 | the same back again, `x` -50 and 50, then `snap` |
| Ground changes, thing stays | only where it stands | 30 to 36 | the same frame place in both halves: y minus seat; the border sweeps |
| One difference in register, or one place used again | not quite the same | 0 if the words are equal, else b 10 or more later | `side: "both"`, `b: { say: "..." }` |
| One falls, one does not notice | safe | 50 | item in `b` with `rot`, `leave`; a word in `a` that stands on the border |
| The other answers in the same place | reply | 20 to 30 wait | `b: { say, in: { at } }` or `late` |
| Word across | belongs to both | 11 to 14 | `side: "across"`, `in: { from: "border" }` |
| Across, and not the same word | hot is not | 30 | `across` with `b: { say: "not" }`, the border rises through it |
| Push | I want more | 16 to 24 | border key, `carry: 0`: the words of the other are covered |
| Push and carry | both move on | 20 | border key with `carry: 1` |
| One word eats another | no becomes yes | 8 a letter, rest 3 to 4 | two words of one size on one base line, `a` flush left, `b` flush right; border keys at `gapOf(say, style, left, n)`; the old word alone for 12 frames first |
| Name cut between its parts | two things, one name | 26 | `across` and `x: gapOf("Mailinfra", style, 90, 4)` |
| Hesitate | not sure, then yes | 46 | `...hesitate(at, { from, to })` |
| Creep | a little every day | 14 a step | `...creep(at, { from, to, steps })` |
| Knock | something landed there | 12 | `...knock(at, { from, px })` |
| Lean and level | in question, settled | 20, 8, 20 | `...tip(at, { by })` or `lean` keys |
| Quarter turn | another way to see it | 26 to 30 | key `angle: 0` or `90`; contents go along |
| Swallowed | gone, spam | 9 | a key that moves it past the border, or `out: { to: "border" }` |
| Driven in by a word | that was the verdict | 12 | word `in: { from: "edge", curve: "leave" }`, thing `leave` one frame behind |
| Handed over | now it is yours | 20 | `handOver({ kind: "disc", r: 120 }, { from, to, at })` |
| Thrown over | take it, and back | 16 to 22 | `side: "across"`, disc, `keys: [...hop(at, { x, top, y })]` |
| Mirror | as above, so below | any | `mirror: true` |
| Steps back | you speak | 12 | `quiet: [{ at, a: 0.6 }]`; sparing, stillness is better |
| Halves become one | agreed, over | 14 to 20 | `tones` with equal grounds, or the border leaves the frame |
| Light goes out in one half | later, night | 40 to 66 | `tones: [{ at, len, b: { ground } }]` |

Taken by the example films, do not repeat as a signature: the white sheet that is two and then one, "domain." under the sweeping border, a name that sets the leaning border level, an address on the sheet that gets the answer (298); a border that eats one word and leaves another, a disc that hangs from the border, a name split into its two halves (299); the blanket pulled from side to side (starter). Taken palettes: pale blue and terracotta (298); cream and maroon with saffron (299); sand and cobalt (starter). From the references, never rebuild: athletes whose bodies run on across a middle line; a round handle dragged over a photograph; a search field that is asked and answers.

## Six structures

1. **Same, same, same, but.** Three equal beats in register, then one difference; the rest of the film explains it; in the end both are one (298).
2. **Tug of war.** The border goes from one to the other, each time further, until a third sentence makes the fight needless (starter).
3. **Question and answer.** A asks, B answers. The waits get longer. The last question is answered by the name.
4. **The slow win.** One half is loud and large, the other creeps; nobody mentions it until it has the frame (299).
5. **Turned.** First upright, two people beside each other; a quarter turn, and one is above: now it is about the ground they stand on.
6. **One half is silent.** Everything happens below. The upper half has one word and holds it to the end.

## Colour, type, sound

- Choose the grounds first, as two rooms: pale and deep, warm and cool (chalk and slate blue, sand and cobalt, pale blue and terracotta). Ink of the pale one near black with its tint, of the deep one white or cream: 4.5 to 1, 3.8 for large words. The check prints both. An accent is `second` in one half only, or the object.
- One heavy grotesque, lower case. In the kit: `instrument` (Instrument Sans, 400 to 700, also `wdth` 75 to 100 for long words), `funnel` (Funnel Display, 400 to 800, rounder), `madefor` (Wix Madefor Display, 400 to 800, wide). `track` -0.035 for key words, -0.018 under 130 px; `funnel` needs -0.008 always, its spurs touch. With tight letters give the words room: `space: 0.04`. Two faces only if the two halves are two people.
- Another face: a variable woff2 and its licence into `studio/public/fonts`, then `.venv/bin/pip install -q uharfbuzz fonttools brotli`, `.venv/bin/python tools/type_outlines.py studio/public/fonts/<file>.woff2 --wght 400 800 --out studio/src/v4/kits/two-halves/<name>.json`, and in `film.ts` `import json from "../kits/two-halves/<name>.json"; import { addFace } from "../kits/two-halves/type"; addFace("<name>", json);`, then `font: "<name>"`.
- Look at each word across the border at full size: a border through the middle of a bar (e, t, f) makes a hairline. Move it 4 to 8 px.
- Sound: each half has its own note, a fifth apart; together they are a chord, kept for the joining. Border: `slide` while it moves, `press` or `thud` where it stops. `drag` when it is pulled against will. Words `tap`, -28. Joining `click` and `pluck`. Others: `tick key deep glass pop air draw stretch rim tom hat peel pin`. Bed -36 to -39, silent for the joke. Without a voice put the border moves on a pulse of 20 or 30 frames.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` (see the examples) and run `tools/voice_lines.py`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py` gives the word starts in frames. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

```bash
.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>
.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>
```

## Steps

1. One sentence: what is the same, what differs, what the border is. Two grounds. The joining. All frames into `T` in `film.ts`.
2. `new_reel.py`, border keys first, alone: is the film already there when only two colours move? Then words, `halves_check`, twelve stills.
3. Four stills at full size: first frame, the one difference, signature, end. Would you hang them up?
4. Sounds, draft, sheet of 6 frames a second, border moves frame by frame; a fresh critic with stills and the rules above. Expect three rounds; the middle is always the weak part.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 10 to 20 s, a draft of 28 s film half a minute, final with both copies about 2 minutes. A film one to two hours, most of it the idea and where words stand.

## Commands

```bash
cd A1/motion-two-halves        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

(cd studio && SCALE=0.9 node stills.mjs src/v4/kits/two-halves/gallery.ts HalvesGallery /tmp/g 20)        # every part on one sheet
# new film: a copy of the starter, 540 frames long: replace its items, sounds, bed, `frames` and `rest_from`, keep the shape; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from two-halves --id <NN>-english-<slug> --comp <Comp>
cd studio
bunx tsc -p .
bun ../tools/halves_check.ts src/v4/reel<NN>/film.ts          # names, values, contrast, when each word can be read, rests of the border; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { a: { ground: "#F2D7A2", ink: "#1E2A5A" }, b: { ground: "#3350C4", ink: "#FFF6E4", second: "#FFC857" }, sheet: { paper: "#FFFFFF", ink: "#1E2A5A" }, font: "madefor", wght: 800, track: -0.045 },
  border: { x: 540, y: 785, angle: 0, keys: [{ at: 60, len: 20, curve: "heavy", y: 1300 }, ...tip(200, { by: 9 })] },
  items: [
    { side: "both", kind: "word", say: "tea", x: 0, y: 70, size: 380, in: { at: 4, from: "border" }, out: { at: 58, len: 8 }, b: { say: "ten", in: { at: 24, from: "border" } } },
    { side: "across", kind: "word", say: "both", x: 540, y: 890, size: 430, in: { at: 90, from: "border" } },
  ],
  rest_from: 420,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D3", "A3"], db: -38, fade: 30 }], sounds: [{ f: 62, s: "slide", len: 18, db: -26 }],
};
```
Pixels, y down. `a` is above a level border and left of an upright one. The list order is the order of the layers inside a half.

- **side**: `both` one in each half, `x y` from its seat (0,0 is the middle of the half's reading room); `a`, `b` only there; `across` once in the frame, `x y` in frame pixels, each part in the ink of its half; it never moves with the border, only its ink does, also in a turn; `over` above both, never cut. Everything except `over` is cut at the border.
- **from a place in the frame to one in a half**: take the seat off. Level border at 785: `y: 742 - 525` in a, `742 - 1045` in b, x minus 540. Upright at 540: x minus 270 or 810, y minus 785. `const A = 525, B = 1045;` at the top of `film.ts` keeps it readable. Same place in both halves, so that a sweep changes only the ground: `y: 742 - A, b: { y: 742 - B }`.
- **kind**: `word` (`say`, `\n` for lines, `size`, `align` "c" "l" "r", `lead`, `track`, `space` (extra between words, 0.04 em for tight setting), `wght`, `wdth`, `font`, `pairs: { "rd": -0.01 }` in em; y is the base line of the first line), `sheet` (`w h round`, `say`, `size`; `tone` the paper, `write` the word; with `align: "l"` or "r" the word keeps `pad` px from the edge), `disc r`, `ring r line`, `box w h round` (x y is the middle), `half r face` (x y is the middle of the flat side; `face` "top" "bottom" "left" "right" is where the round back looks), `path d` (own SVG outline with M L C Q Z in absolute numbers, 0,0 its point: a person from above is a disc, from the front `d: "M-60 0L-60 -150C-60 -235 60 -235 60 -150L60 0Z"` and a disc of r 42 at y -270).
- **all**: `x y rot s`, `tone`: "ink" "second" "ground" "other" (ground of the other half) or "#F6EEDD"; `id`; `show: [first, after last]`; `set: true` not a fault if cropped, covered or too short (the check still lists it with "(set)"); `last` frame of the last spoken word; `turns: true` leans with the border; `with: "id"` goes with that thing, x y then from its own point; it takes over place, turn, `s`, arrival, leaving and `show`, in each half from its partner there.
- **a**, **b**: the list of differences; any of these, also whole `keys`, `in`, `out`, `show`. What is not named is the same. `late: 12` b does all of it 12 frames later. `mirror: true` b is mirrored at the border, letters stay readable.
- **in**, **out**: `{ at, len, from or to, curve }`; ways `border` (default), `edge` (away from the border), `left right top bottom` (wiped open from there), `cut`. Lengths 12 and 10. `beats: [f, f, f]`: one frame a word; `in: { from: "left", len: 9 }` then says only how, without `at`. Without `in` a thing is there from frame 0 or from `show`.
- **keys**: `[{ at, len, curve, x y rot s w h r line round, tone }]`, only what changes. Later keys take over from where the thing is.
- **border keys**: `{ at, len, curve, x, y, angle, lean, apart, carry }`. `carry` 0 (default of x, y): the seats stay, things are covered and uncovered. 1: contents go along (default of `angle`; give `carry` in the same key and it holds for both; with `carry: 0` on a quarter turn the seats never move and the whole film can be placed from the same two). `lean`: degrees on top, contents stay. `lean: -16` on `border` itself and a first key `{ at: -2, len: 20, curve: "soft", lean: 0 }` is the slanting first frame. Level borders move by `y`, upright ones by `x`. Whole numbers at rest.
- **tones**: `[{ at, len, a: { ground, ink }, b: { ... } }]`. **quiet**: `[{ at, len, a: 0.6 }]`, back with `a: 0`.
- **live**: `(f, now) => ({ y: now.y + 6 * Math.sin(f / 20) })` on an item or the border.
- **Curves**: `glide soft hand leave snap heavy even cut`.

Ready border moves, spread into `keys`: `hesitate(at, { from, to, axis, wait, carry })`, `knock(at, { from, px, axis })`, `tip(at, { by, len, wait })`, `creep(at, { from, to, steps, every, len, axis, carry })`; `axis: "x"` for an upright border. `hop(at, { x, top, y, len })` goes into the `keys` of a thing. For measuring: `fit(say, width, max, style)`, `widthOf(say, style)`, `gapOf(say, style, left, n)` (border between letter n and the next of a word flush left at `left`) from `type.ts`, style `{ font, wght, track, space, size }` must be the one of the word (`fit` needs no `size` and gives a fraction, that is fine); `borderAt(film, f)` (its `.seats.a` is the seat), `shareOfA(film, f)`. `<Halves film={film} f={f} />` draws it.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud.
- **"can never be read"**: the word lies over the border, over another word of the same ink, or its `show` begins when the border has not yet uncovered it. Things that were only covered come back when the border goes back: give them `out` or `show`.
- **"both halves say something new at once"**: 9 frames between two different new words at least; 20 is better.
- **A word crosses another on its way out of the border**: a thing next to the border is in the way. Use `edge` or a wipe for the second one, or let the first leave.
- **Swapping one word in a line**: wipe it `top` out and `bottom` in; out of the border it would cross the line between.
- **Part of a word in register** ("pass" in a, only "a" in b): `x = L + widthOf("pa", style) - widthOf("a", style)`, all `align: "l"`, L the left edge.
- **Letters that fly over words of the same ink** are mud: move them in the other half, or under the line, or one line at a time.
- **Items made with `map`**: start the array `const more: Item[] = [...]` (type from `film.ts`), and write `list[i]!`, the type check is strict.
- **The border stops in the middle of a word** of one half: cover it all or not at all, or make it `across`.
- **The rest of the frame is empty** after a push: that is right for 20 frames, then something must use the room.
- **Text set to one measure gets sizes by chance**: two lines whose sizes differ by less than a third must be made equal.
- **Greying out the silent half** looks like a slide deck. Leave it, and give the other the movement.
- **Captions again**: when the voice explains, keep the object in the picture (a small tag on it says what became of it) and let the ground change under it. Every critic of both films found the middle the weakest part.
- **Two white sheets slide into each other** and melt into one white area: let them meet edge to edge at the border, or out of line by 40 px, never one over the other.
- **Something flies through the thing between it and the border**: put the one that arrives earlier in the list, then it comes out from behind.
- **What stands on the ground of the upper half** hangs in the air in the lower one, which runs on to y 1920: give it a body that leaves the frame, or let it stand on nothing in both.
- **A sweep** leaves 160 to 360 px of the other ground: the other is still there. All of it only when that is the message.
- "the last frames are frozen": the last act ends 6 to 12 frames before the end, or settles 6 px over 30 frames.

## Other subjects

- **A bakery, "Yesterday's bread."** Level, chalk and deep plum. "fresh" stands in both halves in register. The border creeps up in six steps; where it has passed, "fresh" reads "half price". The last loaf: "gone", across.
- **A language school, "You understood that."** Upright, oat and petrol. Left a foreign word, right nothing. The left word is handed over, turns to the other ink at the border, and is the same word in the second language. Each time the right half waits less.
- **A railway, "Door to door."** Slanting. "home" and "sea" at the ends, a disc is handed from one to the other; the border comes level under it and is the horizon. Name on it.
