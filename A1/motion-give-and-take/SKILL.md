---
name: motion-give-and-take
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s, or a scene of ten) in Remotion in which a few flat circles stand in one row and share one fixed width, usually the whole frame. When one swells, the others must shrink; one gets everything, or everybody gets enough; one steps out of the line and the rest close up; one wants in and squeezes the others; an empty place pushes like the rest. Circles touch exactly in every frame, a word grows with its circle. Use for trading circles, sharing, fair share, budget, time, attention, room, balance, greed, crowding out, making room, taking turns, too much in one basket, "one gets all", with a voice or with sound only.
---

# motion-give-and-take

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/328-english-give-and-take` ("All in." takes the frame, an empty circle takes it from it, five circles spell ALL IN). Starter: `studio/src/v4/starter-give-and-take/` (one hour, five people, 19 s). Kit: `studio/src/v4/kits/give-and-take/`; twelve small films on one sheet, each can be copied: `gallery-film.tsx`.

## When to use, and when not

- Yes: something there is only so much of (an hour, a street, a budget, a bed, a reputation) and several who want it; somebody who takes too much; somebody who makes room; turns; many small against one big.
- No: numbers that must be read off (`motion-plain-chart`), many equal things that move as a crowd (`motion-dot-field`), one dot on a way (`motion-dot-and-line`), one form that becomes things (`motion-shape-posters`), two sides of an argument (`motion-two-halves`).
- Test: say the story as "A gets more, **so** B gets less". If the second half is not true or not interesting, take another skill.

## The look, as rules

1. **The sum is fixed, and it is seen.** The line is the width of the frame (`length: 1080`, `x: 540`) or its height (`angle: 90`, `length: 1920`, `y: 960`). Then nobody asks what the whole is: the edges are the walls. A shorter line needs something of exactly its width near it, such as a word set with `fit`.
2. **Circles touch in one point.** No gap, no overlap, no outline, no shadow. The kit does it; never move a circle by hand.
3. **One colour, one meaning, for the whole film.** Two or three flat tones on one ground. The ground is a tone with a name (stone, sand, aqua, clay pink). If all circles belong to one owner they have one colour.
4. **The word is in the one that has room.** One or two words a circle, large. A word of eight letters needs a circle 340 px wide to stand at 80 px.
5. Three to seven circles. Two are a balance, eight are beads.
6. Nothing else: no percent, no legend, no ticks, no faces.

| Thing | Value |
|---|---|
| Greatest circle | 0.84 to 1 of the line. Leave 2 to 3 % each to one or two others: crumbs at the edge show who paid |
| Word in it | fills 0.8 of the circle by itself: 340 px for "All in.", 190 for two lines of seven letters |
| Words in small circles | 44 px at least to be read: circle 190 px for five letters, 360 for eight |
| Free lines | 90 to 250 px; under 70 only for the small line of the end |
| Reading zone | x 70 to 1010, y 270 to 1300. The outer circle of an even row of three has its middle at x 900: a long word there leaves the zone. Give that circle more, or its word less `fill`. Even row of four: outer middles at x 135 and 945, a word there is 130 px wide at most (`size: 80` for three letters); five: 76 px, so leave the outer two empty and speak in the middle three |
| Upright row | over the whole height the even middles of five stand at y 192, 576, 960, 1344, 1728: what must be read goes into the second and third, the others repeat it with `set: true`. Text beside it: row at x 232, text from x 490, no circle over 0.26 of 1920 |
| Row, place | y 690 to 1060; not the same height in every picture. The full circle at y 785 goes from 245 to 1325 and fills the page alone |
| Contrast | word on circle 4 to 1, circle against ground 1.5 to 1 is enough for a pale one |

## Motion

- A trade: 18 to 24 frames, `glide`. Greed: `greedy` 24 to 30, nearly nothing, then all at once. Something heavy that steps out: 26. Collapse: 9 with `leave`.
- **Cause first.** The one who takes moves; the others only give way. Do not add own movements to those who pay.
- Rest after a trade: 10 frames plus 6 a word, and the word stands when it is spoken: start the trade 4 to 6 frames before the word.
- Turns in time with speech: a key a word, `len` 11 to 12, the next begins before the last is done (share 3 against 1 for five circles). Then `even`, so that the whole line can be read.
- A rest over 50 frames needs a small act: one of the small ones tries (`try`) and goes back.
- First frame: shares already uneven, settling (`at: 0` with a start `share` far from the goal). Last second: one more turn runs through the row, 9 frames from circle to circle.
- Speed: over 210 px a frame the check speaks up. Fine for one hit in a film.
- **Ten seconds** hold one rule broken and mended: even, one takes it all, one act, even again; the last information stands for a third of it: `rest_from` 200 or earlier of 300 frames. Begin at the full trade by frame 50; the greedy one stays at full size 25 frames before anybody tries.

## From a line of copy to a picture

1. What is the whole? Say it once, early, in words that lie over or beside the row ("Your company domain", "One hour.").
2. Who are the circles? Write the word in each. If two have no name, they are one.
3. For each line ask, and stop at the first that works: **(a)** who gets more now, and who pays? **(b)** does somebody leave, or want in? **(c)** does the place itself change hands (empty circle)? **(d)** do they take turns? **(e)** only the word, in the one that is largest.
4. Break the rule once, at the turn: somebody has everything and it is nobody; the biggest goes away of its own will; everybody gives for a newcomer.
5. Let the greedy word come back at the end, shared out.

| Line | Bad | Good |
|---|---|---|
| "You lose." | circles turn grey | an empty circle takes the whole width; the rest is a dot at the edge |
| "Even the invoices." | the word in a circle that fades | the last dot is the full stop of the sentence, then it goes |
| "We make time for you." | a clock in a circle | four circles give a tenth each, and there is a fifth |
| "Too big for us." | a big circle beside small ones | it comes in from above (`off`), the small ones are pushed flat against the walls |
| "A few a day." | a counter | five circles, one word each, each swells when its word is spoken |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| All in | greed | 24 to 30 | `give: { a: 0.95 }, curve: "greedy"` |
| The empty place | nobody has it, something took it | 16 to 18 | a circle with `tone: "ground"` and `give`; a word may stand in it |
| Steps out | not in this game; room for others | 26 | `off: { a: -490 }` with a part of at most 0.5 |
| Wants in | too big, squeezed | 24 to 36 | start `off: -700` and a `share` clearly above the others, so that it is the big one at once, its word already in it; key `off: { a: 0 }`, then `give` |
| Dot is the full stop | less is left than you think | 14, then 9 | a part of 0.06 at the end of a right-set line, its base line half a dot under the row |
| One letter a circle | shared out | 4 a letter | `letters: [{ row, say: "ALLIN", circles }]`, a small empty circle is the space |
| Turns | everybody in time | 11 a turn | one `shares` key a word |
| Wave | it goes through all | 18, step 5 | `wave: 5` in a key with sizes, `off` or `tone` |
| More letters want in | the line shares its width too | 18 | a text with `add: { say: ".co", at, len }` |
| Dealt | one for each | 12, one every 7 or 8 | a large empty circle at the end of the row pays: `give: { a: 2 / 11 }, from: ["void"]`, then b, c |
| Tries to come back | no | 42 | a row of one circle at the foot with `curve: "try", y: 1850` |
| An attempt | not you | 36 to 46 | `curve: "try"`, `give: { b: 0.3 }, from: ["a"]` |
| Will not give | firm | 24 | `try` with `give` for the others only 0.02 to 0.04 more: it hardly moves |
| Trade between two | a deal | 20 | `give: { a: 0.4 }, from: ["b"]` |
| Squeezed to a point and back | nearly gone | 20 and 24 | `give: { a: 0 }`, later `give: { a: 0.3 }` |
| A newcomer | make room | 18 | a circle with `share: 0`, then `shares` or `give` |
| Row stands up | now it is serious; over the whole height | 30 | `angle: 90, length: 1920, y: 960` |
| Row round a table | we sit together | 36 | `bend: 1`, at least five circles of nearly one size |
| A row in a row | what one share is made of | 22 | a second row with `in: "row.a"` |
| Into it | look closer | 30 | `view: [{ at, to: "row.a" }]` |
| Ground | it is everywhere now | 16 to 20 | `flood: [{ at, of: "row.a" }]` |
| Ground is a circle | it was only one of many | 20 to 26 | `flood: [{ at, of: "row.a", back: true, tone: "#…" }]` |
| By surface | honest sizes | | `by: "area"`: twice the share is twice the surface |
| Changes sides | now one of us | 14 | `tone: { a: "white" }` in a key |

Taken by the example films, do not repeat as a signature: "All in." with the empty circle, the dot as full stop, one word a circle in turns, ALL IN in letters (328). Taken palettes: stone, cobalt, mustard (328); sand, plum, clay (starter). From the references, never rebuild: a level row of four pale circles on light grey that hand the largest place round without a stop, with small tick marks above them.

## Six structures

1. **All, nothing, enough.** One takes it, loses it, then a fair share (328).
2. **The newcomer.** An even row; somebody asks for room; everybody gives a little; it is a better row.
3. **Too big.** Forced in, all suffer; out again; smaller ones fit.
4. **Turns.** Nobody is ever small for long. The film goes round once, the last turn is the name.
5. **What is it made of.** One share is opened (`view`, row in a row), and again the same quarrel inside.
6. **The quiet one.** It is squeezed by every trade and never complains; at the end it is the ground.

## Colour, type, sound

- Ground light and grey in its hue, circles strong. Ink is the darkest version of one of the tones, not black. A white circle on a light ground is a guest: keep it for the one who matters.
- One face, round and heavy, set tight (`track: -0.025`): in the kit `urbanist` (328), `gantari` (starter), `radio`. Others: `tools/type_outlines.py <font.woff2> --wght 400 900 --out <folder of the film>/face.json`, then `addFace("name", json)` before the film. Avoid narrow faces: they leave the circle empty.
- Two sizes in a picture: the word in the large circle and one line. Lines of the end flush to one width: `fit("mailinfra.co", 940, 400, face)`.
- Sound: every trade has a contact when it lands. `of: "row.a"` takes the note from the size of the circle (large is low, the whole width a low D), from the notes in `scale`. `sing: [{ of, at, len }]` is a soft tone that slides with the size: one or two in a film, for the greedy one. Steps out: `slide`, then `press`. Gone: `pop`. Empty: `air`. Names: tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat press slide peel pin. Bed -36 to -38; a hole in it where nobody has anything.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out and let the trades fall on a pulse of 15 or 20 frames.

## Steps

1. One sentence: what is the whole, who takes, who pays, what changes at the end. Voice cut, word starts into `T` in `film.ts`.
2. `new_reel.py`; only rows and keys first, no words. Look at twelve stills without text: is the story there? Then words.
3. `row_check`, three stills at full size, `flow_check`. Then sounds.
4. Draft, sheet of 5 frames a second, every trade frame by frame; a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 2 s, 12 stills 10 s, draft of 28 s film 35 s, final with both copies 3 minutes. A film one to two hours, most of it deciding who the circles are.

## Commands

```bash
cd A1/motion-give-and-take        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools uharfbuzz brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/give-and-take/gallery.ts GiveAndTakeGallery /tmp/g 24,50)      # every part at work
# new film: a copy of the starter (`--from give-and-take`) or ten empty seconds with one trade (`--from bare`); <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from give-and-take --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/row_check.ts src/v4/reel<NN>/film.ts            # first of two checks, flow_check is the other: names, values, sum, contact, who has what at each rest, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size; with the mix, if there is one, also <NN>_draft-sound.mp4
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; needs the mix
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # after the final, both from the same film.ts
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=170:-1,tile=12x14" -frames:v 1 /tmp/sheet.jpg
```
Exit code 1 of a check means a line that starts with FAULT. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { ground: "#E9DCC6", ink: "#3A1D2E", tones: { plum: "#5B2447", clay: "#D9693F" }, on: { plum: "#FFF9EE", clay: "#3A1D2E" }, font: "gantari", wght: 800 },   // on: ink of words in a circle of that tone
  rows: [{
    id: "row", x: 540, y: 820, length: 1080,
    circles: [{ id: "a", tone: "clay" }, { id: "b", tone: "plum", share: 3 }, { id: "c", tone: "clay" }],
    keys: [{ at: 0, len: 24, even: true }, { at: 60, len: 26, curve: "greedy", give: { b: 0.9 } }],
  }],
  words: [{ in: "row.b", say: "Mine.", at: 70, out: 120 }],
  texts: [{ say: "One hour.", x: 90, y: 430, size: 190, at: -6, out: 50 }],
  rest_from: 400,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F#3"], db: -38, fade: 24 }], sounds: [{ f: 80, s: "pluck", of: "row.b", db: -22 }],
};
```
Frames and px everywhere; parts of the line from 0 to 1. Keys may overlap; a later one takes over from where things are.

