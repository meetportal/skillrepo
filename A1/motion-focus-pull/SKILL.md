---
name: motion-focus-pull
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which the focus of a camera tells the story. Words and plain forms stand at real distances in one empty space; what matters becomes crisp, everything else dissolves into true lens blur. Focus pull, rack focus, depth of field, bokeh discs, a word hidden behind another, looking through a letter, a word that passes close to the lens, letters one behind the other, an aperture that closes until everything is sharp, a breathing lens. Use for depth of field typography, out of focus, blurred words, shallow focus, from near to far, "the thing nobody saw", "look closer", hindsight, attention, priorities, small print, two speakers near and far, with a voice or with designed sound only.
---

# motion-focus-pull

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are. Skills named for comparison live beside this folder or in `motion-graphics/skills/` and are not needed.

Examples: `reels/292-english-focus-pull` (a cold email is read line by line; the fault is the small soft line at the back, seen through the O of "Oh."; the camera steps away from it), `reels/293-hinglish-focus-pull` (night; the nearer the eye to the plan, the larger the soft amber light behind; at the end it is the full stop of a line far away). Starter: `studio/src/v4/starter-focus-pull/` (a lost key that hangs in front of the lens from the first frame, 18 s, every part once). Kit: `studio/src/v4/kits/focus-pull/`.

## When to use, and when not
- Yes: something was there all the time and nobody saw it; attention and priorities; before and after of an understanding; near plans and a far answer; two who talk past each other; small print; memory; "look again".
- No: light that goes on or off (`motion-soft-light`), one endless zoom (`motion-infinite-zoom`), a tunnel of words (`motion-type-tunnel`), glass that breaks the picture (`motion-ribbed-glass`), lists and numbers (`motion-plain-chart`), jokes that need quick hard cuts (`motion-shape-posters`).
- Test: would the story be the same if everything were sharp all the time? Then it is the wrong skill.

## The look, as rules
1. **One plane is sharp.** At every rest exactly one distance is crisp, really crisp; the rest is clearly soft. Nothing stands at "nearly".
2. **The soft thing matters.** In every picture at least one soft thing will be sharp later, or was sharp before. Blur without a future is a filter.
3. **Near is huge and soft, far is small.** Contrast of scale comes from distance, at least 2 to 1 between two planes.
4. **One empty ground** with a quiet fall of light. No horizon, no floor, no shadows, no haze for mood, no dust, no glow.
5. **Flat type and plain forms.** One face, one ink, one accent. The accent belongs to one thing and its return.
6. **The camera moves for a reason**: to bring one word forward, to step past one, to line two up. Otherwise it is still, or comes nearer by a few percent in three seconds.
7. **Things do not fade in.** They come out of the blur, past the lens, from outside the frame, or from behind.

| Thing | Value |
|---|---|
| Key word | 200 to 350 px, one or two words; three lines at 200; a far line that gets its own picture at least 62 px |
| Distances | near 0.5 to 1.3 m, middle 1.6 to 4, far 6 to 10 |
| Lens | 85 mm; f 1.4 to 2.8 for one plane, 120 to 200 for "all sharp"; `blades: 0` soft round, `7` a colder, technical iris |
| A pull worth seeing | 20 px of blur or more on a word of 150 px, 30 and more on 250 px |
| Dissolved for good | blur radius 7 times the stroke; a thin far word is gone at 45 px, a 300 px word needs 120 |
| Soft but guessed | blur radius half the letter's size hides what it says and keeps where it is, a third can still be read by somebody who tries; a form keeps its outline up to a quarter of its width |
| Reading zone | x 70 to 1010, y 270 to 1300; middle of the lens x 540, y 820 |
| Lower third | near soft forms, a word passing, the arc of a giant letter; never text to be read |

Blur radius in px = `mm x mm x 0.0225 / f x |1/focus - 1/distance|`. At 85 mm and f 1.4 that is 116 times the difference:

