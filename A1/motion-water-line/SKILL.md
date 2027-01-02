---
name: motion-water-line
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one flat liquid with an exact, calm surface rises and falls and everything depends on its level. Vessels are fine outlines or the frame itself holds the liquid; words stand dry, get wet and change colour exactly at the line, float, ride the wave letter by letter, sink, or cannot be seen until the liquid reaches them. Volume, slosh, pouring, overflow, tilting and connected vessels are worked out from a data file. Use for water, liquid, filling, level, pour, overflow, flood, drain, tank, glass, rising tide, "the last drop", "drop by drop", too much at once against a little every day, limits and capacity, with a voice or with the sound of the water only.
---

# motion-water-line

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, notes, sheets and code are.

Examples: `reels/318-english-water-line` (the overflow of one vessel uncovers SPAM, which was there all the time), `reels/319-hinglish-water-line` (the frame itself is the vessel). Starter: `studio/src/v4/starter-water-line/` (a lake in the morning, 18 s, no voice). Every part once: `studio/src/v4/kits/water-line/gallery/film.ts`.

## When to use, and when not

- Yes: too much at once, a little every day, a limit that holds, what is carried away, what comes to light when the water goes, two sides that find one level, something that stays dry, calm.
- No: things with weight that fall and tip (`motion-word-weight`), bands of colour that act (`motion-stripes`), a frame in two parts (`motion-two-halves`), a share as a chart (`motion-plain-chart`).
- Test: does the picture still make sense if the level stands still? Then the level is decoration and the film belongs elsewhere.

## The look, as rules

1. **One liquid, one colour, flat.** No gradient, shine, foam, bubbles, droplets for decoration, no waves drawn as waves. It is liquid because it *behaves*: level, late, heavy, calm again.
2. **The surface is an exact line.** Type changes colour there and nowhere else.
3. Vessels are outlines of one weight, or there is none. No labels, handles, taps, glass reflections.
4. **Everything in the picture has a place against the level**: under it, on it, over it. Say which before you draw.
5. One accent, only ever for the line that counts. Say it with the line, not with the liquid.
6. Hold the lower third with liquid or the foot of a vessel, never with text that must be read.

| Thing | Value |
|---|---|
| Key word | 160 to 300 px, a giant one up to 940 wide; second words 88 to 130; nothing under 44 |
| Outline `line` | 9 to 11; a line that counts 14 |
| Vessel for one | 500 to 800 wide, 600 to 850 high, foot at y 1270 to 1480 |
| Several | up to 4 that carry a letter: 200 wide, 50 apart; a letter at `wdth: 75` needs 10 px air on each side |
| Stream | 15 thin, 60 to 100 normal, 150 to 210 too much; with `say` at least 78 |
| Reading area | x 70 to 1010, y 270 to 1300 |
| Liquid against ground | 3.5 to 1 or more, since the words in it wear the ground colour; small words 4 |

## Motion

- The liquid is always a little late. Let the cause land, then wait 4 to 8 frames.
- Rising that should feel like too much: 40 to 60 frames for the whole frame. Draining: 30 to 36, quicker than it came. Slow filling: 65 to 110 frames a vessel, each 7 to 14 frames after the last.
- **The bulge is the joke.** A vessel holds a few pixels more than it can, for about ten frames, then goes over. Put the word "and" there.
- Slosh: give it once (`slosh` 30 to 60, or move the vessel) and let it die: about 40 frames. `swell` 6 to 12 only for an open sea that rests, and end it.
- A word that falls in needs 15 frames and about 20 to come to rest. Words rest 10 frames plus 6 per word.
- First frame: a word and a foot line already stand, something moves at once. Last second: one drop, and the wave goes through the name.
- Never two levels moving for two different reasons in one picture.

## From a line of copy to a picture

1. Write the sentence and mark the word that is the *liquid* (what there is more and more of), the one that is the *vessel* (what has to hold it) and the one that *stands in it*.
2. For each line stop at the first that works: **(a)** the level does the verb (rises, holds, goes over, sinks, settles); **(b)** the level uncovers the word; **(c)** the word itself floats, sinks or stays dry; **(d)** the vessel does it (tips, steps aside, is joined to another); **(e)** the word only stands.
3. Look for the picture that can come back with another result: same vessel, same stream, this time it stops under the line.
4. Name the liquid once, early: `say` in the stream.

