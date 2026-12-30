---
name: motion-soft-light
description: Make a calm, photographic brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which light is the only actor. One source moves, dims, swings, goes out or comes back in a room without objects, and what it touches can be read. Raised letters on a wall with true shadows, a lamp on a cord, a window or blind patch crossing a wall, an eclipse, a spot, a slit under a door, a day that passes, words that come into focus, words made of light or of shadow. Computed as light (falloff, penumbra, colour temperature, tungsten afterglow) and dithered against banding. Use for soft light, light and shadow film, lamp, window light, blinds, sunrise to night, eclipse, crescent, lights out, dimmer, switch, out of the blur, moody typographic film, quiet and warm brand film, with a voice or with designed sound only.
---

# motion-soft-light

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their cut lists, word times, sheets and code are. Other skills named here live in `motion-graphics/skills/` or beside this folder and are not needed.

> A film is one data file: a wall, lights, words. The kit works out what is lit. You do not draw shadows, glows or gradients: you put a lamp somewhere and look.

Examples: `reels/258-english-soft-light` (one lamp for everything goes out; five small ones come up; voice), `reels/259-hinglish-soft-light` (the same wall on two mornings, window light; voice). Starter: `studio/src/v4/starter-soft-light/` (a library closes, 19 s, every kind of light once). Every part as a small film of its own: `studio/src/v4/kits/soft-light/gallery.tsx`.

## When to use, and when not

- Yes: something fails, returns, warms up, takes time, is left on for somebody; before and after of the same place; trust, patience, care, night and morning; a line that wants to be said quietly.
- No: a list of features or numbers, a real product screen (`motion-ui-cards`), fast jokes (`motion-shape-posters`), glowing letters (`motion-neon-sign`), coloured moving grounds (`motion-gradient-flow`), figures made of shadow (`motion-shadow-puppets`), one interface control (`motion-one-control`).
- Test: could the same story be told with the light standing still? Then it is the wrong skill.

## The look, as rules

1. **One source.** One lamp, one window or one slit for the whole film. Several lamps only when the story is about several, and then all alike.
2. **The words belong to the wall.** They are raised, painted, or made by the light. They never shine by themselves.
3. **Nothing else is in the room.** The lamp may show itself: a plain disc and a cord 3 px wide. No shade, no bulb with a screw, no furniture, no window frame.
4. **The light does the acting.** Before you move a word, ask whether the light can move instead.
5. **Dark is a colour.** Warm lamp, cool rest (`dark`), never black, except for a second in which it is meant.
6. **At least 60 percent of the frame is only wall.**
7. **The first 12 frames move**: a swing, a patch on its way, a dimmer.
8. **Light changes slowly, switches change at once.** A lamp that glides takes 24 to 40 frames, a day at least 60, a switch 1 to 3.

| Thing | Value |
|---|---|
| Key word | one or two words 190 to 260 px, `wght` 260 to 300; three lines of a list 150 to 160 |
| Second line | 100 to 125 px, `wght` 300; smallest 74 px, `wght` 330, `lift` 14 |
| `lift` (half of it under a `cone` or where the lamp is more than twice `z` away) | 26 to 30 for 200 px and more, 20 to 24 for 120 to 160, 10 to 14 with several lamps (many long shadows look like dirt) |
| Lamp | disc `r` 40 to 46 alone, 24 to 26 in a row; `z` 380 to 520 for reading, 200 to 260 for a small pool |
| `eye` | 1.7 to 2.1 in a night room, 1.2 to 1.4 in a pale one |
| `ambient` | night 0.035 to 0.06, real black 0.007 for a second, eyes used to the dark 0.08, day 0.10 to 0.14 |
| Contrast | 3 to 1 or better on every letter, measured by the check from the light on it |
| Place | text inside x 70 to 1010 and y 270 to 1300, optical centre y 820; hanging lamps between y 420 and 620 |

## From a line of copy to a picture

1. Write the film as states of one light: *where is it, how strong, what can be read, what happens to it.* Five to eight states for 28 s, three for ten.
2. For each line stop at the first that works: **(a)** the light changes strength (loaded, dimmed, out); **(b)** it moves and other words are in it; **(c)** its shape says it (slats close, a cover slides over, a slit opens); **(d)** the shadows say it (they turn, lengthen, leave the word); **(e)** only a new word in the same light.
3. Say it once without the voice. If a dark picture needs explaining, one dead word that was alive before explains it.
4. Bring the first picture back near the end, changed in one thing.
5. Design the middle and the last picture first. The end must grow out of the lamp: it becomes a dot, a full stop, the brightest patch.

