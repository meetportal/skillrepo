---
name: motion-word-weight
description: Make a dry, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which words are solid bodies with weight. They are pushed off a ledge, tip a beam, fall, stack, slide, hang on a cord, float or sink, fill a bowl or a bin, break into letters, and always land on the frame you name and end upright on the layout. Real rigid body physics, computed once and stored, with sounds made from the contacts. Use for words with weight, falling type, seesaw or balance, scale, beam, stacking words, physics typography, gravity, kinetic type with collisions, sinking or floating words, mobile, heavy and light, burden, balance, collapse, load, support, with a voice or with contact sounds only.
---

# motion-word-weight

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, sheets and code are.

Examples: `reels/278-english-word-weight` (one push, a beam that is itself a word, a level named spam), `reels/279-hinglish-word-weight` (everything on one cord, dropped, then one cord for each word). Both are the kit and `film.ts` alone. Starter: `studio/src/v4/starter-word-weight/` (moving house, 18 s). Every part once: `studio/src/v4/kits/word-weight/gallery/film.ts`. Kit: `studio/src/v4/kits/word-weight/`.

## When to use, and when not

- Yes: something is too much, carries something else, tips, is given up, is spread, is held, is light; cause and effect; before and after with the same words.
- No: letters that change their form (`motion-living-type`), a tower as a game (`motion-tower-stack`), a track with a ball (`motion-chain-reaction`), a jar with marbles (`motion-marble-jar`), a word that becomes an object (`motion-word-objects`), flat shapes without weight (`motion-shape-posters`).
- Test: say the film as a sentence with "because it is heavier". If that makes no sense, it is another skill.

## The look, as rules

1. **The words are the things.** Nothing is drawn except supports: beam, ledge, post, cord, bowl, bin, level. No icons on the beam, no drawn weights.
2. One heavy face, capitals for everything that lies or stacks. Every colour is flat.
3. One ground, one ink, one accent, and a quieter tone for posts so that they do not read as letters. The accent is the thing that causes it.
4. **Weight follows meaning.** What is heavy in the sentence is large, wide and slow to stop; what is light is small and bounces nothing.
5. A shadow only where two things touch; the kit draws it.
6. Things rest: a swing is over after two returns, what lies, lies still. The world is larger than the frame. The camera follows the cause, never decorates.

| Thing | Value |
|---|---|
| On screen (size times zoom) | key word 130 to 300 px, a slab 400 to 450 wide; second words 80 to 125; nothing under 44 |
| Beam | 780 to 940 wide at zoom 1, bar 24 to 30 thick, or a word with 100 to 125 cap height; post 36 to 44 |
| Reading area | x 70 to 1010, y 270 to 1300, checked with tails of letters |
| Resting place | beam near y 890 to 1000, the level or floor fills the lower third |
| Load (`weigh.ts` prints it) | the thing that tips 5 to 8, normal 1 to 2, light things 0.2 to 0.5 |
| Colour | words on ground 3 to 1 or better, small ones 4.5; neighbours in a stack differ; `look.air: 8` |

## Motion

- Gravity 7 px per frame per frame: 1000 px in 17 frames, 500 in 12, 2700 in 28. Use 4 to 5 for large, slow, solemn; never above 8.
- A fall that matters lands on the stressed word of the voice. The kit does it: `drop: { land }`, `fly` with `len`, or a `wish`.
- After a heavy landing hold 20 to 40 frames before the beam gives way: the wait is the joke. Give way in two stages: `limit` a little (3 to 4 degrees), then wide open.
- Runs of light things 12 to 14 frames apart; heavy ones at least 45.
- Camera moves 22 to 34 frames; it leaves 6 to 10 frames before the thing falls, and is there when it lands. During a long fall use `curve: "hand"` so that the word stays in the picture.
- Rest after the last landing: 24 frames; silent words 10 frames plus 6 per word. Last frames: something small settles.

## From a line of copy to a picture

1. Write each noun of the script on a scrap of card and ask: what carries it, what does it carry, what happens to the others when it goes?
2. For each line, stop at the first that works: **(a)** the word itself does the verb (falls, tips, holds on, comes back level); **(b)** the support is a word of the sentence (MAIN DOMAIN is the beam); **(c)** the level or container is named, and what falls in is gone; **(d)** one thing is light where the last was heavy; **(e)** the word only stands.
3. Look for the picture that can be repeated at the end with another result: the same push, and nothing moves.
4. What falls later stands there from the start; the danger is named before anything falls.

