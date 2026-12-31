---
name: motion-ribbed-glass
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which a pane of ribbed (fluted, reeded) glass stands between us and the message. Behind it big words and large soft forms are broken into upright strips and become whole when they come nearer, when the pane slides off or opens like a door, or when a clear round lens passes. Computed refraction rib by rib, words that go from broken to whole, strips that fall one after the other, two words in one pane (lenticular), ribs that turn into the stems of a name; dithered, no shimmer at phone size. Use for ribbed glass, fluted glass, reeded glass, privacy glass, shower or office door, frosted pane, broken into strips, refraction, magnifying lens, seen through glass, unclear then clear, reveal, blurry to sharp, diagnosis, forecast, secret, waiting room, with a voice or with designed sound only.
---

# motion-ribbed-glass

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice below); their cut lists, word times, sheets and code are. Other skills named here live in `motion-graphics/skills/` or beside this folder and are not needed.

> A film is one data file: things at a distance behind glass, panes, a lens, words. You never draw strips. You say how far away a thing is and the kit works out what each rib shows.

Examples: `reels/270-english-ribbed-glass` (somebody reads the future of an email in the glass; voice), `reels/271-hinglish-ribbed-glass` (an examination by lens finds that the glass itself is the fault; voice). Starter: `studio/src/v4/starter-ribbed-glass/` (a public bath opens, 19 s, most parts once). Every part as one still: `studio/src/v4/kits/ribbed-glass/gallery.tsx`.

## When to use, and when not
- Yes: something is unclear and becomes clear; a forecast, a diagnosis, a secret, privacy, waiting, a first impression that was wrong; near against far; whole against broken; one thing outside the glass and the rest behind it.
- No: glass cards over an interface (`motion-glass-ui`), letters made of glass (`motion-glass-words`), looking inside a thing (`motion-xray-scanner`), light and shadow (`motion-soft-light`), stripes that are colour themselves, a list of features, small text.
- Test: take the glass away. If the film still says the same, it is the wrong skill. Second test: could a viewer say *why* it is broken now and whole now?

## The one number: `far`
`far` is how many px the slice of a rib reaches past the rib. It is the whole language of this skill.

| `far` with ribs of 72 | Looks | Says |
|---|---|---|
| 0 | whole, only the fine lines of the ribs cross it | it is here, it is so |
| 8 to 16 | trembles, readable | nearly |
| 24 to 45 | letters doubled, can be guessed | what might that be |
| 60 to 90 | a rhythm of strokes | somebody is there |
| 120 and more | only shape, over 180 only colour | not yet |

It goes with the rib: `far` 40 at `rib` 96 looks like 30 at 72. Forms stand 30 to 60 behind their word, so that they stay in strips while the word is whole: that is where the depth comes from. The voice says a word: `far` reaches 0 within 4 frames of it.

## The look, as rules
1. **One pane for the whole film.** It slides, opens, leaves a gap, comes back. A second one only as a narrow strip at the end.
2. **Behind it one word and one or two large forms.** Discs show the ribs best, their edge breaks into scales. A straight edge parallel to the ribs shows nothing.
3. **Outside the glass everything is perfectly sharp.** Use it: what is safe, true, yours, stands outside.
4. **Two states have a meaning each** and keep it: near is known, far is unknown.
5. **Flat colours**: a pale or mid ground, an ink of the same family, one warm form, at most one more. No gradient of your own, no rainbow edges, no reflections, no glow. The kit makes the light of the ribs.
6. **At least half of the frame is ground and ribs.**
7. The glass is a sheet, not an effect: it has edges, it moves in one direction at a time, and it rests.

