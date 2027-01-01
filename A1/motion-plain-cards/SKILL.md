---
name: motion-plain-cards
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which a few blank cards with one word each are the whole cast. Dealt, fanned, riffled, cut, turned, stacked, squared up, pulled out of the middle, played until they are worn, slid over, until one grows and is the ground of the next scene. Real perspective, thickness, flex, shadow from height, right layers in every frame, sharp vector type on turning cards. Use for card animation, deck, shuffle, card fan, card flip, card stack, flash cards, card carousel, dealing cards, pile of cards, "one word per card", typographic cards without a game and without an interface, with a voice or with the sound of the cards only.
---

# motion-plain-cards

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/288-english-plain-cards` (one navy card is played until it is worn and turns over to "Spam."; later it has to stay in the pile, and says "Fine."), `reels/289-hinglish-plain-cards` (what goes out white at night comes back brown in the morning; one empty card is too much; the sun is a round card and ends as the full stop of the name). Starter: `studio/src/v4/starter-plain-cards/` (bread, 18 s). Kit: `studio/src/v4/kits/plain-cards/`; every action once: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a choice, a habit, a plan with parts, one among many, something used too often, something kept back, a thing with another side, equal things that can be replaced.
- No: cards with values, suits, pictures or a game (`motion-trading-cards`, `motion-poker-table`, `motion-tarot-reading`), cards of an app (`motion-ui-cards`, `motion-swipe-match`), paper that folds (`motion-laid-out`), letters that change place (`motion-letter-tiles`), a list with marks (`motion-plain-list`).
- Test: could you film it from above with twelve blank cards, a felt pen and two hands out of the picture? Then it belongs here.

## The look, as rules

1. **One size, one radius, one word.** A card says its own name, never what the voice is saying. Two short lines at most.
2. **Blank means unused.** A card without a word is a fine thing to look at. No suits, corner marks, borders, patterns, icons.
3. **One odd card.** All are alike, one has the other colour. It is the hero; it never gets a twin of its colour at the same time.
4. **Everything has weight.** Nothing floats, fades, pops or scales up from nothing. A card comes from outside, from a pile, or was under something.
5. **One side at a time.** A word changes only while nobody can see it: face down, covered, or outside.
6. **No hands, no table texture, no light show.** One flat ground, one short shadow.

| Thing | Value |
|---|---|
| Card | 5 to 7 upright: `w: 520, h: 720, r: 42`; for fans of five and more 380 to 460 wide. On the screen with `s`: 1 to 1.25 for the one that counts, 0.7 to 0.8 in a grid of six, 1.6 to 1.85 when the card is the brand panel. Lying cards, 760 by 340, for lines of two or three words |
| Word | 64 to 88 percent of the width of the card; more is a FAULT at 93. All names of one film at one size (`size`), set it once. `wy: -130` puts the word in the upper third: then it can be read in fans, strips and when a card looks out from behind |
| Smallest text | 44 px on the screen, size times `s` |
| Places | the one that counts round y 800 to 840; the hand or the waiting pile y 1700 to 1900, half out of the picture; reading zone x 70 to 1010, y 270 to 1300 |
| Thickness | `thick: 12` board (default), 6 for a thin card, 20 for a tile. The pile grows by it |
| Colours | ground, card, ink, and the odd card. Ink on card 7 to 1, cards against the ground at least 2 to 1 in brightness |
| Cards in the picture | 1 to 7. More only as a pile |

## Motion

- **Deal**: 15 frames, in the air for the first half, then it slides. One card every 6 to 8 frames; for words that must be read one every 22 to 26.
- **Turn**: 12 to 14 frames; slow, 18, for a turn nobody asked for. Then rest 10 frames plus 6 per word. Turn a card on a beat of silence, or 4 frames before its word is spoken.
- **Fan** opens 13 to 22, closes 8. **Square up**: two taps 8 frames apart; it is the full stop of this language, use it where a sentence ends.
- **Play** (taken up, brought down): 11 frames, the hit on the word; `take` back 7 to 9. Three times at most, each time quicker, the last one late and crooked.
- **Grow** to the ground 18, **shrink** 16. What a card lies on must be still while it grows.
- Only one thing moves at a time, except a deck that answers. After a hit: 8 frames of nothing.
- Curves: `slide` what was thrown, `glide` what is placed, `fall` what drops, `hand` what the eye must follow, `soft` what must be quick, `leave` what goes out, `even` a follow or a table of wear, `knock` lands a hair too far and comes back (once in a film).
- First frame: the pile is already opening, or a card is coming down (`at: -4`). Last second: one small act (a card is straightened, one looks out and is put back).
- **Ten seconds** (one scene) hold one turning point, four or five cards and about six words; the last information stands for a third of it (100 of 300 frames, the check wants it). A plan that fits: `T = { deal: -4, square: 50, pull: 66, turn: 100, grow: 140, last: 172, tidy: 286, end: 300 }`; a riffle takes the place of two other acts.

## From a line of copy to a picture

1. Write the nouns of the script on real cards. Throw away all you can. Four to seven words are a film.
2. Who is the odd card? What does it want, and who stops it? If there is no answer, choose another word.
3. For each line ask, and stop at the first that works: **(a)** what does a card do that means this (played, kept back, replaced, turned)? **(b)** how many cards are there, and does the number change? **(c)** what lies under or behind? **(d)** what is on the back? **(e)** only the card, quite still.
4. Leave out of the picture what the voice says, and out of the voice what the card says.

| Line | Bad | Good |
|---|---|---|
| "They use it for everything." | many icons fly round the card | the same card comes down again and again; each time it is more worn |
| "All of them are replaceable." | a counter, "x6" | six alike; one is thrown out, the next is the same |
| "It was the wrong one." | a red cross | the card turns over and the back says what it is |
| "We keep the best for later." | a safe, a lock | it goes under the pile; its edge can be seen |
| "And suddenly it was too much." | cards rain | one more card on a straight pile, half a second, the pile slides over |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Played again and again, worn | used up | 11 a time | `play`, `take`, `wear(id, { at, to: 0.25 })` |
| It turns by itself | the truth of it | 18 | `flip(id, { at, len: 18, axis: 90 })`, `back: { word }` |
| Looks out from behind, put back | wants to, must not | 12 in, 8 out | a move of `y` under the pile, `curve: "fall"`, `hit: "tap"` |
| Pile as a pocket | kept, out of the way | 16, then 9 | `gather` with `s: 2.1, y: 1440`: as wide as the picture; a card behind it is pushed down, a strip stays in sight |
| They close round one, then over it | kept safe, made for you | 14, rest, 11 | `deal` from left and right at the same frame, then all to one place, the last card dealt one frame earlier is the lid |
| Pile too high slides over | too much | 14, then 24 | `tip`, `slump`, `stack(x, y, { mess: 0.5 })` |
| One more card, and nothing | the last straw | 6, rest 15 | `slap` |
| Card becomes the ground | this is where we are now | 18 | `grow(id, { at, word: { fs: 300, wy: -330 } })` |
| The ground was a card | think again | 16 | `shrink(id, { at, to: { x, y, s } })` |
| Print under the card | each time the same | 11 | `texts` without `on`, changed while covered |
| Six alike, one is replaced | common, easy | 15 and 15 | `gather(.., { to: grid(..) })`, `toss`, `deal` |
| Comes back turned over | that is what became of it | 15 | the move that brings it in also has `to: { turn: 180 }`, `back: { word, color }` |
| A round card | sun, coin, full stop | 20 to 40 | `w: 430, hh: 430, r: 215`, no word; rises behind another card, or lands on the point of a text with `signAt` |
| Round on one side, a card on the other | it was the answer all along | 14 | `become` |
| The refused one is pushed off | not here | 15 | `push`; give the refused card the other colour |
| Two taps | settled | 12 | `square` |
| Fan, one is drawn | a choice | 22 and 26 | `fan`, `pull(id, { side: 270 })` |
| Out of the middle | just this one | 26 | `pull(id, { side: 0, deck })` |
| Back into the middle | nobody will notice | 28 | `tuck(id, { over })` |
| Riffle | all new, luck | 34 and 2 a card | `riffle`, then `riffled(ids)` is the order |
| Overhand | let me see | 15 a time | `overhand`, `overhanded(ids, times)` |
| Cut | the other half first | 26 | `cut` |
| Front to back | next, next | 18 | `swipe` |
| A row walks | one of many | 14 a step | `carousel` |
| Pushed off its place | replaced, no quarrel | 20 to 30 | a move, `push(id, { by, dir })` |
| Leans on another | needs help | 16 | `standing`, `leaning(wall, ground, rot)` |
| One end lifted | what is under there? | 9, 14, 5 | `peek` |
| Strips, like a blind | the parts of one thing | 13 each | cards behind each other move up, or `column(x, y, { step: 150 })` |
| Held up | so precious | 30 | a move of `h: 420`, `curve: "hand"` |
| Word changes face down | it was never that | 2 turns | `faces: [{ at, word }]` |

Taken by the example films, do not repeat as a signature: the card that is slapped down until it is worn and turns to one word, the odd card that looks out from behind the pile and at the end says one word (288); an empty card that tips the pile, a sun that is a card and a full stop (289). Taken palettes: brick orange, cream, navy (288); sky blue, white, deep brown, coral (289); mustard, ivory, dark brown (starter). From the references, never rebuild: a pink ground with a fan of patterned backs whose middle card turns; three cards under each other with dots as a counter; a purple ground with mint cards in a row; picture cards of a shop that open.

## Six structures

1. **The favourite.** One card is used for everything until it fails; plain ones do its work; it stays near (288).
2. **The other side.** Four cards, four claims. They are turned, one after the other; the fourth is not turned until the end.
3. **The pile.** Card on card, each a small yes; the pile is too high; it slides; what lay under it is enough (289).
4. **The missing one.** Three cards are always on the table; the one nobody mentions is drawn from the middle and becomes the ground (starter).
5. **The same deck twice.** The cards are laid out and the sentence is wrong; cut, riffle, laid out again: now it is right.
6. **The stand-in.** A card is pushed off its place by another, and that by another; the first comes back and nobody pushes.

## Colour, type, sound

- A strong ground with a name (brick, mustard, petrol, sky, moss), cards a warm off white, ink very dark of another hue than the ground. The odd card has the ink as its ground. A new scene can change places: what was the card is the ground. Cards of one colour on top of each other: make each lower one five percent darker.
- Type: one face with character, heavy, one weight. In the kit: `young` (Young Serif), `funnel` (Funnel Display 800), `hanken` (Hanken Grotesk 800), `bricolage` (Bricolage Grotesque 800). Another one: open licence, `tools/type_outlines.py`, one line in `type.ts`, licence file beside the font. Between -0.03 and 0 `track`.
- Sound: every contact is made from the moves by the check (`card`, `snap`, `slide`, `tap`, `slap`, `riffle`), on its frame, panned to its place, in the notes of `notes`. Change one with `hit: "tap"` or `hit: false` and `db`; all together with `contacts: -3`. Add with `sounds`: `pluck` or `glass` when something good is turned, `deep` under the one bad turn. Others: `click tick key thud pop air drag draw stretch rim tom hat swish sheet crease land pat stamp tear`. Bed -35 to -39 under a voice, silent for the signature (end it a few frames before with `fall: 6`). Without a voice the mix is brought up by 15 to 20 dB, so bed -48 to -52, and the cards are the rhythm: put hits on a pulse of 15 or 20 frames, one bar of rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Words on real cards, the odd card, the signature, the last second. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, then cards and moves, `cards_check`. Twenty stills in one sheet. Then sizes and places, then sounds.
3. Four stills at full size: first second, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every turn and every change of layer frame by frame; a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 10 s, a draft of 28 s film 30 s, final with both copies 2 minutes. A film one to two hours, most of it the idea, the places and three or four rounds of looking.

## Commands

```bash
cd A1/motion-plain-cards        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless uharfbuzz fonttools brotli
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every action once, 90 frames each, in the order of NAMES in gallery-sheet.tsx: action n runs from n * 90
(cd studio && SCALE=0.3 node stills.mjs src/v4/kits/plain-cards/gallery.ts PlainCardsGallery /tmp/g 14,38,76,104,128,166,194,218,256)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from plain-cards --id <NN>-english-<slug> --comp <Comp>
cd studio
bunx tsc -p .                                                  # types: a misspelt prop is found here
bun ../tools/cards_check.ts src/v4/reel<NN>/film.ts            # layers, words in sight, sizes, reading time (10 frames plus 6 a word), contacts with their frames; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound. <file name>: name of the finished film without .mp4
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: cards_check, flow_sound, then the same line with `encode` at the end
.venv/bin/python tools/flow_check.py reels/<id>/film.json [out/v4/<NN>_draft.mp4] [--scene]   # also without a film: reading time, digits, safe area, ending, length; --scene for ten seconds or less
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4                  # only after the final: compares the two
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
const look: Look = useLook({ ground: "#D9A62E", card: "#FFF9EC", ink: "#33200F", font: "hanken", w: 460, h: 640, r: 40, track: -0.02 });   // also: back, thick, shadow, line (fine line round dark cards: a dark pile needs it). useLook must stand above the first action
export const film: Film = {
  id: "300-english-my-film", frames: 540, look,
  cards: [
    { id: "flour", word: "Flour", wy: -205, size: 128 },                                                   // waits outside until a move brings it
    { id: "time", word: "Time", color: "#33200F", ink: "#FFF9EC", back: { word: "Wait" }, turn: 180 },       // starts face down
  ],
  moves: [
    ...deal(["flour", "time"], { at: -4, each: 24, from: [200, 2500], to: stack(540, 840, { mess: 0.8 }) }),
    ...flip("time", { at: 60 }),
    { card: "time", at: 90, len: 20, to: { x: 640, rot: 8 }, curve: "glide", lift: 90, hit: "card" },        // the single move under all actions
  ],
  texts: [{ say: "Again.", x: 540, y: 800, size: 186, at: 90, out: 140, color: "#FFF9EC" }],
  rest_from: 400,                                                                                            // frame from which the last information can be read
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -37, fade: 30 }], sounds: [{ f: 72, s: "pluck", note: "D4", db: -28 }], notes: ["D4", "A4"],
};
```
Pixels of the picture, y down, frames, degrees clockwise.

- **Card**: `id`, `word` (`\n` breaks it) or `form` (`dot ring half quarter square triangle bar bars tick cross arrow`), `size` px (left out: 80 percent of the card's width, at most a third of its height), `color`, `ink`, `back: { word, form, size, color, ink, wx, wy }`, `faces` and `backs: [{ at: 120, word: "New", wy: -60 }]` (without `wx wy` the print stands where that of the front stands), `read: false` (the check lets it be), `from`, `until` (frames between which it exists), `z` start layer, and any channel as its start.
- **Channels**, for the start and in `to` (the value) or `by` (so much more): `x y` middle, `rot`, `turn` (0 face, 180 back), `axis` (0 turns like a page, 90 over the short edge), `h` height over the table in px (not the size of the card, that is `hh`), `lv` number of cards under it, `s` scale, `w hh r` size and corner of this card, `bend` both short ends up in px, `curl` and `side` one end up (0 right, 90 lower), `wear` 0 to 1, `fs wx wy` size and place of its word, `swing px py` round a pivot (`fan` uses it).
- **Move**: `card at len to by curve lift land flex z zAt hit db`. `z: "top" | "bottom" | { over: "id" } | { under: "id" } | 7`: the layer changes in the first frame in which the card is clear of those it passes; `zAt: 0` forces it at the start. `enters: true`: it does not exist before.
- **Text**: `say x y size at` are needed; `out color align rot how font track` if you like. Without `on` it lies on the table under all cards; `on: "time"` prints it on that card, x y from its middle (`back: true` on its back). `how: "rise"` comes up out of a line, default stands at once: then let a card uncover it.
- **signAt**(`"Mailinfra.co", ".", "hanken", 158, { track: -0.02 }`) gives `x y w h` of one sign from the middle of a text: a card with `w: 430` lands on it with `x: 540 + p.x, y: 760 + p.y, s: p.w / 430`.
- **camera**: `[{ at: 0, v: [540, 960, 1] }, { at: 60, v: [540, 700, 1.4, 3], len: 30 }]`: point in the middle, zoom, degrees. Rarely needed: move the cards.

Actions; ids are always the cards **from the lowest to the highest**:

| Places, for `to` | |
|---|---|
| `stack(x, y, { mess: 0.6, seed: 2, rot, lv })` | a pile, 0 exact to 1 thrown |
| `heap(x, y, { spread: 90, turn: 26 })` | thrown on each other |
| `row(x, y, { gap: 36, s: 0.6 })`, `column(x, y, { step: 150 })`, `grid(x, y, { cols: 2, s: 0.74 })` | beside, below, both. `step` smaller than a card: strips |
| `fanned(x, y, { spread: 50, radius: 1000 })`, `at([[300, 800, -6], [780, 900, 4]])`, `(i, n, look) => ({ x, y, rot, lv, s })` | open fan; by hand; any rule (TypeScript wants `col[i]!` when you look a place up in a list) |
| `standing(x, ground, rot)`, `leaning(wall, ground, rot)` | on an edge, seen from the front; `rot` minus leans to the left, plus to the right; `wall` is the x its upper corner touches. Each fits one card: `{ card: "a", at: 60, len: 16, to: leaning(510, 1160, -14), curve: "fall" }` |

| Action | One line of use |
|---|---|
| `lay` | `...lay(ids, { to: stack(540, 840, { mess: 0.3 }) })`: lies there from the first frame |
| `deal` | `...deal(ids, { at: 0, each: 7, from: [540, 2500], to: stack(540, 840), faceDown: true })`; `from` only the first time; it touches down 8 frames after `at` |
| `gather`, `shift` | `...gather(ids, { at: 90, each: 1, to: grid(540, 930, { s: 0.74 }) })`, closes a gap with `to: column(540, 840, { gap: 0 })`; `shift` the same with `lift` and without closing a fan |
| `fan`, `unfan` | `...fan(ids, { at: 40, x: 540, y: 900, spread: 52, radius: 900 })`, `...unfan(ids, { at: 90 })`; x y where the pile lies |
| `flip` | `...flip("a", { at: 60, len: 12, axis: 0, dir: -1 })` |
| `square` | `...square(ids, { at: 52, x: 540, y: 840 })` |
| `riffle`, `overhand`, `cut` | `...riffle(ids, { at: 60, x: 540, y: 900, s: 1 })`: `s` is the scale the pile has; both halves need room, so card width times `s` at most 480. Done after 32 frames and 2 a card. It changes who is on top: `riffled(["a", "b", "c", "d", "e"])` is a d b e c, lowest first; write `const mixed = riffled(ids)` and use `mixed` from then on. `overhand` has `times: 3`, 15 frames each, then `overhanded(ids, 3)`; `cut` has `side: -1` for left |
| `pull`, `tuck` | `...pull("b", { at: 60, side: 0, to: { x: 540, y: 840, lv: 5 }, deck: ["c", "d"] })`: `side` the direction it comes out, 0 right, 90 down, 180 left, 270 up; `deck` the cards that lie above it; `to` may also change `s`. `...tuck("b", { at: 90, x: 540, y: 900, over: "a", lv: 1, above: ["c"] })` |
| `walk` | `...walk([["home"], ["a", "mail"], ["b"]], { at: 60, show: 1, step: 850 })`: a long row, each place may hold several cards; `step` from middle to middle |
| `become` | `...become("sun", { at: 60, w: 460, hh: 640, r: 40, to: { y: 840 } })`: turns over and has another shape on its other side. Round start: `w: 430, hh: 430, r: 215`, `turn: 180`, colour in `back` |
| `swipe`, `carousel` | `...swipe(ids, { at: 40, to: stack(540, 840) })`, `...carousel(ids, { at: 0, show: 0, y: 840, cut: true })` to set up, then `show: 1` |
| `play`, `take`, `wear` | `...play("a", { at: 146, to: { x: 540, y: 800, rot: 2 } })`: `at` is the hit; `...take("a", { at: 152, to: { x: 540, y: 1800, rot: 0 } })`, `...wear("a", { at: 146, to: 0.25 })` |
| `slap` | `...slap("a", { at: 30, to: { x: 540, y: 840, rot: 6, lv: 1 }, knock: ["b"] })`, its first appearance; `at` is the start, the hit 6 frames later |
| `tip`, `slump`, `toss` | `...slump(ids, { at: 80, dir: 1, far: 460, down: 190 })`: the highest card goes `far` and `down`, the lowest stays, all come to rest in the picture, take them away after that (from the highest to the lowest). Before it `...tip(ids, { at: 66 })`: the pile begins to lean, 14 frames; `...toss("a", { at: 90, x: 1700, y: 500, spin: 40, top: true })` |
| `push` | `{ card: "b", at: 10, len: 30, to: { x: 400 }, curve: "slide" }, ...push("a", { by: "b", at: 10, len: 30, dir: "right", gap: 6 })`; a leaning card is set upright by a move of its own in the same frames, `to: standing(x, ground)` |
| `peek` | `...peek("a", { at: 40, side: 90, hold: 14 })` |
| `grow`, `shrink` | `...grow("a", { at: 90, word: { fs: 300, wy: -330 } })`, `...shrink("a", { at: 150, to: { x: 540, y: 840, s: 1 }, word: { fs: 128 } })` |

## Checks and traps

- The list "when each word can be read" is the film as a reader gets it: a word counts while it lies nearly flat, nearly still and not covered. Read it aloud.
- **"jumps over while they touch"**: a card changed its layer in contact. Pull it clear first, or give the pile's scale with `s`.
- **Pile seen with a wrong rim at the top**: a card at the bottom has a high `lv`. Levels count from below.
- **A card stands huge over the picture before its slap**: it had moves before; `slap` is for a first appearance, later use `play`.
- **Fan, then nothing fits**: `swing` is still on. `unfan`, `gather`, or `swing: 0` in the next `to`.
- **A back reads wrong**: nothing to do, backs are mirrored in the axis by the kit.
- **Table words stick out** under a card that lies crooked: size them to 85 percent of the card's width. They also show beside a card that turns: let `at` be the frame after the turn.
- **A turning card needs room**: on its edge it comes up by a third of its width and is a fifth taller. With `s` over 1.8 keep its middle below y 770.
- **Same colour on same colour** runs together at phone size: darker lower cards, or a gap.
- **Words on a grown card** stay where they are; cards dealt later cover them: plan which.
- **"the last frames are frozen"**: something must still move in the last 20 frames; let the last small act end 4 to 8 frames before the end.
- **Everything happens at y 840**: use the hand below, the pile that waits, cards that run off the frame.

## Other subjects

- **A bookshop, "Read it again."** Petrol ground, blush cards. Five titles are dealt: "New", "New", "New", "Old", "New". The new ones are swiped away one after the other, "Old" comes to the front each time. It is worn. It grows.
- **A physiotherapist, "Sit straight."** Sage ground, white cards standing. "Back" leans on "Chair" more and more; "Chair" is pulled away; a beat; "Back" stands by itself. Two taps.
- **A restaurant, "Six dishes."** Tomato ground, cream cards. A pile slides over, all dishes of the world. Six are picked out and laid as a grid; one is turned: "Today: soup."