| Line | Bad | Good |
|---|---|---|
| "One thing carries it all." | a glowing network | one lamp hangs as the dot of the i in "wire" and still swings |
| "It is too much." | a red warning | with every word that is added the lamp drops a line and gets dimmer |
| "Lights out." | cut to black, white text | the wire goes orange, then black; the eye gets used to it and the same words stand there, dead |
| "Slowly." | a progress bar | five lamps warm up 11 frames apart, each 30 frames long |
| "One fails, nobody notices." | a cross on an icon | one small lamp of a row clicks off; the row moves up and out of the way, and a big lamp on a cord of its own calmly lights "Billing" |
| "By seven it is all done." | a clock | the patch of the window has reached the last word |
| "Not now." | a crossed bell | the slats close until the word is gone |
| "Somebody is still there." | a silhouette | a slit of light under a door, and a word on the floor in front of it |

## Devices

Use each once in a film.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Lamp swings to rest, all shadows with it | unsteady, it all hangs on this | 60 to 90 | `swing: { at: 0, dx: 120, phase: 90, period: 64, half: 26 }` |
| Lamp is the dot of an i, or the full stop | this is the point; brand | 26 to arrive | `dotOf`, `stopOf`; the word is written with "ı" |
| Load: each word pulls the lamp a step down the list, 150 to 180 px, and dims it; its light finds the next word | too much on one | 32 each | key with `curve: "sag"`, `power` with `dimmer` |
| Knock: a second push | something hit it | 40 | a list in `swing` |
| Flicker | it will not hold | 16 | `how: "flicker"`, once in a film |
| Goes out and glows on | the end of something | 22 to 26 | `{ at, to: 0 }` (tungsten) |
| The eye gets used to the dark | what is left, what is dead | 24 to 40 | `room` key: `ambient`, `eye` |
| Lamps warm up one after the other | with patience | 11 apart, 30 each | several lights, `gain` about 0.6 each |
| One trips | a failure that does not matter | 4 | `how: "trip"` |
| Eclipse | something moves in front of it | 34 to 120 | `cover` from -2.2 to 0; at 0 it is dark |
| Ring stays, and is an o | the darkest moment, a sign | rest 30 | `cover: 0`, `coverR: 0.88`; place from `letterOf`, that letter in `hide` |
| Crescent stays | nearly gone, only a little | rest 30 | `cover: 0.35` |
| Patch crosses the wall | time passes, it reaches you | 60 and more, `even` | `window` key with `x` |
| Slats close or open | not now; let it in | 20 to 26 | `slats: 14`, key `tilt` |
| Shadows turn and lengthen | morning to evening | 90 and more | `day(t)` for `dir k long`, or keys with `dir` |
| A word on the glass | written outside, falls into the room | stays | `as: "shade"`, `by` |
| Beam has the shape of a word | addressed, exact | focus 20 | `as: "cast"`, `by`, `focus: [{ at: 60, v: 18 }, { at: 62, v: 0, len: 22 }]`; the word takes the place of the pool; turn other lamps down to 0.6 |
| Slit opens under a door | someone is there, a chance | 5 | `kind: "slit"`, `how: "led"` |
| Spot finds a word | this one, chosen | 30 | `kind: "cone"` with keys for `x` |
| Too much light at once: the words bleach away | exposed, overdone | 10 | `room` key `eye: 14`, `curve: "fall"`, on a pale wall with `ink` |
| Several windows, one sun | separate, each its own | 13 each | several `window` lights with the same `dir` and `k`, key `h` 9 to 246 |
| A window writes the word, or takes it | only true in the light | 20 to 40 | `as: "ink"`, `within: "<window>"`, key `h` from 14 to full; one low window for every line (`h` up to 1.3 of the letter size; above 0.9 the whole word is there). In a tall window let each word `grow` when the light is there |
| Out of the blur, letter by letter | understanding, waking | 14 a letter, 1.2 apart | `how: "focus"`, `step` |
| All loses focus but one word | only this counts | 20 | `focus: [{ at: 0, v: 0 }, { at: 80, v: 14 }]` on the others |
| Letters come out of the wall | something begins to matter | 16 | `how: "grow"` |
| Exchange in the dark | something else is true now | under 20 | `go: "light"` and a new word while the lamp is out |
| The word travels, the light waits | taken out of the list | 34 | `moves` |