| Thing | Value |
|---|---|
| Rib | 72; quiet 84 to 96, nervous 48 to 60, never under 36 |
| Key word | one or two words, 200 to 440 px, `wght` 640 to 760; widest size that fits is about 2000 / signs in familjen and gabarito, 1800 / signs in bodoni (seven signs 285 or 255, ten 200 or 180), less with m and w; thin letters disappear between the ribs |
| Second size | 130 to 210; smallest 62, and only where no pane stands or with `on` |
| Form | disc `r` 300 to 450 alone, 120 to 150 in a row; `soft` 2 to 6, far ones 60 and up |
| Light on the ribs | `light` 0.8; over a dark ground 0.5 to 0.7 |
| Lens | `r` 170 to 250, `mag` 1.3 over a pane, 1.7 to 2 over small text; two lines of 100 px fit into `r` 215 |
| Contrast | large words 3 to 1, small 4.5 to 1, measured by the check with the form behind them |
| Place | text inside x 70 to 1010 and y 270 to 1300, optical centre y 820; forms may run off, at best into the lower third |

## Motion
- Broken to whole: 26 to 34 frames with `curve: "glide"`; "slowly" may take 28 with `even`. A quick arrival is `how: "condense"`, 12 frames, whole after 10.
- The pane slides 30 to 34 frames, with `still: true`; without it the ribs race and flicker. Door: 44 to 52 frames, with `power: 0.25, light: 0.4` in the same key. A pane that turns: 34 to 44 frames; the kit melts the ribs while they turn, so the word is whole for a moment in the middle.
- Strips fall: `step` 1 to 1.5 frames from rib to rib, `len` 20 to 24 for each.
- The lens glides 18 to 26 frames and stops; it searches past one thing before it finds the right one. It leaves with `fall` in 13 to 18.
- One thing moves at a time: pane, or word, or form. Rest 20 frames after each word is whole.
- Ten seconds (one scene, `--scene`) hold one thing the glass does, three or four texts of about 12 words together, and a third of the time for the last one.
- First 12 frames: a broken word is on its way to us. Last 20: a narrow pane passes over the name, or a form breathes.

## From a line of copy to a picture
1. Write the film as a list of *what is known when*. Each word gets a place on the scale of `far`, and a moment at which it arrives there.
2. For each line stop at the first that works: **(a)** the distance changes (it comes, it goes, it never quite comes); **(b)** the glass does something (slides off, opens, turns); **(c)** the ribs do something (the strips fall, trade words, melt flat); **(d)** the lens finds it; **(e)** it stands outside the glass; **(f)** only the next word.
3. Let something broken stand for a second before it is read, but only once or twice: a viewer who has guessed right likes the film.
4. Plan the last picture first: ribs are upright strokes, and so are letters.

| Line | Bad | Good |
|---|---|---|
| "It all came down." | the word fades and drops | the strips of disc and word fall one rib after the other |
| "You are alone." | a sad small text | an empty dark pane, one dot, and the word that comes makes it a full stop |
| "Warm it up slowly." | a progress bar | the word itself takes the whole sentence to become clear while three discs change colour |
| "Your main one is safe." | a shield | the pane moves aside; the large disc stands in the open, the others stay behind the glass |
| "Hm, I see something." | a question mark | the lens glides over unsharp shapes, stops, goes back |
| "Not what you thought." | the wrong word crossed out | from u -1 to 1 the ribs turn to the other word |
| "Somebody answers." | a chat bubble | something dark comes nearer, the pane opens, "Re:" |

