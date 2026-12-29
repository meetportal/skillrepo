---
name: motion-one-control
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one interface control, drawn by us, stays in the middle of the frame and tells the whole story by changing its form, its words and its state. A pill, button, field, switch, slider, wheel, ring, choice or card with real material (continuous corners, inner light, hairline, contact shadow) and the feel of the best interfaces (press, delay, release, settle). Words live in the control; no cursor, no finger, no headline, no fake app. Use for one button film, UI micro interaction film, morphing pill, shape-shifting button, toggle, wheel picker, prompt box, typing field, close-up of a control, product promise told by a single control, with a voice or with designed sound only.
---

# motion-one-control

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their word times, notes, sheets and code are. The other skills named in this text live in `motion-graphics/skills/` of this repository and are not needed.

> This file is enough to make the film. Behind it stand `motion-brief`, `motion-voice`, `motion-sound` and `motion-review`, for questions it does not answer. Where `motion-build` differs, this file wins: empty space is wanted, there is no world, one thing carries the film.

Examples: `reels/249-english-one-control` (voice, the camera goes nearer to one address), `reels/250-english-one-control` (no voice, a send button that learns patience), `reels/251-hinglish-one-control` (voice, one live button wanders through every scene). Starter: `studio/src/v4/starter-one-control/` (a bedside lamp, 16 s). Kit: `studio/src/v4/kits/one-control/`; look at every part on one sheet with `gallery.ts` (Commands).

## When to use, and when not

- Yes: a promise that is an act (send, wait, choose, switch off, allow), a before and after of a state, a habit, a refusal, a product whose value is that something quietly works.
- No: showing a real product's screens (`motion-ui-cards`), a list of features (`motion-bento-grid`), a glossy object that morphs with a headline above it (`motion-one-shape`), words that act with no object (`motion-kinetic-type`), a cursor that edits large words (`motion-gradient-flow`), a search with results (`motion-search-bar`).
- Test: cover the control with your hand. If the film still tells something, it is the wrong skill.

## The look, as rules

1. **One control.** It is on screen from the first to the last frame. A second thing may appear only if it came out of the first (split, drop, reply, card behind it).
2. **The words are in it.** Nothing is written on the ground.
3. **At least 70 percent bare ground**, except when the camera is so near that the control *is* the ground. The ground is one flat colour. No pattern, no gradient, no glow.
4. **Material, not decoration.** `Body` gives the corner, the light, the hairline and two shadows. Add nothing. State is material too: bad news sinks and goes dull, a dead button lies flush, good news stands higher (`lift`).
5. **One live colour** and it means one thing: true, active, fixed, came back. It appears for the first time on the turn of the story. Never on the problem and on the cure.
6. **Nobody presses.** The control reacts as if pressed. No finger, no cursor, no ripple.
7. **Like no known product.** No system fonts, no platform blue or green, no status bar, no familiar icon set. Signs come from `Sign`.

| Thing | Value |
|---|---|
| Control at rest | 560 to 960 wide, 200 to 340 high as a pill; card 880 to 940 by 500 to 900, r 96 to 116; tiny state 180 to 330 wide |
| Centre | x 540, y 820 on screen (the app covers the bottom third) |
| Air | ends of a pill 0.4 to 0.45 of its height; card 74 to 92; words never nearer than 0.2 of their size to an edge |
| Key words | one or two words 110 to 180 px, a line of three or more 84 to 104, weight 600 to 640; whole-frame words 200 to 320 once |
| Labels | 46 to 60 px on screen, weight 520; only one size of label in the film (before the camera; nearer it grows). Smallest text 44 |
| Text sizes in one picture | two, three at most, each at least 1.8 times the next |
| Colours | ground, body, ink, live. Body and ground differ clearly in light; words 4.5 to 1 or better |
| Blocks that stand together | same width, one gap of 22 to 28 |

## Motion: the order of every change

1. **Contact** on frame `at`: 3 frames down, 2 held, 11 back with a 12 percent swing (`presses`).
2. **Words go**: gone 1 or 2 frames after the form starts (`out: T.x + 1` or `+ 2`; when the form gets much smaller use `out: T.x`).
3. **The form moves** (`move`, 16 to 20 frames): it is there after half of them, 2 percent past, at rest at the end.
4. **Words come** into the form as it lands: `in: T.x + 5` when it grows, `T.x + 7` when it closes.
5. **Rest.** 24 frames at least before the next change; silent words 10 frames plus 6 per word, whichever is longer; spoken ones 8 after the last word. One run of three quick changes per film, their starts at least 20 frames apart so that each word can be read.

