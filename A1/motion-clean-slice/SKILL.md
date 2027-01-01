---
name: motion-clean-slice
description: Make a bold, exact brand film (1080x1920, 30 fps, 18 to 28 s, or one scene of ten) in Remotion in which one straight cut goes through a huge word or a plain form and the solid parts slide out of line and click back. Strips fan out, jam, are hit, turn over to another word, leave and come back; half of one word stands on half of the next; a cut opens and holds a small line of text; the cut runs on and divides the whole picture. Real outline geometry, no masks, no seam when whole. Use for sliced type, cut text, split word, glitch without glitch, shifted strips, broken and repaired, misaligned and aligned, "split it", "half", "share", "something is off", "it clicks", bold kinetic typography with two or three flat colours, with a voice or with the sound of the cuts only.
---

# motion-clean-slice

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/284-english-clean-slice` (suspects are cut open and are clean; the picture itself is cut and one domain holds too much; lying cut, parts shift), `reels/285-hinglish-clean-slice` (everything at once: one half sticks; in strips everything arrives; standing cut, parts drop). Starter: `studio/src/v4/starter-clean-slice/` (an orchard shop, 18 s). All other parts, one picture each: `studio/src/v4/kits/clean-slice/gallery.ts` (Commands).

## When to use, and when not

- Yes: something is out of order and is put right; a whole is shared, split, opened, halved; two sides do not meet yet; a suspicion ("what is inside?"); a thing that jams and comes free.
- No: letters that change weight or form (`motion-living-type`), empty colour bands (`motion-stripes`), a world seen through letters (`motion-type-window`), words that fall and have weight (`motion-word-weight`), two scenes that answer each other (`motion-two-halves`).
- Test: say the sentence with the words *cut, open, out of line, click*. If one of them is literally true of the story, it belongs here.

## The look, as rules

1. **One very heavy face, one ground, one dark ink, one signal colour.** The signal has one job in the whole film (in 284: it is only ever *inside*).
2. **One cut angle per film**, -7 to -16 or 7 to 16 degrees; level (0) looks like a fault of the screen. Or a standing cut, 65 to 75 or -65 to -75: then the parts *fall* along it, and weight, depth and "how far has it come" are free. Upright (90) is the only second angle.
3. **Two to four strips, six at most.** Two halves are the strongest picture. Use more strips once.
4. **Out of line means something is wrong. In line means it is right.** Never offset a word for decoration. At rest a word is whole or is broken on purpose.
5. **The cut is a hair of ground** (`kerf` 6), and it is gone when the parts meet.
6. What lies in a cut runs parallel to it. Labels outside stand level, left edge on the left edge of the big word.
7. Nothing fades, glows, or blurs. A thing goes by sliding away along the cut, by being covered, or with the camera.

| Thing | Value |
|---|---|
| Key word | `fit(word, 900)`, 820 if it rests broken or jams; 4 letters are 320 to 430 high, 7 letters 240 |
| Text in a cut | 72 to 130, gap at least 2.2 times its size; label 60 to 86; smallest to be read 34 (`size` is the height of a capital) |
| Place of the cut | 0.55 to 0.68: the upper part then reads alone. The check names a clean place near yours |
| Offset at rest | up to 0.45 of the size between neighbours can be read; 0.1 to 0.2 says "not quite", 0.3 to 0.4 "broken" |
| Gap at rest | up to 0.9 of the size, or any width if the upper part reads alone |
| Reading zone | x 70 to 1010, y 270 to 1300; optical middle 820. Opened halves, slabs and grounds use the rest |
| Lines of text | 1.5 sizes from base line to base line; four equal margins in an opened cut |

## Motion

- Blade (`do: "cut"`): 5 to 8 frames, then 2 to 4 frames of nothing, then the parts move.
- Opening 9 to 12, `soft`. Arriving from outside 12 to 15. Leaving 8 to 11, `fall`. Divided picture 14 to 20, `glide`.
- **The click**: 6 or 7 frames with `curve: "click"` (quicker and quicker, dead stop), `recoil` 4 to 6. Then at least 8 frames of nothing. The click falls on the stressed word.
- Jam: 14 to 20 frames, then wait 6 to 10, blow of 9 frames, wait, free in 6.
- Lower strip and upper strip set off 2 to 4 frames apart (`step`), never more than 6, or it looks like a loading bar. The exception is a deliberate wait: half a word stands 15 to 30 frames until the other half comes.
- Slow opening (something grows with care): 34 to 45, `glide`.
- First frame: a broken word already moving together, or a whole one with the blade in it (`at: 1`). Last second: a click, or a picture that comes true by a hand's width.
- A name as the end: it arrives whole and is read, is shoved out of line by 0.4 to 0.9 of its size for a second at most, and clicks true on the last stressed word; then whole for at least 45 frames under a slow camera. A name that stands broken for two seconds looks like a fault of the render (critics, three times). A click in the very last 20 frames is for a small offset that could be read all the time (starter).
- **Ten seconds** hold one word that is cut, one that answers, and the name: six to eleven words. The last new word comes 100 frames before the end at the latest (`rest_from: 200` of 300; a half that joins a word which could be read already is not new), and `flow_check` is run with `--scene`.

## From a line of copy to a picture

1. Underline the noun that is *wrong* and the verb. The noun is the big word, the verb is what happens to its parts.
2. For each line ask, and stop at the first that works: **(a)** what is inside the word? open it; **(b)** which half is missing? let it wait; **(c)** does the word contain another word (**main** in do|main, **or** in or|chard; a d cut upright is c and l: day, clay)? cut between letters; **(d)** what does it become? trade strips; **(e)** is it only "no"? offset and rest; **(f)** nothing: show it whole. Whole words are the rests of this style.
3. Give the signal colour its job before you draw anything.
4. Find the cut that is *more* than the others (the picture itself, the longest jam, the one that never closes) and put it at 50 to 65 percent of the film.
5. Plant the last click in the first ten seconds.

| Line | Bad | Good |
|---|---|---|
| "The replies stopped." | the word shakes and turns red | its lower half slides away and does not come back; "stopped." stands where it was |
| "We checked the list." | a magnifying glass | the word is shoved along its cut, nothing falls out, click. "Clean." |
| "It did everything." | icons fly out | each job pushes the two halves further apart, until they stand at the edges |
| "Half the price." | a counter runs down | the lower half of the word leaves; what is left can still be read |
| "It just fits." | bounce and sparkle | 30 px out of line for two seconds, then six frames |

## Devices

Use each once; the click may come back.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Blade goes through | now we look | 5 to 8 | `do: "cut"`, `back: true` from the right, `blade: { ink: "signal" }` a line you can see |
| Halves slide apart along the cut | something is off | 8 to 10 | `along: [40, -40]` |
| Opened, with a line inside | that is what is in it | 10 to 12 | `apart: 190` and a body with `gap: ["copy", 0]` |
| Each line pushes | and that, and that | 11 each | a higher `apart` for each, the lines move with `y` |
| Click | settled | 6 | `along: 0, apart: 0, curve: "click", recoil: 5` |
| Half a word waits | not yet | 13, rest 15 to 30 | `start: { along: [-1300, 1300] }`, moves with `part: 0` and later `part: 1` |
| One half leaves for good | gone | 11 | `part: 1, along: -1400, curve: "fall"` |
| Half of one on half of another | caught in between | 20 to 30 | `trade({ at, n: 2, ats: [60, 86] })` |
| One word pushes out the next | and then | 12 | `trade({ at: 60, n: 3 })` |
| Strips turn over | the other side of it | 16, step 3 to 5 | `do: "turn", to: "sweet"`; the other body has `cuts: { like: "crisp" }` |
| Louvre | light, air, opening hours | 10 to 14 | `cuts: strips(5)`, `apart: 50`, a list for uneven gaps |
| Fan | slices, portions | 10 | `along: fan(4, 60)` |
| Zigzag | quarrel, noise | 8 | `along: zigzag(4, 46)` |
| Jam | stuck | 14 to 20 | `curve: "jam"`, target = where it is stuck |
| Blow | come on | 9 | `do: "hit", part: 0, by: 16`, 30 to 40 on a word over 300 high |
| A ground comes down on what was said, and pushes it | all at once | 12 to 16 | `form: slab(1100)`, standing cut, `start: { y: -1000 }` (whole; `start: { along: -2000 }` comes already cut), `curve: "fall"`, `lands: "thud"`; what it presses down takes a move with the same `at`, `len`, `curve` from the contact on |
| Hit: whole for two frames, springs back | so nearly | 22 | `do: "hit"`, `by` = the distance it is out of line |
| Strips as steps | a little every day | 8 to 12 each | `slab` with three standing cuts, `part: k, along` one after the other |
| Something slides down the open cut | it comes by itself | 30 | text with `gap`, `run: true`, moves with `x` |
| Strain | about to burst | 20 to 34 | `do: "strain", by: 3` |
| Two words out of one | goes its own way | 14 | `cuts: [{ after: "or" }]`, `dy: [-170, 170]`, `part: 1, ink: "signal"` |
| The picture itself is cut | bigger than we thought | 11 to 20 | `form: frame()` with `cuts`, the next ground under it |
| A word across the divided picture | both sides | | `follow: "slab"`, slab with `inks: ["ground", "signal"]` |
| The cut runs on | follow it | 26 to 30 | a long thin bar with `rot`, camera along it |
| Two halves, two inks | one of them came back | | `inks: ["ink", "signal"]` |
| Sliced form | bread, moon, coin, field | 10 | `form: disc(380)`, `cuts: strips(4)` |

Taken by the example films, do not repeat as a signature: a stack of tasks that forces a word apart, a name across grey and orange, shoved and clicked true on the last word; a task that travels in one orange band from one word to the next, "stopped." in the place of a missing half (284); a slab whose right half sticks, a reply that slides down the open cut and lies down, strips as steps under the offer (285). Taken palettes: pale grey, charcoal, orange (284); turquoise, cream, dark brown (285); warm cream, wine red, green (starter). From the references, never rebuild: white capitals on black in level strips with bars between them; a menu whose words are struck and shifted under a pointer; slanted neon letters with flying splinters.

## Six structures

1. **Investigation.** Cut open, clean, click; again, quicker; the third is not clean (284).
2. **Stuck.** One word jams on its cut; push, blow, strain; then it is cut smaller and every part runs (285).
3. **The missing half.** The film begins with half a word. All that follows looks for the other half.
4. **Share.** One form is cut for two, for four, for eight; each time another word stands beside it.
5. **Almost.** Everything is right but for 30 px. Nobody says so. In the last second it clicks.
6. **Other side.** Strips turn over one by one; what was promised is on the front, what was meant on the back.

## Colour, type, sound

- Ground light or strong, ink 7 to 1 against it, signal 3 to 1 against the ground and ink 4 to 1 against the signal: then text can stand on both. The check measures it on the screen: small (under 50 after the zoom) needs 4.5 to 1. A dark ground works with pale ink; then the hair is dark and may be `kerf: 8`.
- Faces in the kit: `franklin` (matter of fact, for news and proof), `geologica` (technical, round, friendly), `unbounded` (wide, loud, shops and food; short words only). Another one: Commands. Black weights only: a cut needs mass. Letters with long level strokes (e, t, z, E, F) give slivers when the cut passes along them: move it by 0.02.
- Lower case shows a cut better than capitals; capitals with upright cuts.
- Sound: the kit writes the sound of each cut, slide, jam, blow, turn and click by itself on its frame (`slice slide stick knock flap latch`), in the notes of `auto: { notes: ["D3", "A3", "D4"], db: 0 }`. Take them from the bed chord. Switch one off with `sound: false` on the move, or name another: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat wood`. Bed -36 to -38, silent from the signature cut until the thing is solved. Without a voice put clicks on a pulse of 15 or 20 frames, leave one bar empty before the turn, and end on the lowest click.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py` on it; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The words; what is wrong; (a `reels/<id>/STORYBOARD.md` like the one of 284: thought, copy, pictures with frames, palette) the job of the signal colour; the signature; the last click. Voice cut, word starts into `V` in `film.ts`.
2. `new_reel.py`, bodies and moves, `slice_check`. Twelve stills at 0.3, half a minute. Then sizes, then places of the cuts.
3. Four stills at full size: first second, signature, one opened word, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every cut frame by frame at 15 a second; a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, 12 stills 12 s, a draft of 28 s film 20 to 25 s, final with both copies 2 to 3 minutes. A film one to two hours, most of it the idea and the order of things.

## Commands

```bash
cd A1/motion-clean-slice        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# all parts that the starter does not show
(cd studio && SCALE=0.3 node stills.mjs src/v4/kits/clean-slice/gallery.ts CleanSliceGallery /tmp/g 20,60,100,140,180,220,260,300,340,380,412,460,497,540,580)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from clean-slice --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/slice_check.ts src/v4/reel<NN>/film.ts          # names, values, slivers, contrast, when each word can be read; writes reels/<id>/film.json with all sounds
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# paths count from studio/: src/v4/..., not studio/src/v4/...
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
# another typeface: needs  .venv/bin/pip install fonttools brotli uharfbuzz skia-pathops
.venv/bin/python tools/type_outlines.py studio/public/fonts/slice-franklin.woff2 --set wght=800 --out studio/src/v4/reel<NN>/franklin800.json    # then addFace("franklin800", json) in film.ts
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { Film, fit } from "../kits/clean-slice";
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { ground: "#F3E3C3", ink: "#4A1F2B", signal: "#1F6B4A", face: "geologica", kerf: 6, angle: -12 },
  bodies: [
    { id: "box", word: "parcel", y: 940, size: fit("parcel", 900, "geologica"), in: 0, out: 120, cuts: [{ at: 0.62 }],
      moves: [{ at: 1, len: 7, do: "cut" }, { at: 12, len: 11, apart: 190 }, { at: 60, len: 6, curve: "click", apart: 0, recoil: 5 }] },
    { id: "what", word: "only air", size: 72, gap: ["box", 0] },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 90, len: 26, curve: "hand", v: [1620, 960, 1] }],
  rest_from: 430,          // frame of the last new information
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }], sounds: [{ f: 40, s: "pluck", note: "D4", db: -24 }],
};
```
World pixels, y down; the first picture is 0 to 1080 by 0 to 1920. The list is the order of layers: later lies on top.

**Body**: `id`, and `word` (with `\n` for lines, `lead` 1.45) or `form`. `x` middle (540), `y` base line of a word (900), middle of a form (960). `align` "l" "r" puts that edge on `x`. `size`, `track` (-0.02), `pairs: { "rd": -0.01 }`, `face`, `ink` ("ink" "signal" "ground" or "#RRGGBB"), `inks: ["ink", "signal"]` one a part, `tints: { ".": "signal" }` single signs, `rot`, `s`. `in`, `out` frames (hard; let it arrive by `start` or behind something). `set: true` a picture that need not be read, `tease: true` broken for less than a second on purpose, `spent: 300` from this frame it has been read and is only a picture, `last` frame of its last spoken word.
- `cuts: [{ at, angle }]`: `at` 0 top of the capitals, 1 base line; steep cuts 0 left, 1 right. Or `y: 948` (steep `x`): the world px where the line passes the middle of the body. `strips(n, from, to)` makes even ones. `{ after: "or" }` between letters. Parts count from 0, from the top or left. With a second angle the cells count row by row: with one level and one upright cut 0 and 1 are the upper ones.
- `start: { along: [-1300, 1300], apart: 40 }`: cut and out of place from its first frame. It takes `along apart hold dx dy`, and `x`, `y`: the whole body begins there and moves to its own place with `{ at: 0, x: 540, y: 900 }`.
- `gap: ["box", 0]`: lies in that cut, seen only while it fits; `x`, `y` are px from its middle, along the cut (right, or down a standing one; minus is up) and up or down. The middle is that of the *body*: for a `slab` or `frame()` y 960, so a text at screen height 500 in a cut of -70 has `x: -490`; `level: true` does not lean; `run: true` in a steep gap runs along it, read from below to above (without it the text stands across the gap).
- `follow: "slab"`: cut by the same lines and carried by the same parts, for a word on a slab; it makes no moves of its own but `ink`. `with: ["slab", 1]` rides whole on one part: give its `x`, `y`, `size` as they are before the host moves; from then on it takes every shift, turn and `s` of the host (a host at `s: 0.5` shows a rider of 120 as 60). `inside: true` seen only on that part. `cuts: { like: "box" }` the same lines, own moves.

**Move**: `at`, `len` (10), `curve`, and what changes. Values are *places*, not steps: `along: 0` is home.
- `along: [60, -60]` px along the cut for each part (right, or down); one number for all or with `part`. `apart: 190` width of all gaps, `apart: [190, 0]` of each; both sides give way, `hold: 0` keeps the first part still. `of: 1` means the second angle.
- `part: 1` or `[0, 2]` with `along`, `dx`, `dy`, `s`, `rot`, `ink`. Without `part`: `x`, `y`, `s`, `rot` of the whole body, and `dx`, `dy` as a list (one each) or one number for all. `dx`, `dy`, `along` turn with a body that has `rot`; `x`, `y` do not. Change `ink` with `len: 1`, on a click: in between it is a muddy tone.
- `step: 3` each part 3 frames later. `recoil: 5`. `sound: false` or a name, heard at the beginning; `lands: "thud"` a sound at the end.
- `do`: `"cut"` (`which: 0` one of several, `back: true`), `"hit"` (`part`, `by`), `"strain"` (`by`), `"turn"` (`to`, `step`), `"heal"` closes the hair without a move; joining closes it by itself.
- **Curves**: `soft glide hand fall even cut click jam`.

**camera**: `v: [x, y, zoom, angle]`, world point in the middle; the angle given is brought level, so `-12` lays a cut of -12 flat.
**Forms**: `rect(w, h)` `bar(w, h)` `frame()` the whole picture, larger than the screen, `slab(1100)` a ground from above with a level lower edge at y 1100 (body at 960), `disc(r)` `ring(r, w)` `pill(w, h)` `poly([0, 0], [400, 0], [200, 380])` `row(rect(90, 220), 6, 50)`; a cut counts `at` from their own height. `poly` takes corners only and is centred on its box; a round form of your own is 30 corners or more. One form in two colours: `{ form: disc(300), cuts: [{ at: 0.5 }], inks: ["ink", "signal"] }`.
**Trade**: `const t = trade({ at: 60, n: 2, len: 12, step: 3 })`, then `{ id: "a", ..., cuts: [{}], ...t.out }` and `{ id: "b", ..., cuts: [{}], ...t.in }` with the same `size`, `y` and cuts. Body a has its own moves too: `moves: [..., ...t.out.moves!]` after the spread.
Others: `fit("word", 900, "franklin")`, `widthOf("word", 300)`, `gapAt(film, "box", 0, f)` middle and width of a gap, `stateOf(film, "box", f)`, `<SliceFilm film={film} f={f}>` with children above it in screen px.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud. It knows whole words only: what a cut or two bodies side by side spell ("c" and "lay") you must read yourself.
- **Slivers**: NOTE with the nearest clean place. Under 15 px on a round letter nobody sees them; a thin flake under an e or n everybody does.
- **Divided picture**: three layers, from below: `sheet` (`frame()` in the next colour, `in` on the frame of the blade), `slab` (`frame()` in the ground colour, cut), the words on it (`follow: "slab"`). Slab and words begin *early*, as soon as the words are to be read: a slab in the ground colour is not seen. It covers everything before it in the list, so what should stay visible comes after it. All `frame()` bodies `set: true`. Place of the cut: `cuts: [{ y: 948 }]` in world px, for a standing one `cuts: [{ x: 700, angle: -70 }]`: the line passes x 700 at height 960, and at height y it stands at 700 + (960 - y) * 0.364. A `frame()` is 5200 by 5800 round its middle: `apart: 2600` clears the screen, a camera may travel 2000 px on it.
- **How a word on a slab arrives**: with the camera; from under what leaves; with the slab from outside (`start: { along: [-1300, 1300] }`); or hard on a click. It takes `ink` moves only.
- **A gap in a `frame()` goes on for ever**: when the camera leaves along the cut, the band is still there. Close it on the way, and let the next cut lie on the same line.
- **Lines in a growing gap run into each other**: a new line starts behind the lower edge (`y` = half the old gap + 0.6 size) and moves up with the others, same `at` and `len`. A text in a cut is there as soon as it fits and gone before it is touched; `wipe: true` uncovers it bit by bit.
- **A carried thing comes back**: what rides on a slab goes with it when the slab leaves, also what the camera left behind long ago. Give it an `out`.
- **The cut reads another letter**: the upper part of b is h, of y is v, of q and g is a. Look at each upper part alone; put the cut lower (0.66) or keep the lower part near.
- **Looks like a fault of the render**: an offset of under 0.05 of the size, or a broken word with no blade before it. Cut first, or offset more.
- **The opened word runs into its label**: each side gives way by half of `apart`. Keep the label half of `apart` plus 50 px above the capitals, or let it ride: `with: ["copy", 0]`.
- **Word and label start at the same moment**: the label first, 6 to 10 frames.
- **Three cuts that open the same way** are a list, not a film: open, shove, divide.
- Steep cuts through letters leave strokes without a name; use them between letters, for short capitals, or offset the halves by 0.3 of the size at most. Two whole letters on each side ("dom | ain") can be read up to 0.65.
- **A jam reads as a jam only if something else got through**: let one part arrive where both should be.
- "the last frames are frozen": a slow camera over the whole rest (zoom 1 to 1.018, `curve: "even"`), or the click within the last 20 frames.

## Other subjects

- **A bakery, "Baked at four. Gone by nine."** Rye brown on flour white, one butter yellow. A disc as loaf, `strips(6)`; at each word a slice leaves. At the end the knife has nothing left: only the crumb of the full stop.
- **A couples' therapist, "Same side."** Clay ground, bone ink. "always" and "never" stand half on half for two seconds and nobody can read either. They trade back; then the halves of "us" meet, slowly, without a click.
- **A locksmith, "You are in."** Steel blue, white, one brass. "open" jams on its cut, is hit twice, strains; silence; six frames, click. The picture divides along the same line and lets light in.
