---
name: motion-embroidery
description: Film a real-looking embroidery hoop (1080x1920, 30 fps) where thread sews the words and pictures, with no footage. Every stitch is a real twisted thread that lies on woven linen in sunlight or lamplight; needles leap along the letters, one pull tears a whole word out of the cloth and leaves the pin holes, tailor's shears snip, and the hoop turns over to show what is behind it. One thread is one domain, so a snagged thread takes everything sewn with it while separate threads hold. Blender renders it from a storyboard file, the sound is needles, thread, shears and a bed of plucked thread. Use for one cause behind many failures, same outside but different behind, slow and steady against all at once, or any reel that should look handmade, warm and filmed, in English or Hinglish.
---

# motion-embroidery

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra. This file wins on type (thread letters only), motion and sound. There is no text on top of the picture: words are sewn.

Examples: `reels/170-english-embroidery` (linen, daylight, two equal envelopes, the hoop turns over) and `reels/171-hinglish-embroidery` (indigo and marigold, lamplight, the spam filter is a pair of shears). Samples: `reels/zz-samples-embroidery`.

## The device is the argument

| Thing | Means | Never |
|---|---|---|
| a thread | a domain: whatever is sewn with it lives and dies with it | a thread as mere decoration around a word |
| the front of the hoop | the email: copy, list, subject | |
| the back of the hoop | the sender: knots or order. A filter looks here | showing the back without a reason in the voice |
| the reel (spool) | where it is sent from | |
| pulling the thread | a burnt domain, everything on it goes | tearing out something good that the voice calls safe |
| pin holes left behind | reputation: gone, but it left a mark | |
| one needle, slowly | warm-up | |
| even stitches | a safe pace | |
| shears | the filter, a decision. They can greet, read, shake their head, bow, lie down | shears with a face |
| flowers opening | replies | flowers in the bad half |

**Bad and good differ in colour and in behaviour.** Bad: red, `messy`, fast, loops standing up, one reel, dimmer lamp, music `tense` or `still`. Good: teal, marigold or green, clean satin, several reels, needles in step, light back, things grow.

## Make a reel

1. Voice first: `studio/public/vo/<reel>/vo.wav` (48 kHz) and `words.json`. To reuse a track that is too long: `tools/stitch.sh tighten <old id> <new id> <seconds>` shortens silences only.
2. `tools/stitch.sh setup` once, then `tools/stitch.sh new <reel> <voice id>`. It copies `skills/motion-embroidery/starter-film.json`, a five second film that uses most features and renders as it is (`check` complains about its length and number of shots, rightly). `new` only sets the voice id; the voice files must exist. Set `voice`, `duration`, colours, sets, shots. The line `CUEW initialization failed` in the log is harmless.
3. Write the table first: words, picture, what the thread does, which side the light is on. At least 8 shots, 6 framings, no set above a quarter of the film, one signature moment (a tear, a turned hoop, a flight along a thread).
4. `check` until it prints "no problems" or you can say why not. `look <reel>` for one small frame per shot (under two minutes; `out/stitch/<reel>/look.jpg`, in film order, frame numbers in the corner; an error leaves the old sheet in place); `look <reel> .1,.5,.95 3,4` for places in single shots.
5. `animatic`, look at it as a sheet, fix story and timing here.
6. `stills <reel> 45,300` full size, into `out/stitch/<reel>/stills/`: hook, verdict, turn, payoff. Give them to someone who has not seen the plan.
7. `film <reel>`, detached, 15 to 17 s a frame on four cores (two processes share them, so the log shows about 30 s for each). Look at every shot; change the storyboard, `again <reel> 4,7` renders only those shots.
8. `finish <reel> <name>`: `out/stitch/final/<name>.mp4` (master, under 100,000,000 bytes) and `out/stitch/drive/<name>.mp4` (small). It names missing frames if a render stopped. `--only small --small-mb 6` makes one of them again; `SPP=16 tools/stitch.sh film …` renders finer.

A storyboard never needs an engine change. If it seems to, add the new picture to `plan.py` or the new thing to `Stage.prop` in `film.py`.

| File in `tools/stitch/` | Does |
|---|---|
| `setup.py` | scans from Poly Haven |
| `letters.py`, `plan.py` | the thread alphabet; words and pictures as stitches |
| `scene.py` | thread, cloth, hoop, reels, shears, needles, light, camera |
| `film.py` | the renderer; `core.py` time, camera paths, sewing and pulling |
| `check.py`, `sound.py`, `finish.py`, `tighten.py`, `sheet.py` | see the steps |

## film.json

Lengths are centimetres on the cloth, the middle of the hoop is 0, 0, y goes up, z towards the camera. **Times** are seconds, or `"w12"` (word 12 begins), `"w12e"` (it ends), `"w12+0.3"`. Colours are names from `colours` (linear RGB, so 0.5 looks light).

Top level: `title voice vo_at duration colours look light music sets shots`, `sounds` for extra cues.

### sets