| Line | Bad | Good |
|---|---|---|
| "Straight into spam." | the word SPAM falls into the water | the flood rises and SPAM was there all the time, in the colour of the paper |
| "Too much, too fast." | a counter, a red warning | the second stream is twice as wide; the level passes the line nobody looked at |
| "It takes the others with it." | small icons swim away | the two words that stood outside are lifted, float, and go down one by one |
| "Never past the line." | a tick appears | the line is drawn while the level is still rising; it stops a hair under it |
| "We balance your load." | a scale | a pipe opens between two vessels and both levels come to rest at one height |
| "You will not notice it." | text fades in | the level has risen behind the words all the time; now they are wet |

## Devices

Use each once. The signature needs one of the first seven.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Uncovered by the flood | it was there all along | 30 to 50 | word with `color: "ground"`, a `frame` whose level rises |
| Bulge, then over the rim | the limit was real | 10 hold, 30 run | pour `to: 1.3`, vessel `spill: "id"` |
| Stops a hair under the line | measured | 65 to 110 | mark `never: true`, pour `to` 0.02 to 0.03 under it |
| Lifted off the ground and carried | it hits the others too | 40 to 60 | word `be: "float"` that stands on its `y` |
| Floats, then goes down | now they are gone | 60 | act `{ at, be: "sink", weight: 8, tip: 10 }` |
| Another one steps in front | not your problem | 18 | two vessels moved by acts with the same `len`; equal distances |
| One level | fair, connected | 50 to 90 | pipe |
| Word gets wet | it has reached us | with the level | any word in a vessel |
| Stream with its name in it | this is what it is | 50 | pour `say`, `size`, `run` |
| Word pushes the level over | one too many | 30 | `arrive: "drop"`, `be: "sink"`, `bulk: 2.4` in a vessel at 0.86 |
| Poured from one into the other | handed over | 60 to 100 | vessel act `tilt: 62` and `spill: "low"` |
| It all runs out | so; start again | 30 to 36 | frame act `level: 0`; what stood behind it is there |
| Letter in each vessel | slowly, one by one | 90 | vessels with one letter each, `color: "ground"`, `water` |
| Comes up and stands on it | calm, arrived | 20 to 30 | `arrive: "surface"`, `be: "ride"`, `up: 1` |
| Wave through a name | and it holds | 25 | drop at the side, name with `be: "ride"` |
| Name of two parts | that is the address | 15 | second word `arrive: "drop"`, `be: "ride"`; the first moves over with an act `x` |
| Surface becomes the horizon | now seen from inside | 24 | lens into a vessel, `cut` to a `frame` with the same level |
| Frame full is the next ground | turn the page | 1 | `grounds: [["water", 300]]` on a frame that is covered, then `out` for the vessel |
| Set down with a slosh | here we are | 40 | vessel moved by an act, or `slosh: 45` at `at: -5` |
| One drop | and only one | 20 | drop |
| Word fills from its feet | quiet arrival | 10 | `arrive: "fill"` (taken by itself when `in` is over 0), `leave: "drain"` |

Taken by the example films, do not repeat as a signature: SPAM uncovered by the flood, S L O W in four vessels, the vessel pushed aside before the stream comes, the name that stands between water and line (318). Taken palettes: off white, clear blue, yellow (318); sand, petrol, orange (starter). From the references, never rebuild: one small glass with a straw on white that empties and fills; a row of bottles under a tap.

## Six structures

1. **Once too much, once right.** The same vessel and stream twice; only the amount differs (318).
2. **Rising all the time.** One level climbs from the first frame to the last; every line of copy is at its height when it gets wet.
3. **It goes, and there it is.** Start full. The level sinks and uncovers, one after the other, what was under it.
4. **Two vessels.** One is fast, one slow; in the end a pipe joins them.
5. **The raft.** One word floats through the whole film while the level does its worst; at the end the vessel is gone and the word is the name.
6. **The last drop.** A full vessel from the first frame, nobody breathes; drops; the last one.

## Colour, type, sound

