---
name: motion-hidden-edge
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which pure heavy type lives behind an edge nobody sees. Words rise over it, look out with only their tops, duck, are pushed up from below, nearly get over and fall back, drop in from above and are swallowed, slide off when it tilts; letters come over one by one, a letter rolls along it. Use for masked type, words rising from an invisible line, peeking words, text reveal with a story, kinetic typography without pictures, hide and seek with words, "waiting below", "coming up", "gone under", a crowd of words, with a voice or with sound alone.
---

# motion-hidden-edge

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice).

Examples: `reels/316-english-hidden-edge` (the other mail of a firm fills the picture, ducks at "Quiet, please." and watches from two rows; one email falls into "spam", the film runs back, the second time an o rolls and completes "inbox"), `reels/317-hinglish-hidden-edge` (see its storyboard). Starter: `studio/src/v4/starter-hidden-edge/` (a breakfast place where the edge is the blanket, 18 s, every part once). Kit: `studio/src/v4/kits/hidden-edge/`.

## When to use, and when not

- Yes: somebody waits, hides, watches, dares, fails, gets over; something is under something; a thing said in a whisper; a list of things that want attention; one thing lifts another.
- No: words that change in place (`motion-one-slot`, `motion-live-edit`), words with weight on a beam (`motion-word-weight`), wide bands that act (`motion-stripes`), copies that trail (`motion-echo-type`), a visible frame (`motion-live-frame`).
- Test: say where the edge is and who is behind it. "The blanket, and the morning." "The wall, and the neighbours." If you cannot, it is only a mask, and a mask is not an idea.

## The look, as rules

1. **The edge is never drawn.** No line, no change of colour at it, no shadow. It is known only because words end there.
2. **The edge is a place.** It has one meaning in the film and keeps its height while that meaning is on. Whoever goes behind it is still there.
3. **Nothing fades, nothing blurs, nothing scales in.** To be seen is to come over the edge.
4. **A half word is a promise.** Under a second, then it comes, or it goes for good. The check counts.
5. One face, very heavy; two or three sizes; base lines exact. What stands on an edge is never shaved: the kit puts round letters on it and flat ones a hair higher.
6. One flat ground, one ink, one signal colour that means one thing (316: only what goes right).
7. Two things can be up at once, seldom three. All others wait behind the edge.

| Thing | Value |
|---|---|
| Key word | `fit(word, 860 to 920, FACE)`; five letters are about 340 px of font size, nine about 210 |
| Tower of lines | one `size` for all, left at x 90, gap 24 to 30 px; four lines of five or six letters fill y 270 to 1290 |
| Small text | 84 to 100, smallest 60 |
| Reading zone | x 70 to 1010, y 270 to 1300; a skyline of tops may stand on an edge at y 1480 to 1560 |
| Edge heights | main edge y 850 to 1290; a second one at least 200 px away, or one line of type |
| Tops | 0.5 to 0.6 of the height reads, 0.34 is a tease, 0.2 leaves the dots of the i |
| Ink against ground | 7 to 1; signal 4.5 to 1 |

## Motion

- Over the edge 9 to 11 frames with `land`, to the eye it stands after 6. Duck 5, sink 18, heave 30 to 36, fall 8 to 10, a letter every 2 to 4 frames.
- Start a word 3 frames before it is spoken. Exits need no word.
- **Push, do not place.** If a new word comes under an old one, let it lift it: `on`. The old word gets a reason to move and the eye stays with it.
- **Hide before you show.** The stage needs four to eight empty frames between two thoughts that are not connected, never more than fourteen.
- Steps (`steps`) for anything that takes patience; one long heave for effort; one short rise for everything that is easy. Do not use the same arrival three times running.
- Fast backwards (316, `{ curve: "toss" }` up where it fell): each thing leaves in 7 to 10 frames, in reverse order.
- First frame: words already half over the edge and moving. Last second: one small act at the edge (a look, a letter that arrives, a duck).
- **Ten seconds** hold one edge, one story of three acts (looks out, something happens, stands) and about eight words; the last information stands for a third of it: `rest_from` is 200 or earlier in 300 frames.

