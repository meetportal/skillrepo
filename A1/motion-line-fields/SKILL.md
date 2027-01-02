---
name: motion-line-fields
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which two fields of bold even lines lie over each other and a picture exists only where they meet: slide one by a hair and a word, a wave, a door appears. Lines also swell like an engraving, bend round something unseen, tear into noise, are combed straight, arrive one by one, and get thick until they are the next ground. Use for moire, interference, line pattern, op art that says something, engraving lines, word hidden in stripes, tuning, patience, precision, signal and noise, in step and out of step, schedule and routine, with a voice or with sound only.
---

# motion-line-fields

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Example: `reels/340-english-line-fields` (one field hurries and is noise; the other moves a hair a day and has a word in it). Starter: `studio/src/v4/starter-line-fields/` (a piano tuner, 18 s, every part once). Kit: `studio/src/v4/kits/line-fields/`; every field with its type stands at the top of its `film.ts`.

## When to use, and when not

- Yes: two things that are nearly the same; a small steady change with a large result; something that was there all the time; in step and out of step; noise and message; routine, schedule, tuning, trust.
- No: a few wide bands that push each other (`motion-stripes`), points that travel (`motion-dot-field`), a picture behind reeded glass (`motion-ribbed-glass`), a line that is a voice (`motion-voice-line`), type round a centre (`motion-type-rings`).
- Test: take one of the two fields away. If the picture still works, the idea belongs elsewhere.

## The look, as rules

1. **Each field alone is plain.** Even lines, one ink, edge to edge. All interest comes from what lies under or beside it.
2. **One small cause, one large effect.** A field moves 16 px, a word stands there. Never move a field for its own sake.
3. **The hidden ink is the meaning.** Two inks on one ground; the second one lies exactly under the first and is not seen before its time. Keep it back at least a third of the film.
4. **Lines are bold and the picture is broad.** Line and gap 12 to 20 px; bands wider than 350 px. Many narrow bands are a poster of the sixties.
5. **Solid type never stands on lines.** It stands in a gap, on a ground that lines have become, or in a disc they go round. A word in the lines is the only one on them.
6. A third of the film has no pattern at all: solid ground, one word.

| Thing | Value |
|---|---|
| Pitch and line | 32 and 16 (word pictures), 36 and 18 (bands), 62 and 31 (lines one by one); line and gap at least 6, better 12 |
| Two pitches for bands | 6 to 10 percent apart: 36 beside 38.4 gives 576 px (`beat(36, 38.4)`) |
| Word in the lines | size 350 to 500, weight 900, 1 to 5 letters; a small letter must be cut by 6 lines or more: size at least 11 times the pitch. `track: -0.01`, letters must not touch |
| Word full | `by: 0.5`; clearer with `line` 16 to 13 and a `swell` of the lower field to 19 in the same word |
| Solid words | 150 to 330; second text 84 to 130; 78 the smallest worth reading |
| Safe area | x 70 to 1010, y 270 to 1300 for what is read, with the word's whole ink; lines run to all edges, also the lower third |
| Contrast | lines on ground 7 to 1 or more; the hidden ink 2.3 to 1 or more against the ground, and clearly lighter than the line ink |

## Motion

- A hair: 5 frames, `soft`, seven to nine of them, one every 8 to 12 frames, each with its note. Or in one go: 40 frames, `hand`.
- Fields that run: speed up with `start`; under a tenth of a pitch a frame against another field for anything longer than a second (36 px: 3.6 px a frame). Above a quarter of a pitch lines seem to stand or run back. `line_check` measures both.
- Bands move `bandSpeed(p1, p2, v)`: 36 over 38.4 runs 16 times as fast as the field. A drift of 0.08 px a frame already lives.
- Edges of a field: 18 to 24 frames. Lines to solid and back: 24 open, 44 close. Tearing 10 with `spread` 10; combing 20 with `spread` 14.
- One line by one: 9 frames each, a new one every 3.5.
- Solid words: 10 to 12 frames in, 7 out. Rest 10 plus 6 per word; a word in the lines rests 45 or more after it is full.
- First frame: words stand, bands already drift. Last 70 frames: the last field gets its word.

## From a line of copy to a picture

1. Find the two things that are nearly the same. They are the two fields. What is the small difference? It is the `slide`, the pitch or the relief.
2. Find the one word that would be true underneath. It goes into the lines, once.
3. For each line ask: does it get **nearer**, **hurry**, **break**, **rest**, **add up**, **leave**? Each is one part below. Else: solid word, no lines.

| Line | Bad | Good |
|---|---|---|
| "A little every day." | a calendar | the lower field moves a hair, rests, moves a hair; a word thickens |
| "Too much at once." | many lines flicker | one field runs, its bands race, it tears and the gaps close until all is dark |
| "We work in step." | two arrows | two pitches come together, the bands get wider and wider, then stillness |
| "Something is there." | a glow | the lines go round a place where nothing is drawn |
| "Every seventh day is free." | a table | lines arrive one by one, each seventh in the other ink |

## Devices

