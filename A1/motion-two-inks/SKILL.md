---
name: motion-two-inks
description: Make a flat, exact film (1080x1920, 30 fps, 18 to 28 s, or a scene of ten) in Remotion printed with two transparent inks, in which everything that matters happens where they overlap. Discs, boxes and big words glide over each other, the third colour appears and with it the word; half a word lies on each plate and is whole only in register; plates slip and snap, flood the frame, are wiped off, run out of ink. True multiply on warm stock, solid forms, one heavy face. Use for overprint, two colour print, riso or screen print look without grain, two circles meet, Venn diagram that speaks, trading circles, misregistration, colour separation, a meeting, a match, a yes, before and after, two sides that agree, with a voice or with sound only.
---

# motion-two-inks

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/268-english-two-inks` (a sender and an inbox cross all the time; once, the crossing is a word), `reels/269-hinglish-two-inks` (a strange plate, bent by force, then completed by five plain bars: it says "reply"). Starter: `studio/src/v4/starter-two-inks/` (a museum that opens at dusk, 18 s). Kit: `studio/src/v4/kits/two-inks/`; every part on one sheet: `gallery.ts` (Commands), every item on it can be copied from `gallery-film.tsx`.

## When to use, and when not

- Yes: two sides that meet, miss, agree, cover, need each other; a thing that is true only in the middle; something that is nearly right and then right; one side that is too much for the other.
- No: opaque posters that cut from one to the next (`motion-shape-posters`), a page of news (`motion-newsprint`), two halves that compete side by side (`motion-versus-split`), light that glows through (`motion-soft-light`).
- Test: name the two inks as two parties ("sender" and "inbox", "day" and "night", "want" and "need"). If the overlap of the two has a meaning, it belongs here. If you want a third ink, the idea belongs elsewhere.

## The look, as rules

1. **Two inks, four colours.** Stock, ink a, ink b, and what both make. Nothing else, no tints, no fade. A thing appears because it is slid in, wiped or grows.
2. **An ink is a party.** It keeps its meaning from the first to the last frame.
3. **The third colour is news.** Decide what it means ("trusted", "both agree") and let it appear only when that is true. Until then the parties touch, push, wait. Keep one overlap for the film's main word.
4. **Solid forms with razor edges.** No grain, no halftone, no shadow, no outline.
5. **A hole is as good as a word.** Cut out of a plate it shows stock, and the other ink when that passes under it.
6. **Out of register is a statement**, 14 to 50 px for a whole word, and it ends in register. A hairline in the last frame has to look meant (8 px or more), or it is a fault.
7. Same ink over same ink stays flat: forms of one plate melt together. Use it.

| Thing | Value |
|---|---|
| Main form | 640 to 940 px across, one or two in a picture; a flood is a disc of r 1480 |
| Second forms | 120 to 440 px |
| Word in a disc | at most 0.8 of its width; two discs of r 420 to 460 at 220 apart hold a word 580 px wide |
| Key word | 190 to 380 px, 800 to 930 px wide with `fit` |
| Second size | 80 to 130 px, in `both`, never in one ink |
| Smallest | 72 px in one ink or as a hole, 44 px in `both` |
| Words | all their ink, tails included, inside x 70 to 1010, y 270 to 1300 (the app covers the rest); `set: true` is exempt |
| Optical middle | x 540, y 820; the lower third belongs to a form: a dome, a box, what waits |
| Lines | `lead` 0.8 to 0.96 for big lowercase, 1.1 for sentences |

## Colour

- Start with the pair, not with the layout. `bun tools/ink_pair.ts --list` gives seven pairs with their proofed third colour; `bun tools/ink_pair.ts "#stock" "#a" "#b" "#third"` checks yours. Needed: each ink 3 to 1 on stock, the third 7 to 1 on stock and 3 to 1 on each ink. That forces both inks into the middle: pastel inks cannot carry words, deep inks swallow the third colour.
- Good pairs lie opposite or nearly so and are equally heavy: then neither wins and the overlap is a dark neutral with a tint. Warm and cool reads as two parties at once.
- True printing often gives a muddy brown or olive. `both` sets a proofed colour: take the true one, pull it towards the cooler ink and make it darker.
- Stock is warm and near white, `#F3EDE0` to `#F7F0E1`. A dark or strong ground is a plate that covers the frame, not another stock.
- Not red with black and white. Taken by finished films: raspberry and fern on cream (268), persimmon and cobalt (269), violet and moss (starter).