- The control is empty for 4 to 6 frames in a change, never longer. Better: carry one thing across, such as the full stop, a dot, the first word (`Grow`).
- `glide` and `settle` for cards as wide as the frame and for the camera, `hand` for a long dive. No bounce, no wobble, nothing loops for ever. **The first 12 frames move**: a press at frame 0 to 3 with its sound, a form or camera on its way, a key typed. One tiny sign of life in the last 20 frames all the same (a caret, a camera that drifts 1 percent, a last press whose release still runs, so contact 10 to 14 frames before the end): `flow_check` with the finished film refuses a frozen end.
- The camera moves only with a reason: nearer means "look", back means "and so". At most eight moves, zoom at least 1.8 times or do not bother.

## From a line of copy to a picture

1. Write the story as states of one control: *what does it say, how does it lie, what happens to it.* Six to ten states for 18 to 28 s, three to six for ten seconds.
2. For each line ask in this order, stop at the first that works: **(a)** the control changes state (sinks, warms, locks, wakes); **(b)** it changes form (closes, opens, divides); **(c)** its words are changed in place (typed, rolled, one word added); **(d)** the camera shows less or more of it; **(e)** only new words.
3. The picture must be understood without the voice. Say it with a label in the control if it is not ("At risk").
4. Bring the first state back near the end, changed in one thing. "Sent to spam." and "Sent to inbox."
5. Read the screen words alone, in order. Then listen to the lines alone.

| Line | Bad | Good |
|---|---|---|
| "It landed in spam." | a red badge with an icon | "Sent" and a tick; nearer, the tick folds into the stop of "Sent to spam." and the pill sinks into the ground |
| "Send fewer." | a chart, a counter | "Send all" opens into a wheel that slows down on "a few" |
| "Not today." | a calendar | the button is pressed three times and does not give; it shrinks to "No." |
| "It is only for sending." | a second box with an arrow | a caret goes into the middle of the address and types "-mail"; the field makes room |
| "It gets warm." | a thermometer, a progress bar | the colour spreads from the letters that were changed (`Bloom`) |
| "Somebody answers." | an envelope flies in | a pale bubble with three dots slides out from under the message |
| "Do not touch that one." | a warning sign | its button sinks until it is flush: there is nothing left to press |

## Devices

Use each once. Not two films in a row with the same three.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Press that does not give | no, refusal, habit | 3 down, 11 back, 3 times | `presses` with small `depth`; then `refuse(f, [at, at + 22, at + 44])` added to the x of the form |
| Close to a circle, ring fills, tick is written | done, saved, checked | 18, 30, 8 | `forms w = h`, `Ring`, `Sign draw` |
| Tick folds into the full stop | fine, but | 14 | `Sign` states tick to dot, moved to the last letter (`fold` in `reel249/index.tsx`) |
| A word is added to a state | the whole truth | 18 | `Grow` |
| Wheel rolls to a word | choose, less, days go by | 14 to 30 | `Wheel`, `clicksOf` for the ticks; `base` when it stands in a line; one value more at each end than is used |
| Switch turns over | on, off, allow | 10 | `Toggle` |
| Slider is drawn down | less, calmer | 18 to 24 | `Slider` with `hand` |
| Thumb moves under labels | this, not that | 16 | `Choice` |
| Colour gets up and lies down elsewhere | the other answer | 16 | a live form in `film.more` under words of the card, `reel251` |
| Caret goes into a word and types | change one thing | 2.6 to 3.4 a key | `Typed` with `edits`, `keysOf` |
| Dive into one sign, past it, out | look here | 32 in, 20 rest, 45 out | `lens`, `letterOf`, `curve: "hand"` |
| Form closes round one word while its edges are out of sight | only this is left | cut | a `forms` key with `curve: "cut"` during the dive |
| Drops leave the edge | send, one by one, or a flood | 12 swell, 7 go | `Shed`, `Bead` |
| A drop falls back in | an answer | 26 fall, 14 spread | `Shed`, then `Bloom` |
| Heat spreads from a place | warm, ready | 29 | `Bloom` in `under` |
| It fills from the left | takes time, nearly | 30 to 60 | `Gauge` in `under`; reads as loading, so only for that |
| Sinks, goes flush, rises | dead, do not touch, alive | 14 | `lift` 0 to 1.5 in `forms` with a duller `fill` |
| The ground goes to dusk and back behind it | a night passes, time | 20 each way | `<Scene ground={tint(look.ground, dusk, t)}>` with your own `t`; through a middle colour if the hues are far apart; write the change into `grounds` for the check; once |
| Splits in two, joins again | and, share, separate | 20 | `Twin` when both have words, `Pair` when not |
| The full stop leaves its word, travels, comes home changed | somebody, a trace, a visitor | 10 to 60 | text without its stop, a circle at `stopOf` or `letterOf`, `along` |
| A line shrinks into the head of the card | now more precisely | 18 | `Carry` |
| Second bubble slides out from under it | someone else speaks | 20 | `film.more`, drawn before `Control` |
| Light runs round the edge once | sealed, armed | 36 | `Outline`; once in a film, best near the end |