## From a line of copy to a picture

1. Write who is behind the edge. Give each word one wish: wants up, wants to stay down, is being lifted, is watching.
2. For each line take the first that works: **(a)** the word does to the edge what the line says (ducks, falls in, gets over); **(b)** one word does it to another (lifts, pushes out, lets fall); **(c)** the edge does it (rises, tilts, goes away under the feet); **(d)** the same place, another word comes up; **(e)** only the word, very large.
3. Look for **a word whose top or one letter is enough**: dots of an i, an ascender, an o that can roll. Build the signature on it.
4. What falls in must come out as something, or be missed: show the hole's name ("spam" hangs under the edge the email fell behind).

| Line | Bad | Good |
|---|---|---|
| "The crowd can't watch." | the words "can't watch" rise | the row that looked over the edge all the time ducks, one after another; nothing is left but the thing they cannot watch |
| "And it's in the spam." | "spam" rises like all others | the word drops behind the edge, and on the same line "spam" comes out on the under side |
| "No rush at all." | "no rush" appears slowly | the word comes up by a quarter every half second and lifts all above it |
| "Almost." | the word "almost" | it is heaved to nine tenths, hangs for twelve frames, slips, is gone |
| "Morning." | the word rises smoothly | its dots come over the edge, look, go down again; "five more minutes." |
| "Everything depends on it." | a list appears | four lines stand on one word; the word ducks, all drop by one line |

## Devices

Use each once in a film. The signature needs one of the first seven.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Nearly | not today | 56 | `nearly(at, { top: 0.9, hang: 12 })`, word with `tease: true` |
| Tower | each stands on the next | 10 a line | every word on one edge, `on: ["below", 26]`, a later `rise` for each lower one |
| In on top, out below | that is what became of it | 20 | `fallIn` on an edge, and 4 frames before it ends `rise` of a word on a second edge, 20 px lower, `shows: "below"` |
| One letter stays | that is the one that matters | 5 | word ducks or ends with `out`; on the same frame the letter begins as a word of its own, same size and place |
| Letter rolls and drops in | and there it goes | 54 + 9 | `rollTo(at, "o", dx)` on the upper edge, `loose`, then `{ lift: -px, curve: "fall" }` into a gap |
| A full stand, then silence | quiet, please | 10 | eight `row`s, each on its own edge 210 px apart, `chatter`, then all `duck` in 4 frames and one word comes up in the empty picture |
| Skyline that watches | we are not alone | all the time | `row([...], { edge, size, face, set: true })` with `each(row, (i) => peek(at + 7 * i, 0.55))` |
| Run back | let us see that again | 20 | the same words, last in first out, `{ up: 1, curve: "toss", len: 5 }` |
| Peek and duck | who is there? | 9 + 20 + 5 | `peek(at, 0.34)`, `duck(at + 29)` |
| Only the dots | startled | 7 | `{ up: 0.2 }` on a word with i or j |
| Lifted with effort | it costs something | 34 | `heave(at)` |
| A little every day | patience | 4 x 16 | `steps(at, 4, { every: 16 })` |
| Two steps | taller than you thought | 36 | `twoSteps(at, { half: 0.5, wait: 16 })` |
| One after another | they line up | 3 a letter | `letters(at, { step: 3, from: "middle" })` |
| Out of line, then in line | now properly | 6 | one move a letter with `part: [i]` to different `up` (0.84 to 1.14), then all to 1 |
| Dropped in from above | delivered | 11 | `start: { up: 1, lift: 1600 }`, `dropIn(at)` |
| Swallowed | gone | 20 | `swallowed(at, { hop: 60 })` |
| The edge tilts | it cannot be held | 28 | edge move `{ tilt: 15 }`, words `slide(at + 6, 1500, { curve: "slip" })` |
| The edge rises and takes them | up, all together | 20 to 24 | edge move `{ y }`, words do nothing |
| The edge rises and drowns them | under water, too much | 20 to 60 | the same, words with `stays: frame` |
| One word of a tower ducks | the sentence says something else (the / week / end: the end) | 5 + 8 | tower with `on`, `duck` in the middle line; the upper lines come down by themselves |
| Another word in the same place | no, this one | 5 + 10 | `duck` and `rise` on one edge, 4 frames apart |
| Hangs from above | the other side of it | 9 | edge `shows: "below"` |
| Out of the wall | somebody calls from the side | 10 | edge `shows: "right"` at x 70, word with `y` |
| It feeds | more and more | 10 each | `{ s: 1.1 }`, `{ s: 1.24 }` on a word that hangs or stands: the edge side stays put |
| Steps out in front | no longer hiding | 1 | `loose: frame` |