## Type

One heavy face for the film, weight 700 to 900, lowercase for single words, sentences as sentences. Round faces like discs, slabs like boxes. In the kit: `gabarito` (round, friendly), `epilogue` (grotesque, sober), `bitter` (slab, warm), `shoulders` (Big Shoulders, tall and narrow, for long Hinglish words; it needs no tightening). Another: put a variable woff2 and its licence into `studio/public/fonts`, run `.venv/bin/python tools/type_outlines.py <font.woff2> --wght 400 900 --out studio/src/v4/kits/two-inks/<name>.json`, and in the film `import json from "../kits/two-inks/<name>.json"; addFace("<name>", json);` (from the kit). Look at each big word at full size and correct pairs: `pairs: { "Yo": -0.03 }` in em. Without `look.track` the kit sets -0.03: letters touch in heavy round faces, there -0.012 is right.

## Motion

- A plate slides: 20 to 26 frames, `glide`. It arrives 2 to 6 frames before its word is spoken; the word is wiped in from 2 frames before, 12 to 16 long.
- Two plates that meet move towards each other at the same time and equally fast: 16 frames, stop 12 to 16 px short, then `snap` 6 frames on the word of the voice. This is the only overshoot in the film.
- A flood: 20 to 24 with `hand`. Leaving: 12 to 18 with `leave`. Words leave by a wipe of 8, or on their form.
- A form turns into the next one: same ink, new place, `x y r` in one key. Avoid removing a form and bringing the same ink in again.
- Words stay 10 frames plus 6 per word. Rest at least 24 frames after each meeting, 30 for the main word. Then the plates move on; no form hovers, unless floating is what the film is about (then 12 to 20 px in 60 frames, `live`).
- First 12 frames: a form is already under way. Something still moves in the last 20 frames, or `flow_check` calls the end frozen: the plates draw together to the size of a seal, or a hairline opens (key of 8 to 14 px, 18 to 30 frames, `hand`). Look at it with the draft, not with the final.
- Ten seconds hold two forms, two meetings, one shared word and about 12 words; the last information stands for a third of it.

## From a line of copy to a picture

1. Name the parties and give each its ink and form. Write the word that is true only in the middle. That is the signature; put it at two thirds.
2. For each line ask, and stop at the first that works: **(a)** the overlap changes what is read; **(b)** one form does to the other what the line says (covers it, pushes it out, waits, matches it); **(c)** the size of a form is the amount; **(d)** a word gets its second colour from what lies under it; **(e)** only the next word, large.
3. Where does each form come from, where does it go? Draw six circles on a strip of paper before you write code.
4. Payoff: the smallest word of the film in the darkest form.

| Line | Bad | Good |
|---|---|---|
| "Sent to everyone." | many little dots | one disc grows until the frame is ink, the other party is a dark stain under it |
| "It is a match." | two discs and a tick | each disc holds half of the letters; in register they are one word |
| "Rejected." | a cross | the whole flood is pushed off to the left; a bare disc says "No, thanks." |
| "Work and life." | a Venn diagram with labels | "work" and "life" are holes; what stands in the middle is only "lunch" |
| "Almost." | a shaky word | the word is pulled 30 px out of register and nobody helps for a second |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Word shared by letters | each has half | 16 and 6 | `kind: "shared", split: "letters"`, `r` |
| Word shared by rows or halves | fits only exactly | 16 and 6 | `split: "rows"`, `bands`, or `"halves"`, `w h` |
| Word split without a form | nearly | 8 to 20 | `shared` without `r w h`, `lap` 0 or 6 |
| Word only in the overlap | true for both; without a wipe it is uncovered | wipe 14 or forms 24 | word `ink: "both", cut: true, within: ["one", "two"]` |
| Touch and flick | judged, refused | 9 in, 5 rest, 16 out | rests at the distance of both `r`, then `soft`; the big one gives way 12 px |
| Overlap grows in steps | trust, a little more | 14 each | three keys on `x`: 40, 180, 330 px |
| Overlap as the stage | the two together say it | 24 | `r: 900`, 760 apart, both from one disc |
| Promise in register | true once it fits | 26 to 30 | the same word `cut` on each plate, `on` its disc |
| Stems and curves | plain things become a word | 12 and 5 | `barWord`; the plate of curves waits beside its place first |
| Stems on the other plate | the name needs both | 20 | `stemsOf`: cut from a, printed on b |
| Words ride on a form | it lifts what we say | 9 each | a handle with the same keys |
| Pushed in | force, no | 10 to 13 in, 6 back | box, `leave` in, `soft` back; what it hits turns 3 degrees each time |
| Letters light up | looked at | 20 to 30 | a word cut from a, a form of b glides under it |
| Word crosses an edge | from here to there | rest | word of b over a form of a |
| Out of register | wrong; or, snapped, set up right | 14 to 20, 6 | `plates.b` keys, or the word once on each plate |
| Flood, swiped off | too much; no | 20 to 24, 14 to 18 | disc `r` to 1480; then `x: -2000`, `leave` |
| Trading circles | more of this, less of that | 16 each | `row` in `live` |
| Wall of a word | everyone, always | 4 apart | the same word five times, `cut`, 196 px apart |
| Ink runs out | used up, tired | 40 | `dry` with `at` |
| Dome or horizon | who waits, who takes in | 24 to 26 | disc r 600 at y 1640, or box w 1080 |
| Small ones land in the big one | let in, one by one | 15 to 17 | discs r 66 of a, dark as soon as they lie on b |