Taken by the example films, do not repeat as a signature: the dive into an at sign with "Sent to spam. / Sent to inbox." (249); the send button that says no, three drops, weekdays (250); colour that leaves OK for "Details", the flush button (251). Taken palettes: celadon, ivory, orange; butter, aubergine, lilac; ink blue, paper, acid yellow. From the references, never rebuild: a black pill that widens round a call, sun and moon in a switch, a search field with a send button and a hard change to full-frame type, an outline of many colours on black.

## Six structures

1. **Nearer.** One thing seen from far, near, nearest; changed there; seen from far again (249).
2. **It learns.** The control does the wrong thing at once, refuses, is set lower, does it well every day (250).
3. **The wrong button.** The same dialog three times, bigger each time; the right answer was small beside it (251).
4. **One switch, two worlds.** Off for a third of the film; every word is about off. One flip; the same words, one letter or word changed.
5. **The slow ring.** One thing that takes its time. It fills through the whole film while short states come and go inside it; the last percent is the rest.
6. **The form.** A field asks, somebody types an honest answer, deletes it, types a better one. The last answer is the brand line.

## Colour, type, sound

- Choose the ground first, from the subject, a colour with a name (celadon, butter, clay, ink blue). Pale body on a mid ground, or a very dark body on a light one. Then the live colour: the one that is missing.
- `on` is the ink on the live colour: usually the ink itself, white on orange or lilac is too weak.
- One typeface for the film, one that is good in small interface sizes: `onest` (open, technical), `figtree` (round, friendly), `schibsted` (dry, narrow, long lines), or `instrument` and `hanken` from gradient-flow. Large words are set tighter by `styleOf`. Look at each key word at full size and set `pairs`.
- Every press, landing, key and wheel step has one small dry sound on its frame, in one key. `tap` for a landing, `click` for a press, `key` for typing, `tick` for a wheel, `pluck` or `glass` for the one good thing. Names in `tools/flow_sound.py`. The bed changes chord on the turn and is away for the refusal.

## Steps

1. States on paper, copy, then the voice: `tools/voice_lines.py` cuts whole lines from recorded tracks; word starts from the waveform, not from the word list. Without a voice: a pulse of 14 to 18 frames; contacts on it, words on every second one.
2. `new_reel.py` copies the starter and gives component and composition your name. Put every frame into `T` in `film.ts` and use the same names for forms, words, camera and sounds.
3. Four stills at full size: first frame, turn, signature, end. If you would not hang them up, start again here.
4. Fill `film.ts`; run the check after every change, it takes a second. `index.tsx` holds only what `Control` cannot draw from data.
5. Draft, sheet of 6 frames a second, every change frame by frame. Then a fresh critic with stills, sheets and the rules above. Expect three rounds.
6. Final, both checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: 12 stills at full size 25 s, a draft of a 28 s film 40 to 60 s, final with both copies 2 to 3 minutes; ten seconds take a third of it. A film 1 to 2 hours, most of it in changes of a few frames.

## Commands

```bash
cd A1/motion-one-control        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | head -1)   # your own Chrome or Chromium elsewhere

# every part of the kit on one sheet
(cd studio && SCALE=1 node stills.mjs src/v4/kits/one-control/gallery.ts OneControlGallery /tmp/g 70)
# new film
.venv/bin/python tools/new_reel.py --from one-control --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/control_check.ts src/v4/reel<NN>/film.ts         # words in the form, contrast, sizes, rests; writes reels/<id>/film.json
JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]         # reading time, digits, safe area, ending; --scene for ten seconds or less: no lower limit, but the last information must stand for a third of the length
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft     # out/v4/<NN>_draft.mp4, half size, no sound
setsid nohup tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> > /tmp/render.log 2>&1 &    # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4         # same sources: any frame that differs was drawn without something
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=230:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg       # 7 seconds a sheet, then -ss 7, 14, 21
# a sheet from a final needs scale=230:-1:in_color_matrix=bt709,format=rgb24, otherwise its colours are wrong in the sheet, not in the film
```