| Lens set to, thing at | 0.5 m | 1 m | 2 m | 4 m | 9 m |
|---|---|---|---|---|---|
| 1 m | 116 | 0 | 58 | 87 | 103 |
| 2 m | 174 | 58 | 0 | 29 | 45 |
| 4 m | 203 | 87 | 29 | 0 | 16 |
| 9 m | 219 | 103 | 45 | 16 | 0 |

At f 2.8 half of it. **Far things are close together for a lens**: 4 m and 9 m are only 16 px apart. Put the plane you leave near.

## Motion
- A pull: 12 to 16 frames between two words of one sentence, 20 to 26 for the one that matters, `curve: "pull"` (default: a hand on the ring, a hair too far, sits). `hunt` once in a film, when the eye really searches. Never under 8.
- Start a pull so that the word is crisp 2 frames before it is spoken to 4 after: with `len: 14` begin 9 frames before the word. The check prints the frame at which a word is crisp.
- Before the signature: 15 to 25 frames of silence in which everything is soft, or the wrong thing is sharp.
- Camera: 24 to 38 frames, `hand`. Let camera and focus overlap: the focus arrives 4 to 8 frames after the camera has slowed down. Passing a word: aim the pose 0.3 to 1 m behind it.
- The aperture starts when the camera has slowed down, else nobody sees it.
- A thing that leaves over our shoulder: `move` to a `z` just in front of the lens, `curve: "fall"`, 24 to 28 frames, and the focus leaves it at the same time.
- Rest after a word is crisp: 10 frames plus 6 per word. During long rests let the camera creep: a second pose 4 to 10 percent nearer, `curve: "even"` or `"hand"`.
- First frame: a very large soft word that is crisp at frame 10. Last second: a focus pull or the aperture, not a fade.
- **Ten seconds** hold two or three planes, two pulls and about eight words; the last information stands for 100 of 300 frames.

## From a line of copy to a picture
1. Write down what the viewer **believes** to be the subject and what it **is**. The first is near, the second is far (or much too near). That is the film.
2. Put the real subject into the first picture, soft, in the accent colour. It stays in every picture until its turn.
3. For each line stop at the first that works: **(a)** only the focus moves; **(b)** the camera steps so that two things line up or part; **(c)** a thing comes through the lens or leaves through it; **(d)** the aperture changes; **(e)** a new word gathers.
4. Look at the letters of the key word: an O, a D, an e is a window. What could stand in it?
5. Design the middle and the last picture first. The end repeats the discovery with something better at the back.

| Line | Bad | Good |
|---|---|---|
| "Oh. There it is." | a red circle round the fault | the lens goes through the O of "Oh." and the small line behind it is crisp |
| "We had a plan." | the word Plan appears | "the plan" so near that only two letters fit, crisp; a soft small line far behind that nobody mentions |
| "He was not listening." | two heads | near "We need to talk about" crisp, behind it "football" ; the focus goes to "football" while the near line goes on |
| "Now everything is clear." | a white flash | the aperture closes, all lines from front to back are sharp at once |
| "Read the small print." | a magnifying glass | the focus leaves the giant FREE and finds "for a week" at the back |
| "It was in my hand." | a picture of a hand | the soft colour in front of the lens since the first frame becomes a key |
| "Not now." | the word is crossed out | the thing stays where it is and is let out of focus |

## Devices

Use each once, `pull` between two words excepted.