## Devices
Use each once in a film.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Comes up to the glass | understood, arrived | 26 to 34 | word key `far: 0` |
| Goes away from it | forgotten, no longer true | 12 | `go: "condense"`, or key `far: 150` |
| Never quite arrives | a secret, not ready | rest | `far: 30`, `tease: true` |
| Pane slides off | the plain truth | 30 to 34 | pane key `x: 1700`, `still: true`; what it leaves is sharp at any `far` |
| Pane covers half | known and unknown at once | stays | `x: 810, w: 540` |
| Pane comes back | doubt | 30 | pane key |
| Pane narrows to a column | only here still unclear | 26 | pane key `w: 216`, `still: true` |
| Door | come in, here it is | 44 to 52 | pane key `open: 88`, `hinge` |
| Strips fall | it falls apart, lost | 20 to 24 each | `slip: [{ at: 0 }, { at, to: 1700 }]` on form and word |
| Strips come in | put together, built | 22 each | `slip: [{ at, from: -1400, to: 0 }]`, `how: "cut"` |
| Ribs trade words | two answers in one pane | 26 | `facet` on both words, `far: 0` |
| Ribs lie down | calm, water, a blind | 34 to 44 | pane key `angle: 90`; the whole sheet turns, so `w: 2320, h: 2320` from the start |
| Ribs melt flat | nothing to hide; the steps of a slanted edge become one line | 20 to 30 | pane key `power: 0, light: 0, stain: 0` |
| Ribs get finer or broader | nervous, or calm | 30 | pane key `rib` |
| Lens finds it | look here | 18 to 26 a way | `lenses`, `clears: true` |
| Lens carries a word | the finding, the verdict | 20 in, 20 away | word `through: "<lens>"` |
| Lens rewrites a line | corrected, looked at again | 34 to 60 over it | two words with `side`, one `keep: "left"`, one `keep: "right"` |
| Lens without a pane | the small print | 18 to 26 | `clears` does not matter, `mag: 1.8` |
| Outside the glass | safe, separate, yours | stays | form with `far: 0` beside the pane |
| Written on the glass | a chapter, a door sign | 7 in | `on: "<pane>"`, x and y from its middle |
| A dot becomes the full stop | alone, the point | 24 | `stopOf(film, word)` |
| Night behind the glass | the bad part | 36 | a `bar` with `soft: 160` that comes down |
| Disc in strips, strips are stems | the name comes out of the film | 45 | `ribsToStems` |
| Narrow pane passes the name | a last look, the end lives | 60 to 72 | a second pane, `w: 216` |

Taken by the example films, do not repeat as a signature: a domain disc that falls in strips, a dot that is the full stop of "Spam", a door that opens on "Re:", a disc whose strips become the name (270); a pane that draws in and turns out to be the fault, two words that take each other's ribs, rows that close up to one pane and melt (271). Taken palettes: mint, deep pine, apricot (270); heather lilac, cream, indigo, vermilion (271); pale blue, navy, salmon, straw (starter). From the references, never rebuild: a pane that rests as a column beside a logo, a drop shaped lens with rainbow edges on black.

## Six structures
1. **The reading.** Three questions to the glass; the first two answers are clear and bad, the third takes long and is good (270).
2. **The pane goes.** One sentence, broken from the first frame. Something moves behind the glass, somebody guesses, the pane slides off: it says something else than you thought.
3. **Both sides.** The pane covers one half for the whole film. What crosses the edge changes its meaning.
4. **Two answers.** One pane, two words in its ribs. The view tips over and back, and each time the line in between makes the other one right.
5. **The door.** We wait outside. Shapes pass behind the glass, each a little nearer. It opens for the last line.
6. **The glass was it.** Everything is examined through the glass and found fine. Then the glass itself is looked at (271).

## Colour, type, sound
- Ground first: mint `#D3E1D8`, stone, pale clay, or a strong mid tone. Ink is a very dark tone of it, not black. One warm form against it. On a dark ground the ribs show more, so use `light: 0.6` and fewer pictures.
- Words may lie over a form of another brightness, not of the same: a dark word over a warm disc over a pale ground works broken and whole.
- One face: `familjen` (grotesk with character, 400 to 700), `gabarito` (round, friendly, 400 to 900), `bodoni` (thick and thin; hairlines get lost when broken, size 240 and up, 640 and up). Letters with stems (l i m n h t) break best, round ones (o e c) double. Another face: `tools/type_outlines.py`, then `addFace("name", json)` in `film.ts`, licence into `studio/public/fonts`.
- Sound: something that becomes whole is one clear `glass` note, a pane that slides a `drag`, a door a long `air` and a `glass` when it stands open, falling strips a run of `tick` down the chord and one `deep`, the lens a `draw` that bends. The bed stops where it falls apart.