| Line | Bad | Good |
|---|---|---|
| "You hit send on the whole list." | many small envelopes fall | THE WHOLE LIST, one slab on two cords, is cut loose |
| "Then your invoices land in spam too." | INVOICES falls at once | it holds on, we go close, the beam tips further, it slides |
| "A few each day." | a counter | MON, TUE, WED land; the beam dips, comes back, is level |
| "It is safe." | a shield | the same push comes again and stops |
| "We do too much." | words pile up in a heap | each word fits, the last, smallest one breaks the ledge |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Beam tips and sheds its load | one thing takes the rest | 30 to 45 | beam acts `limit`, `stiff`, body act `grip` |
| Beam comes level | right amount, balance | 12 to 14 per word, 30 rest | beam `stiff: 1.2`, light drops left, middle, right |
| Pushed over the edge | the cause | 32 push, 27 fall | `carry` with `then: "hold"`, then `fly` |
| Holds on, then goes | the last hope | 60 | `grip: 0.7`, later `{ at, grip: 0.1 }` |
| Same push, nothing moves | solid now | 20, 25 rest | `hold` on the big word, `carry` with `curve: "lin"` |
| The beam is a word | what everything rests on | | beam with `say`, `width` |
| A slab is let down and cut loose | decision, no way back | 30 down, 12 fall | cords `l` and `r`, `pay`, `cut` |
| Picked up one after the other, like a train | all of it at once | 16 each | cords between the words with `slack: 92`, `pay` minus on the top one |
| Swings on one cord | not decided | 40 to 60 | cord, `push`, or `carry` of its upper end |
| Pulls the bystander off its shelf | it hits the others too | 30 to 45 | a loose cord from the falling word to the still one, `pay` minus |
| Goes down as one word, comes up as another | the answer | 30 down, 32 up | cords to both, one `cut` out of the picture, the other body `in` |
| Goes under a named level | lost, spam, forgotten | 14 fall, 45 wave | pool, a text `with` the pool |
| Floats, the other stays down | light and heavy | 60 | `weight: 0.4`, pool act `level`, `under` |
| The level drains, a base is there | what really carries it | 40 | pool act `level`, body with `in` |
| Ledge gives way under it | the ground is gone | 20 | ledge act `free`, `spin` |
| Letters fall one by one and stand | built, day by day | 5 apart | `letters: { each: 5 }`; letters of different `load` are bodies of their own |
| Word breaks where it lands | fragile, reputation | 20 | act `break` |
| Hop into the bin, lid shuts; roll into a bowl | finished with; collected | lid 7, hop 34 | bin, `fly` with `turns`, act `lid`; bowl, `disc` |
| The fall stops in the air | wait | 30 slow | `tempo` |
| Gets heavy where it lies | it adds up | 10 to 20 | act `weight` with `color` |
| Post rises out of the level | a new, own support | 30 | ledge with `leg`, act `carry` |

Taken by the example films, do not repeat as a signature: a beam MAIN DOMAIN that spills everything into SPAM, the level that drains, and the last push that does nothing (278); words picked up like a train on one cord, the pan and the bystander, one cord for each word, MAIL down and REPLY up, the name that holds the cords (279). Taken palettes: pale lagoon, indigo, burnt orange, apricot (278); dark olive, pale lilac, violet, tangerine (279); sand, brown, brick (starter). From the references, never rebuild: a seesaw with two riders, a glass with a straw, a blue bin with coloured balls.

## Six structures

1. **One push.** Cause, chain, silence; the same words apart; the same push (278).
2. **One too many.** The load grows neatly, the last and smallest breaks it; the second time it is spread.
3. **What weighs more?** Two words on one beam, four rounds, always the unexpected one goes down.
4. **Rising level.** The level climbs from word to word; one floats, and that is the answer.
5. **One cord.** Everything hangs on it, it goes; then each on its own, one in turn (279). As a mobile: one is cut, the rest finds a new balance.
6. **Carried home.** One word is lifted, put down, lifted, each time on a better support, at last on the brand.

## Colour, type, sound

