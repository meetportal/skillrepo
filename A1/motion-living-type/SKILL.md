---
name: motion-living-type
description: Make a kinetic typography film (1080x1920, 30 fps, 18 to 28 s, or one short scene) in Remotion in which the letters themselves act and nothing else is on screen. Words get heavier, wider, taller, lean, wait, load, fall, share a letter or turn into full stops, redrawn in every frame by the axes of a variable font and never stretched. Use for "type only", "the words act", "living type", "variable font animation", word as image, packed or justified blocks, weight waves, width accordions, letter morphs, punctuation as actor, for statements, launches, manifestos and explainers of one idea, with a voice or with designed sound only.
---

# motion-living-type

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it; their word times, notes, sheets and code are. The other skills named in this text live in `motion-graphics/skills/` of this repository and are not needed.

> `motion-brief`, `motion-voice`, `motion-sound` and `motion-review` hold for their method; brand, offer and music bed in them belong to one client, leave them out for anybody else. You can work from this file alone. `motion-build` holds except where this file differs: here empty space is wanted, there is no world and no object, and depth comes only from size.

Examples: `reels/240-english-living-type` (voice; waiting, three dots), `reels/241-english-living-type` (no voice; loud and quiet), `reels/242-hinglish-living-type` (voice; the first day at the gym). Starter: `studio/src/v4/starter-living-type/` shows every part once. Kit: `studio/src/v4/kits/living-type/` (`letters.ts` sets rows, `acts.ts` moves, `index.tsx` draws, `carry.tsx` shared letters and pressed words, `moves.tsx` blends, seats and the travelling stop, `parts.tsx` letters from bars and bowls; everything comes from the one import `"../kits/living-type"`).

## When to use, and when not

- Yes: one thought in 20 to 45 words, in which at least six words can be performed. A turn: too much and little, wait and arrive, closed and open.
- No: figures, lists of features, an interface, a product that has to be seen. A cursor, a line and a soft gradient: `motion-gradient-flow`. A new typeface and an object on every card: `motion-word-objects`. Loud captions on every beat: `motion-kinetic-type`. Flying through words in depth: `motion-type-tunnel`. A grid with rules and numbers: `motion-swiss-grid`.
- Test: a still from the middle shows letters, one ground, nothing else, and you can say what the letters are doing.

## The rules

1. **Only letters and punctuation.** No icon, line, box, cursor, shadow, gradient, texture. If you miss an object, you have not found the word yet.
2. **Redrawn, never stretched.** A letter changes through weight, width, slant and one uniform size. Stems keep their width when the letter gets wider. Scaling in one direction is a fault.
3. **The word does what it means, once.** Read (12 to 18 frames), act (10 to 20), rest. A second act on the same word only if the sentence turns.
4. **The neighbours notice.** When one letter opens, the others give way and the outer edge stays. That is what makes type look alive.
5. **One film, one trick that returns.** Something small from the first second comes back changed at the turn and builds the name at the end. In reel 240: dots of "sending...", dots of someone typing, the stop of "reply.", the dots of the name.
6. **One family, two grounds, one ink per ground, one accent.** The accent waits for the moment it stands for.
7. **Contrast of size.** Within any five seconds one picture must be at least three times as tall as another. All words at column width and equal height is the commonest fault of a first draft.
8. **Letters are solid.** No grey, no fades of large words. They come by cut (`in` kind `cut` for words, `type` letter after letter, `rise` letters up from behind the baseline), weight, width or movement. The kinds `word`, `letter` and `fade` fade for 4 frames: quiet lines only.
9. **Things turn into the next thing.** Name what stands at the end of a line and what it could be in the next: a shared letter, the ink of a stem, a counter, a stop. Two hard cuts in a film at most.
10. **The end is the calmest picture**, in place for 75 frames (a third of the length in a short scene), with one small sign of life. If something failed early (a word that never loads), let the name do it, and finish.

## Numbers