## Steps
1. The list of what is known when; copy; then the voice: `tools/voice_lines.py` cuts whole lines from recorded tracks, `tools/voice_onsets.py` gives the word starts. Without a voice one change every 45 to 70 frames.
2. `new_reel.py` copies the starter with all its scenes. Replace everything in `film.ts` with your own; `index.tsx` and `entry.ts` stay; `reels/<id>/script.json` is a note for the voice, without one ignore it. Put every frame into `T`.
3. Three stills at full size: first, turn, end. Then `glass_check.ts` after every change (one second); its table is the film as a reader gets it.
4. Draft, `shimmer.py`, a sheet of 6 frames a second; a fresh critic with stills, sheet and the rules above.
5. Final, checks on the finished file.
Honest times on 4 cores without a graphics card: check 1 s, 12 stills at half size 15 s, a draft of 28 s about 60 s, the final with both copies 4 to 7 minutes. A film 1 to 2 hours.

## Commands
```bash
cd A1/motion-ribbed-glass        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part of the kit: f0000.jpg and so on, in the order of ITEMS in the file
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/ribbed-glass/gallery.tsx RibbedGlassGallery /tmp/g $(seq -s, 0 19))
# new film; the id is <number>-english-<slug> or <number>-hinglish-<slug>, two or three digits
.venv/bin/python tools/new_reel.py --from ribbed-glass --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/glass_check.ts src/v4/reel<NN>/film.ts            # when each word is whole, contrast, places, speed, names; writes reels/<id>/film.json
bun ../tools/glass_check.ts src/v4/reel<NN>/film.ts --at 120   # every value of that frame
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]     # reading time, digits, length, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft     # out/v4/<NN>_draft.mp4, half size, no sound
.venv/bin/python tools/shimmer.py out/v4/<NN>_draft.mp4      # do the ribs flicker on a phone
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
setsid nohup tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> > /tmp/render.log 2>&1 &    # out/v4/final/, two copies with sound
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # a frame that did not render
.venv/bin/python tools/band_check.py out/v4/final/<file name>-drive.mp4      # steps in soft colour after the encoder
ffmpeg -y -i out/v4/<NN>_draft.mp4 -i out/v4/<NN>_mix.wav -c:v copy -shortest out/v4/<NN>_listen.mp4      # the draft with sound
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=180:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg       # 7 seconds a sheet, then -ss 7, 14, 21; ten seconds: -t 10 and tile=10x6
```

A line that starts with FAULT means exit code 1.
**Voice.** `studio/public/vo/<id>/` holds `words.json` and, once you put it there, `vo.wav`. `voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>` makes both from recorded tracks that lie in folders of the same kind; the examples name their tracks in `voice-cut.json`. Without a voice leave `--voice` out.

## The film file
```ts
import { Film } from "../kits/ribbed-glass/film";
export const film: Film = {
  id: "30-english-still-there", frames: 300, rest_from: 190, face: "gabarito",
  room: [{ at: 0, ground: "#D9DEC9", ink: "#263A2E" }],
  forms: [{ name: "sun", kind: "disc", keys: [{ at: 0, x: 700, y: 1250, r: 380, far: 120, soft: 6, color: "#F07F5A" }, { at: 0, y: 1100, len: 60 }, { at: 240, y: 1060, len: 60 }] }],
  words: [
    { say: "Anyone\nthere?", in: 0, out: 110, x: 540, y: 700, size: 230, far: 110, how: "cut", keys: [{ at: 6, far: 0, len: 30, curve: "glide" }] },
    { say: "Yes.", in: 124, out: 300, x: 540, y: 760, size: 400, far: 40, keys: [{ at: 150, far: 0, len: 26 }] },
  ],
  panes: [{ name: "door", still: true, keys: [{ at: 0, x: 540, y: 960, w: 1130, h: 2010, rib: 72 }, { at: 200, x: 1700, len: 34 }] }],
  lenses: [], grounds: [["olive", 0]],
  bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F3"], db: -36, fade: 30 }], sounds: [{ f: 34, s: "glass", note: "A4", db: -24 }],
};
```