Taken by the example films, do not repeat as a signature: the lamp as the dot of an i, five lamps in a row over one word, a list that loads a lamp until it goes out (258); one window for every line, a word that is a shadow and then is made of light, seven notches of light that uncover a line (259). Taken palettes: brick, cream, night blue; lime plaster, indigo, marigold. From the references, never rebuild: a word "eclipse" with a lens flare, a coloured ball that talks, a sun and moon switch, a paragraph that writes itself out of a blur on black.

## Six structures

1. **One lamp too few.** It carries everything, goes out, several take over (258).
2. **The patch arrives.** A window patch crosses the wall for the whole film; the words stand still and are true only while they are lit.
3. **Two mornings.** The same wall and the same light twice; one word is different. (259)
4. **The dimmer.** A bright, loud wall is turned down until one thing is left to read.
5. **The cover.** Something slides over the light for two thirds of the film; at the darkest point the turn; it slides on.
6. **Left on.** Night, a slit under a door. It opens a little with every line. The last line stands in the doorway light.

## Colour, type, sound

- The wall is the palette. Under a lamp (`k` 2700) warm or neutral walls stay clean: brick `#6B3527`, plum `#4A3B45`, clay. Green and blue walls go olive under a warm lamp: give them `k` 5000 and more and let `face` be the warm thing. For windows a pale wall `#D8CDB8` with painted letters.
- `face` is the paint of raised letters, a warm white. `dark` tints what no lamp reaches; choose it opposite to the lamp. One accent at most: `color` on one word.
- One typeface: `jost` (geometric, round dots, made for lamps), `newsreader` (light serif, morning, letters), `albert` (plain, modern). Light weights are safe because the letters have thickness. Another one: `tools/type_outlines.py`, then `addFace`.
- Sound: a switch is a `click`, a cord a soft `tick`, a lamp that comes up a quiet `pluck`, a lamp that dies `click` and `deep` together, a glide `air`. The bed stops with the light and comes back on another chord.

## Steps

1. States, copy, then the voice: `tools/voice_lines.py` cuts whole lines from recorded tracks, `tools/voice_onsets.py` gives the word starts. Without a voice: a slow pulse, one change every 45 to 70 frames.
2. `new_reel.py` copies the starter with all its scenes: replace `T`, `room`, `lights`, `words`, `bed` and `sounds` in `film.ts` with your own; `index.tsx` and `entry.ts` stay; `reels/<id>/script.json` is a note for the voice, without one ignore it. Put every frame into `T` in `film.ts` and use the names for lights, words, room and sounds.
3. Three stills at full size: first, turn, end. The wall colour is right or wrong here, not later.
4. `light_check.ts` after every change (one second). Then the draft and a sheet of 6 frames a second.
5. A fresh critic with stills, sheets and the rules above. Then the final, `band_check.py` on the Drive copy.

Honest times on 4 cores without a graphics card: 12 stills at half size 15 s, a draft of 28 s about 80 s, the final with both copies 4 minutes. A film 1 to 2 hours.

## Commands

```bash
cd A1/motion-soft-light        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)   # your own Chrome or Chromium elsewhere; without it Remotion fetches its own

# every part of the kit: f0000.jpg and so on, in the order of ITEMS in the file
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/soft-light/gallery.tsx SoftLightGallery /tmp/g 0,1,2,3,4,5,6,7,8,9,10,11)
# new film; the id is <number>-english-<slug> or <number>-hinglish-<slug>, two or three digits
.venv/bin/python tools/new_reel.py --from soft-light --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/light_check.ts src/v4/reel<NN>/film.ts         # contrast, places, strobing, sounds; writes reels/<id>/film.json
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]     # reading time, digits, length, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft     # out/v4/<NN>_draft.mp4, half size, no sound
ffmpeg -y -i out/v4/<NN>_draft.mp4 -i out/v4/<NN>_mix.wav -c:v copy -shortest out/v4/<NN>_listen.mp4
setsid nohup tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> > /tmp/render.log 2>&1 &    # out/v4/final/, two copies with sound
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/band_check.py out/v4/final/<file name>-drive.mp4      # steps and dirt in the soft light after the encoder
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=180:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg       # 7 seconds a sheet, then -ss 7, 14, 21; ten seconds: -t 10 and tile=10x6
```