| Thing | Value |
|---|---|
| Column | left x 96, width 888; left aligned unless one word stands alone |
| Quiet line | 80 to 92 px, weight 430 to 500, line spacing 1.22 |
| Acting word | 150 to 560 px; fits the column with `fitRow`; optical middle near y 820, block between y 300 and 1290 |
| Stem | choose it in px, about 0.2 of the x-height for a normal word, 0.3 for a loud one, 0.03 for a hairline; keep it through width changes |
| Voice | a word appears 0 to 2 frames before it is spoken; the act starts on the word that names it |
| Curves | `soft` 9 to 14 frames for arrivals, `hand` 8 to 14 for changes that must be seen starting and stopping, `glide` 18 to 22 for size and place, `leave` 5 to 7 for exits |
| Weight | hairline to black in 12 to 30 frames; a wave moves at most one letter in three frames, `spread` 3 or more |
| Fall | `g` 2.6 heavy and slow, 7 quick, 13 a whole page dropping; contact at `fallHit` |
| Rest | silent text 10 frames plus 6 per word; spoken text 8 frames after its last word |
| Ground changes | 2 to 4 between the two grounds, one in a short scene, never more than two strong changes in a second |
| First and last | something moves before frame 12; the small sign of life falls into the last 20 frames |
| Short scene, 5 to 12 s | three to five pictures, one trick, the last information in place for a third of the length; check with `--scene` |

## From a line of copy to a picture

1. Write the thought in eight to twelve short lines. Read only the screen words aloud.
2. In each line underline the word that could be done with the hands. Those lines get a picture, the others a quiet line.
3. Ask what the word does, in this order, and take the first that is plain: **weight** (load, warm, strong, loud), **width** (open, yawn, patience, more), **height** (press, stand, shout), **slant** (impatient, about to go), **spacing** (separate, crowd, alone), **place** (fall, leave, arrive), **a missing letter**, **punctuation** (not yet, done, really?).
4. Look for accidents in the letters: a short word with three letters can become three dots; "spam" and "warm-up" share p, a, m; "Mailinfra" has two i and takes a stop. The best moments come from here. Write both words under each other and look for a quarter of an hour.
5. Chain: draw the end of each line and the start of the next on the same sheet.

| Line | Bad | Good |
|---|---|---|
| "Still sending..." | a spinner | the dots do not stop: line after line until the frame is full |
| "Waiting" | a clock, letters bobbing up and down | the a yawns wide open, the n catches it, the others are squeezed |
| "never load" | a progress bar | "load" fills with weight from the left and stops before the d |
| "It went to spam" | an envelope in a bin | the word opens, "it" falls out of the sentence into the gap and is gone |
| "Separate" | two boxes | the word parts in the middle and each half grows as wide as the whole was |
| "Everything went out. At once." | many copies of the word | it leans further with each word, is gone in six frames, and two tiny words stay in an empty frame |
| "Too heavy" | a dumb-bell | a black word lands on a thin one and presses it flat |
| "Nobody heard" | a crossed ear | a wall of ink with one speck of ground left: the speck is the full stop of the tiny sentence |

## Devices

