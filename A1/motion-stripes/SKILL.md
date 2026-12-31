---
name: motion-stripes
description: Make a bold, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the frame is cut completely into flat colour bands and their edges do everything. Bands open like a blind, push each other like an accordion, turn from columns into rows, run round a corner, cross and invert, squeeze a word flat or widen it, and in the end become the letters of the name. Razor edges, three or four flat colours, one face with a real width axis, type that changes ink on every edge. Use for stripes, colour bands, columns, blinds, shutters, slats, accordion panels, split screen type, inverted type, colour blocking, supergraphic, tracks and lanes, sliding panels, queue and capacity stories, with a voice or with sound only.
---

# motion-stripes

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/272-english-stripes` (one line carries all mail until cold email gets on; three bands end as the i, l, i of the name), `reels/273-hinglish-stripes` (five stripes turn out to be one belt, everything on it goes down with it, then the bends leave and every stripe is a line of its own). Starter: `studio/src/v4/starter-stripes/` (a maker of window blinds, 18 s, every part of the kit once). Kit: `studio/src/v4/kits/stripes/`; every field with its type stands at the top of its `film.ts`.

## When to use, and when not

- Yes: room and who takes it; one thing for everybody against one for each; queue, lane, capacity, share, shift, before and after; open and shut; a claim in few very large words.
- No: single posters with forms (`motion-shape-posters`), a modular text grid (`motion-swiss-grid`), a route with stops (`motion-metro-map`), two sides compared (`motion-versus-split`), one line that draws (`motion-dot-and-line`), words as openings into a scene (`motion-type-window`).
- Test: take the words away. If the bands alone still show who pushes, who gives way and who is free, the idea belongs here.

## The look, as rules

1. **The frame is always full.** No band lies on a ground: ground is a band too. When one grows, others shrink, visibly, by the same amount.
2. **Edges move, not things.** A picture changes because an edge goes somewhere. Before you add a mark, ask whether an edge can do it.
3. **Every colour is somebody.** Three or four flat colours, each with one meaning for the whole film. Keep the loudest one back until its owner arrives.
4. Razor edges. No shadow, texture, outline, rounded corner; a `blend` only if the whole film is made of blends. Only slats darken while they turn.
5. **Type lies across edges and changes ink on them**, or it belongs to one band and is cut by it. A box round a word (`plate`) only for a load that travels.
6. One face, one weight; big lines set to the same width so that they form a block. Letters get wide with their band.
7. Two to seven bands. More than seven only for a moment.

| Thing | Value |
|---|---|
| Band at rest | 24 px at least, with a word upright in it 150 to 190, with level words from 330 |
| Slats | 6 to 8 of 1080, 6 to 10 of 1920; never slimmer than 80 |
| Gap between bands that are apart | 60 to 100, all equal; the outer one may be the text margin, 70 |
| Safe area for what is read | x 70 to 1010, y 270 to 1300; forms and set pieces run to all edges |
| Text block | x 70 to 1010; `fit(text, 940, style)` for every line; baselines cap height plus 45 to 60 apart |
| Key words | 200 to 400 px, a single short word up to 660 |
| Smallest text | 60 for lines that are read, 44 is the floor |
| Word upright in a band | size 0.8 of the band: `{ on: "a", side: "mid", align: "l", x: 0.345 * size, y: 1270, rot: -90 }`; with `align: "l"` the `y` is its foot |
| Contrast | each ink 4.5 to 1 on each colour it can touch; neighbouring bands 1.3 to 1 or more |

## Motion

- An edge: 13 to 16 frames, across the whole frame 16 to 20, curve `glide` (default). Two edges of one band start together; neighbours follow by 1 to 3 frames (`stagger`), but 0 when a slim band travels between two wide ones.
- Blind: slats 10 to 12 frames each, `stagger` 2, 25 to 30 in all. Two per film: one shuts, one opens. A turn by ninety degrees: 14 to 18; the word goes round with its band.
- Things on a band: arrive in 11 to 14 (`soft`), then drift 1 to 2 px a frame while the line runs, and stop dead when it is stuck.
- Rest: 10 frames plus 6 per word after the last edge has landed. The widest band rests longest.
- Never two moves with one message. While an edge travels no word arrives, except the one it uncovers.
- First 12 frames: an edge is already moving. Last 40: one small thing still comes in; it finishes the mark.
- Rhythm of 28 s: three rows (50 frames each), a push, a long stop with one dry detail, then wide calm layouts. Ten seconds: two rows, one push, one still moment, the name; about 12 words; `rest_from`, the frame of the last information, at 200 or earlier.

### What survives the phone (measured with `tools/flicker_test.py`)

Encoded as a social app does it and looked at 270 px wide, the worst of three colour pairs, bands tilted by 20 degrees (upright ones that move sideways flicker less than half as much):

| Bands | Rule | Because |
|---|---|---|
| At rest | 12 px is clean, 8 px loses a tenth of its contrast; the kit asks for 24 | room for weaker phones |
| Several equal ones in motion | 54 px or wider; at 24 to 36 px never a slow drift of 2 to 5 px a frame | flicker 4.5 percent at 54 px, 7.5 at 36, 10 at 16 |
| Speed of equal bands | at most a quarter of a period (two bands) in a frame: bands of 108 px, 54 px a frame | at half a period the eye sees them run backwards half of the time, above that always |
| How long | above a tenth of a period a frame no longer than a second, and not over the whole frame in strong colours | every point turns light and dark more than three times a second |
| One edge alone | any speed, tried up to 240 px a frame | nothing to mistake it for |

## From a line of copy to a picture

1. Write down who is in the sentence. Each gets a colour and a band. If somebody has no band, leave them out of the picture.
2. For each line ask, and stop at the first that works: **(a)** who gains room, who loses it? **(b)** does something open, shut, stop, part or join? **(c)** can the word itself be squeezed, widened, cut, inverted? **(d)** does the line run on, round a corner, into something? **(e)** only a new row with a line of type.
3. Draw the layouts as numbers first: one line per moment, sums 1080. Look for the layout that comes back at the end with another meaning; the ending is drawn first. Plan one still moment in which nothing moves although something should.

| Line | Bad | Good |
|---|---|---|
| "Everything runs on one line." | a line is drawn across the frame | the full frame closes to a single row; what was "All" is cut by the edge |
| "It pushed everybody out." | a big word lands on small ones | its band opens, its letters get wide, the other words are pressed to a bar code |
| "We are stuck." | shaking bands | slats shut, nothing moves for a second, one slat lifts, looks, and shuts |
| "Keep them separate." | two boxes | bands that touch move apart by equal gaps, and the word lies across all of them |
| "It arrives." | a tick | the bands bend round a corner and run off, the word stands above on empty ground |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Word gets wide with its band | takes over | 13 to 20 | `fill: "<band>"` |
| Words pressed flat | loses its room | the same key | `fill`, `squeeze: true` |
| Bands shrink into letters | they were the name | 18 | `stems`, layout from the stems, `spans` |
| Edge drives through a word | the same, seen from the other side | 16 | say without `on`, a layout key |
| Bands bend round a corner | goes on, arrives | 30 | `bundle`, `runs` |
| Shutter comes down and pushes the words before it | refused, held | 16, both with the same key | a `sheet` from `h: 0`, says with `keys` |
| Blind shuts, or opens to a light act | that was it; relief | 25 to 30 | `blinds`, `axis: "h"` or `"v"` |
| Stripes turn out to be one belt | it all hangs together, or no longer | 20 to 22 | `runs` with `shape`, the bends outside the frame |
| Belt swells until no ground is left | flooded | 24 to 34 | `w` in the keys of a run, up to the distance of its rows |
| Slot closes over a word, opens again | swallowed, still there | 10 to 14, then nothing for 12 | layout keys, say with `on` |
| Colour creeps along bands, letters change on it | slowly, warmed up | 50 to 60 | a `sheet`, or a second run on the first |
| Name gets narrow and makes room | and one thing more | 14 | `wdth` in `keys` |
| One slat peeks | anybody there? | 24 | `peek: 0.7, slats: [5], gap: "<bright>"` |
| Accordion | now this one, now that one | 15 to 20 | `peak(ids, open, slim)` |
| Rows open one by one, then all closes to one | a list; everything on one | 15 each | `axis: "h"`, keys such as 790, 340, 790 |
| Columns become rows | change of view, lies down | 14 to 24 | `turns` |
| Bar across that inverts | crossed, checked | 14 | `sheets` with `swap` |
| Load on a track | runs, waits | 26 plus drift | say with `on`, `keys`, `plate` |
| Straight lines swing round the corner | the same lines, another goal | 20 to 24 | `bundle` with `swing` |
| It knocks | let us through | 6 up, 14 back, the second time half as far | `keys` with `start`, then `soft` |
| Word runs along the bend and under a band | on its way, arrived | 40 | `on: "<run>"`, `ride` |
| Gap runs up a band | one at a time | 30 to 70 | `marks` in the ground colour |
| Blends step against each other | a valley, dusk | 14 to 20 | `blend`, `shifts` with `stagger` |

Taken by the example films, do not repeat as a signature: cold email widening until the others are a bar code; three bands that become i, l, i with a gap that turns the line into an i (272); a belt with bends that becomes stripes, a slot that shuts over a word, a belt that is an m (273). Taken palettes: chocolate, sky, lemon, milk (272); plum, blush, cobalt, tangerine (273); slate, apricot, milk, moss (starter). From the references, never rebuild: a white and black blind with a white "hello", three panels in white, black and pink with numbered titles, circles that trade size across a border, red and green blended bars.

## Six structures

1. **One for all, then one each.** One band, everybody gets on, it stops, new bands open beside it (272).
2. **Who has the room.** Four bands from first to last frame. Their widths are the story; the end is the first layout with other words in it.
3. **The blind.** Front and back of the same slats: claim, turned, truth; turned four times, each time later in the sentence.
4. **Row by row.** The frame is filled from the top like a list. The last row is the only one that is large.
5. **The edge.** Two colours, one border. It moves five times and stands still for the point.
6. **It was one thing.** Stripes, their bends come in, it is one belt; at the end they leave (273). Or turned round: the same bands as columns, then as rows: what was a queue is a horizon.

## Colour, type, sound

- Start with the ground: a very dark or a very light tone with a name. One middle tone for the hero, one loud tone for what disturbs, one quiet opposite for the good place. Test all pairs with `contrast(a, b)`. Not red with black and white.
- Faces with a width axis: `archivo` (62 to 125, sure of itself), `anybody` (50 to 150, square and odd), `encode` (75 to 125, friendly). Weight 800 to 900 for key words, 600 to 700 for the lines at the end. `track` -0.03 for large words, -0.01 below 100 px, 0 for words that get narrow in their band or stand below width 65.
- Another face: `tools/type_outlines.py` makes the outline file from a variable woff2 (it names its command in the first lines); then `addFace("name", json)`, licence into `studio/public/fonts`.
- Sound: `slide` when a wide band is pushed (starts with it), `stop` when it has landed (4 frames before the key ends, the curve is nearly home), `slat` once for every slat (at + 8 + 2 a slat, falling when it shuts, rising when it opens), `run` for even motion, `gong` for the voice of the house. Others: `thud pluck tick tap glass pop air stretch`. `db` is relative, the mix is brought to -14 LUFS at the end: bed about -36 under a voice, away while the film is stuck; -46 without one. No voice: edges on a pulse of 15 or 18 frames, one motif of two notes, a rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform (a value with ~ is only a guess, look at the pauses). To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Voice cut, word starts; all frames into `T` in `film.ts`. Layouts as numbers, last one first.
2. `new_reel.py`; acts and keys; `stripe_check`. Then words, then blinds, then sounds.
3. Four stills at full size: first frame, the push, the still moment, the end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every blind and turn frame by frame. A fresh critic with stills and the rules above.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, 12 stills 15 s, a draft of 28 s film 25 s, final with both copies under 2 minutes. A film takes one to two hours, most of it words and frames.

## Commands

```bash
cd A1/motion-stripes        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# new film
.venv/bin/python tools/new_reel.py --from stripes --id <NN>-english-<slug> --comp <Comp>
cd studio
bunx tsc -p .
bun ../tools/stripe_check.ts src/v4/reel<NN>/film.ts            # sums, slim bands, strobing, contrast, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s<NN> 0,30,60,90      # jpg; full size: SCALE=1, FORMAT=png for exact colours
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [out/v4/final/<file name>.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end. dropouts compares a final with a draft of the same state: render the draft again after changes
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg   # only from a file in out/v4/final: scale=170:-1:in_color_matrix=bt709,format=rgb24
.venv/bin/python tools/flicker_test.py --quick                                              # the limits above, measured again
```
Exit code 1 of a check means a line that starts with FAULT; a NOTE asks you to look at that place yourself.

## How the kit thinks: `film.ts`

```ts
import { Film, fit } from "../kits/stripes";
export const film: Film = {
  id: "300-english-window", frames: 300,
  look: { font: "archivo", wght: 850, track: -0.03,
    colors: { plum: "#3A2140", mint: "#BFE3CF", clay: "#D9825B" },       // names of your own
    on: { plum: "mint", mint: "plum", clay: "plum" } },                  // the ink on each colour
  acts: [{ name: "one", axis: "v",                                       // v columns, h rows
    bands: [{ id: "l", color: "plum" }, { id: "shop", color: "mint" }, { id: "r", color: "clay" }],   // order never changes
    keys: [{ at: 0, w: { l: 700, shop: 380 } }, { at: 40, w: { l: 80, shop: 800, r: 200 }, len: 16, stagger: 2 }] }],
  says: [{ say: "Open", fill: "shop", pad: 60, y: 860, size: 300, in: 0 }],
  rest_from: 200, bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F#3"], db: -46 }], sounds: [{ f: 40, s: "slide", note: "D3", len: 16, db: -22 }],
};
```
- **Layout key** `{ at, w, len, curve, stagger, from }`: the complete frame. Px that add up to 1080 (columns) or 1920 (rows). A band that is not listed is closed. Without `len` it is a cut. `from` `l` `r` `c`: where the stagger starts. A new band opens between its neighbours in `bands`, so list bands in the order of the last layout.
- **Band** `{ id, color, ink, under, blend }`. The same colour may be used by several bands: that is how a ground lies between others.
- **turns** `{ at, to, len, curve }` in degrees, columns are 0, rows 90. Bands keep their share. After a turn change the act with `cut: true` to one with the other axis and the same shares: words are then upright again.
- **spans** `{ band, at, from, to, len }`: the band covers only this part of its length, from the top or from the left; `under` on the band is the colour of the rest.
- **shifts** `{ band, at, by, len, stagger }`: moves the `blend: ["plum", "clay"]` of one band or a list of bands along them by px.
- **blinds** `{ at, to, n, len, stagger, from, axis, gap, peek, hold, slats, cut }`. `to` is the act on the back. `from` `l` `r` `c` `edges`. `gap` is the colour seen between slats that stand on edge. `peek` 0 to 0.9 opens so far, waits `hold` frames and shuts; `slats: [2]` moves only these. `cut: true` changes the act at once.
- **sheets** `{ id, act, color | swap, keys: [{ at, x, y, w, h, len }] }`: a band across the others. `swap: { plum: "mint", mint: "plum" }` exchanges colours in its area.
- **runs** `{ id, act, color, w, pts, r, keys: [{ at, head, tail, len, curve }] }`: a band along a path with round corners, `head` and `tail` 0 to 1 of its length. `...bundle({ id, act, colors, w, gap, pts, r, keys, stagger })` lays several side by side round one corner; the runs are called id0, id1. `near: [x, y]` counts `head` and `tail` in px from the place nearest to that frame point; `w` in a key changes the width; `shape: [{ at, pts, len }]` moves the corners to other places (as many points as `pts`): a belt can be pulled straight, stretched, led out of the frame. With `swing: [{ at, to: 90, reach: 700, len: 24 }]` and three points the leg after the corner turns like a switch: `to` degrees out of the straight, right is positive, `reach` its new length; start with three points in one line.
- **says** `{ say, x, y, size, align, in, out, ... }`. `y` is the first baseline, `\n` makes lines, `lead` 0.98 of the size.
  - Without `on`: stands on the frame, inverts at each edge. `color` fixes the ink. `below: true`: sheets cover it.
  - `on: "<band>"` with `side` `start` `mid` `end`: `x` counts from there; in rows `y` counts from there and `x` from the left. Cut by the band, travels with it.
  - `fill: "<band>"` with `pad`: letters as wide as the band allows at this `size`; `squeeze: true` presses them flat below their narrowest cut. In rows it fits the height, `wide: 940` also the width.
  - `on: "<run>"` with `ride` in px along the run (`railOf(run).length` is its length; with `near: [x, y]` it counts from there): the letters go round every bend. Without `ride` the word stands on the frame and the run uncovers it.
  - `how` `rise` `drop` `wipe` `cut` `edge` `stems`; `leave` the same without the last two. Default `rise` on the frame, `edge` in a band: nothing moves but the edges, so without an edge that uncovers it the word pops; then use `wipe` or `keys`. All go word by word, `out` is the frame at which it is gone. `words: [f, f]` one frame for each word.
  - `keys: [{ at, x, y, s, rot, ride, wdth, len, curve }]`, one key moves only what it names, keys for different values may overlap; `rot`, `plate: { color, w, h, pad, r }`, `inks: { l: "mint" }` for single letters, `wght wdth track pairs font`, `set: true` for a set piece that need not be read, `act`.
- **marks** `{ kind: "rect" | "disc", x, y, w, h, r, color, in, out, on, side, act, keys }`: x, y top left, for a disc its middle.
- **lens** `[{ at, v: [x, y, zoom], len }]`: the frame point in the middle of the picture. Zoom 1 or more.
- **act** of a say or mark: the act of its band; on the frame the one that shows at `in` (while a blind turns: its back). Write it when in doubt, `"*"` for all.
- Curves: `glide soft hand even brake start leave cut`.

Bands into letters:
```ts
const brand = { font: "archivo", wght: 850, track: -0.03, size: 219 };
const up = stems("Mill", brand, 70, 640);                                  // one for each letter with an upright: M i l l
const g = ["g0", "g1", "g2", "g3", "g4"], l = ["s0", "s1", "s2", "s3"];
const m = intoStems(up, g, l, 200);                                        // m.w for a key at 200, m.spans for the act; bands g0 s0 g1 s1 .. g4, the s with `under`
// the word itself, in the colour of the s bands: { say: "Mill", x: 70, y: 640, size: 219, how: "stems", color: "clay", in: 212 }
```
Helpers: `equal(ids, total)`, `peak(ids, open, slim, total)`, `fit(text, width, style, max)`, `widen(text, width, style)`, `inkWidth`, `stems`, `dots` (the dots of i and j), `bandAt(film, f, id)`, `contrast`, `railOf`. Your own SVG goes between `<Stripes film={film} f={f}>` and `</Stripes>`.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud.
- "is never whole": the band is too narrow for the word, or its act is not on screen. A word seen too early or twice: name its `act`.
- **A layout that jumps**: the new act does not begin with the shares the old one ended with. Compare the last key of one with the first of the other.
- **Letters full of edges**: a word may lie on six edges only if it is 200 px or larger. Move the bands, not the word, until no edge runs along a stem.
- **Peek without effect**: both sides have the same ground, so `gap` must be the bright colour.
- **A thing on a band drifts** while the band changes its width: with `side: "mid"` by half of it, with `start` not at all if the edge before it stands. A word at rest on a stopped band stands still too.
- `fit("Lull", 940, { font, wght, track })` returns the size; its style needs none.
- **The name is hollow**: a word that grows out of its stems needs `color`, the colour of the stem bands.
- **A run ends inside the frame while it swings**: take the last point and `reach` far enough out, 1500 or more, if no other band takes the end.
- **`rest_from`** counts words. A dot or a gap may still arrive after it, and in the last 20 frames something must. `reels/<id>/script.json` holds the spoken text and the speaker: write your lines into it, no tool reads it.
- Digits are refused by `flow_check`: write numbers as words. A large set piece may pass the safe area by a few px, nothing else.

## Other subjects

- **A bakery, "Sold out by nine."** Five columns in crust, butter, ink, rose, cream; each hour one closes, the others spread. At nine one is left, and it is the shut door. A slat lifts: "Tomorrow." Encode.
- **A night bus, "The last one waits."** Rows in plum and mint run off to the right at different speeds, one stops. The word "waits." widens in it until it fills the frame. Anybody.
- **A choir looking for altos.** Four bands, soprano, alto, tenor, bass; the second is as slim as a ruler. "We can hear it." It opens to its share, all four words stand equally wide. Archivo.
