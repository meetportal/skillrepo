---
name: motion-type-rings
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which rings of type turn round one centre and the sentence can be read when they line up. Words on circles with true spacing, word wheels that click from word to word, spokes that form one level sentence, a ring that is set letter by letter until its end meets its beginning, a ring that opens into a straight line, a hand that leaves a trace, a cover with a window, an iris that shuts, a view that travels from ring to ring. Use for circular type, text on a circle or path, concentric text rings, word wheel, dial, volvelle, orbit of words, round and round, loop, cycle, routine, "ring closed", everything turns round one thing, with a voice or with small mechanical sounds only.
---

# motion-type-rings

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/280-english-type-rings` (six rings round one disc, shut by an iris; then three small rings that close, wait as three dots, and are the round parts of the answer and of the name), `reels/281-hinglish-type-rings` (one wheel of spokes that is spun again and again and has no good word on it; so the wheel is changed, and the new one rolls into the name). Starter: `studio/src/v4/starter-type-rings/` (when to eat a pear, 18 s, every part once). Kit: `studio/src/v4/kits/type-rings/`.

## When to use, and when not

- Yes: something that repeats, comes round, is completed, is chosen out of several; one thing in the middle and everything that depends on it; too fast against slowly; a sentence whose one word can be changed; a habit, a season, a rota, a round.
- No: closing coloured progress arcs (`motion-smartwatch-rings`), a machine of chance (`motion-slot-machine`), a knob somebody turns (`motion-one-control`), an even line without type (`motion-dot-and-line`), a list that only gets longer.
- Test: say the thought with "round": round and round, the round is done, it all turns round this. If the word does not fit, the ring is only decoration.

## The look, as rules

1. **One reading place.** A word is read where the ring brings it: top (or bottom) of a round ring, right (or left) of spokes. It does not move while it is read; words come to it, not the eye to them.
2. **At the reading place full ink, elsewhere `quiet`**, unless the whole ring is the picture.
3. **What must be read is large, level and dead still.** The rest may turn, but only one thing at a time turns beside a word that is read.
4. **The centre is the subject.** Empty, or one short level word, or a disc. It is the only thing that never turns, so a centre that tilts is an event.
5. **Rings grow by a factor**, not by a step: radius and size both times 1.25 to 1.35 from ring to ring. Then the frame has depth without any 3D.
6. **Rings run off the frame.** At least one picture where only an arc is seen, one where a small ring stands in much emptiness.
7. No digits, no minute marks round a full circle with a hand (that is a clock), no arrows, no arcs of colour as progress.

| Thing | Value |
|---|---|
| Centre | x 540, y 820 to 900; for a column of words on top y 1000. Below y 1300 nothing is read, but a ring, a disc or a floor goes on there |
| Word at the reading place | 100 to 220 px on screen; round: at most 60 degrees of its ring, 75 is the limit (`ring_check`) |
| Level word in the centre | 100 to 150 px, inside 0.8 of the disc's width |
| Whole ring to be read as one sentence | 60 px and more on screen, 35 to 50 letters, `reads: "run"`, never the only place of an important word |
| Safe area | what must be read lies in x 70 to 1010, y 270 to 1300 (`GUIDES=1` before `node stills.mjs` draws it); forms may leave it |
| Texture ring | 58 px and more on screen; under 1.5 rounds a second |
| Free space between rings | 0.35 to 0.6 of the size of the inner one |
| Ring round a disc | baseline 1.15 times the radius of the disc |
| Quiet ink | contrast 1.3 to 1.9 with the ground |
| Weight | 650 to 800 for one face; `flat: true` for words over 40 degrees that stand alone |

## Motion

- **A notch** (`click`): 10 to 14 frames, leaves at once, a hair too far, dead still. Then the word rests 16 frames or more, so a wheel takes a step every 28 frames.
- **A large ring** (`glide`): 24 to 34 frames. Several rings: 3 to 6 frames apart, and they stop from the inside out.
- **Setting a ring** (`part`): turn and `part` with the same start, length and curve (`hand`, 26 to 32 frames), so the letters appear under one fixed point like type under a pen. The last piece that closes: 13 frames, `even`, then the lock.
- **Running**: `speed` over 20 to 40 frames, `even`, then `brake` for 17 to 45. 5 to 8 degrees a frame is too fast to read and does not flicker; the kit draws a streak. A brake needs the way it naturally runs: `ring_check` says which length fits.
- **View**: 22 to 30 frames, 5 to 7 moves in 28 s. Go closer for one ring, further away each time one more is complete.
- **Rest**: 24 frames after a sentence has lined up; any text needs 10 frames plus 6 per word (`flow_check`). After a run of quick pictures one of 40 frames in which nothing turns.
- First 12 frames: a ring is already turning or being set; a wheel starts a little before its first word (`by: -24` with `cut` at 0, then `to: 0` at 1). Last 60: one very large quiet ring goes on evenly (0.1 degree a frame) under the resting name.

## From a line of copy to a picture

1. Underline the word that turns. Is it the *thing* (then it is the centre) or what *happens to it* (then it is a ring)?
2. For each line stop at the first that works: **(a)** the ring's own words do what they say ("circling back" on a circle, "and so on," that runs into the beginning); **(b)** one ring turns by a word and the sentence is a different one; **(c)** something about the centre changes; **(d)** the ring opens, closes, stops; **(e)** only the next word at the reading place.
3. Write ring texts as loops. Read them twice through the join: "a few today, a few more tomorrow, and so on, a few today" works; "Save now" does not.
4. The end is a circle that is already in the name: dots of i, a full stop, an o.

| Line | Bad | Good |
|---|---|---|
| "The whole list, day one." | many envelopes round a circle | ring after ring of the usual openings, faster until nobody can read them |
| "The filter steps in." | a red ring with SPAM | an iris shuts, the rings stop, each happens to stop at the same word |
| "Take your time." | a clock with a hand | "Not yet. Not yet. Not yet. Now. Too late." one notch each |
| "It is done." | a tick | the last two words are set and the sentence meets its beginning |
| "Everything depends on you." | arrows to the middle | all rings turn, the word in the middle does not; then it tilts |

## Devices

| Device | Says | Frames | Kit |
|---|---|---|---|
| Word wheel | next, next, this one | 10 to 14 each | `...steps("day", ["Tue", "Wed"], 60, 26)` |
| Fast run, long brake | chance, too much, settles | 10, 30, 40 | `...spin("day", { at, speed, hold, brake, to })` |
| Spokes line up | the sentence is right now | 24 to 40 | `...lineUp({ who: "We", what: "answer." }, at, { lag: 6 })`, rings `set: "spoke"` |
| One word is changed | same sentence, better | 12 | a `turns` line on one of the spoke rings |
| Column | all say the same | 17 plus 3 each | several round rings, `to` the same word |
| Ring after ring | more and more | 13 each, 7 apart | `part: 0`, changes `part: 1` |
| Written round | slowly, one after the other | 26 to 32 a phrase | `partAfter(film, ring, i)` and a turn `to` that word |
| Ring closes | complete | 13 | `spread: "fill"`, change `part: 1` |
| Ring opens to a line | plainly said, unrolled | 26 to 34 | change `open: 1`; `open: 0` rolls it up |
| The wheel seen whole | there is no other word on it | 28 | views `on: [0, 0]` with a small `zoom` after a close run |
| Iris | shut, stopped | 13 | cover with `hole: [0, 0]`, change `r0` |
| Window | only this one counts | 20 | cover with `hole: [80, 100]` |
| Hand with a trace | the time it took | 40 to 60 | hand with `trace`, turns `to` degrees |
| Centre tilts, straightens | hurt, at rest | 12, 24 | disc turned with `to: 15`, word `with` it |
| One centre becomes three | separate | 18 | discs start on one place, changes `pos` |
| From ring to ring | closer to the point | 24 | views `on: "ring name"` |
| Further away each time | it adds up | 24 | views with a smaller `zoom` after each closing |
| Something comes round | the answer | 30 | ring with one word, turn `to: 0, dir: 1` |
| A wheel rolls | gone, replaced, on its way | 34 to 50 | `roll(["wheel", "rim"], { at, len, from, to, r })` gives `turns` and `changes`; draw the floor in `under` |
| One word keeps its colour | this one stays with us | from its frame on | item `{ say, color, keep: frame }` |
| Disc fills the frame | new chapter | 16 | disc, change `r` to 1300 |
| Circles become dots | the name | 22 | discs, changes `pos` and `r` |

## Seven structures

1. **One centre, three centres.** Too much round one thing; it stops; the same divided and done in small rounds (280).
2. **Not yet.** One wheel, one notch at a time, and the word everyone waits for; it runs past it once.
3. **The wrong word.** A sentence of three spoke rings is right but for one word. That ring is tried word by word, faster, until it fits.
4. **Towards the middle.** The view goes from the outermost ring inwards; each ring is a shorter reason; the centre is one word.
5. **Another wheel.** The same wheel gives the same bad words however it is spun; seen whole there is no other word on it; a new wheel comes (281).
6. **A day.** One ring is the day and is set while the film runs; what is left open at the end is the point.
7. **Unrolled.** A ring too large and too quick to read opens, and the plain sentence was there all the time.

Taken by the example films, do not repeat as a signature: rings that shrink to three dots, an answer and the dots of the name; "just circling back" and "do not disturb" on a ring (280); a wheel that is shoved off by another; a wheel that uncovers the name and stays as its last letter (281). Taken palettes: lilac, bottle green, tangerine (280); coral, navy, ice blue (281); pear yellow, aubergine (starter).

## Colour, type, sound

- A light middle tone with a name (lilac, pear, pale rose, sand) or one deep tone; ink a very dark tone of another hue; `quiet` is the ground moved a fifth towards the ink; one accent that means one thing and comes once.
- One face. `archivo` (600 to 900, `wdth` 100 to 125; short sure words), `familjen` (400 to 700; friendly, a little odd), `brygada` (400 to 700; a book face, seasons, food, craft). Lower case holds together on a ring better than capitals. Capitals: `track: 0.06`.
- Another face: `tools/type_outlines.py` makes the outline file from a variable woff2, `addFace("name", json)` adds it, licence into `studio/public/fonts`.
- Sound is a fine mechanism: `notch` when a word stands (on the frame the turn ends minus 3), `wheel` while a ring runs (`len`, `rate` notches a second, `end` rate), `lock` when a ring closes, `whirr` for a large ring, `deep` or `thud` for a stop. Give locks the notes of one chord, climbing. Also: tap click tick key pluck glass pop air drag draw stretch rim tom hat. Bed about 20 dB under the voice, away for the stop.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py`; `tools/voice_onsets.py` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The loop texts and the word in the centre on paper. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`; rings and centres; `ring_check`; then turns, then views, then says, then sounds.
3. Four stills at full size: first frame, stop, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 20 stills 15 s, a draft of 28 s film 35 s, final with both copies 2 to 3 minutes. A film one to two hours.

## Commands

```bash
cd A1/motion-type-rings        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# new film
.venv/bin/python tools/new_reel.py --from type-rings --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/ring_check.ts src/v4/reel<NN>/film.ts            # what can be read, from when to when; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90        # GUIDES=1 before it: safe area and centre
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg
```
Exit code 1 of a check means a line that starts with FAULT.

## How the kit thinks: `film.ts`

Everything is data; the starter is the copyable example, `kits/type-rings/film.ts` lists every field. World pixels, `[0, 0]` is the centre, y runs down, degrees run clockwise from the top.

```ts
export const film: Film = {
  id: "300-english-tides", frames: 540, look: { ground: "#CFD673", ink: "#3B1B2C", quiet: "#A9B154", accent: "#F7F6E4", font: "brygada", wght: 700 },
  rings: [{ name: "state", r: 620, size: 170, items: ["Not yet.", "Now.", "Too late."], quiet: "quiet", flat: true }],
  turns: [{ at: 40, ring: "state", to: "Now." }], changes: [], views: [{ at: 0, on: "state", to: [540, 620] }],
  says: [{ say: "The pear", x: 540, y: 1010, size: 90, in: 0, out: 80 }],
  rest_from: 460, grounds: [["#CFD673", 0]], bed: [], sounds: [{ f: 48, s: "notch", note: "D5", db: -20 }],
};
```
- **ring**: `r` radius of the baseline; `size`; `items`, words or `{ say, color, keep }` (`keep`: the frame from which the word has its colour everywhere on the ring); `spread` `even` (default, equal angles), `run` (equal gaps, `gap` in em; the first item stands centred, so a sentence that is read at once is one item), `fill` (letterspaced until it closes); `copies` a number or `"fit"`; `sep: "·"`; `part` 0 to 1 from the first word on, with `partFrom: "middle"` to both sides of it (0.5 is the upper half); `open` 0 to 1; `read` `top bottom` or, with `set: "spoke"`, `right left`; `align: "out"` for spokes that end on one circle (`r` stays the inner edge, the longest word sets the outer); `at` its own centre; `color`, `quiet` names of `look` or hex; `wght wdth track font pairs`; `bent` bends the letters, for size over a quarter of r; `reads: false` for texture, `"run"` for a sentence read round with the voice; `show: [from, to]`; `z`.
- **turns**: `{ at, ring, to, len, curve }`. `to` a word, its index, or degrees for discs, bands, hands, covers. The shortest way unless `dir: 1` (clockwise) or `-1`; `full: 1` one more round. `ring: ["a", "b"], lag: 4` for several. `by` degrees instead of `to`. Curves `click` (default) `glide hand soft even fall cut`; running: `{ speed: 6, len: 30 }`, then `{ curve: "even", len: 40 }`, then `{ curve: "brake", to, len: 40 }`, each starting on the frame the one before ends.
- **changes**: `{ at, ring, len, curve }` with any of `r size part open alpha w from r0 r1 hole pos color quiet`. Works for every part by its name; the default curve is `glide`, 18 frames.
- **voice**: `true` if a voice says the words; a word on a ring then needs 8 frames of rest.
- **rest_from**: the frame from which nothing new comes; you state it, the check counts from it (75 frames; with `--scene` a third of the film, so 100 of 300). **grounds** `[[colour, from frame, frames it takes]]`, without the third a cut; 45 frames apart. **show** is a hard cut; to come softly a part starts with `alpha: 0` and a change to 1.
- **bands** `{ name, r, w, from, part, cap }` (`open` lays it flat too), **ticks** `{ name, r, n, len, w, every: { n, len, w } }`, **hands** `{ name, r0, r1, w, dot, trace: { r, w } }`, **covers** `{ name, r0, r1, hole: [from, to] }`, **discs** `{ name, r }`. Order: discs 0, ticks 1, bands 2, rings 3, hands 4, covers 5, world words 6; `z` overrules.
- **views**: `{ at, on, to, zoom, rot, len, curve }`: the world point `on` (or the reading place of a ring, by name) comes to the screen point `to`.
- **says**: `x`, `y` on the screen, `y` the baseline of the first line (`\n` for more, `lead` their distance as a multiple of `size`), `align` `c l r`, `in`, `out`, `how` and `leave` `cut rise fade`. `on: "world"`: in world pixels, moves with the view. `with: "disc"`: lies on that part, x and y from its centre, turns, goes and grows with it (`grow` the radius at which it has its true size). `last`: frame of the last spoken word. `set: true`: may be small or cut, not checked. `ground`: the colour under it when that is a drawing of your own.

## Parts, one line each

```tsx
<Scene film={film} f={f} />                                         // everything
<Scene film={film} f={f} under={<circle r={400} />} over={<Name f={f} />}><circle r={9} /></Scene>   // own things: under and children in the world, over on the screen
<Parts film={film} f={f} only={["a", "b"]} />                       // some parts again, inside an <svg>
```
Helpers in `film.ts`: `steps(ring, words, at, every, len)`, `spin(ring, { at, speed, up, hold, brake, to })`, `lineUp({ ring: word }, at, { len, lag, against })` for `turns`; `fitRing(film, items, { size, copies, sep })` the radius on which a text closes; `fitSize(film, word, width)`; `outside(film, ring)` the `r` of the next spoke ring, one word space further out; `partAfter(film, ring, i)`; `placeOf(film, f, ring, word)` a screen point; `layout(text, { size, font, wght, track })` letters with exact edges, `startX(line, 540)` where to begin; `arc(r, from, to)` a path; for own drawings `rotOf(film, f, name)` degrees, `stateOf(film, f, name)` the part as it stands (`r at part color` ..), `eyeOf(film, f)` with `toScreen(eye, [x, y])`, `readAt(film, f, ring)`. Things the kit does not draw (a boat, a wave) are own SVG in `under` or `children`, in world pixels.

## Checks and traps

- `ring_check` prints what can be read, in order. Read it aloud: that is the film with the sound off.
- **Is it "turn" or "word"?** A ring stands `to` a word, never `by` a guess: 2 degrees off level is seen at once.
- **The words run backwards**: a ring of the same word turns by more than a third of its distance a frame. The check says the limit.
- **Rings touch**: descenders of the outer, ascenders of the inner. The check adds both.
- **A fill ring looks loose**: too few copies. `copies: "fit"`, or choose r with `fitRing`.
- **It looks like a clock** as soon as there are ticks, a hand and a full circle, or four equal words at the quarters. Take one away.
- **It looks like a prize wheel** when a wheel has a pointer, wedges or colours in turn. One disc, one colour; the calm wheel goes one notch at a time.
- **It looks like an activity app** with coloured arcs. Close rings with type, not with paint.
- **The letters flicker while they are set**: `part` and turn have different curves.
- **The end is seen at the start**: at frame 0 a wheel stands on its first word, and after a `by` on any other. Look at the first line of what `ring_check` prints.
- A word that must grow or shrink lies on a disc of the ground's colour (`with`), and the disc changes `r`.
- Two texts at two reading places at once: nobody reads either. 8 frames between them.
- `with` a disc that grows from 0: start the word when the disc has a third of its size.
- Digits are refused by `flow_check`: write numbers as words.

## Other subjects

- **A choir that looks for tenors.** Four spoke rings: "We / are / still / missing" and "you." The last ring turns through "sopranos, altos, basses" and stays on "tenors." Then every ring turns to "Thursday". Pale rose, aubergine; Familjen.
- **A repair shop for bicycles.** One ring "round and round and" turns evenly, stutters, stops at "and". The centre says "Hm." The ring opens to a line, a missing word is put in, it rolls up again and runs. Sand, petrol; Archivo wide.
- **Tide times of an island cafe.** A quiet ring "coming in, high, going out, low," goes round once in the whole film. In the centre, twice: "Open." and "Swim." Sea green, white; Brygada.