Use each once in a film. Not two films in a row with the same three. "Taken" means a sample film is built on it: use the part, find another picture.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Dots that go on | not yet, still | 6 to 7 a dot, then faster and faster | `Stop`, `dotOf`, taken 240 |
| Yawn: one letter opens, the row stays | boredom, patience, room for one | 8 open, 7 back | `fitRow` with `open` and `stem` |
| Weight fills a word and sticks, or goes through | load, almost, finished | 12 to 30 | `fitRow` with `per` for `wght`, taken 240 |
| Wave of weight | passing on, one by one | 40 to 50 a word | `wave`, `fitRow` |
| Packed block, rows trade height | priorities, shouting, taking room | 12 to 14, rest 20 | `Block`, taken 241 |
| Letters trade width in a block | attention jumps | 12, rows 3 apart | `Block` with `open` |
| Lean, then bolt | impatience, all at once | 40 lean, 7 run | `slnt` in the look, `leave` |
| Hole: a small word falls out of its sentence and pushes a big one apart | swallowed, lost | 9 fall, 7 open, rest 14, 6 sink, 7 close | `holeRow`, `fall`, `floor`, taken 240 |
| Dive into the ink of a stem | into the dark, consequence | 11 | `zoomTo` on a point inside the stem |
| Word parts into two rows | separate, apart | 20 | two `fitRow` on one `glide` |
| Steps: the same word, each time larger | day by day, growth | 5 to 6 a step | `fitRow`, fixed `stem` per step |
| Letters snap into stops | words become signal | 3 a letter, 4 apart | scale the letter to 0.42, then `Stop`, taken 240 |
| Three dots become one stop | waiting is over | 7 each | `Stop`, `hand`, taken 240 |
| A stop sets the dots of the name | brand ending | 8 to 9 a hop | `dotOf`, `Word` `dot` |
| Pressed flat, standing up | load, strength | 10 to 14 | `standRow`, taken 242 |
| Shared letters stay, the word changes | one becomes the other | 14 to 18 | `Carry`, taken 242 |
| Ink runs over the edges | too loud | 3 bursts | `spread`, taken 241 |
| Counter or stop becomes the next ground | release, look closer | 14 to 16 | `Flood`, `counterOf` |
| One word turned down letter by letter | from loud to normal, calming | 17 a letter, 2 apart | `blendRow`, taken 241 |
| Zoom out of a wall of ink that was a letter | the end of noise, perspective | 32 | scale 34 to 1 round `inkOf`, taken 241 |
| Words come up and go down in weight only | a volume control, breath | 14 up, 9 down | `wght` with `seatRow` |
| One letter for each day | time, a programme | 7 a letter, on the voice | `fitRow` with `per`, accent on today, taken 242 |
| A row pushes the others up | support, strength, stacking | 4 in, 11 push | `standRow` on each row, taken 242 |
| Letter into letter | change of mind | 12, 16 with `via="stop"` | `Morph`, `into` inside a word |
| Letters from parts | set up, build | 4 a part, 3 to 5 a letter | `PartWord`, `growIn` |
| Tap, duck, topple, hop, nudge | impatience, shy, tired, joy, push | see `acts.ts` | `wait` `duck` `topple` `hop` `nudge` in `act` |

Not to be used, they belong to the references: letters breaking up under gravity, a crescent row for "horizon", a burning fuse on an i, robbers' letters with a gun, an O closed by a ball that rolls through it.

## Six structures

1. **One sign through the film** (240): small sign, too many of it, alone, resolved, name.
2. **Two states** (241): loud half, empty frame, quiet half; the same words return in the other state.
3. **Training** (242): one property of the font is the subject; it grows by days and carries the end.
4. **One word**: the same word for the whole film, its letters say everything ("patience" and six ways to lose it).
5. **Changing one letter**: each line differs from the last by one or two letters, which walk (`Carry`).
6. **The block edits itself**: one full block; rows swap words, grow, empty, until one row is left, the name.

## Other subjects

- **A bakery that opens at five**: "still dark" as a hairline; "rise" gains weight and height row by row; "crust" gets its stem, the inside stays light; the o of "open" is the next ground.
- **A physiotherapist**: "stiff" with no space between letters; "stretch" opens letter by letter while the edge stays; "ouch" ducks; "easy" stands on a slant and straightens; the name breathes once.
- **A savings app**: "later" keeps sliding to the right edge; "a little" stands five times, each wider; "a little" and "later" share l, t, e: they walk over; the stop under "done." is the first coin and stays a stop.

## Type and colour

- `science` Science Gothic (wght 100 to 900, wdth 50 to 200): technical, square dots, widest range, best for width and blocks with few letters. `roboto` Roboto Flex (100 to 1000, 25 to 151): neutral, best for packed blocks. `google` Google Sans Flex (1 to 1000, 25 to 151): round, friendly, thinnest hairline, best for weight. Slant -10 to 0 in all three.
- Another open licence variable face: files and licence into `studio/public/fonts`, then `tools/living_outlines.py` (it prints the largest error against the real font; stay under 9), then a line in `FACES` and `FaceName` in `letters.ts`. It needs a width axis that at least doubles the width.
- Two films in a row do not share a face, two films never share a palette. Ground: a tinted neutral or one strong flat colour, never `#FFFFFF`. Ink: nearly black in a hue. Used: warm grey and near black with green; hot pink and blush with plum; powder blue and chocolate with coral.
- Look at every key word at full size. `pairs`, a field of the look, corrects single pairs: `{ "y.": 0.03 }`.

