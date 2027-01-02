---
name: motion-soft-orb
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one soft ball of coloured light is the only actor. Two or three colours turn inside it; it beats, breathes, listens, carries words, is pressed flat under them, loses its rhythm, goes dull, divides into drops, jumps, swells until it is the whole ground and comes back. Short large type stands beside it, on it or cut in two tones at its edge. Smooth light without banding. Use for orb, glowing ball, gradient sphere, blob, aura, soft rings, pulse, heartbeat, breathing, calm or meditation film, mood film, a brand as a living light, abstract character without a face, sleep, health, energy, trust, "always on", with a voice or with designed sound only.
---

# motion-soft-orb

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, sheets and code are.

> A film is one data file: a ground, an orb with keys and a pulse, words, piles. The kit draws light, edge, type and noise. You do not draw gradients or glows: you say how the ball feels and where it is.

Examples: `reels/324-english-soft-orb` (a calm ball is pressed flat under eight lines "cold email"; voice), `reels/325-hinglish-soft-orb`. Starter: `studio/src/v4/starter-soft-orb/` (somebody cannot sleep, 19 s, nearly every part once). Every part as a copyable entry: `studio/src/v4/kits/soft-orb/gallery.tsx`.

## When to use, and when not

- Yes: a state that changes (calm, too much, empty, well again); trust, health, sleep, energy, warmth, patience; something that runs in the background; a product one cannot see.
- No: features or numbers, a real screen (`motion-ui-cards`), a room with a lamp (`motion-soft-light`), many dots that travel (`motion-dot-field`), moving colour as a ground (`motion-gradient-flow`), a character with a face (`motion-pocket-pet`).
- Test: switch the sound and the words off. Does one still see that it was well, then not, then well again? If not, the ball is only decoration.

## The look, as rules

1. **One ball.** Others only when the story is about several: then they part from it, or carry a part of its load.
2. **It acts with its whole body**: size, place, beat, flatness, brightness. Never a face, eyes, a mouth, a glass shine, waves inside, stars round it.
3. **The edge is exact**, `edge` 0.02. Mist (0.3 and more) is a state: asleep, unsure, far away. A ball that is always blurred is a wallpaper.
4. **Every move has a cause one can see or hear**: a beat, a word that lands, something taken off. Between causes it only beats.
5. **Dull, not red, is trouble.** It gets flat, grey and slow. No alarm colours, no flashing.
6. **The ground is one flat colour** that the light only warms near the ball. No second gradient.
7. **Words are crisp.** One face, one weight, two sizes a picture. They stand on it, rest on top of it, or are cut by its edge.
8. It is large: in half of the pictures it leaves the frame or fills the width.

| Thing | Value |
|---|---|
| Orb | `r` 220 to 520; small ones 95 to 130; as a full stop 15 to 30 (`signOf`) |
| Key word | `size` 230 to 400, on the ball up to 330; second text 100 to 170; smallest 76 |
| Lines of a pile | `size` 110 to 160, 5 to 9 lines; `press` 0.06 to 0.09 each, all together under 0.75 |
| Pulse | `heart` every 28 to 36 frames calm, 20 hurried, never under 16; `amount` 0.03 to 0.06, for a very large ball 0.02 |
| Contrast | 3 to 1 for 90 px and more, 4.5 below: measured by the check against light and ball |
| Place | text inside x 70 to 1010 and y 270 to 1300; the ball uses the rest, above all the lower third |

## From a line of copy to a picture

1. Write the film as a fever chart of the ball in six to eight words: *calm, loaded, flat, freed, several, calm, glad*. That is the film; copy comes after.
2. For each line stop at the first that works: **(a)** the word does something to the ball (lands, leans, lifts off); **(b)** the ball does what the word says; **(c)** the word stands on the ball and the beat carries it; **(d)** the ball stands alone and the word is only heard.
3. Say what it stands for once, early, **on** the ball: "your domain", "you, Monday".
4. Show the normal load before the overload: one light word that it carries without sinking. Later it is the one that is lost.
5. Change the place of ball and word with each thought: word above, across, under, resting on top.

| Line | Bad | Good |
|---|---|---|
| "Too much work." | the ball turns red and shakes | "one more" lands on it, and again, quicker, until it is a flat cushion |
| "It is boring." | a small grey ball, small text | the calm beat, and "Boring." as the largest word of the film on the full ball |
| "We help you share the load." | icons round the ball | three drops part from it, each carries one of the words |
| "Your message was lost." | an envelope fades | the lowest word of the pile goes pale while the ball has no beat |
| "Start free." | logo and lines at rest | the ball fills the frame, the words are dark on it, it sinks to the lower half and carries the name |