Taken by the example films, do not repeat as a signature: "match" in five stripes of a disc, "everyone" as a wall, "No, thanks." after a flood, "hi." in the full overlap (268); "reply" out of five bars and a plate of curves, "zabardasti" uncovered by three pushes, "fit nahi hua." further out with each word (269); "dusk" in the overlap of a disc and a box (starter). From the references, never rebuild: two grainy balls in violet and magenta on black and white with an opening ground; four pale circles in a row under tick marks.

## Six structures

1. **It crosses all the time.** Two parties pass each other several times, each overlap a mere stain; once it is a word (268).
2. **Out, out, in.** One word wrong by 50, by 30, by 10 px. The film waits. Then in register.
3. **The middle.** Left word, right word, and three times another word in the middle; the third is the point.
4. **Too much.** One ink floods; the other can only be seen as holes; the ink runs out; room again.
5. **The strange plate.** The first frame cannot be read. Force makes it worse; it goes. The film builds plain things, the plate returns, and all of it is one word (269).
6. **One plate first.** The first half of the film is one ink and half sentences. The second plate is printed over all of it and completes every line.

## Sound

Print sounds: `slide` while a plate moves (starts with it, `len` as long), `press` when it is set down (one low note for each party), `peel` when ink leaves or stripes open, `pin` on the frame of register, with a `pluck` chord over 4 frames. Others: `tap tick pop click thud deep glass air`. Bed: two or three low notes, changes with the parties, is away before the main meeting and returns on it. Level under a voice -34 to -38 dB; without a voice about -46, and give the meetings a pulse of 16 to 20 frames, a motif of three `press` notes that returns, and a rest before the turn. The mix goes to -14 LUFS by itself.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Parties, inks, the word in the middle. Voice cut and word starts; all frames into one table `V` at the top of `film.ts`.
2. `new_reel.py`, forms with their ways through the whole film first, then words, then sounds. `ink_check` after each round.
3. Four stills at full size: first frame, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every meeting frame by frame; a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: `ink_check` 4 s, 8 stills 12 s, a draft of 28 s film 35 s, final with both copies 2 minutes; a scene of ten seconds takes half of that. A film takes one to two hours, most of it words and frames.

## Commands