**Keys** name only what changes. `at` is the start, `len` the frames (24), `curve`: `hand` (default), `glide` and `soft` (most of the way in the first third), `sag` (past the place and back), `fall` (speeds up, for leaving), `even`, `cut`. In one key all values move together; two keys may overlap; keys stand in order of time. Frames are plain numbers. Colours are mixed as light: between two hues they pass through a third one, so use a short `len` or `curve: "cut"` for those.

**Panes** `name keys`, and `in out profile hinge still edge tint stain`. Keys: `x y` middle, `w h`, `rib`, `angle` 0 upright 90 lying, `open` 0 to 88, `power` 0 to 1, `light` 0 to 1, `stain`. A full pane is 1130 by 2010, so its edges are off the frame; at `x: 1700` it is gone. One that turns is 2320 by 2320 and gone at `x: 2300`. `profile`: `flute` (default, slices repeat), `reed` (round ribs, from `far` 36 on each slice is turned about), `split` (two flat faces). `hinge` left or right. `tint` (hex) with `stain` 0.1 to 0.4 colours the sheet. The last pane in the list lies on top; panes do not add up. A pane that is an object with edges in the picture needs `stain` 0.35, or nobody sees the sheet. Four panes of four ribs each (`w: 288`, `still: true`) close up to one without a seam.

**Forms** `kind keys`, and `name in out line round slip facet front within`. `disc` (`r`), `ring` (`r`, thickness `line`), `slab` (`w h rot`, corner `round`), `bar` (`w h rot`). All: `x y soft far color a`. Without `far` they stand at 60. Order is depth, words lie over all forms. `within: { x, y, r, to, at, len }` shows a form only inside a round window that grows.

**Words** `say in out x y size`, and `wght track pairs align lead font color far keys how go slip facet on front last loose tease through side`. x, y is the optical middle (`align: "l"`: x is the left edge); "\n" makes lines, `lead` is their step in sizes. Keys: `x y s far color a`. `how` and `go`: `condense` (default, 12 and 9 frames, out of the glass and back), `cut`, `fade` (7 and 5; for words outside the glass). A word whose `out` is the end of the film stays. `last` is the frame of its last spoken word; `front: true` lies in front of all glass; `loose: true` may run off the frame.

**Through and side**: `through: "eye"` shows a word only inside the lens of that name; put the next finding at least one radius away and set its `in` to the frame at which the lens starts. `side: { lens: "eye", keep: "left", by: 0 }` shows it only left of the middle of the lens, `by` px moves that border. Two lines on one place with opposite sides are rewritten by the lens as it passes; set both `align: "l"` on the same x, so that shared letters stay. Both need a word behind the glass (no `on`, no `front`).

**Slip** `{ at, from, to, step, len, order, curve }`: px down; `order` left, right, middle, loose. A thing that stands and later falls has two: `[{ at: 0 }, { at: 168, to: 1700, step: 1.5, len: 24 }]`. Give form and word the same one and they fall as one thing. With lying ribs it slides sideways. It needs a pane.

**Facet**: the part of each rib in which a word is seen, from `a` to `b`, -1 to 1. Trade: old word `facet: [{ at: 0, a: -1, b: 1 }, { at: 90, a: 1, len: 26 }]`, new one `facet: [{ at: 0, a: -1, b: -1 }, { at: 90, b: 1, len: 26 }]`, both `far: 0`, both `cut`, the new one `in` at 90, the old one `out` at 118 or later. Two words that share one pane for good: `a: -1, b: 0.01` and `a: -0.01, b: 1`; outside the pane each stays whole.

