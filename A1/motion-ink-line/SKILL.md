---
name: motion-ink-line
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one pen writes and draws the whole film in wet ink on one paper tone. Real handwriting with stroke order, pressure, speed, drying and dry brush; a word runs on as a road, a drawing turns into a word, a stroke is added, crossed out or taken back. Three own single line hands (slanted looped, upright, plain capitals), no script font behind a mask. Use for handwriting animation, calligraphy, ink drawing, pen or brush film, signature, logo drawn by its own strokes, one line drawing, letter, fable or tale told by a pen, "written by hand", with a voice or with the sound of the pen only.
---

# motion-ink-line

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/262-english-ink-line` (a gate of two strokes gets one more and is the N of "No."; the roofs of two houses are the M of the name), `reels/263-hinglish-ink-line` (one line is a list, then a snake; the same bends laid level are the rungs of a ladder). Starter: `studio/src/v4/starter-ink-line/` (the way home, 18 s). Kit: `studio/src/v4/kits/ink-line/`; every hand, pen and form on one sheet: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a tale, a letter, a promise, a signature; a thought that is corrected; two people with two inks; a thing that is almost another thing (gate and N, house and envelope, snake and ladder).
- No: teaching on a board (`motion-marker-board`), marks on a printed text (`motion-red-pen`), an even geometric line (`motion-dot-and-line`), text edited on a screen (`motion-live-edit`), a set page (`motion-long-page`).
- Test: could a calligrapher do it with one pen on one sheet, without lifting the camera into another medium? Then it belongs here.

## The look, as rules

1. **One paper tone, one ink.** A second ink is *another person's hand*, never decoration. Then that person also writes differently: other hand, other pen.
2. **The pen is never shown.** Nor a hand, a desk, paper grain, blots for their own sake.
3. **Everything on screen was drawn there.** Nothing fades in. It goes by being taken back, running out, being pulled into the next thing, or by the camera.
4. **Ink has time.** Fresh ink is near black and shines for ten frames; in about 40 frames it dries to a paler tone. So the eye always knows what is new. Choose `dry` clearly paler than `ink`, 4.5 to 1 against the paper.
5. **A form is as few strokes as it can be.** A gate is two. If a drawing needs shading or a fifth object, it is an illustration and belongs elsewhere.
6. Great contrast of weight: fine writing beside one or two strokes of a broad brush.

| Thing | Value |
|---|---|
| Key word | `size` 280 to 500 (height of a capital), one word a line, a word of 9 letters is 700 px wide at 180 |
| Second text | 120 to 200; smallest to be read 85, with `weight` 8 |
| Weight on screen | writing 0.07 of the size (kit does it); forms 13 to 22; the one big stroke 40 to 50 with `brush` |
| Reading zone | x 70 to 1010, y 270 to 1300 with loops and tails, else a FAULT: a last line with g or y at size 330 has its base line at 1120 at most. Optical middle 820. Forms use the rest: a ground line near y 1460, a road that comes down the frame |
| Lines of text | base lines 1.6 to 2 sizes apart; loops of g and y need 0.55 of the size |
| Words on screen | 1 to 4; fewer than you think, writing takes time |

## Motion

- **Speed of a hand**: about twice the height of a small letter per frame. "Once," 24 frames, "our domain" 22, a word of nine letters at size 150 20. Leave out `len` and the kit takes the natural time; `ink_check` says when it is hurried.
- Inside a stroke the kit slows in curves and at the ends and lifts between strokes; t bars and i dots come after the word. Do not put a curve on writing. On roads and other long drawn lines use `curve: "even"`; `fall` for a line that gets quicker and quicker.
- Start a word 2 to 4 frames before it is spoken: the first letter must stand when the word is heard. `beats` gives each word of a line its own frame.
- One big decisive stroke: 6 or 7 frames, then 8 frames of nothing.
- Turning a line into a word: 24 to 30 frames. Taking back: 14 to 16. Rest after a finished word 10 frames plus 6 per word.
- Camera: 20 to 45 frames, `hand` for journeys, `glide` for a step aside; let the pen already draw in the new place before the camera has arrived. Zoom only to change what a thing is (the letter that filled the frame is a small one before the gate).
- First frame: the first letter is already half written (`at: -9`). Last second: one small act (a roof folds down, a dot, an underline).
- **Ten seconds** (one scene) hold one turn, two places on the sheet and about eight words; the last information stands for a third of it (100 of 300 frames), in a full film for 75 frames.

## From a line of copy to a picture

1. Write the words with a real pen, large, one a sheet. Look at the strokes, not at the meaning: which stroke is already the next thing?
2. For each line ask, and stop at the first that works: **(a)** one more stroke changes what is there; **(b)** the line of this word goes on and becomes the next form; **(c)** the same form means the other thing; **(d)** the pen does what the line says (hurries, stops, goes back, crosses out); **(e)** only the word, very large.
3. Look for **a drawing that is one stroke short of a word**. This is the strongest thing the pen can do; build the film round it and plant the drawing at least five seconds earlier.
4. Things that say what they stand for: write the name beside them once, early.

| Line | Bad | Good |
|---|---|---|
| "The gatekeeper refused." | a drawn man shakes his head | one red stroke across the open gate: N; an o beside it: "No." |
| "Too many, too fast." | a counter runs up | one line draws letters on letters, quicker and quicker, until it is a knot |
| "We changed the plan." | a new text fades in | a word is crossed out in 7 frames, the better one is written under it by somebody else |
| "Built by us." | logo appears | two roofs of the street are pulled up and are the first letter of the name |
| "Take your time." | a clock | the last letter of "slow" goes on as a road and the film waits for it |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| One stroke more | that settles it | 6 to 8 | `gate` or two marks, then `draw: bar(w, h), ink: "second"` |
| Drawing pulled into a word | that is who it is | 24 to 30 | `becomes: [{ how: "glide", write, match }]` |
| Word unwinds and is another | the same, understood | 30 to 36 | `becomes: [{ how: "thread", write }]` |
| Pulled straight, then laid anew | start again | 34 to 44 | `becomes: [{ how: "pull", write or draw }]` |
| House is an open letter | both at once | 13 | `openLetter(w, h)` becomes `envelope(w, h)` |
| The word runs on | and so it went | 30 to 80 | `from: "word", draw: road([...])` |
| Goes round the words | it is a thing | 16 to 20 | `draw: envelope(w, h)` or `circle(rx, ry)` round earlier marks |
| Quicker until it is a knot | too much | 60 to 90 | one long path, `curve: "fall"` or `scribble(w, h, n)` |
| Taken back | refused, forget it | 14 to 16 | `back: { at, len }` |
| The line runs out | gone, over | 12 to 30 | `eat: { at, len }` |
| Crossed out | no, better | 6 to 8 | `strike(w)` with `ink: "second"` |
| Correction under it | says who knows | 20 to 28 | a `write` in the second ink and another `hand` |
| Another hand answers | somebody is there | 9 to 16 | `hand: "note", pen: "brush", ink: "second"` |
| Full stop late | and that is final | 3 | `draw: [[0, 0], [16, 5]]`, `weight` 45, on its own word |
| Street without lifting | place after place | 60 to 90 | `street([[w, h], ...])`, `house(w, h)` |
| Ground rises | morning, an idea | 24 | a line with a half circle in it |
| Big thing was small | think again | 24 to 28 | camera zoom 1 to 0.3, next form drawn at world scale |
| Loops, trying the pen | a nervous start | 24 to 40 | `loops(n, w, h)` |
| Snake or ladder | the same way, gone otherwise | 24 to 30 | `rows(ys, w)` becomes `rungs(ys, w)` with `lineUp` |
| Body that swells | it was no list, it is alive | 30 to 50 | `swell: 3` on a long line, `pen: "round"`, `dryBrush: 0.5` |
| Rows of quick writing | many, the same, no text | 60 to 80 | `rows(ys, w, { writing: [14, 14, 14] })` or `{ signs }` |
| Waves that calm down | trust, it settles | 40 to 60 | `calm(w, h, n)` |
| Up or down | the same way, twice | 40 | `ladder(w, h, n)`, `wave(w, h, n)` |
| Heap | too many of them | 60 to 90 for 15 to 20 | an `envelope` each with `cover`, shorter and shorter `len` |
| It walks the road | on its way, one by one | 60 | `ride` |
| Comes through the gate | an answer | 22 | `move` from `s: 0.01` to 1, `cover: true` |
| Flourish under the name | signed | 26 to 34 | `flourish(w)`, `underline(w)` |

Taken by the example films, do not repeat as a signature: a gate that becomes "No.", roofs that become an M, a house that folds into a letter (262); a snake that is laid level as a ladder, a hook of a question mark taken back so that a full stop is left (263). Taken palettes: pale sage, walnut, vermilion (262); lilac, aubergine, orange (263); warm cream, petrol, burnt orange (starter). From the references, never rebuild: a dark blue mark written on grained white paper with close shots of the tip; one orange brush word on grey, written and unwritten; a teal ground with a triangular mark drawn by its strokes; a pencil on brown paper.

## Six structures

1. **One stroke short.** A form is drawn early, used, and at the turn one stroke makes a word of it. The rest is the way round it (262).
2. **Never lifted.** One line from the first letter to the name; the camera travels with it.
3. **Two hands.** One writes, the other corrects in its own ink. In the end they write one word together.
4. **The draft.** The same sentence three times: written, crossed out, better. Each time shorter.
5. **Up and down.** One way, drawn twice: once it is a fall, once a climb (263).
6. **Signature.** Fragments that seem to be loose strokes; the last one shows that they were a name all the time.

## Colour, type, sound

- Paper first: a tone with a name (sage, blush, oat, pale sky, putty), light, never pure white. Ink with a real one behind it: walnut, oak gall, bottle green, indigo black, madder. `dry` is the same hue, lighter and a little warmer. The second ink is the far side of the colour circle and darker than you think (3 to 1 at least when dry, 4.5 for small text). A dark ground with pale ink works too: `ink` paler than `dry`, the shine turns to white by itself.
- Hands: `letter` tells, `note` answers or notes down, `caps` for one short word or a label. Two in a film only for two people. Pens: `point` for writing, `line` for forms beside it (taken by itself), `brush` for the big stroke and for `note`, `round` for plain drawings, `broad` for an older, ceremonial tone.
- Look at each key word at full size. Tight pair: `track: 6` opens the whole text (units of 1/220 of the size).
- Sound: the pen on paper is made from the line itself (speed, pressure, place), nothing to do; its level is `scratch` (-26, `false` for none). Add only contacts: `dot` when a word ends hard, `swish` for a big stroke with `deep` at its end, `thud` for a post, `pluck` or `tick` when a form closes, notes of one chord. Others: `tap click key glass pop air drag draw stretch rim tom hat sheet crease land pat stamp tear ink lift`. Bed -36 to -39, silent for the signature (end it a few frames before with `fall: 6`). Without a voice: writing is the rhythm; put word starts on a pulse of 15 or 20 frames, one bar of rest before the turn, `scratch: -18`.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Words with a real pen; the signature; what is planted when. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, then marks and camera, `ink_check`. Twelve stills, half size. Then weights, then sounds.
3. Four stills at full size: first second, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every turn of a line frame by frame; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, 12 stills 20 s, a draft of 28 s film 65 s, final with both copies 3 to 4 minutes. A film one to two hours, most of it the idea and where words stand.

## Commands

```bash
cd A1/motion-ink-line        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every hand, pen and form on one sheet (118), and what turns into what on a second (160, 185, 238)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/ink-line/gallery.ts InkLineGallery /tmp/g 118,160,185,238)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from ink-line --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/ink_check.ts src/v4/reel<NN>/film.ts            # names, values, spelling, speed of the pen, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less: allows a short film, wants a third of it as rest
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
  look: { paper: "#F1E3C6", ink: "#12343B", dry: "#3F747A", second: "#A8430F", secondDry: "#BC5A22", hand: "letter", pen: "point" },   // drying: 40 (frames), weight: px for all marks
  marks: [
    { id: "walk", write: "Walk", x: 540, y: 860, size: 400, at: 4, len: 28 },
    { id: "road", from: "walk", draw: road([[0, 0], [110, 40], [190, 330], [420, 560]]), at: 32, len: 40, curve: "even" },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 46, v: [1620, 960, 1], len: 46, curve: "hand" }],
  rest_from: 400,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -37, fade: 30 }], sounds: [{ f: 40, s: "dot", note: "D4", db: -24 }], scratch: -26,
};
```
World pixels, y down, the first picture is 0 to 1080 by 0 to 1920. A later picture lies somewhere else on the same endless sheet: place it by adding an offset (at zoom 1 the picture round `v: [2700, 960, 1]` is x 2160 to 3240).

- **Mark**: `id`, `at` (may be negative) and either `write` or `draw`.
  - `write`: `x, y` base line, `align` "c" (default) "l" "r", `size` height of a capital in px, `hand`, `track`, `beats: [frame, ...]` one for each word.
  - `draw`: a form below, any SVG path (each M lifts the pen), or points `[[x, y], ...]` that become one smooth line. `x, y` put its 0,0 there, `s` scales, `waver` 0 ruler to 2 (1). With `from` and no `x, y` it starts exactly where that mark ended (after a `becomes`: where the new line ends; `exit: true` for a word: at its last letter, not at its last dot or bar); with both, the kit draws the link.
  - A body or a path that comes nearer: `swell: 2`, the end twice as heavy as the beginning.
  - Together: `with: "sheet"` fixes a mark to another (moves, turns, grows and rides with it). `cover: true` lets a closed form hide what was drawn before it, as one letter lies on another; the order of the list is the order on the paper. `ride: { on: "road", at, len, from: 0.2, to: 0.4, up: 80 }` sends it along the line of a mark: shares of its way, `up` px above; `tilt: 1` leans with the slope, else it stays level; `curve` as in `move`, default `even`. Before `at` it stands at its own `x, y`, without them at the beginning of the ride. A list of rides takes it from line to line; `move` may change `s` and `rot` meanwhile. `shows: frame` keeps a mark unseen until then.
  - Both: `len`, `rot` degrees, `space` (distance of words), `blunt` "start" "end" "both" (no taper where two marks join), `pen`, `weight` px, `ink` ("ink", "second", "paper", a colour, or wet and dry as "#1E0A33/#7C62AA": forms that dry paler stay behind the words), `dryBrush` 0 to 1, `curve` ("pen" or a curve), `wet: false` no shine, `out` frame it is cut, `set: true` not checked, `last` frame of the last spoken word.
- **becomes**: `[{ at, len, how, write or draw, x, y, size or s, weight, curve, match }]`. `glide` moves each point the short way, for forms that are alike; `thread` turns the line like a string; `pull` straightens it first. **`match`** says which part becomes which: `match: [[shareAt({ draw: ROW }, look, 361), shareAt({ write: "Mailinfra" }, look, 1)]]` lays the part of ROW up to x 361 on the first letter. `shareAt` takes the number of letters for a text, an x for a form. A `becomes` needs its own `x, y`.
- **move**: `[{ at, len, x, y, rot, s, curve }]` to a new `x, y`, a new `rot` in degrees, and `s` times its drawn size; turns and grows about its own `x, y`; name only what changes. Several marks as one thing: `with`.
- **back**, **eat**: `{ at, len }`.
- **camera**: `v: [x, y, zoom]` world point in the middle of the picture, or `pen: [dx, dy, zoom]`: goes with the nib, which stands `dx, dy` px from the middle; with `of: "ferry"` it goes with that mark. The key at 0 is the start; others need `len`.
- **Curves**: `even glide soft hand fall cut`.

## Forms, one line each

| Form | Middle or start | |
|---|---|---|
| `envelope(w, h, flap)` | middle | `flap` 0.6 how deep; `openLetter(w, h, roof)` the same with the flap up |
| `gate(w, h)`, `bar(w, h)` | foot, middle | two posts; the stroke that makes an N |
| `house(w, h, lead)`, `street([[w, h], ...], lead)` | left, on the ground | without lifting |
| `road([[x, y], ...])` | first point | any smooth way |
| `circle(rx, ry)`, `spiral(r, n)`, `scribble(w, h, n, seed)` | middle | |
| `loops(n, w, h)`, `wave(w, h, n)`, `calm(w, h, n)` | left | |
| `rows(ys, w, { from, count, writing, signs, head })`, `rungs(ys, w)` | left, y as in `ys` | one line from side to side; `lineUp(before, after, turns(ys, w), turns(ys2, w))` gives the `match` |
| `signs(n, r, gap)`, `tongue(l)` | middle; left | at signs of radius r, `gap` from middle to middle; a flick and its fork |
| `ladder(w, h, rungs)` | foot, middle | |
| `strike(w, twice)`, `underline(w)`, `flourish(w)`, `tick(w)`, `arrow(w)`, `cross(w, h)` | left (`cross` middle) | |

Others: `<InkFilm film={film} f={f}>` draws all, its children lie above; `<Ink film={film} f={f} only={["walk"]} />` some marks; `fit("Mailinfra.co", 880, "letter")` the size at which it is 880 wide, `widthOf("Once,", "letter", 290)` its width (mind the order), `endOf(film, "road")` where a mark ended, `penAt(film, f)`, `screen(film, f, x, y)`.
**A new form**: write its path in the order a hand takes it, longest stroke first, as few M as possible. **A letter you want otherwise**: a line in `hands.ts`: knots `x,y` on a grid with small letters 100 high, `>90` heading in degrees, `!` sharp turn, `^` pen lifted, after `+` what comes when the word is done.

## Checks and traps

- The list "when each word stands written and can be read" is the film as a reader gets it. Read it aloud.
- **Digits do not exist** in the hands: write numbers as words. Letters with accents are missing too; the check names them.
- **A turn that looks like a bird's nest**: too different for `thread` or `pull`. A flat or wavy line into a word: `glide`, half a second at most (`len` 16 to 20): in between it is a scrawl for four to six frames. Else `glide` with `match`, or give both the same path structure (`openLetter` and `envelope`), or let the camera pass in between.
- **Zoomed out, hair lines vanish.** Draw at world scale: size and weight divided by the zoom. The check warns under 7 px.
- **A knot of lines is not rubbish**: it must have been neat at first, or nobody knows what it was.
- **Posts, rungs, bodies** get thin and broken with `brush` when they run up or level: `pen: "round"` with `dryBrush` 0.35 to 0.6.
- **Two pens at once** look like a plotter. One line grows at a time; small ones may overlap by a few frames.
- **A link with a hook in it** (`from` with `x, y`): the next form begins behind the end of the last. Start it further on in the direction of travel.
- **"the last frames are frozen"**: something must still move in the last 20 frames. Set the last small act to end 8 to 12 frames before the end, or let the camera come nearer very slowly over the whole rest (zoom 1 to 1.03, `curve: "even"`).
- **Everything the same brown**: the newest thing must still be wet when the voice names it. Write later, not earlier.
- **Empty lower third**: let the road come down, put the ground there, let refused things lie there. Never text.
- Ride along a road that was drawn with houses in it climbs over the roofs: choose `from` and `to` between two houses.
- Dry brush gaps are painted in the paper colour: do not cross a dry stroke over writing.

## Other subjects

- **A swimming lake, "Water is warm."** Blush paper, indigo ink. "Cold" is written, its d goes on as a wave, `calm` smooths it to a water line; on its way back it crosses "Cold" out. Under the line, wet and dark: "In."
- **A piano teacher, "Slowly."** Oat paper, madder ink. Five lines are drawn like a staff, too fast, with a knot in the fourth; taken back. Again, slow, even. The last one runs on, loops once and is the S of "Slowly."
- **A ferry, "Back by six."** Pale sky, bottle green. Two shores, a line goes over and comes back, over and back, each time lower on the sheet: it has written the word "home" when the camera draws away.