```bash
cd A1/motion-two-inks        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
# the browser: tools look in $REMOTION_BROWSER, then /opt/pw-browsers; otherwise Remotion fetches its own once (100 MB)

bun tools/ink_pair.ts "#F7F0E1" "#EE4F7E" "#1E9A66" "#1D3339"      # the four colours; --list for tested pairs
.venv/bin/python tools/new_reel.py --from two-inks --id <NN>-english-<slug> --comp <Comp>
cd studio
SCALE=1 node stills.mjs src/v4/kits/two-inks/gallery.ts InkGallery /tmp/g 20       # every part on one sheet
bun ../tools/ink_check.ts src/v4/reel<NN>/film.ts                 # typing errors, colours, when each word can be read, meetings; writes reels/<id>/film.json
bunx tsc -p .                                                      # types
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; needs the mix
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4            # strobing
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # broken frames; draft and final must come from the same film.ts
.venv/bin/python tools/ink_fringe.py out/v4/final/<file name>.mp4 "#stock" "#a" "#b" "#third"      # are the flat colours and the edges still clean
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=135:-1,tile=14x12" -frames:v 1 /tmp/sheet.jpg      # ten seconds: tile=12x5; from the draft, a sheet of the final shifts the colours
```
Exit code 1 of a check means a line that starts with FAULT. `stills.mjs` writes `f0030.jpg` and so on; its remark about memory means nothing. `new_reel.py` makes `reels/<id>/script.json`: write the words into it, nothing reads it.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "<NN>-english-<slug>", frames: 540,
  look: { paper: "#F7F0E1", a: "#EE4F7E", b: "#1E9A66", both: "#1D3339", font: "gabarito", wght: 800 },   // without both: true multiply
  plates: { b: [{ at: 0, x: 40, y: -20, len: 1, curve: "cut" }, { at: 20, x: 0, y: 0, len: 6, curve: "snap" }] },     // register of a whole plate
  items: [
    { id: "sun", ink: "a", kind: "disc", x: 300, y: 820, r: 330, keys: [{ at: 30, x: 430, len: 24 }], show: [0, 200] },
    { id: "sea", ink: "b", kind: "box", x: 540, y: 1300, w: 1080, h: 900, show: [0, 200] },
    { ink: "a", kind: "word", say: "hot", cut: true, on: "sun", y: -20, size: 220 },
    { ink: "both", kind: "word", say: "swim", cut: true, within: ["sun", "sea"], x: 430, y: 1040, size: 180, wipe: { at: 60, len: 14 } },
    { kind: "shared", say: "yes", x: 540, y: 820, r: 440, size: 380, show: [200, 540], keysA: [{ at: 0, x: -300, curve: "cut" }, { at: 210, x: 0, len: 18 }], keysB: [{ at: 0, x: 300, curve: "cut" }, { at: 210, x: 0, len: 18 }] },
  ],
  rest_from: 400, bed: [{ from: 0, to: 540, chord: ["G2", "D3"], db: -46 }], sounds: [{ f: 30, s: "slide", len: 20, db: -24 }],
};
```
- **Place.** Pixels of the frame, `x y` is the middle of a form; of a word `x` by `align` (`c` default, `l`, `r`) and `y` the baseline of its first line (`\n` for more, `lead` times `size`). `rot` degrees, `s` scale. `on: "sun"`: x y are measured from the middle of that thing and it goes along; it does not take over the size `r`. `show: [from, to]`, `to` is the first frame without it.
- **Order.** On one plate later items lie on earlier ones, and a `cut` only cuts what stands before it in the list. Between the plates order does not matter.
- **Keys** name only what changes, and keys of different values may overlap, each value runs on its own: `at len curve` and any of `x y rot s r line w h round open`. `len` in frames, default 22 for `glide`. Curves: `glide` (default), `soft` arrives, `hand` rest to rest, `leave`, `snap`, `cut`. The start value stands in the item itself. `live: (f, now) => ({ x: now.x + 3 })` for what keys cannot say; it may return any of the same values.
- **Forms**: `disc r`; `ring r line`; `box w h round`; `half r side` (`top` is a dome; `left right bottom`); `quarter r side` (`tl tr br bl`, x y is its corner); `arch w h`; `path d` (absolute M L Q C Z round 0 0).
- **Shared**: one form in stripes (or bands), every other one on plate a and the rest on b, each showing the letters of the other's stripes; two whole discs with one word are two discs and a word `cut` on each. `split` `letters` (default), `rows`, `columns` with `bands`, `halves`; `first` the plate of the first band; `r` or `w h round` its form, `base` the baseline below the middle (no key); `open` 0: each plate is the whole solid form, 1: its missing stripes are clear and its letters stand free; `lap` 0 a clean seam, 6 a dark thread; `keysA keysB` each plate's own way, 0 is in register. No `ink`.
- **Handle**: a box with `w: 0, h: 0` and an id prints nothing; what stands `on` it moves and turns as one group.
- **Limits**: `within`, `outside` with an id or a list. `wipe: { at, len, from, out, curve }`, one or a list; before `at` the thing is not there. `dry: { from, reach, rough, streaks, at, len }`, `reach` 0 to 1 of its length.
- **set: true** a set piece that may be cropped, covered or repeated; it is not checked. **last** frame of the last spoken word for lines that build with the voice.
- **Type** on words and shared: `size align font wght track lead pairs`; `pairs: { oa: 0.025 }` opens a pair by that part of the size.
- **rest_from** the frame from which nothing new has to be read: the end of the last wipe that counts, at least 75 frames before the end, in a scene of ten seconds a third of it. Notes are written `G4`, `F#3`; `db` -20 is a clear event, -30 a detail; `pan` -1 to 1.