| Device | Says | Frames | Kit |
|---|---|---|---|
| Word grows by hairs | it was there all the time | 80 to 100 | lower field `like: "top"`, `relief` with steps of `by` |
| Word in one go | now you see it | 40 | `relief` with one key |
| Two strings tuned | nearer, nearer, right | 60 to 90 | key on `pitch` of the second field |
| Bands race | it hurries | 60 to 130 | two pitches, `slide` with `start` |
| Torn | it has lost its place | 10 to 20 | `unrest` `how: "torn"` |
| Fallen | tired, careless | 12 | `unrest` `how: "tilt"` |
| Combed | put right | 20 to 34 | `unrest` `to: 0` with `spread` |
| Gaps close | shut, dark, full | 44 | key `line` to the pitch, then `grounds` |
| Dark opens into lines | breathe, begin again | 24 | `line` from the pitch to half of it |
| Lines go round a place | something is here | 34 | `bend` `kind: "round"`, a word inside |
| Hill under the lines | it lifts, it is full | 20 to 30 | `bend` `kind: "bump"`, `by` 60 |
| Rings | it was touched | 40 | `bend` `kind: "ring"`, `by` 14, `run` 4 |
| Swell | a body, a ball, a shade | 24 | `swell` with a `disc` and `soft: 90` |
| Door | there is more behind | 20 | two fields, `box` keys; or `inside: { rect, x, y }` |
| One line a day | schedule | 3.5 a line | `loose` lines, field `line: 0` |
| One line leaves | the odd one, the free one | 20 | `loose` with `shift`, own `ink` |
| A line becomes the ground | it has taken over | 20 | `loose` key `line: 3000`, then `grounds` |
| Field pushes the words | pressure | 60 to 120 | `box` keys and the same key in `says` |
| Turn by ninety degrees | other side, other rule | 20 | key `angle: 90` while `line` is thin |
| Line under a name | signed | 20 | `loose` with `a`, `b` |

Taken as a signature by 340: a word that grows by hairs while a schedule is told, a torn field that closes into "Spam.", "Re:" under a name. Palettes taken: warm white, petrol, orange (340); butter, navy, tile (starter). From the references, never rebuild: three overlapping squares of thin black lines on white that slide or turn.

## Six structures

1. **Two fields, one clock.** Both start alike; one hurries and is noise, one is patient and is a word (340).
2. **Tuning.** Nearly, nearer, still; only in the stillness the word can be seen (starter).
3. **The plain field.** One picture, a full-frame field, seems empty for the whole film while solid words argue; at the end it answers.
4. **Something unseen.** Lines bend round a place; it moves, grows, and is the name in the end.
5. **One by one.** An empty ground gets a line for each fact; the last one makes the pattern complete.
6. **Close and open.** Dark, lines, light: each chapter begins with a ground that thins into lines.

## Colour, type, sound

- A light warm ground, a deep ink with a hue (petrol, navy, aubergine, bottle), one clear warm or bright ink for what is hidden. In the last scene the hidden ink may be the ground. Inks lie on each other without mixing.
- Faces here: `reddit` (friendly), `kumbh` (geometric, quiet), `sora` (wide, technical), each 500 to 900 (`sora` to 800). One a film. Another: `tools/type_outlines.py`, then `addFace("name", json)`.
- Pairs that touch: `pairs: { nf: 0.018 }` in em on a `say`.
- Sounds for lines: `beat` (two strings nearly alike: `hz` to `hz2` beats a second), `comb` (`n` ticks that come to an even step), `torn`, `slide` (a field is pushed), `stop` (it locks). Contacts: `pluck glass tick tap thud deep pop air drag draw key click rim tom hat stretch`. Each hair one step up a scale; the last one `glass`. Silence before the turn: end the bed with `fall: 5`.
- Without a voice: hairs are the melody, 10 frames apart, eight to a phrase; rest 30 frames before the word is full.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The two fields, the small difference, the word underneath; all frames into `T` in `film.ts`.
2. `new_reel.py`, fields without words, `line_check`, twelve stills. Then words, then sounds.
3. Four stills at full size: first second, turn, signature, end. Would you hang them up?
4. Draft, `calm_check`, a sheet of 6 frames a second, every change of a field frame by frame; a fresh critic.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 20 s, a draft of 28 s film 40 s, final with both copies 3 to 4 minutes. A film one to two hours.

## Commands

```bash
cd A1/motion-line-fields        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from line-fields --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/line_check.ts src/v4/reel<NN>/film.ts            # names, values, speeds, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less: wants the last third as rest
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; needs the mix
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/calm_check.py out/v4/<NN>_draft.mp4            # flicker and false patterns at 1080, 540 and 270 px
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { Film } from "../kits/line-fields/film";
export const film: Film = {
  id: "300-english-my-film", frames: 300,
  look: { ground: "#F6E7B4", inks: { line: "#27315E", second: "#C9472F" }, type: "line", font: "reddit", wght: 900, track: -0.03 },
  fields: [
    { id: "top", ink: "line", pitch: 32, line: 16, x: 540, y: 960 },                      // whole frame, for the whole film
    { id: "under", like: "top", ink: "second",                                             // the same lines underneath: not seen
      relief: [{ word: "true", size: 480, x: 540, y: 960, keys: [{ at: 60, len: 40, curve: "hand", by: 0.5 }] }] },   // but for its word
  ],
  says: [], rest_from: 200, bed: [], sounds: [{ f: 100, s: "glass", note: "A4", db: -24 }],
};
```
Frame pixels, y down. The first field in the list lies on top. `id` of the film must be the name of its folder in `reels/`.