- Ground light with a name (oat, pale pink, off white) and a liquid far from it in lightness, or a dark ground with a light liquid. `wet` is nearly always the ground colour. `accent` belongs to the line.
- `anek` (Anek Latin, 400 to 800, `wdth` 75 to 125, clear and dry), `nunito` (Nunito Sans, 500 to 1000, `wdth` 75 to 125, soft), `fraunces` (soft serif, 400 to 900). Two films for one client do not share one. Another face: `tools/type_outlines.py` makes the outline file, `addFace("name", json)` adds it, licence into `studio/public/fonts`.
- The water makes its own sound: `tide.ts` writes a `pour`, `flood` or `drain` for every level that moves, its pitch is the air left in the vessel, its strength the flow; a `drip` for a drop, a `plop` for a word. Quieter or louder: `flow_db` (-25, `false` for none), `hits_db` (0); their notes: `notes`, lowest first. `sound: false` on a pour, drop or word. Add by hand only what is no water: `tick` when vessels touch, `pluck` when the line is reached. Others: `tap click key thud deep glass pop air drag draw stretch rim tom hat stamp land pat`.
- Bed -36 to -39 dB under a voice, -44 without; end it a few frames before the bulge breaks. Without a voice the filling is the melody: put vessels of different height on a chord.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Liquid, vessel, what stands in it. One sentence each for the turn and the end. Voice cut, word starts into `T` in `film.ts`.
2. `new_reel.py`. Vessels and levels first, `tide.ts`, then words, then streams, lens last. After each a strip of stills.
3. Four stills at full size: first second, signature, turn, end. Would you hang them up?
4. Draft with sound, sheet of 6 frames a second, every contact frame by frame; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: `tide.ts` under 1 s, 12 stills 10 s, a draft of 28 s film 30 s, final with both copies about 2 minutes. A film one to two hours, most of it the idea and what stands where.

## Commands