Put `film.frames` into `flow_render.sh`; `entry.ts` reads it by itself. Exit code 1 of a check means a line that starts with FAULT.

## How the kit thinks

- `film.forms` is a list of keys. A key names only what changes: `{ at, x, y, w, h, r, fill, lift, o, len, curve }`. x, y is the centre. `r: "full"` is a pill and stays one until a number is given; give the card its number. Moves may overlap, nothing jumps. `curve`: `move` (default), `settle`, `glide`, `soft`, `hand`, `cut`.
- `film.says`: `{ say, in, out, size }` and `wght color side dx dy edge row how go last loose own within lead track pairs`. `dx` counts from the centre, or inwards from an edge with `side: "l"` (positive) and `"r"` (negative). `edge: "t"` or `"b"` counts `dy` from the upper or lower edge, so words stand still while a card grows. A list for `in` gives every word its frame. `own: true`: you draw it with a part or with `Type` at `place(film, say, form)[0]`, the check measures it. `color`: `ink on live quiet` or a hex value.
- `hug(film, say, air)` is the width a form needs. `row: "Your real domain"` puts a text on the baseline that these other words have. `letterOf(place(film, say, form)[0], i)` finds a letter for the camera or a flying dot.
- The rest of a film: `rest_from` (frame of the last information), `grounds: [["butter", 0]]` (name and frame of every change of ground), `bed: [{ from, to, chord: ["D2", "A2", "E3"], db: -36, fade: 30 }]`, `sounds: [{ f, s: "tap", note: "D4", db: -22 }]` with `len` for `air draw drag stretch` and `to` for a second note. Every press needs a sound within 2 frames. A clear event -20, a detail -28, `air` -31; `pluck` and `glass` ring longer, give them 6 less than a `tap`; `flow_sound.py` prints how far all of it lies under the voice, 15 dB is right.
- `film.more` holds further forms by name, each a list of keys like `forms`: `more: { card: [{ at: 0, .. }] }`; `<Control name="card">` draws one with its own says (`within: "card"`) and presses (`within`). Order in the JSX is the order in depth.
- Inside `Control`, `under={(q) => ..}` is behind the words, `children` is a function of the form of this frame. Wrap content in `<Part f from to>` with the same frames as the words beside it. What stands there on the first frame needs `how: "cut"` in a say or `from={-9}` in a `Part`, or it is still blurred; in the last scene `to={film.frames + 9}`, or it fades. The check sees only `says`: give the words and labels of your own parts a say with `own: true`, or an overlap goes unseen.
- `film.lens`: `{ at, v: [x, y, zoom], len, curve }`; x, y is the world point in the middle of the frame. To hold a point at y 820 use `y + 140 / zoom`.

## Parts and their props

All take `f` unless marked. `style` is `styleOf(film, { size, wght })`. y is the optical middle, except in `Typed`, `Grow` and `Type`, where it is the baseline: `y + drop(text, style)`.