- **Row**: `id`, `circles`, `keys`, `x y` its middle (540, 820), `length` (1080), `angle` 0 level or 90 upright, first circle left or on top, `bend` 0 to 1 (minus: other way), `by: "area"`, `in: "row.a"` (then `length` is a part of that diameter), `show: [first, after the last]`, `line: { tone, width }` a drawn line through all centres.
- **Circle**: `id`, `tone` (a name from `look.tones`, `"ground"`, a colour), `share` any number, default 1, `off`.
- **Key**: `at`, `len` (22), `curve` (`glide`), `wave` frames from circle to circle, and what changes:
  - `give: { a: 0.8 }` part of the whole line; the others share the rest as they did before. With `from: ["b"]` only b pays or receives.
  - `even: true` all the same; `even: ["a", "b"]` these divide evenly what they have together. `shares: { a: 3, b: 1 }` these divide anew, any numbers; who is not named keeps what it has.
  - `off: { a: -490 }` px out of the line: level row minus is up, upright row minus is right. It keeps its size; the others close up in contact and fill the line. Free of the others when it is further than its own and their radius. `off: { a: 0 }` brings it in. It turns with the row: what stood above a level row swings out to the right when the row stands up (`-1300` and more: out of the frame).
  - `tone: { a: "clay" }`, and for the row `x y length angle bend`.