**Lenses** `name keys`, and `in out clears edge`. Keys: `x y r mag`. `clears` (default true) looks through the pane as if it were not there. `edge` is the colour of the rim: on a pale ground take the ink.

**Room** `ground ink` as keys. `rest_from`: frame at which the last text begins to appear; from there to the end it takes 75 frames, with `--scene` a third of the film. **Reading time**: 10 frames plus 6 per word, or `last` plus 8. **Sounds** `{ f, s, note, db, len, to, pan }`: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat`; `len` in frames for `air drag draw stretch`, `air` is centred on `f`; clear event -20, detail -28. **Bed** `{ from, to, chord, db, fade, fall }`, -36. **grounds**: name and frame of every change of the ground, only for the check.

**Helpers** from `kits/ribbed-glass/film`; `film` may be a film without the part you are building:
```ts
const base: Film = { ...head, panes: [], words: [] };                             // everything but forms and words
const name: Word = { say: "Halls", in: 478, out: 540, x: 540, y: 800, size: 330, how: "fade" };
...ribsToStems(base, name, { at: 452, color: "#F39C86", to: "#1F2B57", disc: { x: 540, y: 840, r: 450 }, front: false, gap: 0, out: 540 })   // forms; from: { x, y, w, h } instead of disc: a whole pane
const dot = stopOf(base, word);                                                    // x y r of its full stop; write the word without it
const i = dotOf(base, { ...name, say: "Maılınfra" }, 2);                           // x y r of the dot of the letter with index 2
stemsOf(base, name)                                                                // x y w h of each upright stroke
```
The word comes `len` + 15 frames after `at` of its stems (38 with the usual `len` 22 and up to eleven stems).
`index.tsx` stays `<Glass f film />`; children of `Glass` are an svg layer on top, for what glass cannot say.

## Checks and traps
- **"can be read for n frames"** counts frames in a row in which no part of the word stands further than 0.3 ribs from its place.
- **Shimmer** comes from ribs that travel fast over a hard edge: `still: true`, a longer glide, or less contrast at that moment. A door cannot stand still: `power: 0.25, light: 0.4` in its key. The limit is 5 percent of the pixels at 270 px width for three frames.
- **Empty panes behind a name** are pale and say nothing (271, 640 to 700): something must be broken in them.
- **A pane edge that rests across a word** looks like a mistake unless half a word is the idea. The check notes it.
- **A line written on the pane leaves with it**: its reading time ends when it touches the edge of the frame, the check counts so.
- **The word is whole but dull**: only its form stands behind it with `far: 0` too. Give the form 30 to 60.
- **Everything arrives in the same way.** Out of ten words at most five may condense; the others slide free, fall in, are found, are written on the glass.
- **Things that cross words on their way**: forms go behind, but discs that change places run through the line being read. Let the word come when they stand.
- **Soft forms with `soft` over 200** look like a gradient from anywhere. Keep an edge you can feel.
- **A word made of thin strokes** at `far` 60 is only grey. Heavier, larger.
- What lies at the rim of a lens is squeezed and turns over: that is right. A lens that leaves enlarges the next word: let it go first. Not over `mag` 2.2.
- A word larger than the lens is never called whole although the lens reads along it: judge by eye, `tease: true`.
- `slip` needs room: `to` at least 1920 minus the top of the thing.
- Digits are refused by `flow_check`: write numbers as words. One render at a time.

## Other subjects
- **A piano tuner, "It was never you."** Stone ground, olive ink, one coral disc. "Wrong." at `far` 45. The lens comes down over its middle: "on". It leaves; the pane melts flat (`power: 0`) and the whole line stands there: "The piano was wrong. On Friday it is right."
- **A law office, "We will tell you when."** A dark blue door. Shapes pass, one word written on the glass: "Private." The ribs trade it for "Yours." Then the door opens on one plain line.
- **A swimming bath in winter.** Pale blue, milk, salmon. Strips of "Monday" fall into the water; the ribs lie down and are waves; "Warm." rises out of them.