| Device | Says | Frames | Kit |
|---|---|---|---|
| It was three | not one: many | 24 to 30 | the same line at one seen place, `z: 2`, `3`, `4`; the camera sinks (pose with other `y`) and they come apart |
| Out of the blur | here we are | 9 to 16 | `focus: [{ at: 0, z: 0.7 }, { at: 1, on: "word", len: 16 }]` |
| Near to far | not this, that | 14 to 26 | `focus: { on: "far", len: 20 }` |
| Much too near | it was here all the time | 24 to 30 | a form with `z: 0.5`, `set: true`, later `focus: { on: "it", curve: "hunt" }` |
| Seen through a letter | there it is | 24 to 30 | pose `{ show: "far", x: 540, y: 785, d: 6.7 }`, the letter `seen` from it with its hole on the middle |
| Through the letter | go and look | 30 to 36 | next pose `{ show: "far", d: 4.4 }`: the camera passes the letter |
| Hidden behind | nobody mentioned it | 20 | two things at one `x, y`, `z: 1.3` and `z: 8` |
| Same place, other word | no: this | 24 to 30 | two texts with one layout at two distances; the first leaves by `move: z` |
| Over the shoulder | done with that | 24 to 28 | `move: [{ at, len: 26, z: 0.15, curve: "fall" }]` (z from its pose: to just in front of the camera) |
| Past the big word | let us go in | 30 | camera to a pose behind the word |
| Backs out through a letter | that was the view | 30 | a giant letter `z: 0.5` from a pose farther back than the last |
| Steps away from it | apart from now on | 30 to 36 | pose `{ show: "old", x: 860, y: 470, d: 7.6 }`: the old word goes small and soft into a corner, the new one `seen` from there at `z: 1.5` |
| One letter is another | it was this all along | 20 to 26 | a z at the back, `move: [{ rot: 90 }]` when it is crisp: an N, and the word gathers beside it |
| Brought forward | this one now | 24 | pose `{ show: "word", d: 1.7 }` |
| Step aside | there is something behind it | 24 to 36 | two poses that differ in `x`: near things run, far ones hardly |
| Runs through the word | slowly understood, everywhere | 30 to 40 | `z: [2, 9]` on a text, focus from `z: 2` to `z: 9`, `curve: "hand"` |
| Only from here | it falls into place | 30 | `z: [2, 9]` seen from a pose the camera reaches later: before, the letters are scattered |
| Aperture closes | everything, at once | 12 to 18 | `stop: { f: 200, len: 16 }` |
| The rest stands behind it | the same, with one thing changed | 50 to 80 | the new line near and large, the old ones `seen` from the same pose at 4 and 7 m, left edges in line; then the aperture closes |
| Aperture opens | only you | 14 | `stop: { f: 1.4, len: 14 }` |
| Hunts | where is it? | 30 | `curve: "hunt"` |
| Hand over | the other one speaks | 14 | near speaker low and left, far speaker high and right, focus to and fro |
| At one distance at last | they understand each other | 20 to 30 | `move: [{ at, len: 24, z: 1.4, size: 150 }]` on the far word, focus stays: it comes into the plane of the near one |
| One word of the line stays | that one | 22 | words of a line as separate things on one plane; the others `move: z` past the lens while the pose goes to the one |
| Let out of focus | not now | 14 | focus on a plane where nothing else is asked for, then the next word |
| Gathers | a new thought | 14 to 24 | `in, gather: 16` |
| Dissolves | forget it | 12 to 20 | `out, scatter: 14` |
| Point of light | far away, somebody is awake | rest | `form: disc(8), lamp: 0.6` on a dark ground: its blur is one clear, even disc at every size |
| The light grows, nobody looks | tunnel vision | 90 and more | a `lamp` at `z: 9`, the focus nearer with each picture: 2, 1, 0.5 m |
| The moon was a full stop | so small, so far, so good | 30 to 40 | the `lamp` stands where the line at the back ends; one long pull to that line |
| One thing through all pictures | it is still there | 24 to 34 | `move: [{ at, len, seen: "pose", x, y, z }]`: as laid out from another pose |
| Comes nearer | it is important | 60 to 90 | pose 8 percent nearer, `curve: "even"` |

Taken by the example films, do not repeat as a signature: the look through the O of "Oh.", the brand inside a giant O, the one red "main" that stays behind, the single verdicts "good." "perfect." "read." close to the lens (292); a soft light that grows and is a full stop, towns that are lights, the dot of the address that lands from the distance (293); a key in front of the lens (starter). Taken palettes: warm grey white, near black, vermilion (292); petrol night, pale warm, amber (293); butter, night blue, burnt orange (starter). From the references, never rebuild: small white text on black that gets sharp letter by letter; a bracket that sharpens what it holds; a black and white festival poster the camera flies over.