A line that starts with FAULT means exit code 1. A voice goes into `studio/public/vo/<id>/` as `vo.wav`; `voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>` makes it from recorded tracks that lie in folders of the same kind.

## The film file

```ts
import { Film } from "../kits/soft-light/film";
export const film: Film = {
  id: "30-english-still-open", frames: 300, rest_from: 190, face: "newsreader",
  room: [{ at: 0, wall: "#4A3B45", face: "#FFF1DC", ink: "#1D2226", dark: "#33405F", ambient: 0.05, eye: 1.9 }, { at: 120, ambient: 0.09, len: 30 }],
  lights: [{ name: "lamp", kind: "disc", cord: true, keys: [{ at: 0, x: 540, y: 480, z: 460, r: 44, k: 2700 }, { at: 100, y: 560, len: 30 }],
    power: [{ at: 0, to: 1, how: "cut" }, { at: 150, to: 0.6, how: "dimmer", len: 30 }], swing: { at: 0, dx: 90, phase: 90, period: 70, half: 40 } }],
  words: [{ say: "Still open?", in: 0, out: 110, x: 540, y: 840, size: 170, lift: 26, go: "grow" }, { say: "Always.", in: 118, out: 300, x: 540, y: 840, size: 240, lift: 30, how: "grow" }],
  grounds: [["plum", 0]], bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F3"], db: -36, fade: 30 }], sounds: [{ f: 1, s: "tick", note: "D4", db: -28 }],
};
```

**Keys** name only what changes. `at` is the start, `len` the frames, `curve`: `hand` (default), `glide` and `soft` (most of the way in the first third, long landing), `sag` (takes a load), `fall` (gone upwards), `even`, `cut`. In one key all values move together; two keys may overlap; keys stand in order of time.

**Lights.** `name kind keys power`, and:

| kind | Keys | Fixed |
|---|---|---|
| `disc` | `x y z r k`; eclipse: `cover coverY` place of the cover, `coverR` its size, all in radii of the disc (away 9 or ±2.2; size 1; 0.85 in the middle leaves a ring) | `cord`, `swing`, `seen: false` hides the source |
| `cone` | `x y` of the lamp, `z`, `aim` 90 shines down, 270 up, `spread`, `soft` in degrees. The pool begins `coneReach(z, spread)` px away from the lamp (z 230, spread 64: 368), so the lamp stands far outside the words, often outside the frame: y = word y - 1.4 x that | |
| `window` | `x y w h` of the patch (x, y its middle), `dir` slants the patch and turns all shadows, the way the light travels: 0 to 80 to the right and down, 100 to 180 to the left and down; `soft` and `far` edges, `tilt`, `long` shadow per px of lift | `cols rows bar slats`; `bar` is px and stays when the patch gets small |
| `slit` | `x y w`, `r` thickness, `z` how far it reaches over the floor | |

All: `k` or `tint` (hex), `in` and `out` (frames in which it hangs there, lit or not), `gain` when several burn, `bounce` (0.1, what the room gives back). `power`: `{ at, to, how, len }` with `tungsten` (default; up 20, down 26 with afterglow), `dimmer`, `led`, `cut`, `flicker`, `trip`. The first key is usually `{ at: 0, to: 1, how: "cut" }`. A lamp that is not named in `power` before frame f is off.

**Swing.** `{ at, dx, period, half, phase, hook }`: `phase: 90` lets go at the side, 0 is pushed from rest; `half` frames until half is left, 0 never stops. A list adds pushes.

