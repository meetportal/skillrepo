---
name: motion-type-window
description: Make a bold, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the world exists only inside the letters. Huge words are holes cut in flat sheets; behind them one drawn world moves (water, sky, soft colour, stripes, rows of type), fixed to the screen, so that several words show parts of the same picture. Words part and a window opens between them, sheets slide and show what stands behind, the world pauses, runs back and plays, and the view goes through a letter into the next scene or draws back out of one. Use for type as window, text mask, knockout type, cut out letters, picture inside text, word opens a window, zoom through a letter, through the O, shape as window, letters as portholes, look behind the word, with a voice or with sound only.
---

# motion-type-window

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/260-english-type-window` (an email stopped a hair above SPAM; everything behind it stands in the same water), `reels/261-hinglish-type-window` (a wall whose letters are the only view of a kite sky; one thread cuts wall and word). Starter: `studio/src/v4/starter-type-window/` (a sea bath, 19 s: cuts, sheets, passes, run back). The other parts, each in one picture with its line of data to copy: `studio/src/v4/kits/type-window/gallery/film.tsx`. Kit: `studio/src/v4/kits/type-window/`.

## When to use, and when not

- Yes: a message with something behind it; one cause seen in many places; two things that share or must not share a source; before and after of a mood; a name that holds a world.
- No: letters that change their form (`motion-living-type`), glass letters (`motion-glass-words`), flying along a tube of words (`motion-type-tunnel`), picture in picture without end (`motion-infinite-zoom`), flat posters without a hole (`motion-shape-posters`).
- Test: paint every word solid. If the film still says the same, the windows are decoration and another skill is better.

## The look, as rules

1. **The world stands for one thing**, and the film can name it in a word: water = the domain, sky = the mood, rows = the list. It says so once, early.
2. **It is fixed to the screen.** When a word moves, the world does not; that is what makes it a hole. The kit does it; never move a world along with its word.
3. **Same source, same world; another source, another world.** Two worlds in one picture is a statement.
4. **The word stands still while its inside moves**, or the word moves while its inside stands. Both at once only in a fall or a pass.
5. **Flat sheets, no shadow.** Sheets one behind the other get lighter (or darker) in steps of about 5 percent. An edge is seen only when something comes out from behind it.
6. The face is as heavy as it gets. Thin strokes show no world.
7. Small text is solid ink on the sheet, never a window.

| Thing | Value |
|---|---|
| Safe area for what must be read | x 70 to 1010, y 270 to 1300; the optical middle is y 820 |
| Below 1300 | worlds, sheet edges, a second reading of a word; never empty for the whole film |
| Word | 940 px of ink from x 70 to 1010; cap height 170 or more; 2 to 9 letters |
| Stacked words | all the same width, each with its own letter width: give `w` and `h` |
| Second size | 70 to 100 px, solid; third 54; nothing under 44 |
| Space round a word on its band | 22 to 30 px above and below, 70 at the sides |
| World against sheet | every colour 2.6 to 1 or better, best 4 and more |
| Colours inside a world | 2 to 4 of one family, much nearer to each other than to the sheet: hue counts as much as light, also for the colours of a `level` |
| Band of water or stripes | 150 to 190 px: one or two edges in a letter, not five |
| Colours of the film | sheet family, ink, world one, world two; a third world only for a step between |
| Sheet | light and strong (lilac, butter, sky), world dark; or the reverse. Not white, not black |

## Type

`mona` (grotesque, 75 to 125 wide, sure and plain), `anybody` (50 to 150 wide, squarish: the tallest words), `rubik` (round corners, warm, one width). One face for a film, weight 900 in windows, 700 to 800 in small lines. Capitals make the best windows: no holes above and below. Lower case for a name and for a quiet word.
Give `w` alone and the height follows (`track` counts, so set it first; five capitals 940 wide: `mona` 200 to 330 high, `anybody` up to about 500); give `w` and `h` and the letters get wider or narrower until both fit. The check tells the height that works when the face ends first. Look at each word at full size: `pairs: { "LA": 0.01 }` opens a gap that closes, `track` for all. Another face: `tools/type_outlines.py`, then `addFace("name", json)` from `kits/type-window`, licence into `studio/public/fonts`.

## Motion

- A sheet: 14 frames with `settle` (goes 5 percent too far) when it lands on a word of the voice; start it 8 frames before the word. 18 with `fall` when two sheets close. 20 to 26 with `glide` when it leaves or lifts.
- A word falls 8 to 9 frames with `fall` and stops dead. A world is braked in 5 frames, starts in 12.
- Blind in the letters: 10 frames a letter, 2 between letters. Another world comes in with 14 frames a letter; 3 between letters for one idea, 9 when each letter counts.
- Letters part: 12 to 16 frames, close in 10 to 14.
- A pass: 30 to 40 frames. It starts almost unseen, so begin it up to 10 frames before the word it belongs to is over. The next word is already in the letter, small. Rest 24 frames after it. At most three passes in a film, one of them may go backwards.
- A liquid that rises: 40 frames, then 12 of nothing.
- The film runs back: 30 to 40 frames, once.
- World speed 5 to 8 for water, 2 to 5 for clouds and rows, 3 for stripes, 6 to 10 for soft colour. Reading beats speed.
- First 12 frames: the word is there from frame 0 and falls, or its world runs and stops. Last 20: the world goes on running.

## From a line of copy to a picture

1. Name the world. Ask: what do the things in this story share, what flows through them, what must stay clean?
2. For each line ask, and stop at the first that works: **(a)** the world does it (stops, rises, turns, runs back); **(b)** a sheet does it (something comes out from behind, two close over it); **(c)** the word itself opens; **(d)** the view goes through a letter; **(e)** only the next word.
3. The word is chosen for the hole too: an O, D, A or B to go through, an I or L to stand in front of.
4. Plant early, pay late: what is black in the first picture rises in the fourth; the empty field turns out to be the inside of a letter of the name.

| Line | Bad | Good |
|---|---|---|
| "It all comes from one domain." | four words with icons of globes | four words, one water behind them, one wave runs through all |
| "That hurts everything." | the words shake and turn red | one black surface rises through all of them, letter by letter |
| "Give it a place of its own." | a new card | one word gets another water, the others keep theirs |
| "Let us go back." | an arrow | the film itself runs back |
| "There is nothing behind it." | the word NOTHING, huge | through the O, and there is an empty field |
| "Open early." | a clock | the word parts and morning stands in the gap |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| One world behind many words | same source | rest 40 | several cuts with the same `world` |
| It rises through all | what happens to one happens to all | 40 | `level` of a `water` world |
| The film runs back | undo, start again | 30 to 40 | `rewind: [{ at, len, from, to }]` |
| World is paused, played | wait; now | 5, 12 | `rate: [{ at, to: 0, len: 5 }]` |
| Through a letter | what is inside, behind, next | 30 to 40 | `passes`, `into: "counter"` or `"stroke"` |
| Out of a letter | we were inside it all the time | 30 | the same with `back: true` |
| A sheet comes out from behind | and this too | 14 | `sheets`, start it hidden, `curve: "settle"` |
| Two sheets close | arrived, taken in | 18 | two sheets with `curve: "fall"`, words `on` them |
| A sheet lifts | look under it | 26 | the last sheet, `keys` for `y` |
| The word parts | opens, makes room | 12 to 16 | `open: [{ at, after, by }]` |
| Its own world, letter by letter | separate, becomes, learns | 3 to 9 a letter | `turns` |
| Blind in the letters | arrives, wakes | 10 | `how: "blind"`, `from` |
| Word drops and stops | danger, just in time | 9 | `keys` with `fall`, `rate` |
| Ground and window change places | the other view | 12 | `colors` of the scene and `turns` on the same frame |
| The word is cut in two | cut off, over | 14 | `slice` |
| The whole wall is cut and leaves | what was behind it all | 16 | `splits` |
| The gap climbs as an arched window | room of its own | 14 | `open` with `rise`, `top: "arch"` |
| A line runs from word to word | connected, a string, a road | 30 to 60 | `threads` of a world |
| A shape is the window | sign, door, sun | as a word | `shape: "arch"` and others |
| The window shrinks to a dot | that was all, wait | 18 | `keys` with `w h round` |
| Type behind type | what it is made of | slow | world `rows` |
| Colour crosses the word | mood turns | 60 to 90 | world `blend` |
| Letter steps out | the odd one | 10 | `letters: [{ at, n: [2], dy: 40 }]` |
| Close to one letter | detail | 24 | `lens` |

Taken by the example films, do not repeat as a signature: black that rises from SPAM through four words and the run back after it, with the way through the O and out of an a (260); a thread that cuts word and wall in two, three arched windows with one kite each, the dot of an i that flies off (261). Taken palettes: lilac, forest green, near black, burnt orange (260); gulal pink, winter blue, kite yellow (261); cream, navy, salmon (starter). From the references, never rebuild: a word on white with pink, violet and mint sliding through; a two letter word on near black with photos in the gap in three rows; a numeral window on black; green tiles with a magnifier.

## Six structures

1. **What stands behind it.** One word; behind it three more; one thing happens to all; separate it (260).
2. **One day.** One word stands still from first to last frame, the sky behind it goes from night to noon; only the small line changes.
3. **Door by door.** Four passes, each through another letter, each room calmer; the last one is empty, then the name.
4. **It opens.** The same word parts three times, wider each time; the third time it does not close, the gap is the next scene.
5. **Two sources.** Two words, two worlds, one above the other. They swap, mix by mistake, are set apart.
6. **From outside.** Everything happens in one flat colour; the last move draws back and it was the inside of a letter of the name.

Ten seconds hold one world, one pass, one word that changes, three pictures (70 at rest, 30 for the pass, 70, then the last from frame 190); the last information stands from frame 200.

## Colour and sound

- Sheet first: one light, strong colour with a name; the steps behind it lighter. World two to three tones darker than you think: light tones of the world eat the edge of the letter. Ink very dark, a cousin of the world. The second world is the opposite of the first (green and burnt orange, navy and rust).
- Sound follows the world: the bed stops when the world stops (`fall: 2`) and is away until it plays. `swell` a word opens, `part` and `shut` letters and small sheets, `slab` a big sheet (start it with the sheet, `len` its frames: it lands at the end), `through` a pass, `back` the run back, `stop` and `go` time of the world, `wash` water, `drop`, `snap` a string is cut. Others: `tap tick thud deep pop pluck glass air draw rim tom hat key click drag stretch`. Three sheets are three notes that climb. About -38 dB for a bed under a voice, `slab` -20, `shut` -12, `through` -19. Without a voice write a motif of three notes, let it return, and rest 20 frames before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same lines. Without a voice leave `--voice` out.

## Steps

1. Name the world, write the words of the film as a stack of posters, choose the letter to go through. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`; worlds, scenes, words; `window_check`. Then sheets and passes, then sounds.
3. Four stills at full size: first frame, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every pass frame by frame, `window_read` on each rest; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 15 s, a draft of 28 s film 30 s, final with both copies 2 minutes. A film one to two hours, most of it words and frames.