- **Word** (`words`): `in`, `say` (`\n` breaks), `at`, `out`, `how` and `outHow` `"rise" "drop" "swell" "cut"`, `len outLen`, `fill` 0.8, `size` the largest px (it also stops a word from growing on with its circle), `min` 130 px of diameter under which there is no word, `as: "emails"` the size that word would have, so that several stand equally large, `cap: 0.46` height of a capital as a part of the circle, `tone`, `set: true` not checked. Two words in one circle: let the first go 2 to 4 frames before the next comes.
- **Letters**: `row`, `say`, `circles`, `step` (2) and all of a word. **Text**: `say x y size` (base line of the first line), `align` "l" "c" "r", `lead`, `at` or `beats: [frame of each word]`, `out`, `how`, `with: "row.a"` measured from that circle, `behind: true` under the circles, `tone`, `last`, `set`, `add` more letters that come into the same width. Where circles lie under a text it changes its ink at their edge.
- **flood**: `{ at, len, of, back, tone }`. What began before it is covered; start new rows with `show` at its `at` or later. A word in that circle stays until its own `out`.
- **sounds**: `{ f, s, db, note: "D4" or of: "row.a", len, to, pan }`, `to` the note a `draw` or `stretch` slides to; **bed**: `{ from, to, chord, db, bright, fade, fall }`, `fall` the frames it takes to end; **scale**: the notes `of` may take, default D E F# A B.
- **view**: `{ at, len, x, y, zoom }` or `{ at, to: "row.a", fill: 1 }`.
- **Curves**: `glide soft hand greedy snap even leave try cut`.