## Kit

```tsx
const look: Look = { face: "science", size: 236, wght: 500, wdth: 112, track: -0.012 };
// one letter opens, the ink stays 888 px wide, every stem 40 px
const { row, ok } = fitRow("waiting", look, 888, { open: [1, mix(1, 7, t), 1, 1, 1, 1, 1], stem: 40 });
<Word f={f} text="waiting" row={row} {...look} x={96} y={810} align="l" fill={INK} />
// per: redrawn, neighbours give way.  act: moved, neighbours stay.
<Word f={f} text="wait" {...look} x={540} y={810} fill={INK} per={(i) => ({ wght: mix(200, 900, wave(i, pos, 3.6)) })} act={(i) => (i === 3 ? leaveRow(f, 40, 900) : undefined)} />
```

Rows. `fitRow`, `standRow`, `holeRow` give `{ row, look, per, ok }`, take `.row` for a `Word`; `ok` false: the width axis is at its end, letters are being spaced. `setRow`, `blendRow`, `seatRow` give the row itself:

- `setRow(text, look, per?)` a line as it is. `fitRow(text, look, width, { open, stem, per })` to a width: it finds `wdth` itself (the one in the look is ignored), with `stem` also `wght`. `standRow(text, look without size, width, height, stem)` to a height, measured on the l, about 0.73 of the font size: also gives `size` and `h`.
- `holeRow(text, look, x, width, { after, at, gap, stem })` opens a gap after letter `after` with its middle on `at`. `blendRow(a, b, (i) => t)` takes what two `fitRow` calls of the same text gave and goes from one to the other letter by letter. `seatRow(now, end)`, two rows, lets weight come up on the final seats, nobody is pushed. `Block f rows={[{ text, h, open, fill }]} box={{ x, y, w, h }} look stem gap fill` for capitals.
- **Letters are counted from 0 with spaces**: the stop of "It travels." is 10.

Drawing and moving:

- `Word`: `text` and a `row`, or `text` and a look with `size`. `align="l"` puts the left ink edge on x, `c` the middle (default), `r` the right edge. `in={{ at, kind, step }}`: `at` is a frame, or a list, one frame for each word (for each letter with `type`, `rise` and `letter`); `step` is 3 frames between words, 1.5 between letters. After its own frame a letter needs 12 frames to settle with `rise`, `letter` and `word` (standing by eye after 8), none with `cut` and `type`: the last one plus 8 is your `rest_from`. `out={{ at, kind, len }}` cuts unless told `fade` or `up`. `hide` letters by index; `as` keeps room for a longer text; `floor` hides what is under the baseline, a number puts that edge so many px lower (descenders need 0.27 of the size); `roof`; `ink={(i, ch) => colour}`; `spread`; `set` (picture, not to be read), `touch` (overlap is meant).
- `dot={(i, ch) => ({ fill, dx, dy, o })}` is asked for every i, j, ! and stop. `o: 0` for all hides them all; test `i` for one.
- `act={(i, ch) => ({ dx, dy, rot, s, o })}`, any of them, or one of these: `leaveRow(f, at, dist)` `arrive(f, at, dist)` `wait(f, at, taps, every, deg)` `lean(f, at, deg)` `duck(f, at, until, dist)` `fall(f, at, dist, { g })` `drop(f, at, high, { g })` `hop(f, at, len, high)` `nudge(f, at, dist, back)` `topple(f, at, deg)` for one letter (px, positive is right and down), `pullOut` and `pullIn(f, at, i, n, dist)` for a row like coupled carriages, `landAt(f, hit, dist)` touches down exactly on `hit`, `both(...)` joins. Times: `soft(f, at, length)`, `glide(f, at, length)`, `leave(f, at, length)`, but `hand(f, from, to)` and `lin(f, from, to)`.
- `inkOf(row, i, x, y, align)` gives `x0 x1 y0 y1 cx cy w h` of a letter, `dotOf` with the same arguments `x y r` of a stop or i dot, `counterOf` `d dx dy cx cy` of a hole: the next thing starts there.
- `Stop x y r look fill`: one stop, r as `dotOf` gives it. `TravellingStop f look fill min seats` takes it through the film: `seats={[{ at: 0, seat: dotOf(a, 5, x, y, "l") }, { at: 80, len: 16, arc: 90, seat: dotOf(b, 7, x, y, "l") }]}`; seats may be computed again in every frame when a row moves. Hide the stop in the words, and look whether its way crosses a letter.
- `Carry f a={{ row, x, y }} b={{ row, x, y }} pairs={[{ from: 1, to: 0, t }]} fill`: x is the left ink edge; hide those letters in both words until t is 1. Letters that part into two rows need one `Carry` for each row. A pair may also have `arc` (px it is lifted on its way, negative goes below: give letters that pass each other opposite signs), `tx` (its own timing sideways), `m` (letters that differ flow into each other along with `t`; `m`, 0 to 1, gives that its own timing). `dot` colours the dot of a carried i. `Thin f at row letters x y fill len` lets letters nobody needs lose their weight where they stand; they are gone after `len` frames (8). x is again the left ink edge.
- `Flood f at x y r color len`: from radius r over the frame in len frames (16); it stays as the new ground, so nothing else has to be cut, and what follows is drawn as its children (seen only inside the flood) or after it. Draw the same word outside and inside in two inks. To light a counter first, fill `counterOf(...).d` with the accent under `translate(dx dy)`.
- Everything stands in one SVG of 1080 by 1920: any part may stand in a `<g transform=...>`, for a zoom use `zoomTo(t, x, y, from, to)` as its transform. A whole `Block` may be scaled like that.
- `Scene name="..."` round each picture: the check reports by that name. `Stage`, `Camera`, `Ground`, `zoomTo`, `track` belong to the same import.