## Parts, one line each

```tsx
<Print film={film} f={useCurrentFrame()} />
```
```ts
size: fit("match", 800, 500, { font: "gabarito", wght: 800, track: -0.03 })      // size for 800 px of ink, at most 500; several lines: fit the widest
const right = 540 + widthOf("moon", { size: 300, font: "gabarito", wght: 800, track: -0.012 }) / 2;      // where a centred word ends
const d = meet(330, 330, 420); const l = lens(330, 330, d);                         // distance for an overlap 420 wide; its box { w, h, x } from the first middle
live: (f) => row({ x0: 70, x1: 1010, gap: -24 }, [1, mix(1, 3, glide(f, 60, 16)), 1], 0)      // trading circles: disc 0 of three, sizes as parts
live: (f, now) => { const d = drift(f, 4); return { x: now.x + d.x, y: now.y + d.y }; }          // register that breathes
const w = barWord("open", { bar: 80, width: 180, gap: 24, xh: 420 });                 // letters b c e h i l n o p r, then a d q u y; from the left end of the baseline
w.bars.map((b): Item => ({ ink: "a", kind: "box", x: 100 + b.x, y: 1050 + b.y, w: b.w, h: b.h }))      // alone: equal bars
{ ink: "b", kind: "path", d: w.rest, x: 100, y: 1050 }                                 // with them: the word; w.width is its width
stemsOf("union", { size: 300, font: "gabarito", wght: 800 }, 540, 820, [1, 2])      // boxes { x, y, w, h } on the stems of n and i
```
All are exported by `studio/src/v4/kits/two-inks` together with `mix`, `clamp`, the curves as `(f, at, len)`, `addFace`, `layout`, `overprint`.

## Checks and traps

- The list "when each word can be read" compares each edge of a letter with what is really printed round it. Read it aloud: it is the film as a viewer gets it.
- "can never be read": a word in ink a over a form of ink a is invisible, so is a hole outside its form. Change the ink, cut it, or take `both`.
- **Small words in one ink** are 3 to 1 at best: at 270 px width they are gone. Use `both`.
- **`both` over a dark overlap** is invisible; there it has to be a hole through both, `ink: "both", cut: true`.
- **The third colour from frame 0 to the end** makes it wallpaper. Let the parties part before they meet for good.
- Stripes narrower than 40 px and moving fast flicker. Two moving sets of stripes: at most 20 frames.
- **Three steps in one layout** are eight seconds of the same picture (269): change side, size or height with each step.
- A hole that crosses the edge of a form is read in two colours; keep the edge off thin strokes and out of the counters of small words.
- **The product as a slide.** Name, caption and two resting circles are the weakest seconds of every draft: the forms must go on doing what the line says.
- Digits are refused by `flow_check`: write numbers as words.

## Other subjects

- **A bakery, "Two things we know."** Ink a "flour", ink b "time". Alone each is a dull word in a box. Slid over each other, a word for a second: "dough". They wait, the overlap grows by itself, "bread". Cobalt and brick, Epilogue.
- **A language class, "Say it again."** One word, out of register by 50 px, each lesson a snap closer and never quite. In the last picture it is still 6 px off and says "Good enough to order coffee." Tangerine and lagoon, Gabarito.
- **A river cleaned up.** Ink b is water, a box at the bottom; ink a floods in from above with every name of what was thrown in. The ink runs out in streaks. The water stands alone, and a small disc of ink a goes in: "swim". Violet and moss, Bitter.