Others: `<Row film={film} f={f} />` draws all; `spotOf(film, "row.a", f)` gives `x y r part`, `fit(text, width, max, style)` a size, `widthOf(text, style)`, `noteOf(film, px)`.

## Checks and traps

- "stands still" in the check is the film as a list of who has what. Read it aloud: is it a story?
- **"the sum does not hold"**: a circle out of the line is larger than the line; give it less.
- **Overlap in a bent row**: with `bend` nobody may be much larger than its neighbours. Level it first.
- **A word that vanishes**: its circle went under `min`. Smaller `min`, or a larger share.
- **Letters and words of different size in equal circles**: `as`, or `cap`.
- **It looks like a chart**: too many sizes at rest. Equal, or one against all, never five different ones.
- **It looks like a toy**: no `snap` on everything; trades land soft.
- **The one that stepped out stands in the way** when a small one swells: move the row down first, and `off` by as much more.
- **Empty lower third**: an upright row, a circle at the foot (a row of one circle, `length: 1300`, `y: 1985`), a full circle. Never text.
- **Nobody sees the empty circle**: it must push somebody who was large a moment ago, and a word must stand in it at once.
- **A last wave that means nothing**: when the greedy one has gone, somebody must still pay. Let one small one get a turn, or let the big one try again.
- **An edge through a line at rest** (NOTE of the check): let the text go before the circle comes.
- Digits in a text are a FAULT: write words.

## Other subjects

- **A street, "Room for feet."** Warm grey ground, asphalt blue, chalk. One circle "Cars" has 0.9; "Bikes", "Trees", "Feet" are dots at the kerb. It gives a fifth, then a fifth; the row stands up as the street seen from above, all even. "Feet" is the last to speak.
- **A bed, "Goodnight."** Pale blue, navy, cream. Two halves; a small third comes in from above (`off`) and has 0.7 at once; the two are crumbs at the edges. "He is four." An attempt; back.
- **An orchestra, "Listen."** Clay pink, oxblood, ivory. Seven in a ring, a wave goes round; the smallest, the triangle, gets the whole line for one `tick`, and everybody gives it gladly.