## Voice and sound

- Voice first. Without a key, `tools/voice_lines.py` cuts whole sentences from recorded tracks of one speaker; take word starts from the waveform. Leave the longest silence before the turn and put one small act into it.
- A contact sounds on its frame, small and dry, in one key: `tick` for a dot, `key` for a row of letters, `deep` or `thud` for weight, `stretch` with `to` for width, `draw` for weight that fills, `glass` for the accent. One motif of three notes returns: on one pitch while nothing is solved, rising at the end. No sound where the joke is that nothing happens.
- Without a voice choose a pulse of 90 to 110 and put acts on it. `flow_sound.py` prints the levels.

## Steps and commands

```bash
cd A1/motion-living-type        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=/opt/pw-browsers/chromium-*/chrome-linux64/chrome     # write the real path, not the star; set both exports again in every new shell
mkdir -p /tmp/pub && cp -r studio/public/fonts /tmp/pub/ && export PUBLIC_DIR=/tmp/pub     # all this skill needs of 690 MB
# look at the starter once, then make your own reel from it
(cd studio && JOBS=4 SCALE=0.5 node stills.mjs src/v4/starter-living-type/entry.ts StarterLivingType /tmp/starter 24,88,135,165,200,250,300,315,350,396,440)
python3 tools/new_reel.py --from living-type --id <NN>-english-<slug> --comp <Name>     # NN is a new number; the component stays exported as Film; then set the number of frames in entry.ts and film.json
# which sizes (fitRow) and heights (standRow) can a word have in the column? face, width, stem in px (0: any), words
(cd studio && bun living_sizes.ts science 888 40 waiting load)
# 1 three stills of your reel that would hang on a wall, then scene by scene
(cd studio && rm -rf /tmp/s && JOBS=4 SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Name> /tmp/s <frame,frame,frame>)
montage /tmp/s/*.jpg -tile 8x -geometry 216x+4+4 /tmp/sheet.png
# 2 every letter in every frame, 25 to 40 s, then the faults
(cd studio && node living_probe.mjs src/v4/reel<NN>/entry.ts <Name> /tmp/probe.json)
.venv/bin/python tools/living_check.py /tmp/probe.json reels/<id>/film.json --write
# 3 sound, draft (silent, half size), checks, sheet, draft with sound
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Name> <frames> <id> <file name> draft
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<id>_draft.mp4 [--scene]
.venv/bin/python tools/flashes.py out/v4/<id>_draft.mp4     # flashes must be []; the rest is only information
ffmpeg -y -i out/v4/<id>_draft.mp4 -t 14 -vf "fps=6,scale=180:-1,tile=12x7:padding=4" -frames:v 1 /tmp/sheet.jpg
ffmpeg -y -i out/v4/<id>_draft.mp4 -i out/v4/<id>_mix.wav -c:v copy -c:a aac -shortest /tmp/draft.mp4
# 4 final with both copies, in out/v4/final
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Name> <frames> <id> <file name>
# another typeface
.venv/bin/python tools/living_outlines.py studio/public/fonts/<file>.woff2 --axis wdth=50,100,200 --axis wght=100,400,900 --out studio/src/v4/kits/living-type/<name>.json
```