```bash
cd A1/motion-water-line        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part of the kit
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/water-line/gallery/entry.ts WaterLineGallery /tmp/g 20,50,110,200,352,396,520,655)
# new film: <NN> two or three digits, <id> is the whole <NN>-english-<slug> or <NN>-hinglish-<slug>
.venv/bin/python tools/new_reel.py --from water-line --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/tide.ts src/v4/reel<NN>/film.ts            # levels, overflows, what can be read when, faults; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
bunx tsc -p .                                           # after code of your own
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size; and <NN>_draft-sound.mp4 if the mix is there
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: tide, flow_sound, then the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # needs both
ffmpeg -y -i out/v4/<NN>_draft.mp4 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

World pixels, y down; at zoom 1 the frame is 1080 by 1920. **Levels are shares of their vessel: 0 empty, 1 the rim**, never pixels. `x` is the middle, `y` of a vessel its foot, `y` of a word the base line of its last line.

```ts
export const film: Film = {
  id: "300-english-bath", frames: 300,
  look: { ground: "#EFE3CF", water: "#1F6F6B", ink: "#2B2320", wet: "#EFE3CF", accent: "#D9673A", line: 10, font: "fraunces", wght: 800 },
  vessels: [
    { id: "tub", form: "glass", x: 540, y: 1270, w: 760, h: 700, r: 70, level: 0.2, spill: "room", acts: [{ at: -5, slosh: 45 }] },
    { id: "room", form: "frame", level: 0, acts: [{ at: 150, level: 0.5, len: 60 }] },
  ],
  pours: [{ into: "tub", x: 300, at: 30, len: 80, to: 1.3, w: 80 }],     // `at` is the frame the stream meets the surface
  drops: [{ into: "room", x: 200, at: 270, r: 20 }],
  marks: [{ in: "tub", level: 0.7, weight: 14 }],
  words: [{ say: "one more", x: 540, y: 1100, size: 190, water: "tub" }],
  lens: [{ at: 0, v: [540, 820, 1] }],                                   // world point x, y comes to 540, 820 on the screen; zoom
  bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F3"], db: -44 }], sounds: [{ f: 90, s: "pluck", note: "D5", db: -24 }], notes: ["D3", "A3", "D4"],
  rest_from: 200,                                                        // frame of the last new information: 75 before the end, in ten seconds a third
};
```

**Vessels.** `form`: `frame` (no outline; 1080 by 1920 with its foot at 1920 unless you say `x y w h`), `glass` (`taper` px narrower each side at the foot, `r`), `bowl`, `bottle` and `flask` (`neck` width), or `points: [[half width, height], ...]` from foot to rim. `line: 0` for none, `outline` and `color` of their own. `in`, `out`, `arrive: "draw"` with `len`. `over: "l"`, `"r"` or `"both"`. `calm: 2` settles twice as fast. Order of the list is the order on the picture: a `frame` at the end covers what comes before it.

| Act of a vessel | One line |
|---|---|
| level without a stream | `{ at: 150, level: 0.5, len: 60, curve: "hand" }`; while it runs, what flows in from elsewhere does not count |
| moved | `{ at: 60, x: 300, len: 20 }`, also `y`; the liquid stays behind and sloshes |
| tipped | `{ at: 60, tilt: 62, len: 60, curve: "hand" }` right side down; runs over the lower rim by itself |
| push, swell | `{ at: 10, slosh: 45 }`; `{ at: 200, swell: 9 }`, later `{ at: 300, swell: 0 }` |
| another way | `{ at: 90, spill: "two" }` |

| Part | One line |
|---|---|
| pour | `{ into: "tub", x: 300, at: 30, len: 80, to: 0.7, w: 90, say: "cold email", size: 78, run: 13 }`; `to` is the level at the end; `from: 200` begins lower than the top; one pour at a time into a vessel |
| drop | `{ into: "tub", x: 300, at: 54, r: 20 }`, or `y: 900` instead of `into` |
| pipe | `{ a: "one", b: "two", at: 120, len: 60, y: 1100, w: 44 }`, one left of two; the bar is the valve, it turns at `at` |
| mark | `{ in: "tub", level: 0.7, never: true, at: 40, len: 16 }`; `from: -0.5, to: 1.5` in shares of the width, to run on beyond the vessel |
| lens | `{ at: 60, v: [1700, 820, 1], len: 24, curve: "glide" }` |

**Words.** `size` or `width`; `\n` with `lead`; `color` (`ink`), `wet`; `in`, `out`, `beats: [frame for each word]`; `water: "id"`: gets wet only there. `over: true`: lies on top of everything, keeps its colour. `with: "id"` moves and tips with a vessel. `set: true`: not checked.

| What it does | One line |
|---|---|
| stands, gets wet | `{ say: "early", x: 540, y: 1100, size: 190, water: "tub" }` |
| seen only when wet | the same with `color: "ground"` |
| seen only when dry | the same with `wet: "water"` |
| waits on the ground, is lifted | `{ ..., be: "float", up: 0.6, water: "room", over: true }` with `y` where it stands |
| falls in | `{ ..., arrive: "drop", in: 60, be: "float", up: 0.5, tip: 6, water: "tub" }`, `in` is the landing |
| comes up | `{ ..., arrive: "surface", in: 60, deep: 120, be: "ride", up: 1, water: "room" }` |
| changes | `acts: [{ at: 120, be: "sink", weight: 8, tip: 11, floor: 2400 }]`, also `x`, `y`, `up`, `be: "still"` |

`up` is the share of its height over the surface: 0.5 half, 1 stands on it. `be: "ride"` bends with the wave, `"float"` stays one stiff piece. `weight` 1.3 sinks slowly, 8 like a stone. `floor` the world y it can sink to. Curves: `glide hand soft fall lin cut`.

In code: `<WaterFilm film={film} f={f}>` draws all, children are in world pixels on top, `over={...}` in screen pixels. `levelAt(film, "tub", f)` share, `surfaceAt(film, "tub", f, x)` world y, `yOf(film, "tub", 0.7)` world y of a level, `poseOf(film, "id of a word", f)` `[x, y, degrees]`.

## Checks and traps

- "What can be read when" of `tide.ts` is the film without sound. Read it aloud. `never whole`: covered, in the colour of what is behind it, or too short.
- **Streams in front of words.** Pour beside the word (`x`), not through it; let a heading go before the stream comes.
- **A word can never be read** and is meant to be wet: does its `water` name the vessel that reaches it? Without `water` every vessel wets it.
- **The level overshoots the line**: the stream stirs it. Lower `to` by 0.01, `calm: 2`, a narrower stream.
- **It goes over too early or late**: `tide.ts` prints the frame. Change `len` or `to`, never `at` alone; the bulge costs about ten frames.
- **The flood comes before the overflow has reached the ground**: start its `level` act 12 to 18 frames after "goes over the rim".
- **Zoom into a vessel**: at the end its walls must be off the picture: zoom at least 1080 divided by its width. A line in it grows too: draw it thinner there.
- A word on the surface and the line over it: cap height is 0.66 of `size` in `anek`; leave 15 px.
- Letters with tails (g, y, p) hang into the water when they ride; a name without them stands cleaner.
- Two vessels side by side that touch look like one thick line: 50 px apart, or let them really bump.
- "The last frames are frozen": a last drop 15 to 25 frames before the end.
- Digits are refused by the check: write numbers as words.

## Other subjects

- **A dentist, "Twice a day."** Oat, petrol, orange line. A glass fills a little in the morning, a little at night; the word PLAQUE lies dry at its foot, is lifted, goes over the rim.
- **A savings bank, "Nobody saw it rise."** Pale grey, deep green. A level climbs from the first frame; RENT, CAR, FEES get wet one after the other and each time it sinks a little; at last HOLIDAY floats.
- **A concert hall, "Doors close at eight."** Dark plum, pale peach liquid. Two vessels, INSIDE and OUTSIDE, joined by a pipe; the crowd flows over until one level stands; the valve turns; quiet.