## Devices

Use each once. The signature should be one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Pressed flat by words | too much is asked | 60 to 90 | `piles: [{ on, say, at: [...], press: 0.08 }]`, orb `foot: true` |
| Load taken off, it springs up | relief | 24 to 30 | pile `off` |
| One line stays bright in the pile | this is what was lost | 40 to 60 | pile `hold: { at, line: 0, others: 0.16, out, back }` |
| Parts into several | to each its own | 26 to 34 | orbs with one `group`, `stick: 90`, keys that lead them apart |
| Several join | together | 24 | the same, keys that lead to one place; let the small ones end with `out` |
| Swells to be the ground | it is everywhere, the offer | 22 to 30 | key `r: fill(x, y)` |
| Comes back from the ground | and it is only this | 20 to 30 | key with a small `r`; words with `onOrb` change colour at the edge as it passes |
| A new ground leaves it as a ring | a new day, a turn | 30 to 40 | `ground: [..., { at, color, type, how: "ring", of }]` |
| Loses its rhythm | something is wrong | 60 | `every: [30, 13]`, `loose: 0.4` |
| A beat does not come | fright, the darkest moment | 30 to 50 of rest | end of a `pulse`, or `skip: [4]`; stop the bed too |
| One weak beat in the dark | it still tries | 1 beat | a `pulse` of its own, `amount` 0.03 |
| Goes dull | tired, worn out | 24 to 30 | `mood: "tired"`, or `"out"` with `power: 0.3` |
| Warms up, one after another | with patience | 18 each, 8 apart | small orbs from `dull: 0.7, power: 0.55` to `mood: "calm"` |
| Jumps | glad, tickled | 7 to 18 | `hops: [{ at, h: 60, len: 12 }]` |
| A shadow goes over it | not now, something in front | 30 to 50 | `veil` 0 to 1, `veilDir` |
| Listens | attention, a question | 12 to 20 | `mood: "listen"`, a little larger, no pulse |
| Speaks | it is the voice | as long as the line | `kind: "voice"`, `level` from `tools/voice_level.py` |
| Breathes | rest, a pause for the viewer | 44 to 80 a breath | `kind: "breath"`, `amount` 0.06 |
| Rings leave it | it can be heard far away | 60 to 90 each | `rings`, on the beat, two or three in a film |
| A ring closes in | it was noticed, something arrives | 40 | `inward: true` |
| Small ones go round it | company, things on its mind | 100 to 160 a round | `orbit: { of, a, b, period, tilt }` |
| Word in two tones at its edge | both sides of a thing | rests | `onOrb: "<ground colour>"` |
| Word comes out of it, goes into it | it said so; swallowed | 18; 12 | `how: "out"`, `go: "in"` |
| Word behind it | hidden, risen | moves | `behind: true` |
| Word only as far as the light reaches | near and far, forgotten | rests | `as: "lit"` |
| Word round it | turning in circles | 40 and more | `round: { of, gap, at, spin }` |
| It is a full stop, a dot, the inside of an o | that is all; a sign | 26 to arrive | `signOf`, `dotOf`, `holeOf`, the sign in `hide` |

Taken by the example films, do not repeat as a signature: eight lines that press it flat, the one lost line at the bottom, three drops that each carry a line, the name resting on a horizon of light (324). Taken palettes: brown with gold, peach, rose (324); navy with lemon, orange, crimson (starter). From the references, never rebuild: a cyan and violet ball with small grey lines under it that greets, a glass ball with waves inside, a white circle with "breathe in" over a landscape, a butterfly mark that blows up.

## Six structures

1. **Asked too much.** Calm, one light load, more and more, flat, freed, shared, calm again (324).
2. **Before sleep.** Restless, rings, slower and slower breath, mist, dark (starter).
3. **The visitor.** A second ball comes near, both lose their rhythm, then beat together, join for a moment, part with a little of the other's colour.
4. **All in, little by little.** The same food twice: everything at once makes it dull, a little each time makes it glow.
5. **One breath.** The whole film is two or three very long breaths; each time it is large, other words are on it.
6. **Out and back.** It leaves the frame early; words alone in the dark, lit from the side by it; it returns as the last full stop.

## Colour, type, sound