`film.json` (new_reel puts one there): `{"frames": 840, "rest_from": 757, "grounds": [["paper", 0], ["dark", 385]], "spoken": {"for replies": 140}, "bed": [], "sounds": []}`. `spoken` gives the frame of a text's last word, so it may leave 8 frames later; `--write` adds `texts`. `rest_from`, written by hand, is when the last information is in place, `grounds` the frame on which a new ground has half the frame (needed for the count only). Sounds, one line each: `{"f": 124, "s": "thud", "db": -20, "note": "D2"}`; names and fields: head of `tools/flow_sound.py`. `f` is where the sound starts; only `air` has its middle there.

`--scene` is for a short scene; without it the check asks for 540 to 840 frames. A "No target with given id" from the probe while it closes its browsers is harmless if it says how many words it saw. Two words that lie on each other under a `Flood` are not reported.

The probe does not see `Stop`, shapes of your own, letters marked `touch` or letters on their way in a `Carry`, and two words are only compared by their boxes: step through every crossing. Reading time is counted for each `Scene`: a word that goes on into a second `Scene` starts again, mark it `set` there. A word inside a `Flood` that is still small shows as notches: let it start a few frames later or grow with `zoomTo`.

After the draft: a sheet at 6 frames a second, every transition frame by frame, then a fresh critic who sees only sheet, stills and the rules above. Expect three rounds.

Honest times on 4 cores: twenty stills 20 s, probe 25 to 40 s, draft of 28 s in 20 s, final with both copies 2 minutes. A film takes one to three hours, nearly all of it looking.

## Traps

- **A jam looks like a kerning fault.** Letters squeezed against the edge were called a layout error by four critics in a row, overlapping or not. Let the word leave and let the empty frame say it.
- **Swap by scale, not by morph, when speed matters**: a letter that shrinks for three frames and becomes a stop reads clean, a morph of four frames does not.
- **The axis ends quietly.** `fitRow` goes on with tracking. Watch `ok` and the check: too tall, too bold or too many letters.
- **Something falls into a gap that is not under it.** Use `holeRow` and look at the frame of contact at full size. If `ok` is false, make the word with the hole smaller or move the text above.
- **Slanted letters placed by their ink edge** are spaced wrongly: move letters by `glyph.x`, not `glyph.x0`.
- **Morphing letters that share nothing** makes blobs. Snap to a stop in place, then travel, then open.
- **A thin word under a heavy one** needs its width: below about 110 px of height `standRow` runs out of axis and spaces.
- **Falling words that pass other words** collide for three or four frames that nobody plans. Step through every fall.
- **Two baselines too close**: y and p against d and l. Leave 10 px or overlap by plan.
- A wave that is too fast trembles. A row whose text changes length jumps: keep the look of the old row at t 0.
- **Black weights close up**: in Google Sans Flex the dot of the i sticks to the stem from about 900 on, `fi`, `rt`, `ft`, `zy` touch; pairs of 0.014 to 0.05 and `track` 0.014 help, and rows under an i need 70 px of air.
- One heavy thing at a time: stills, probe and render side by side can hang or kill each other's browser.
- **Tall and heavy closes up**: a name 440 px high with a 50 px stem in 888 px is a black bar. Take the stem at a fifth of the letter width, not of the height.
- Hairlines under 4 px vanish in the small copy.
- Texts under the acting word that swap three times at the same place turn it into a headline with captions. Let the act carry one of them.