A set is one cloth with its `pieces`, `props`, optional `cloth`, `look` (both override the film's) and `turn`. Cut to a new set for a new picture; it costs nothing.

`cloth`: `rgb` (the film's `look.cloth` must have one), `rx ry` inner radii of the hoop (8.7, 12.6 upright; 9.6, 9 for one word), `size` [w, h] of the cloth, `hoop: false`, `folds`, `waves`, `pitch` cm per thread, `gloss`, `stripes` [[axis, place, width, colour]], `trim` 0.32 cuts the cloth at the hoop, needed when it turns. For `trim` set `table` in the set's own `cloth` to about -9.5: the hoop then hangs above it.

`turn`: [{"t", "deg", "at", "tip"}] turns the hoop about its upright axis; 180 shows the back.

### pieces

Common keys: `make at rot scale thread colour` or `colours`, `id`, `seed`. `size` is the width, but the height of a `paper`, and the length of a `sprig`, which grows upwards from `at` before `rot` turns it. `at` of a word is the middle of its baseline. Letters: A to Z, a to z and `. , ? ! - '`.

| make | keys |
|---|---|
| `word` | `text cap` (letter height), `tall` 1.2 to 1.6 for long words, `weight` .18 to .22, `each` [colours per letter], `lanes: "one"` for one thread through all letters (default: one per letter) |
| `envelope` | `size`, colours `main flap line seal` |
| `paper` | `size rows top`, colours `main line accent` |
| `house person bubble eye` | `size`, colours `main line` and `roof door` / `skin` / none / `iris dark` |
| `tick cross` | `size colour` |
| `flower sprig leaf_pair sunrise` | `size`, colours `petal heart` / `stem leaf petal heart` / `leaf stem` / `disc ray`; sprig: `bend leaves bloom` |
| `line` (sewn, not the loose thread below) | `points`, `stitch`, `gap` .2 or more for a running stitch (0 is a solid back stitch), or `style: "satin", width` |
| `ring` | `size tall width colour` |

| key | does |
|---|---|
| `sew: [from, to]` | sewn in this time (may begin before the cut, so that the shot does not open on empty cloth); without it the piece is there from the start. For a key word let `to` be its word plus 0.05 |
| `needle` | how many needles show (`true` one per lane), `needle_size`, `leaps` per second: 1.8 calm, 2.4 normal, 4 busy |
| `stagger` | 0 all letters together, 0.6 one after the other |
| `pull: [from, to]`, `pull_to` | the thread is torn out towards this point, last letter first; `pull_how: "together"`; `loose` its colour |
| `messy` | 0.4 careless, 0.8 bad |
| `on` | height when sewn over another piece: 0.3 on an envelope |
| `side: "back"` | on the back, placed as seen from behind |
| `shots: [3, 4]` | only in these shots of the film, counted from 0 as in `check`. Works on props too; a line to something absent is left out |
| `fuzz` | loose fibres per stitch, 3; 1 for crowds of small pieces |

### props

| kind | keys |
|---|---|
| `spool` | `id colour at r h` (1.15, 3), `full` 0 to 1, `spin: [from, to]`, `turns` |
| `line` (a loose thread) | `colour from to`, `sag`, `via` [points], `r`, `pluck` [times], `cut` time and `cut_at` 0 to 1, `show: [from, to]`. Ends: [x, y, z], `"spool:id"`, `"spool:id:x"` (winding off), `"piece:id"` (follows the last stitch of the first letter), `"piece:id:lane2"` (of the third letter), `"piece:id:start"` (stays at the first). `bow` cm it hangs to the side |
| `shears` | `size`, `keys` of `t at rot open tilt`. Blades point up at rot 0; `open` 3 closed, 30 open; z of `at` 1.2 to 2.6 while moving, 0.6 lying |
| `tangle` | `colour at w h` in cm, `turns` 10 loose to 40 dense, `lift` cm, `side`, `grow: [from, to]`, `held: false` off the hoop |
| `pin` | `colour at tilt rot size`: point in the cloth, tilt about 60 |
| `button`, `mirror` | `colour at r` |
| `tape` | `colour points` |
| `flame` | `at` (z 1.4 above the table), `power` 2600: a clay oil lamp |
| `needle` | `at rot tilt size keys` |
| `model` | `name at rot height`; Poly Haven, first `.venv/bin/python tools/stitch/setup.py model:<name>` |

- `at` with two numbers stands on whatever is there, cloth or table. Give z only for something in the air; in `keys` always give all three. List a reel before the lines that use it. Pieces, `tangle`, `mirror` and lines with `held: true` turn with the hoop, other props do not.
- Seen at `across` 17 to 18 from above: x from -8.5 to 8.5, so a reel beside an upright hoop (x 12) shows only at a slant or `across` 20. Good places: behind the hoop (y 11 to 14) at el under 50, in front at (6, -13.5).
- From straight above a reel is a wooden disc: show it at el under 60.
- If a word is pulled out and a line leads to it, end that line with `show`.
- `keys` moves a spool, needle, pin or the shears.

### shots and camera

`{"set", "from", "what", "cam": [keys], "ease": "soft", "kick": [times], "hand", "fine": true}`. A shot ends where the next begins. A camera key: `at` point aimed at, `across` cm that fill the width there, `az` from the side, `el` 90 from above, `lens fstop roll`, `focus` [x, y, z] (then in the first key too), `t` when it is not evenly spread.

| Framing | across, az, el, fstop |
|---|---|
| poster from above | 17 to 20, 0, 78 to 82, 6 |
| reading at a slant | 16 to 18, 5 to 15, 48 to 62, 4.5 |
| table level, reels behind | 17 to 19, 8 to 25, 27 to 38, 3 to 4 |
| close on thread, no whole word | 9 to 11, 20 to 34, 36 to 44, 2.8, lens 85, `fine` |
| flight along a thread | `at` moves 12 or more in 2 s, `ease: soft` |

- Aim 1 to 2 below the subject: the app covers the bottom third, so the subject belongs above the middle.
- A word fits at `across` = its width × 1.17. Widths in cap heights: four letters about 3.4, seven about 5.5, MAILINFRA 6.4, mailinfra.co 6.6 (weight .18). Long words: smaller `cap`, more `tall`.
- Below el 40 letters lose a third of their height. Use it for short words.
- A close view shows a picture or thread, never part of a word. Put `shots` on a word to take it out of a close view.
- Change distance by a third, angle by 25 degrees or the set on every cut.

### look, light, music

`look`: `world` {hdri strength turn sat tint}, `lamps` (each with a `name`; a sun: `az el power rgb soft panes shift`; a lamp: `at to size power rgb`), `table` {tex scale rot tint sat rough}, `cloth`, `wood`, `wood_tint`, `needle_rgb`, `steel_rgb` (darker under a strong lamp), `fuzz`, `silk` 0 to 1, `exposure`, `view: "Khronos PBR Neutral"` for strong colours on dark cloth. One key light from the side, low (el 30 to 40): thread needs shadows. `light`: [{"t", "lamp", "to"}] multiplies a lamp (or `world`) over time. Before its first key a lamp already has that key's value, so put a `to: 1` just before every dim; dim to 0.5 for a verdict, back within half a second of the turn.

Two proven looks: daylight on linen (reel 170) and lamplight on indigo (reel 171). Copy one and change cloth and thread colours before inventing a third. The cloth must be clearly darker or lighter than an envelope.

`music`: `bpm root light dark kit` (`hoop` or `tabla`), `db` -7, `mood` [{"t", "to": tense still warm}], `end`, `seed`. Scales: major minor desh bhairavi; the first `mood` is at 0. Extra cues: `sounds` [{"t", "make": snip thump punch, "db"}]. Go `still` just before the worst word. Everything is synthesised by `sound.py` from the storyboard; nothing to license.

## Checks

- [ ] `check`: no word cut by the edge; read its px and set shares yourself (it only warns under 110 px and for single shots over a quarter): key words 200 px where they are short, no set over a quarter
- [ ] thumb size: hook, verdict, turn, payoff are four different pictures in two colour worlds
- [ ] sound off: a stranger can say what one thread did
- [ ] every tear, snip and turn frame by frame
- [ ] spelling of every sewn word; address and tick stay at least 2 s; something still being sewn in the last second
- [ ] `finish`: about -14 LUFS, peaks at or under -1 dB, master under 100,000,000 bytes; look at every frame `flashes.py` names
- [ ] sound was measured, not heard: say so

## Known faults and what to do

| You see | Cause | Do |
|---|---|---|
| rice grains in a filled shape | thread too thin for the shape | `thread` .09 to .10 |
| a white envelope that is hard to see | cloth as light as the thread | darker cloth, or a dark `line` (it is sewn first) |
| letters like sausages | `cap` over 5 or `weight` over .22 | smaller, or a wider view |
| washed-out orange and pink | AgX softens bright colour | `view: "Khronos PBR Neutral"`, exposure near 0 |
| an empty lower third | the hoop sits high for the safe zone | woven `stripes`, a reel or the shears in front, out of focus |
| fat beads in a running stitch, holes in the sun | `thread` too thick for a line, too thin for a fill | line .08 to .10, fill .09 |
| a prop hovers or sinks | `at` height | leave z out |
| a word is unreadable over pictures | same height, same colour | `on: 0.3`, or cut to a set where the word is alone |
| blades look like white or navy card | they mirror the lamp, or nothing | `roll` -10 to -18 on the shears, `steel_rgb` |
| a needle is a brown ghost in a close view | motion blur and a wide aperture | the set's own `look`: `shutter` .08, silver `needle_rgb`; `leaps` 1.3, `fstop` 4.5 |
| shears cover a word | tips reach 9 cm beyond `at` | move `at` down, look at the frame where the word lands |
| frames take twice as long | `fine`, many pieces with `fuzz` 3, a second lamp | `fuzz: 1` in crowds, one lamp |

Limits: thread does not collide with thread; shears pass over cloth, they do not cut it; long loose threads have no weight of their own beyond the built-in motion; no hands.