Taken as signatures, do not repeat: the o that rolls into "inbox" and the mail that watches (316). Taken palettes: pale sand, near black, grass green (316); pale blue, brown, yellow (starter). From the references, never rebuild: a studio's two word name coming up letter by letter on light grey; small white words cut hard on black with one white card.

## Six structures

1. **Second try.** It goes wrong once, the film runs back, it goes right with one thing changed (316).
2. **The audience.** A skyline of words comments on everything by ducking and looking; in the end one of them comes up.
3. **Nearly, nearly, over.** The same word three times, each time higher; the third time something lifts it from below.
4. **Who is down there?** Only tops and dots for the first third; then one comes up, and it is not what we thought.
5. **The tower.** Line on line is pushed up until one in the middle ducks.
6. **The level rises.** The edge itself climbs and words have to get out of its way; then it falls and all stand dry.

## Colour, type, sound

- Ground with a name (sand, coral, pale sky, putty, butter), never pure white. Ink nearly black with the hue of the ground. Signal from the far side of the circle. A change of ground (`grounds`) is a hard cut: once, on the turn.
- A face needs: 800 or heavier, short descenders, clear tops (round n and r, high ascenders, big dots). In the kit: `spartan` (round o, rolls well), `epilogue` (wide, firm), `parkin` (soft, lively), `flux` (narrow, sharp). Another: `tools/type_outlines.py font.woff2 --set wght=900 --out studio/src/v4/kits/hidden-edge/<name>.json` (needs `pip install fonttools brotli uharfbuzz skia-pathops`), then `addFace("name", json)` in `film.ts` and the licence beside the font.
- Small letters, not capitals: they have tops that can be told apart. Names keep their capital.
- Tails: a word with g j p q y stands on its tail (`stand: "ink"`, by itself), so its base line is higher than the edge. In a row or tower that must share one base line write `stand: "base"`; the tails then stay behind the edge. Good for known words, bad for a first meeting.
- Sound is made from the moves (`auto`): a short brush up and down, a dry tap when a word stands, a knock when one pushes another, a low cup when something falls in, a roll. `sound: false` on a move silences it, `sound: "wood"` gives it another, `auto: { db: -3, notes: ["D3", "A3", "D4"] }` tunes all (large, middle, small words). Own sounds in `sounds`. Bed -36 to -38, silent before the signature. Without a voice give each word its own pitch and put arrivals on a pulse of 15 frames.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json`, put the tracks it names into `studio/public/vo/` and run `tools/voice_lines.py`; `tools/voice_onsets.py` gives the word starts in frames. Both examples are voiced again the same way. Without a voice leave `--voice` out.

## Steps

1. Who is behind the edge; the signature; what is planted for it. Voice cut, word starts into a table `V` in `film.ts`.
2. `new_reel.py`, edges, words, `edge_check`, then a sheet of thirty small stills: is each picture a poster, is the place of the edge clear?
3. Four stills at full size: first second, turn, signature, end.
4. Draft, sheet at 6 frames a second, a fresh critic with stills and the rules above. Two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 10 s, a draft of 28 s film 25 s, final with both copies 2 to 3 minutes. A film one to two hours, most of it the story.

## Commands

```bash
cd A1/motion-hidden-edge        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from hidden-edge --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/edge_check.ts src/v4/reel<NN>/film.ts            # names, values, when each word can be read, contacts; writes reels/<id>/film.json
SCALE=0.4 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies; needs the mix
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -vf "fps=6,scale=150:-1,tile=14x6" /tmp/sheet%d.jpg     # the whole film, 14 s a sheet
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { Film, duck, fit, peek, rise } from "../kits/hidden-edge";
const FACE = "parkin";
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { ground: "#C9DCE8", ink: "#35190F", signal: "#B3350F", face: FACE },
  edges: [{ id: "wall", y: 1000 }, { id: "low", y: 1240, moves: [{ at: 90, len: 20, y: 1500 }] }],
  words: [
    { id: "who", say: "who", edge: "wall", size: fit("who", 860, FACE), in: 0, out: 70, moves: [...peek(1, 0.5), ...rise(24), ...duck(62)] },
    { id: "me", say: "me.", edge: "wall", size: 300, in: 66, moves: rise(68) },
  ],
  rest_from: 400,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }], sounds: [{ f: 90, s: "deep", note: "D2", db: -22 }],
};
```

- **Edge**: `id`, `y` (left and right edges `x`), `shows` "above" (default) "below" "left" "right", `tilt` degrees clockwise about `x, y` (x is 540), `moves: [{ at, len, curve, x, y, tilt }]`. Words belong to their edge: where it goes they go. A word of an edge that moves while it is hidden stays hidden.
- **Word**: `id`, `say` (one line), `edge` (default the first), `x` (540) with `align` "c" (default) "l" "r"; on a left or right edge `y` is its base line; `size` font size in px; `ink` "ink" "signal" "ground" or "#RRGGBB"; `in`, `out` frames it exists; `moves`. The list order is the order of drawing.
  - `start: { up, lift, x, rot, s }` (all 0, `s` 1). `cut: ["other"]` other edges that cut it too: a slot between two edges. `track` (-0.02), `pairs: { "ra": -0.02 }` shares of the size. `level: true` stays upright when its edge tilts.
  - `on: ["other", 26]` never lower than the top of that word plus 26 px; more with a list `[["a", 26], ["b", 26]]`; frames from, to as third and fourth. Works between edges of different heights; the leading is even, because the highest letter counts. `nest: true` settles on the letters right below instead. `with: "other"` makes its moves too.
  - `stays: frame` from there it keeps its place in the picture while its edge moves. `loose: frame` from there its own edge cuts it no more.
  - `tease: true` may be half seen for 60 frames instead of 30 and need not be read; `set: true` is a picture, not checked; `last` frame of its last spoken word.
- **Move**: `{ at, len, curve }` and what changes: **`up`** 0 just hidden, 1 stands on the edge, between: that share of it is over the edge, below 0 deeper, above 1 in the air; `lift` px more, away from the edge; `x` px along the edge from its place; `rot` degrees about the foot of each letter; `s` size times the drawn one, the edge side stays; `ink`. Values are where it goes to, not by how much. `part: "o"` or `[0, 1]` only some letters (spaces are not counted), `step` frames from letter to letter, `from` "left" "right" "middle" "ends", `roll: true` with `x` rolls and ends upright; `roll: "free"` turns exactly as far as it runs, and a later move with `spin: 180` (degrees, a multiple of 180) sets an o upright. `len: 0` at once.
- **Curves**: `land` (arrives, default) `fall` (down, gone) `toss` (up, slows) `glide` (rest to rest, default of edges and camera) `soft` `hop` (6 percent too high) `heave` `slip` `even` `cut`.
- **Acts** return moves, spread them: `moves: [...rise(4), ...duck(60)]`. Every act takes a last argument with any move value: `rise(4, { len: 14, part: "a" })`.
  `rise(at)` `letters(at, { step })` `peek(at, up)` `duck(at)` `sink(at)` `heave(at, up)` `steps(at, n, { every, start, to })` `twoSteps(at, { half, wait })` `nearly(at, { top, hang })` `dropIn(at)` `swallowed(at, { hop })` `fallIn(at)` `jump(at, by)` (px) `nod(at, by)` (a share: 0.12, then back to 1) `slide(at, x)` `rollTo(at, part, x)`.
- **Rows**: `...each(row(["tea", "milk", "toast"], { id: "r", edge: "low", size: 200, face: FACE, centre: true, set: true }), (i) => [...chatter(i, 0, 40), ...duck(44 + 2 * i)])`; ids are r0, r1, r2; `gap`, or `x` of the first instead of `centre`.
- **camera**: `[{ at: 0, v: [540, 960, 1] }, { at: 40, len: 30, v: [540, 900, 1.2] }]` point in the middle and zoom. **grounds**: `[{ at, ground, ink, signal }]`.
- **Measures**: `fit(say, width, FACE)`, `widthOf(say, size, FACE)`, `topOf(say, size, FACE)` height over the base line, `tailOf`; line pitch of a tower is `topOf + gap`. `setWord(say, FACE, size).glyphs[3]` has `x0, x1` of a letter: the place of a gap. `boxAt(film, id, f)` where a word is.
- `<EdgeFilm film={film} f={f}>` draws all, children lie above; `only={["who"]}` some words.
- **Sounds**: `up down stand cup roll slide knock wood tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat`, each `{ f, s, note, db, len, pan }`.

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it. Read it aloud. "contacts" are the frames on which something touches: put the voice and own sounds there.
- **"stands half behind its edge"**: a tease that lasts. Let it come, or let it go. Many small steps are allowed up to 100 frames if no rest is longer than 20.
- **Two words on one edge at the same time lie on each other**: give one `x`, or `on`, or an edge of its own, or let the first go down 4 frames before.
- **A word that floats over its edge** has a tail or a comma: `stand: "base"`.
- **A word has to go on from another edge**: end it with `out: 120` and begin a second word with the same `say`, size and place on the other edge with `in: 120, start: { up: 1 }`. The check reads both as one.
- **Only dots and specks are seen** and nobody knows it is a word: show it whole once before, or look out to 0.5.
- **Everything left, everything the same size**: the tower is one picture, not the film. Before and after it one word alone, 900 wide.
- **Empty lower third**: a skyline on an edge at y 1480 to 1560, or a word that hangs under an edge at 900.
- **A letter that leaves its word**: `rollTo` goes through its neighbours. Duck the others first, or let it come from outside (`{ at, len: 0, part: [0], up: 1, x: -700 }`, then `rollTo(at, [0], 0)`).
- **Rolling needs a round letter**: o in `spartan`; an O in `epilogue` bumps, which can be the joke.
- **The same arrival again and again** is what makes this a mask reel. Look at the contacts: no more than two taps in a row of the same kind.
- **"the last frames are frozen"**: one act must end 8 to 14 frames before the end.
- No digits; signs outside western European type are refused with their name.

## Other subjects

- **A night train, "Sleep through it."** Smoke blue ground, cream ink. The edge is a window sill. Town names look over it from right to left, each a little lower, until only dots pass; then nothing for a second; "morning." stands there, whole.
- **A swimming school, "Head up."** Butter ground, navy ink. The edge is the water. "help" bobs with two letters over it; "you" comes from below and lifts it until it stands; the last line: "you float."
- **A library, "Ask."** Putty ground, oxblood ink. A row of titles stands on a shelf edge; one is pushed up from below by the word "this one?" ; three ducks later the row leans, and the one that is left over is the library's name.