- Ground a clear light or dark tone with a name; ink very dark of another hue; accent warm; posts in between. The ground may change once, on the turn.
- `archivo` (wide and narrow by `wdth` 75 to 125: a word can fit any slab), `rubik` (round corners, friendly), `gabarito` (soft, geometric). 278 uses Archivo, 279 Rubik, the starter Gabarito; any may be used again, but two films for the same client do not share one. Another face: `tools/type_outlines.py` makes the outline file from a variable woff2; add it with `addFace("name", json)`, licence into `studio/public/fonts`.
- `weigh.ts` turns every contact into a sound: `wood` on a beam, `thud` heavy, `knock` light, `plunge` into a level; pitch by weight, level by strength, side by place; a cut cord is a `snap`, a lid a `knock`. Change one with `sound: { s, note, db }` on the body or `sound: false`; all with `hits_db`; the scale with `notes`, heaviest first. Add by hand in `sounds`: `creak` before something gives way, `slide` for a push, `drag` for a cord that runs. Bed about -38 dB under a voice, -46 without. Leave a gap after the last fall. With contacts only the mix ends near -18 LUFS instead of -14: single hits have no more loudness in them, do not force it.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py`; `tools/voice_onsets.py` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Cards on a ruler. Then the script, the voice cut, word starts into `T` in `film.ts`.
2. `new_reel.py`. Supports first, then bodies at rest (`x`, `on`), then drops with `land`, then what gives way. After each: `weigh.ts --draft` (one take, about a second) and a strip of stills. Camera last.
3. Four stills at full size: first frame, before the fall, the fall, the end. Would you hang them up?
4. `weigh.ts` without `--draft`, half size render, a sheet of 6 frames a second, every contact frame by frame; a fresh critic with stills and the rules above.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: `--draft` 1 to 3 s, 40 takes 5 to 10 s, 12 stills 15 s, a draft of 28 s film 30 s, final with both copies 2 minutes. A film one to two hours, most of it finding what falls when.

## Commands

```bash
cd A1/motion-word-weight        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every part of the kit
(cd studio && SCALE=0.4 node stills.mjs src/v4/kits/word-weight/gallery/entry.ts WordWeightGallery /tmp/g 26,124,235,300,395,495,600,700)
# new film: <NN> two or three digits, <id> is the whole <NN>-english-<slug> or <NN>-hinglish-<slug>
.venv/bin/python tools/new_reel.py --from word-weight --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/weigh.ts src/v4/reel<NN>/film.ts [--draft]            # physics, contacts, reading times; writes motion.json and reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: weigh, flow_sound, then the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4      # needs both
ffmpeg -y -i out/v4/<NN>_draft.mp4 -i out/v4/<NN>_mix.wav -c:v copy -c:a aac out/v4/<NN>_listen.mp4      # draft with sound
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg     # ten seconds: -t 10 and tile=10x6
```
Exit code 1 of a check means a line that starts with FAULT. After every change of `film.ts` run `weigh.ts` again; the render refuses an old `motion.json`.

## How the kit thinks: `film.ts`

World pixels, y down; at zoom 1 the frame is 1080 by 1920. **x is always the middle.** `y` of a word is its baseline, of a disc or block its lower edge, of a support its **top** edge.

```ts
export const film: Film = {
  id: "300-english-bags", frames: 300, gravity: 7,
  look: { ground: "#E9D9C3", ink: "#3B2A24", support: "#3B2A24", accent: "#C4512D", paper: "#FBF4E8", font: "archivo", wght: 900, wdth: 80, air: 8 },
  bodies: [
    { id: "work", say: "WORK", solid: "box", size: 170, x: 330, on: "beam" },                                   // stands there from frame 0
    { id: "more", say: "MORE\nWORK", solid: "box", width: 380, x: 760, on: "beam", weight: 2, color: "accent", drop: { land: 60, from: 900 }, acts: [{ at: 100, rest: { on: "beam" } }] },
  ],
  supports: [{ kind: "beam", id: "beam", x: 540, y: 900, w: 900, h: 26, foot: { kind: "post", h: 1100, w: 40 }, limit: 3, acts: [{ at: 120, limit: 28, len: 30 }] }],
  texts: [{ say: "every Monday", x: 540, y: 1200, size: 64, in: 20, out: 110 }],
  lens: [{ at: 0, v: [540, 820, 1] }], grounds: [["ground", 0]],          // [colour, frame, frames it takes (18)]
  bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F3"], db: -46 }], sounds: [{ f: 118, s: "creak", len: 20, db: -24 }], rest_from: 200,
};
```
**Bodies.** `say`, `disc: r` or `block: [w, h]`; `size`, or `width` alone (size follows), or both (`archivo`: the width axis follows, about 0.75 to 1.3 of the normal width; a FAULT names the range). `\n` needs `width`: every line is set to it. `on: "id"` puts it exactly on a body or support as that lies on frame 0; if the thing under it moves or arrives later, give `y`. What stands on nothing on frame 0 hangs still until its first act. `solid: "box"` for all that slides or stacks: true outlines catch on each other. `grip` 0 ice to 1 rubber (0.55), `bounce` (0.04; up to 0.3 for small things, a slab stays at 0.04), `layer` (different layers pass each other), `through: ["id"]` (passes in front of these supports), `in`, `set: true` (no reading text: not checked).
**Heavy.** `weight` is the material: a word twice as large is four times as heavy at the same `weight`. `load: 3` instead sets the whole, whatever the size; 1 is a word of 400 by 100 px. `weigh.ts` prints the load of every body and every turn of a beam (frame: degrees, plus is right side down).
**Colours** are names of `look` or hex.

| Act of a body | One line |
|---|---|
| start | `drop: { land: 60, from: 900, side: 0, spin: 0 }`: not an act; needs `sqrt(2 * from / gravity)` frames before `land` |
| given a push | `{ at: 30, push: [18, 0], spin: 1 }` px and degrees per frame |
| moved by a hand | `{ at: 2, carry: { x: 380 }, len: 32, curve: "hand", then: "hold" }`; free afterwards without `then`; with `"lin"` or `"fall"` it is thrown |
| thrown to a place | `{ at: 43, fly: { x: 785, y: 2320, turns: 1 }, len: 27 }`; let it go where the report says "no jump" |
| exact place | `{ at: 160, rest: { x: 295, on: "beam" } }`; without `x` it stays where it slid to |
| state | `{ at, hold: true }`, `{ at, free: true }`, `{ at, grip: 0.1 }`, `{ at, weight: 4 }`, `{ at, color: "accent" }`, `{ at, break: true }`, `{ at, gone: true }` |

| Support | One line | Acts |
|---|---|---|
| ledge | `{ kind: "ledge", id: "a", x: 540, y: 900, w: 800, h: 26, leg: 2000, legW: 40 }` | `carry`, `free`, `push`, `spin`, `gone` |
| floor | `{ kind: "floor", id: "f", y: 1300, color: "paper" }` | `carry`, `gone` |
| beam | `{ kind: "beam", id: "b", say: "MAIN DOMAIN", solid: "box", width: 936, x: 540, y: 900, foot: { kind: "post", on: "f", w: 40 }, limit: 20, stiff: 0.6, calm: 0.45 }`; foot `wedge`, `post`, `dot` with `h` or `on`; `locked: true` until an act `free` | `limit`, `stiff` (with `len`), `lock`, `free`, `gone` |
| cord | `{ kind: "cord", id: "c", from: { above: -100 }, body: "work", at: "l" }`; `from` also `[x, y]` or `{ body: "id", at: "l" }` (from the foot of that word at the same place, for a ladder); `at` c, l, r or px; `slack: 200` hangs loose first; `line` 5 to 13 | `pay` (px down, minus up), `length`, `cut`, `carry` |
| bowl | `{ kind: "bowl", id: "o", x: 540, y: 800, w: 560, h: 260, line: 14 }` | `carry`, `free`, `gone` |
| bin | `{ kind: "bin", id: "n", x: 540, y: 860, w: 460, h: 460, lid: true, front: "accent", taper: 40 }`; `lid: 105` is open at the start; a shut lid carries what lands on it; `front` hides the inside, a text over it is the label | `lid` (degrees), `carry` |
| pool | `{ kind: "pool", id: "p", x: 540, y: 1300, w: 3000, color: "ink", under: "paper", thick: 1 }`; without `under` it hides what is in it, `"tint"` lets it shimmer through; two pools side by side are two grounds; `in` | `level` (world y, with `len`) |

- `wishes: [{ body: "work", touch: "pool", at: 256 }]`: the takes look for it; give the act that starts it `vary: 6`, or move it by the difference the report prints. `{ body, at, in: [x0, y0, x1, y1] }` for a place, `{ body, at, rot: 12 }` upright enough to read, `{ body: "beam", at, tilt: 15 }` for a beam. Without a wish or a `rest` one take is enough.
- `tempo: [[0, 1], [384, 1], [390, 0.15], [420, 0.15], [426, 1]]`: speed of the physics; camera and texts go on.
- `lens`: `{ at, v: [x, y, zoom], len, curve }` puts world point x, y on screen at 540, 820; or `{ at, follow: "id", axis: "y", zoom: 1, len: 12 }`. Curves: `glide` (default), `hand`, `soft`, `fall`, `lin`, `cut`.
- `rest_from`: frame of the last new information. At least 75 frames before the end, in a film of ten seconds a third of it.
- `texts`: `in` (0 or less: there from the start), `out`, `at: [frames of each word]`, `last`, `align`, one line each (no `\n`), `with: "id"` rides on a pool or body.

```tsx
<Scene film={film} motion={motion} f={f}><World film={film} motion={motion} f={f} /><Texts film={film} f={f} motion={motion} /></Scene>
<World film={film} motion={motion} f={f} skip={["work"]} shadows={false} />        // leave out what you draw yourself
const [x, y, rot] = poseOf(motion, "work", f);                                     // the middle of a body, for anything that sticks to it
```

## Checks and traps

- `weigh.ts` prints how far each `rest` had to be corrected. Under 26 px and 4 degrees nobody sees it. More is a FAULT: move the start, not the rest.
- **A beam will not shed its load.** Friction holds up to about `atan(sqrt(grip * 0.75))`: 0.05 slides at 11 degrees, 0.3 at 25, 0.7 at 36. Lower `grip` on the frame it should go, set `stiff` near 0, open `limit`.
- **A beam shall come level.** Load times distance from the post, equal on both sides; trim one `load` by the tilt that `weigh.ts` prints. `limit: 9`, `calm: 0.9`, `grip: 0.9`, `solid: "box"` keep the words on it (starter).
- **What lands on a tilted beam slides** 20 to 50 px downhill. Let it, and give the `rest` the place where the report says it lies, or let the beam come level before the next one lands. `stiff` 0.15 tips to the limit under a small difference, 0.5 only a few degrees, 1.2 hardly.
- **It comes too early or late.** Shift the act that lets it go by the difference in the report. Falls add up: fix the first contact first, later ones move with it.
- **Cords.** Two cords of one word get the same `pay` at most 3 frames apart. Keep `5.8 * pay / len²` under the gravity, or it goes slack on the way down and the word is thrown on the way up. Lengths count from frame 0: if one end moves before `in`, give `length` and not `slack`. A hanging word needs `solid: "box"`, or it hangs crooked; the heavier end of a cord wins, so make the anchor heavy (`{ at, weight: 9 }`).
- **`on` needs its support**: if that has `in`, the body needs the same `in`. `fly` replaces the speed at once: move `at` until the report shows nearly the same speed before and after.
- **What waits outside the picture** can cross it during a camera move: look at every fifth frame of each move.
- **Everything hops when something heavy lands.** `limit: 0.5` until then, beam `weight: 5`.
- **What falls out of the frame is not seen.** Read x of the splash in `motion.json` (`hits`) and send the camera there before.
- **Something else is in the way**: two scenes too near in the world, or a floor under the level (`gone` once it is under). An unexpected name in the contact list is a fault even without FAULT.
- Words tilted more than 16 degrees do not count as read, and a body with `drop` is not there before it falls: what frame 0 needs stands on something or hangs on cords.
- **"The last frames are frozen"** needs a finished film to be seen: let something small settle 8 to 20 frames before the end (a light word, a recoil with `bounce`), or drift the lens by two percent.
- **A stack on a tilted beam topples.** Same `size` for all, `solid: "box"`, `grip: 1`, or give it back its place with `rest: { on }`; build the stack only when the beam is level.
- A set of short words: `size` alone, or `size` with `width` (archivo); `width` alone makes each another height.
- Digits are refused by the check: write numbers as words. Capitals only, or lower case that hangs or floats: a word with p, g or y stands on its tail.
- A word as wide as its beam hides the tip: leave a tenth at each end. A post in the colour of the words turns into a letter; two words of one colour that touch turn into one. Three pictures in a row with one beam in the middle are one picture: change the shot.

## Other subjects

- **A removal firm, "Take less."** BOOKS, PLANTS, PIANO on two cords; the cords stretch; PIANO is cut and goes through the ledge. Then KEYS, light, and the ledge does not notice. Gabarito, sand and brick.
- **A dentist, "Two minutes."** A level rises from SUGAR, which sinks, past COFFEE, which sinks, to SMILE, which floats. Rubik, pale mint, plum, white.
- **A library, "Still open."** Five words of closed shops drop into a bin one by one, the lid shuts; it opens once more and OPEN is thrown back out and stands. Archivo, dark moss, cream, yellow.