## Commands

```bash
cd <this folder>              # the one that holds SKILL.md; every command starts here
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# the gallery: stripes, blend, thread, shapes, arch, slice, splits, change places, level, letters, own world, a window becomes a dot; 60 frames each
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/type-window/gallery/entry.tsx WindowGallery /tmp/g 30,140,265,365,475,695)
# new film
.venv/bin/python tools/new_reel.py --from type-window --id <NN>-english-<slug> --comp <Comp>
cd studio
bunx tsc -p .
bun ../tools/window_check.ts src/v4/reel<NN>/film.ts          # word fits, colours, passes, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s<NN> 0,30,60,90          # its line about memory is harmless
cd ..
.venv/bin/python tools/window_read.py src/v4/reel<NN>/entry.ts <Comp> 40,130             # on drawn frames at rest (not in the middle of a turn, not sliced): does the word read from its silhouette
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]          # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, with the mix if it is there
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/qa.py out/v4/final/<file name>.mp4 --shots reels/<id>/shots.json --out out/qa        # size, sound, jumps, stills of every scene; shots.json comes from window_check
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=150:-1,tile=14x12" -frames:v 1 /tmp/sheet.jpg
```
Exit code 1 of a check means a line that starts with FAULT.

## `film.ts`: the film as data

```ts
export const film: Film = {
  id: "<NN>-english-<slug>", frames: 560,                         // the id is the folder in reels/
  look: { font: "mona", wght: 900, track: -0.004, ink: "#12355B" },
  worlds: { sea: { kind: "water", colors: ["#12355B", "#2E6F95"], speed: 6, rate: [{ at: 8, to: 0, len: 5 }] } },
  scenes: [
    { id: "one", from: 0, to: 122, ground: "#F6EBD3",
      cuts: [{ id: "dawn", say: "DAWN", x: 540, y: 1020, w: 940, world: "sea", in: 0 }],
      says: [{ say: "The sea bath opens at", x: 70, y: 590, size: 78, in: 14, words: [14, 19, 24, 29, 36] }] },
    { id: "two", from: 92, to: 560, ground: "#F6EBD3", cuts: [{ id: "swim", say: "SWIM", x: 540, y: 940, w: 900, h: 300, world: "sea", in: 92, how: "cut" }] },
  ],
  passes: [{ at: 92, len: 30, from: "one", cut: "dawn", letter: 0, into: "counter", to: "two" }],
  rest_from: 476, bed: [{ from: 0, to: 560, chord: ["D2", "A2"], db: -46 }], sounds: [{ f: 92, s: "through", note: "D3", to: "A3", len: 30, db: -20 }],
};
```
All frames are film frames. Pixels are those of the frame. Colours are `#RRGGBB`. `rest_from`: the frame when the last information stands; 75 frames before the end or more, a third of the film with `--scene`. Types for parts you share: `CutSpec SaySpec SheetSpec SceneSpec WorldSpec`, from `../kits/type-window/film`.