- Three colours, **neighbours on the circle**: core light and warm of its kind, body clear, rim deep and saturated: gold, peach, rose; pale lime, turquoise, blue. Opposites give grey in the middle. `ash` is the ground's hue, a little lighter than a dark ground, a little darker than a pale one.
- Ground: a deep colour with a name (chestnut, navy, oxblood, ink teal) at 8 to 15 percent lightness, or a pale one (oat, blush, ice). Not black, not white. On a pale ground the light tints instead of brightening; `dull` with your own `ash` reads better than low `power`.
- Type: warm white on dark; on the ball the colour of the ground (`onOrb`, or `color`). One accent at most, taken from the core of the ball.
- Faces: `gabarito` (round, warm), `redhat` (open, plain), `mona` (firmer, modern). One weight, `wght` 600. Small under large: 1 to 2.5 or more. Another face: `tools/type_outlines.py`, then `addFace(name, json)` in your `film.ts` from `../kits/soft-orb/type`.
- Sound: the beat is the rhythm of the film, so cut on `beatsOf`. `...beatSounds(orb, -20, "D2")` gives two soft low strokes for each. Made for this skill: `heart felt` (something soft lands) `bloom` (light opens, `len` frames) `droop` (loses strength) `drop` (parts from another). Others: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat`. Bed at -36; it stops with the beat and comes back one note fuller. In a film without voice: put `fx_db: 9`, let a motif of three notes return, one bar of rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py`; `"frames": [1, 38, 70]` sets every line on a frame, so that the voice speaks on the beats; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py` gives the word starts from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The fever chart, copy, voice cut on the beats. All frames into `T` in `film.ts`.
2. `new_reel.py` copies the starter with all its scenes: replace `T`, `ground`, `orbs`, `words`, `piles`, `rings`, `bed`, `sounds` with your own; `index.tsx` and `entry.ts` stay.
3. `orb_check.ts` after every change (one second), then twelve stills. First: does the ball alone tell it?
4. Four stills at full size: first, signature, turn, end. Would you hang them up? The end must still do something in its last second.
5. Draft, sheet of 6 frames a second, every change of place frame by frame; a fresh critic with stills and the rules above.
6. Final, then the checks on the finished files.

Honest times on 4 cores without a graphics card: 12 stills 15 s, a draft of 28 s film 90 s, final with both copies 4 to 5 minutes. A film one to two hours, most of it copy and rhythm.

## Commands

```bash
cd A1/motion-soft-orb        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part of the kit, f0000.jpg and so on in the order of ITEMS
(cd studio && SCALE=0.35 node stills.mjs src/v4/kits/soft-orb/gallery.tsx SoftOrbGallery /tmp/g $(seq -s, 0 23))
# new film; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from soft-orb --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/orb_check.ts src/v4/reel<NN>/film.ts            # names, values, contrast, places, rhythm, sounds; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, length, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # needs the mix; out/v4/final/, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
.venv/bin/python tools/band_check.py out/v4/final/<file name>-drive.mp4                     # steps and blotches in the light
.venv/bin/python tools/color_check.py out/v4/<NN>_final.mp4 out/v4/final/<file name>-drive.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -t 14 -vf "fps=6,scale=135:-1,tile=14x6" -frames:v 1 /tmp/sheet.jpg     # fourteen seconds
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { beatSounds, Film, Orb } from "../kits/soft-orb/film";
const main: Orb = {
  name: "main", colors: ["#FFEFA6", "#FF8C42", "#CF2F55"], ash: "#5B5660", foot: true,
  keys: [{ at: 0, x: 540, y: 1100, r: 300, mood: "calm" }, { at: 120, mood: "tired", len: 30 }, { at: 200, mood: "calm", y: 900, len: 24, curve: "glide" }],
  pulse: [{ from: 4, to: 120, every: 30, kind: "heart", amount: 0.05 }],
};
export const film: Film = {
  id: "300-english-my-film", frames: 540, rest_from: 440, face: "redhat",        // rest_from: frame of the last information, 75 or more before the end
  ground: [{ at: 0, color: "#15284A", type: "#FFF3D6" }], orbs: [main],
  words: [{ say: "Still up?", in: 10, out: 70, y: 480, size: 200, onOrb: "#15284A" }],
  piles: [{ on: "main", say: "one more", at: [80, 92, 102], size: 140, off: 190 }],
  grounds: [["night", 0]],                                                        // [name, frame] of every ground, the full ball counts as one
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F#3"], db: -36, fade: 30 }],
  sounds: [...beatSounds(main), { f: 80, s: "felt", note: "D3", db: -22 }, { f: 92, s: "felt", note: "E3", db: -22 }, { f: 102, s: "felt", note: "A3", db: -22 }],
};
```
Pixels of 1080 x 1920, y down. Frames are whole numbers, `len` too. Later entries in `orbs` lie over earlier ones, words over all orbs (or `behind: true`).

- **Orb key**: `at`, `len` (24), `curve`, and only what changes: `x y r` (540, 860, 300), `mood`, or one by one `edge` (0 exact to 1 mist), `flow` (turns a second, 0.07), `tension` (0 to 1 restless outline), `power` (0 to 1.4), `dull` (0 to 1 towards `ash`), `squash` (-0.5 tall to 0.8 flat), `lean` (degrees), `veil` and `veilDir` (a shadow over it, from 0 right, 90 below, 180 left), `throw` (its light on the ground). A value beside a mood wins. Keys may overlap: each starts from where the last one is. What a mood does not name (`squash lean veil throw`) stays as it was.
- **Moods**: `calm listen glad hurried strained tired out asleep`.
- **Orb**: `in`, `out` frames; `foot: true` its lowest point rests, for loads; `group`, `stick` px; `hops`; `orbit`; `turn` 0 to 1 which side of the colours it begins with (give several balls different ones).
- **Pulse**: `from to every kind amount loose skip level`; kinds `heart beat breath voice`; `every: [30, 13]` gets quicker.
- **Word**: `say` ("\n" breaks the line), `in` (one frame, or one for each word), `out` (your `frames`: stays), `x y` (middle, optical), `size`, `align` "l" "c" "r", `lead` 1.02, `wght`, `track` em, `color`, `onOrb`, `as`, `behind`, `ride: "main"`, `hide: [4]`, `moves: [{ at, dx, dy, s, len, curve }]`, `last`, `loose`, `dim`. `how`: `focus` (11 frames, letter by letter) `rise` `out` `cut` `land` (contact on `in`, falls 9 frames before). `go`: `fade` (ends on `out`) `in` `drop` `lift` `cut`.
- **Pile**: `on`, `say` (one, or a list), `at` contact of every line from the lowest up, `size`, `width`, `color` and `press` (one or a list), `gap`, `mess` (0 exact), `from` px it falls, `off` (the top line leaves, the rest 2 frames apart; or a frame for each, 9999 stays), `hold`.
- **Rings**: `of at n every len reach width amount color inward`. **Ground key**: `at color type how of len soft`.
- **Curves**: `hand` (starts and ends at rest) `glide` (quick, long landing) `soft` `even` `fall` `sag` (elastic) `cut`.
- **Helpers**: `beatsOf(orb)`, `fill(x, y)`, `edgeOf(film, "main", f, 90)` a point of the outline, `orbAt(film, "main", f)`, `signOf({ face }, word, i)`, `dotOf`, `holeOf`. `<OrbFilm film={film} f={f}>` draws all; its children are an svg layer above.

## Checks and traps

- The list the check prints (from, to, size, clear, contrast) is the film as a reader gets it. Read it aloud.
- **It looks like an assistant**: ball in the middle, small grey line under it, near black ground, blue and violet. Change at least three of these four.
- **It looks like a lamp or a sunset**: `throw` down to 0.6, ground less orange than the ball.
- **Two tones cut a letter in an unlucky place** ("Boring" with one white stem): move the edge between two letters or put the whole word on the ball.
- **A word rides through another one**: when the ball grows with words on top of it, they go with it. Take them off first.
- **Small balls cling**: gap between outlines must be over `stick`. While they part the bridge lasts 4 to 8 frames; that is right.
- **The pile looks still for too long**: 90 frames of rest need one event: the lost line, a weak beat, a last sink (`squash: 0.06, len: 80, curve: "even"`).
- **The end is frozen**: let a pulse of `amount` 0.02 run to the last frame, and keep one small act for the last second.
- **Steps in the light** after upload: do not take the noise out (`GRAIN` in `flow_render.sh`), keep `grain` at 1, avoid grounds under 5 percent lightness.
- **Pumping**: a heart on a ball of 500 px moves 25 px at 0.05. Large ball, small `amount`.
- Digits are allowed by the kit and reported by `flow_check.py`: write numbers as words.

## Other subjects

- **A swimming pool at night, "Last lane open."** Ice ground, ball in aqua, teal, ink blue. It breathes at the lower edge; "one more lap" rides on it, goes under (`behind`), comes up. End: the ball is the o of "open", filled.
- **A bakery, "It needs the night."** Oat ground, ball in butter, apricot, crust brown. It is dough: asleep and misty, every hour word makes it a little larger (breath, `r` in five steps), at "six" it fills the frame: "Good morning."
- **A choir that looks for voices, "Too quiet alone."** Oxblood ground, ball in cream, salmon, red. One ball speaks (`voice`), weak; second and third come, each with its own beat; they fall into one rhythm, join, and the ring that leaves them turns the ground to salmon: "Thursdays."