| Part | Props |
|---|---|
| `Scene` | `film`, `ground` (to change it by hand), `lens` |
| `Control` | `film name form d lift kind under children says`; `form` when you move it yourself (`{ ...form, x: form.x + refuse(f, at) }`) |
| `Body` (no f) | `form kind="raised, well, flat" fill press lift d o` |
| `Part` | `from to px`; content that sharpens in and is gone at `to` |
| `Grow` | `text ats from to x y style`; x is the left edge |
| `Carry` | `text from to t style`; from and to are `{ x, y, size }`, x the left edge. To take a word over from a `Wheel` with a `base`, add `drop(base, style) - drop(word, style)` to `from.y` |
| `Typed` | `base edits x y side style caretFrom caretTo paint`; edits `{ at, type }`, `{ at, erase }`, `{ at, to }` with `pace`; frames from `keysOf(edits)`; `caret={null}` with `{ at, to: 0 }, { at, type: "g" }` puts a letter in front of a word |
| `Wheel` | `items stops start row open style pick align base tall`; stops `{ at, to, len }`, `to` is an index; `row` the distance of two values; `open` 0 hides the neighbours at rest, not while it rolls; `tall` is a window with soft ends, needed when a label stands above; `align` as `side`, x is then that edge; `base` is the text of the line the wheel stands in, its baseline is used; ticks from `clicksOf(stops)`; the form clips it: draw it inside `Control` |
| `Choice` | `x y w h items stops start style column well` |
| `Toggle` | `x y w h flips start live`; `live="ink"` when on is the bad state; `toggleAt` gives its value for other things that turn with it |
| `Slider` (no f) | `x y w v h r fill press` |
| `Ring` (no f) | `x y r v w color track` |
| `Sign` | `x y size states draw turn w color`; states `{ at, sign, len }` |
| `Dots` | `x y mode="typing"` with `from`, or `mode="steps"` with `n` and `on` (a frame for each) |
| `Bloom` (no f) | `form x y v`, in `under`; when `v` is 1 give the form a key `{ at, fill: "live", curve: "cut" }` |
| `Gauge` (no f) | `form v`, in `under`; finish like `Bloom` |
| `Pair` (no f) | `a b k`; start b inside a. The neck breaks at a gap of half of `k` |
| `Twin` | `film name reach`; the control and one form of `film.more`, both with their says; draw it instead of `Control`; words of the form that goes back must leave before the join |
| `Shed` (no f) | `form beads reach to`; beads `{ x, y, r, t }`, with `w, h` a slab; children get the outline: `{(d) => <Control f film form d />}` |
| `Outline` (no f) | `form from to w out` |

Helpers: `move settle soft hand leave lin mix spring refuse roll` (all `(f, at, len)` except `hand` and `lin`, which take `(f, from, to)`), `hug`, `place`, `letterOf`, `stopOf(text, style, x, y, align)` for the full stop as a loose dot, `along(points, t)` for a dot that travels, `tint(a, b, t)`, `formIn(film, f, name)`.

## Checks and traps

- Run `control_check` first: "air" faults mean the words come before the form is wide enough or leave after it closes.
- **Two texts in one row** hang on different baselines, because words sit on their own optical middle. Use `row`, in a wheel `base`.
- **A caret between letters** that blinks must not take up room; `Typed` handles it. Type `-mail` at one point, not over the whole word.
- **A sign that waits for its word**: a full stop far to the right of "Sent to" looks like a mistake. Start the form 2 or 3 frames before the word, not 15.
- **A dark flash of emptiness** when a small state follows a wide one. Carry a dot, or let the next words come 3 frames after the start.
- **Live colour on the problem.** Tempting, and it ruins the turn.
- A mask or gradient in world units on an element that has its own transform is displaced; put the transform on a group inside.
- Very near, the upper and lower edge show as stripes: make the form higher during the dive (300 to 350 at zoom 7).
- A form below about 260 by 230 is neither circle nor pill. Make it round or clearly wider.
- Split forms share one fall of light and get their own when they are free. Hand over when the neck has just broken.
- The end card that could belong to any app. Let the two blocks be things the viewer already knows from the film.
- **A word gone for one frame.** A filter, mask or gradient that is new on the page can miss its first frame. Keep it mounted from the start and change its value (`Focus` does); compare draft and final with `dropouts.py`, `flashes.py` does not see it.
- Steps in the soft shadow on a strong plain ground: `GRAIN=3` before `flow_render.sh`.
- A render piece can hang; `flow_render.sh` stops it and tries once more. Do not start two renders on one machine.
- Numbers in the copy are refused by `flow_check`. If the subject needs a time or a price, write it as words.

## Other subjects

- **A clinic, "We call back."** A pill "Leave a message" is pressed and closes to a circle. The ring takes its time while small states pass: "Heard." "Read." "By a doctor." At the full ring it does not tick, it swells once: "Calling." Ground clay, body cream, live deep teal.
- **A library card, "Quiet, please."** A slider with the word "Loud". It is drawn down, and with it the size and weight of the word, the shadow and the sound of the film. At the end the knob lies flush and one label is left: "Read." Ground dusty rose, body near white, live bottle green.
- **A bank's promise, "Off means off."** One switch. Off, and the pill says "Card frozen." Something presses, the switch does not give, twice. Then it is turned on by its owner, one flip, and the ground stays as it was: only the word changes, "Yours." Ground slate, body bone, live saffron.
- Also: a museum's opening hours on a wheel, a train that is late and says so, a hearing aid, a smart lock, an apology with a field that is rewritten three times, a farewell to a feature.