- **Every key**: `{ at, len, curve }` and the values that change, everything else stays. A key starts at `at` from where the thing is. `len: 0` jumps. Curves: `glide` (default), `settle`, `soft`, `hand`, `fall`, `push`, `line`, `cut`.
- **worlds**: `rate` is the speed of its time, `to: 1` runs, 0 stands, -4 runs back; `threads: [{ points: [[70, 900], [540, 700], [1010, 820]], width: 8, color: "#fff", draw: [30, 70] }]` lies on it in screen pixels.

| kind | Values | Example |
|---|---|---|
| `flat` | one colour; or write the hex as `world` | `{ kind: "flat", colors: ["#12355B"] }` |
| `water` | `colors band wave speed level` | `level: { color: "#17101F", keys: [{ at: 300, y: 260, len: 40, curve: "hand" }] }`, `world: "warm"` instead of `color` lets another world rise; `y` the surface; below the frame until the first key |
| `sky` | `colors` top to bottom, spread `from` to `to` | `{ kind: "sky", colors: [...], from: 600, to: 1100, sun: { x: 690, y: 960, r: 120, color }, clouds: { color, n: 4, speed: 5, from: 660, to: 1000 } }` |
| `rows` | `colors` ground, type, second type | `{ kind: "rows", text: "again and again", colors: ["#12355B", "#2E6F95"], size: 130, speed: 5 }` |
| `stripes` | `band angle speed` | `{ kind: "stripes", colors: [...], band: 160, angle: 30, speed: 3 }` |
| `blend` | `length angle speed` | `{ kind: "blend", colors: ["#8A2C0D", "#7A1F4E", "#3B2A7A"], length: 1600, angle: 0, speed: 8 }` |
| `own` | `draw(t, f)` gives SVG in frame pixels; `t` follows `rate`, `f` is the film frame; name every large colour in `colors`, only those are checked | `{ kind: "own", colors: ["#12355B"], draw: (t) => <rect width={1080} height={1920} fill="#12355B" /> }`. Rename the file to `film.tsx` and add `import React from "react"`; the check takes `film.tsx` too |