- **field**: `id`, `ink` (a name of `look.inks` or `ground`), `pitch` px from line to line, `line` px thick (default half), `angle` 0 level, 90 upright, `x, y` the point line 0 runs through and everything turns round, `slide` px across, `drift` px a frame for ever, `at`, `out` (frame it is gone), `box: [x, y, w, h]`, `disc: [x, y, r]`, `inside: form`, `outside: form`, `keys`.
  - `like: "top"` takes lines, place, times, `box`, `keys`, `bend`, `unrest` of that field, not its `relief`, `swell`, `loose`. What you write beside it comes on top.
- **keys**: `[{ at, len, curve, slide, pitch, line, angle, x, y, box, disc }]`, name only what changes, in the order of their frames; without `len` a cut. The value starts from wherever it is.
- **form**: one of `word` + `size`, `disc: 200` (radius), `rect: [w, h]` with `round`, `path: "M..."` round 0,0 with `s`; always `x, y` (word: middle and base line), `rot`, `soft` px of blur.
- **relief**: `[{ form..., by, keys: [{ at, len, by, x, y }] }]`: inside the form the lines stand `by` pitches further along, -1 to 1. `swell`: `[{ form..., to: 27, keys: [{ at, len, amount: 1 }] }]`: inside it they are `to` px thick, `amount` 0 to 1.
- **bend**: `[{ kind, x, y, r, by, keys }]`. `bump` and `ring` `by` px (`ring` also `long` 300, `run` 4), `wave` `by` px, `long` 900, `run`; `round` `by` 0 to 1 for a free disc of radius `r`. Start it at `by: 0` with a key.
- **unrest**: `[{ at, len, to: 1, how: "torn" or "tilt", spread, from: "first" "last" "middle" }]`, and `to: 0` to comb.
- **loose**: `[{ line: 3, ink: "second", keys: [{ at, len, shift, line, a, b, turn }] }]`. Line 0 runs through `x, y`, 1 is the next one down; `lineNear(pitch, y, place)` finds one. `a`, `b` are its ends in px from `x`. It lies over all fields, also when the field has `line: 0`.
- **says**: `{ say, x, y, size, align: "c" "l" "r", ink, in, out, how: "lines" "rise" "cut", leave, len, words: [frame a word], lead, track, pairs, keys: [{ at, len, x, y, s }] }`; `\n` breaks a line, `lead` in sizes. `set: true` is not checked as text.
- **blocks**: `[{ id, ink, box, round, at, out, over: true, keys }]` flat areas under (or `over`) the lines. **grounds**: `[{ at: 263, ink: "line" }]` cuts the ground; do it when a field is solid.
- **Curves**: `glide` (default) `hand` `soft` `even` `start` `brake` `leave` `cut`.
- Others: `<LineFilm film={film} f={f}>` draws all, its children lie above; `<Fields film={film} f={f} only={["top"]} />`, `<Says film={film} f={f} only={["Nearly."]} />`; `beat(36, 38.4)`, `bandSpeed(36, 38.4, 0.1)`, `hair(32, 16)`, `fit(film.look, "Mailinfra", 920)`, `widthOf(film.look, "Same", 160)`.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud.
- **The lower field peeps out everywhere**: its `line` is thicker than the upper one, or it is not `like` it. Give thickness only in the word, by `swell`.
- **The word is a grey cloud**: too small for the pitch, letters touch, or `by` is under 0.3. Or its ink is as dark as the lines.
- **Bands flicker**: the speed of the field counts times `beat / pitch`. Slow the field, not the band.
- **A solid that is not quite solid**: `line` must reach the pitch exactly; then cut `grounds` on the next frame and end the field there.
- **Turning a full field**: the corners run fastest. 20 frames at most, or make the lines thin first.
- **Torn noise stands still like a texture**: keep `slide` running and let it close or be combed within 45 frames.
- **"the last frames are frozen"**: let the last hair land 25 to 30 frames before the end and give the field a `drift` of 0.05.
- Words that fill the width: the check counts their ink, so 920 px is the widest.

## Other subjects

- **A sleep clinic, "Until it is quiet."** Pale grey blue, deep indigo, one apricot. Two fields beat fast, slower, slower; the last band is as wide as the frame, and "night" stands in it.
- **A bakery, "Folded forty times"** (said, never written as a figure). Oat, walnut, cherry. Lines arrive one by one, thinner each time, a hill lifts them: a loaf nobody drew.
- **A bridge engineer, "It moves. That is the plan."** Sand, bottle green, signal yellow. One field sways over a still one; the bands run, calm down, and "holds" is combed out of them.