## Seven structures
1. **The fault at the back.** Everything near is fine; one soft thing in every picture; the focus finds it; the way back; everything sharp (292).
2. **Much too near.** We search farther and farther; it was in front of the lens (starter).
3. **Two speakers.** One near, one far. The focus tells who is heard, not who speaks. At the end both stand at one distance.
4. **Small print.** A giant promise, a far line that turns it round; then an honest one without a far line.
5. **The word in pieces.** Letters at many distances mean nothing until the camera stands in the right place.
6. **The light behind.** The focus comes nearer and nearer, a light behind grows until it is a moon; then one long pull to the back (293).
7. **One pull.** A single sentence near, a single answer far, one slow pull over ten seconds.

## Colour, type, sound
- Ground light in the middle, 8 to 15 percent darker at the edge, same hue. Blur lives on contrast: ink and ground at least 9 to 1, accent 4 to 1 when it is small.
- On a dark ground (#0B2A30) light type blurs brighter and wider than dark on light: a little more distance is enough. A word that gathers or dissolves on a dark ground leaves a grey veil: `look.clear: 0.9`. Small lights: `lamp: 0.3` to `0.8`. `power` above 1.3 burns a crisp form out towards yellow or white.
- Face: even strokes, open forms, weight 560 to 680. Hairlines are the first to go: a serif only above 200 px. A round O is worth more than a beautiful a. Baked in: `madefor` (292), `hanken` (starter), `geist`, `afacad`, `outfit` (293), `serif` (Source Serif). Another: `tools/face.py` with any open font file; letters that touch when large (r f in Outfit) are opened with `--kern rf=36`.
- Large sizes want `track: -6` to `-14` (thousandths of the size).
- Sound: the lens is the instrument. `ring` while it turns (only for the pulls that matter), `lock` when it sits, on the frame the word is crisp, each in a note of the chord; `by` when something passes, its loudest moment on `f` (the check prints these frames); `iris` for the aperture; `pluck` for the discovery, with the same two notes when it returns. A sound is `{ f, s, note, db, len, pan }`: frame, name, "D4", -24, frames (12), -1 left to 1 right (0); only `f` and `s` are needed. Others: `tap click tick key thud deep glass pop air drag draw stretch rim tom hat dot swish` and paper `sheet crease land pat stamp tear`. `db` values are relative: the mix is brought to -14 LUFS in the end, also a quiet one. Bed -37 to -42, silent before the signature. Without a voice: lock on a pulse of 15 or 20 frames, bed -34, two bars of rest before the long pull.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps
1. What they believe, what it is, what stands at the back of the first picture. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py` (it also lays `reels/<id>/script.json`: put the spoken or written text there, nothing reads it). Poses first, one a picture; then things; then focus; then camera; `focus_check`. Read its list aloud: that is the film.
3. Twelve stills, half size: one before, in and after each pull. Then four at full size, `FORMAT=png`. Would you hang them up?
4. Sounds from the printed frames. Draft, a sheet of 10 frames a second, every move of the camera frame by frame; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 15 s, a draft of 28 s film 40 s, final with both copies 3 minutes. A film one to two hours, most of it the idea and what stands behind what.

## Commands

```bash
cd A1/motion-focus-pull        # this folder, wherever it lies; every line starts here
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from focus-pull --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/focus_check.ts src/v4/reel<NN>/film.ts          # names, values, what is crisp when, one plane at every rest, pops; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 14 -vf "fps=10,scale=150:-1,tile=20x7" -frames:v 1 /tmp/sheet.jpg
# another face, one weight of any open font
.venv/bin/pip install -q fonttools brotli uharfbuzz && .venv/bin/python tools/face.py <font.woff2> --name <name> --wght 600 --license <OFL.txt>
```
A sheet of ten seconds: `-t 10`, `tile=15x7`. `dropouts.py` compares draft and final, so it runs after the final. A warning about Docker memory from the stills means nothing. Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`, with `FORMAT=png` png; large soft areas show blocks in the jpg stills, never in the film. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { disc, Film } from "../kits/focus-pull";
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { ground: [[0, "#F4EAD0", "#DDCAA0"]], light: [420, 560, 1500], ink: "#1E2C52", accent: "#D4541E", face: "hanken" },
  lens: { mm: 85, blades: 7, breath: 0.4 },
  poses: { home: {}, close: { show: "answer", x: 540, y: 800, d: 2 } },
  things: [
    { id: "ask", text: "Anybody\nthere?", x: 80, y: 620, size: 210, z: 1.3, align: "l", out: 150, scatter: 14 },
    { id: "answer", text: "yes", x: 760, y: 1120, size: 90, z: 8, ink: "accent" },
  ],
  focus: [{ at: 0, z: 0.7 }, { at: 1, on: "ask", len: 16 }, { at: 90, on: "answer", len: 24 }],
  stop: [{ at: 0, f: 1.4 }],
  camera: [{ at: 0, pose: "home" }, { at: 130, pose: "close", len: 34 }],
  rest_from: 400,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -40, fade: 30 }], sounds: [{ f: 110, s: "lock", note: "A4", db: -22 }],
};
```

**Lay every picture out flat, in screen px, as seen from a pose**, and give each thing its distance from that pose. When it is in focus it looks exactly as laid out. Blur, size and parallax then follow from lens and camera: you never animate them.

- **look**: `ground` list of `[frame, colour in the light, colour at the edge]`, more than one and it changes from key to key; `light: [x, y, reach]`; `ink`, `soft` (a second, quieter ink), `accent`; `haze: 0.3, hazeAt: 12`: far things take on the ground (sparingly); `clear` 0.3 to 1: how early gathering things get thin (0.34, on dark 0.9).
- **lens**: `mm` 35 to 200, `blades` 0 or 5 to 11, `breath` 0 to 1 (near focus shows things a little larger), `shutter` 0 to 1 (quick moves are drawn out).
- **poses**: where the camera can stand. `{ x, y, z }`: px that a thing 4 m away shifts to the other side, and metres forward. Or **`{ show: "id", x: 540, y: 800, d: 2 }`**: so that the middle of this thing stands at x, y at 2 m; as it is before any `move`. `home` exists always. Going on into the depth: each picture its pose, 2 to 6 m behind the last.
- **things**: `text` or `form`.
  - `text`: `x, y` base line of the first line, `align` "c" (default) "l" "r" on the ink; `size` px or `wide` px from ink to ink; `track`, `lead` (1), `\n` for a new line, `face`.
  - `form`: `disc(r)`, `ring(r, w)`, `box(w, h, r)`, `bar(w, h)` round ends, `rule(w, h)` from its left end, `path("M... Z", [left, top, right, bottom])` with holes (where two outlines of one path overlap there is a hole: use two things); `x, y` its 0,0, `s` scales. Forms that lie on each other: steps of 0.01 m in `z`.
  - `z`: metres from the pose. `z: [2, 9]` (text): first letter at 2 m, last at 9 m, one word only from its pose. `seen: "pose"`, default `home`.
  - `in`, `out`: frames it exists; `gather`, `scatter`: frames it takes out of and into complete blur, for things that are not in the space before or after.
  - `move: [{ at, len, x, y, z, size or s, rot, curve, seen }]`, again as seen from its pose, or from the pose named in `seen` (then with x, y and z); name only what changes. A change of `z` alone brings it nearer along its own line and makes it larger.
  - `ink`: "ink", "soft", "accent", "ground" or a colour; `tint: [{ at, len, to: "accent" }]`; `power` more than 1: brighter than its colour; `lamp` 0.1 to 1 (small `disc` only): a point of light, out of focus an even disc of this strength; `rot` degrees clockwise about its own `x, y` (a text: its base line, where `align` puts it); `set: true` not to be read; `last` frame of its last spoken word.
- **focus**: `on: "id"` (follows it) or `z:` metres from the camera; `len` 18, `curve` "pull". **stop**: `f`, `len` 24. **camera**: `pose`, `len` 24, `curve` "hand". The key at 0 is the start.
- **Curves**: `pull hunt glide hand soft fall even cut`.
- Order in front and behind comes from distance, not from the list.

Helpers from `../kits/focus-pull`: `fit("Hello", 880, "hanken")` the size at which it is 880 wide, `widthOf("Hello", "hanken", 290)`, `letterAt("Oh.", 0, "madefor", 1120)` middle and size of a letter's ink in px from the thing's `x, y` (a fifth argument takes `{ align: "l", track: -6 }` as in the thing): to put its hole at 540, 800 subtract. `screen(film, "id", f)` its box, blur and distance at a frame. `<FocusFilm film={film} f={f}>` draws all, children lie above.

**To look through a letter.** 1. A pose that shows the far thing in the middle: `through: { show: "far", x: 540, y: 785, d: 6.7 }`. 2. The word `seen: "through"`, `z: 0.75`, twice as large as the frame, its O on the middle: `const o = letterAt("Oh.", 0, "madefor", 1120)` and `x: 540 - o.x, y: 785 - o.y`. 3. A pose before it in which the word fits: `step: { show: "oh", x: 540, y: 760, d: 1.5 }` (twice the distance, half the size). 4. Camera `step`, focus on the word; then camera `through` and focus on the far thing together.

## Checks and traps
- The list "what is sharp, and when" is the film as a reader gets it. Read it aloud.
- **"pops up" and "vanishes"**: the thing begins or ends while it can be seen. Give it `gather` or `scatter`, or let it begin while it is behind the camera.
- **"only 4 px soft"**: looks like a mistake. More distance, a wider stop, or the same plane.
- **"nothing is sharp"** in a rest: `focus: { z }` lies between two things. Use `on`.
- **Two soft words over each other** are mud. Let one go before the other gathers, or keep their places apart; over each other only when one of them is sharp and the other dissolved.
- **A stranger in the picture**: things of another pose stand in the same space and come into view. Use it (that is the plant) or end them with `out`.
- **Everything centred, one size**: let the near word be cropped, put the far one low or to the side, change the side with each pull.
- **Everything sharp becomes a list**: four centred lines of one size are the flattest picture there is. Before the aperture closes, one line must be twice as large and near, the others behind it on the same left edge.
- **Left edges that drift apart** while the camera creeps: near things move more. Lay all of them out from the last pose, creep straight back or forward (same `x`, `y` of the camera), 1 to 2 percent.
- **The far line says too much** before its turn: the viewer reads through more blur than you think. Until the reveal a radius of half the letter's size, also in the middle of each pull; f 1.2, or the plane in focus nearer.
- **The far line cannot be seen at all**: blur over 7 times its stroke. Heavier, larger, or f 2.4.
- A word that flies through the lens in under 8 frames is a flash.
- **Mud while the camera goes forward**: `on` follows its thing to the lens. Start the next pull before the camera reaches the thing in focus; 1 m before it at the latest.
- Words that fly off while the focus is `on` one of them drag the focus along: give a `focus` key on what stays, a few frames before.
- "last information arrives ...": the check believes `rest_from` in `film.ts`; set it to the frame of the last crisp word.
- **On a dark ground** look at the last second of the small copy: smooth night grounds show steps first. `GRAIN=3` before `tools/flow_render.sh` lays a fine noise over them.
- No digits: write numbers as words.
- "the last frames are frozen": a creeping camera over the last rest, or the last pull ends 12 to 20 frames before the end.

## Other subjects
- **A hearing test, "Say that again?"** Pale apricot, deep brown, one blue. Near and crisp "Mm-hm." while far behind a soft line goes on. Focus there: "I said, dinner." The near word steps aside. End: both at one distance, both crisp: "Oh, dinner."
- **A lighthouse keeper's holiday flat, "Nothing. For miles."** Pale sea green, ink. "Mail", "Calls", "News" one behind the other, each let out of focus. Far behind a small disc becomes crisp: the sun, or the kettle. "Nothing."
- **A picture framer, "Stand back."** Chalk, aubergine brown, mustard. Letters at many distances, huge, cropped, meaningless. The camera goes back four metres; they line up: "Stand back." One step to the side and it falls apart again.