- **scenes**: shown from `from` to before `to`; scenes overlap only during a pass. `ground` a colour or the name of a world. `colors: [{ at, color, len }]` changes a flat ground. `lens: [{ at, x, y, z, len }]`: point x, y stands in the middle (540, 960 is home), z times as large.
- **cuts**: `x` centre of the ink (`align: "l"` or `"r"`: that edge), `y` baseline. `in`, `out`, `how: "blind" | "cut"` for coming, `shut` for going, `from: "down" | "up" | "left" | "right"`, `each`, `len`. `keys` for `x y s rot`; `s` and `rot` turn about (x, y). `turns: [{ at, world, each: 3, len: 14, only: [0, 1] }]`. `open: [{ at, after: 1, by: 300, len: 16 }, { at, after: 1, by: 0 }]`: `after: 1` is behind the second letter; each half moves `by` / 2, and with 70 px of margin all above 140 cuts the outer letters: right for a moment, else start with `w` 940 minus `by`. The gap is as high as the capitals, from `y` minus cap height to `y`; what a world shows there must lie in that band. `pin: "l"` holds the left part, `world` another picture in the gap; `rise: 300` lets the window climb above the capitals, `top: "arch"` rounds it, `side: 20` leaves wall beside the letters, below 0 it grows over the place of a letter that is shut. `slice: [{ at, len, line: [[0, 900], [1080, 760]], slip: 60, gap: 24 }]` cuts the word along a line of the scene, left end first; give several words the same line (type `CutLine`). `letters: [{ at, n: [2], dx, dy, show }]`, `show: 0` shuts these letters, 1 opens them. `last` frame of the last spoken word. `set: true`: meant to be cropped or covered, not checked. Letters count from 0, spaces left out.
- **Shapes**: `shape: "disc" | "box" | "arch" | "play" | "pause"`, `round` 0 to 1 for the corners, `keys` also for `w h round` (an arch that ends with w = h and `round: 1` is a dot), or `{ path }` with `w` and `h`: the path in real pixels (not scaled), centre x 0, lower edge y 0, `w` and `h` its true size; a shape that stands on the lower edge of the frame needs `y` 300 further down, or its foot shows in a pass or split; `y` is the lower edge.
- **sheets**: back to front; a cut or say with `on: "<id>"` is printed on it and moves with it. Write everything as it lies at home (`box`); `keys` give the place of its upper left corner: `{ id: "front", color, box: [0, 560, 1080, 1500], keys: [{ at: 0, y: 1950, len: 0 }, { at: 90, y: 560, len: 18, curve: "fall" }] }`. `box` is x, y, width, height. A sheet that comes up from below needs a height far beyond the frame, or its lower end shows; one that lifts to show what is under it ends exactly at 1920: `box: [0, 0, 1080, 1920], keys: [{ at: 90, y: -540, len: 24 }]`. `r` rounds the corners.
- **says**: `size`, or `w` for the ink width wanted; `x` left edge (or `align`), `y` baseline of the first line, `set: true` as for cuts, `\n` for more, `lead`, `words` one frame a word, `out` (fades 6 frames), `how: "cut"`, `color`, `keys`, `on`.
- **passes**: `from` ends where the pass ends, `to` begins where it starts; both see the whole pass. The new scene stands on the colour that is flown into: the sheet for `counter`, the world for `stroke` (then `ground: "sea"`). To lift a sheet later, give the new scene `ground: "sea"` and a sheet of the flown colour that covers the frame. `back: true`: `from` is the scene we are in, `cut` and `letter` are in `to`, and `from` stands on the sheet of that word.
- **splits**: `[{ at, len: 16, from: "a", to: "b", line: [[0, 900], [1080, 760]], slip: 60 }]`, `from` ends and `to` begins at `at`; the halves of the wall leave across the line. It goes on well from a `slice` on the same line.
- **rewind**: `from` is normally `at`; keys between `to` and the end of the run are forgotten, so the film goes on from picture `to`.