**Words.** `say in out x y size`, and `wght track pairs align lead` (line step as a multiple of the size, 1.16) `lift color hide moves last loose dim`. x, y is the optical middle (with `align: "l"` the left edge). "\n" makes lines; a list instead: give every word `level: "Billing"` (any word of the list) and equal steps of y, so the baselines are evenly apart. `in` may be a list, one frame per word. `hide: [5]` leaves out signs by index, `moves: [{ at, dx, dy, len, curve }]` moves the line, `last` is the frame of the last spoken word. `as`: `raised` (default), `ink`, `cast`, `shade`; `cast` and `shade` need `by: "<light>"`, an `ink` word may live `within: "<window>"`. `how` and `go`: `light` (there, waits for light), `grow`, `focus`, `fade`. It takes 5 to 16 frames after `in`; leaving happens in the 9 to 12 frames before `out`. A word whose `out` is the end of the film stays.

**Room.** `wall face ink dark ambient eye` as keys. `rest_from` is the frame of the last information; from there to the end it takes 75 frames, with `--scene` a third of the film. **Lens**, rarely: `lens: [{ at, x, y, zoom, len }]`, x, y is the point in the middle of the picture; without it 540, 960, 1.

**Sounds** `{ f, s, note, db, len, to, pan }`: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat`; `len` in frames for `air drag draw stretch`, `air` is centred on `f`; `to` a second note. A clear event -20, a detail -28. **Bed** `{ from, to, chord, db, fade, fall }`, two or three notes, -36. **grounds** is only read by the check: name and frame of every change of wall colour.

**Helpers** from `kits/soft-light/film`: `dotOf(film, word, i)` middle and radius of the dot of the letter i (index in `say`, from 0, spaces count), `stopOf(film, word)`, `letterOf(film, word, i)` (`cx cy x0 x1 y0 y1`), `luxAt(film, f, x, y, "face")`; from `kits/soft-light/light`: `day(t)`, `kelvin`, `coverShare`, `coneReach(z, spread)`. `film` may be `{ face }` for the first three. `index.tsx` stays `<Room f film />`; children of `Room` are an svg layer on top, for what light cannot say.

```ts
const name: Word = { say: "Maılınfra", in: 90, out: 300, x: 540, y: 740, size: 218, wght: 290, lift: 26, how: "grow" };
const d = dotOf({ face: "jost" }, name, 2);        // lamp key: { at: 80, x: d.x, y: d.y, r: d.r * 1.5, z: 380, len: 26 }
```

## Checks and traps

- **"is well lit for n frames"** counts frames in a row in which nearly all letters have contrast. Widen the light (`z`), darken the wall, or move the lamp nearer to the weak side. More power does not help near the lamp: wall and letter both get bright.
- **Lamp in front of a word**: it covers letters. Put it above, or make it a dot.
- **Shade is pale**: `ambient` above 0.13.
- **Pale raised letters in a window patch** reach only 2.5 to 1. On pale walls paint them: dark `ink` in the patch gives 8 to 1.
- **Muddy shadows** with several lamps: `lift` 10 to 14, or `z` larger.
- **Steps in the dark** after encoding: keep `flow_render.sh` as it is (still noise, bits for the dark). On a pale wall put `GRAIN=4` before the command (the default is 2). Long fades below 5 percent light are the worst case; make them shorter than 20 frames.
- **A blackout that is only dim**: `ambient: 0.007` for the first second, then let the eye come back.
- **Words that fade out before the light does.** Let the light take them: `go: "light"` and `out` after it is dark.
- **Two sources by accident**: a window in the lamp's scene. The check notes it.
- **An ending that stands still**: a swing with `half` 90 started when the lamps arrive still moves the shadows in the last second.
- A render piece can hang; `flow_render.sh` stops it and tries again. One render at a time.
- Numbers in the copy are refused by `flow_check`: write them as words.

## Other subjects

- **A hospice, "We leave a light on."** Night blue wall, slit under a door. "Visiting hours." The slit goes dark, comes back wider: "Any hour." The floor light reaches the last word: "Come in." Face `newsreader`, `k` 3000.
- **A bakery, "Up before you."** Window patch from the right, `day` from 0.2 to 0.35 through the film. In the dark you can hardly read "Four." Dawn: "Flour." Light reaches: "Yours." Pale wall, painted letters, face `albert`.
- **A cinema that opens again.** A cone finds "Row F.", moves on, "Row G.", stops: "Yours." Then it narrows, dims, and a word is thrown on the wall by the beam: "Quiet." (`cast`). Wine red wall, face `jost`.
- Also: a planetarium on the day of an eclipse, blinds for a sleep clinic, a power company that apologises, a theatre's last night, a museum that shows one painting.