Parts for own code: `<Windows film={film} f={f} mask={mask}>{svg on top}</Windows>`; `<World film={film} name="sea" f={f} />` inside an `<svg>`; `cutAt(film, "dawn", f)` gives `x0 y0 x1 y1`, `letters` (boxes on the screen) or null; `fill("Mailinfra", { w: 940, font: "mona" }).line.glyphs[3].x1` places inside a line; `dotOf(line, 4, 540, 880)` the dot of an i as a thing of its own (set the word with "ı", as in 261); `contrast(a, b)`, `tint(a, b, t)`, `worldTime(film, "sea", f)`.

## Checks and traps

- The list "as a reader gets it" is the film. Read it aloud. A word that is missing there is never whole and still.
- **"stands only 2.1 to 1 off its sheet"**: darken that colour of the world, not the sheet.
- **"cannot be 940 wide and 400 high"**: take the height the check gives, or a face with a wider axis (`anybody`).
- **"it would jump"**: the next scene stands on another colour than the one flown into.
- A sheet that shows too early: with a `lens` that looks up, parked sheets come into the picture. Park them further away and bring them near with a `len: 0` key. In a pass, sheets beside the frame are left out.
- Something is still there after a run back: it was there at picture `to`. Something is gone: its `in` lay in the stretch that was taken back.
- **A window over a world of its own colour** (ground is a world) is no window: put the word on a sheet.
- Five edges in one letter look like camouflage: larger `band`, fewer colours.
- A drawing in one world that has to run on in the next word needs no work: it is the same world. Draw it once in frame pixels and place the words over it, not the other way round (261).
- An O to fly through must be wide enough: narrow, tall letters have slits (`anybody` at full height). Less height, or `mona` and `rubik`; under 14 px of free place the check warns.
- A film of one device is a screensaver. World, sheet, word and view take turns.
- Digits are refused by `flow_check`: write numbers as words.

## Other subjects

- **A museum at night, "Open late."** Sheet pale sand, world a night sky with one moon. OPEN stands; on "late" it parts after the P and the moon passes through the gap. Through the O: the next room, LATE, and in it rows of names of painters, very dark on dark. Anybody.
- **A bakery, "Since four."** FOUR on butter yellow, sky behind it from ink blue to rust while the word never moves. Three sheets come out from behind: BREAD, ROLLS, YOU. Back out of the U of the name. Rubik.
- **A river clean up, "It all ends here."** SINK, STREET, FIELD, one water behind them. A dull colour rises through all from below; run back; one sheet closes and only SINK keeps the dull water. Last picture: the river's name, clear, and the sheet lifts. Mona.
