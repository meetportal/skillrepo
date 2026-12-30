---
name: motion-one-sheet
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one sheet of paper in an empty field is the whole film. It folds, opens like a map, swallows a line in a pleat, tears along its perforation, is stamped, turned over, sent as a letter or flown as a plane, and becomes the next thing. Real hinge geometry in flat colour, type printed on the panels, one paper tone, one colour on its back, one plain ground, a book face or slab. Use for folded paper film, unfolding leaflet, origami fold, envelope and letter, ticket and stub, rubber stamp, turning page, paper plane, safety card, invitation, notice, slip or receipt that changes its sentence, with a voice or with paper sounds only.
---

# motion-one-sheet

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/252-english-one-sheet` (a safety card whose pleat rewrites its own sentence, then a letter that is answered), `reels/253-hinglish-one-sheet` (an account slip folded to an eighth: how far it is open is how much is asked). Starter: `studio/src/v4/starter-one-sheet/` (a library card, 18 s). Kit: `studio/src/v4/kits/one-sheet/`; every form on one sheet: `gallery.ts` (Commands).

## When to use, and when not

- Yes: a message that is opened, sent, refused, answered, divided, approved; a rule with a hidden second half; before and after in the same words; anything that comes on paper (card, slip, letter, ticket, form, notice).
- No: papers on a desk (`motion-paper-desk`), torn collage (`motion-paper-zine`), numbered steps with drawings (`motion-instruction-manual`), a strip out of a machine (`motion-receipt-printer`), a text marked by hand (`motion-red-pen`), flat colour shapes without an object (`motion-shape-posters`), a control that is pressed (`motion-one-control`).
- Test: could the film be folded by a patient person from one real sheet? If a second sheet is needed, it comes out of the first (torn off, pulled out of the pocket) or the idea belongs to another skill.

## The look, as rules

1. **One sheet**, on screen from the first to the last frame. It may leave once, for at most 20 frames, and comes back changed.
2. **Words are printed on it.** Nothing is written on the ground, except the brand if the sheet has become a mark.
3. **Paper is conserved.** Never fade, scale one panel, or swap the sheet. What is needed later is there from the start, folded away. Printing may change only on a side nobody can see.
4. **Flat, like good packaging.** Paper, back, ground, ink; a fifth colour only for a stamp. No texture, no photo, no gradient, no desk.
5. **Tone comes from the angle.** The kit does it: a panel that turns gets darker or lighter in one flat step, a used crease stays as a hairline, one soft shadow follows the height.
6. **The back colour means something** and shows first where it matters: the cover, the lining, the letter.
7. The sheet stands straight. It is crooked only while somebody moves it.

| Thing | Value |
|---|---|
| Sheet on screen | 730 to 960 px wide at rest; a closed card 900 by 400, an open one up to 760 by 1100 |
| Sheet in its own pixels | 720 to 860 wide, a level one up to 1200; scale `s` 0.8 to 1.5; only the size on screen counts |
| Centre | x 540, y 820 (the app covers the bottom third) |
| Panels | equal, or on one row height; every later form uses the same creases if it can (252: rows of 240, letter folds on rows) |
| Margins | 55 to 65 of 760, the same left and right; type hangs left on the open sheet, centred on the letter |
| Key words | 120 to 230 px on screen, one line to a panel; second size at most 0.8 of it or clearly less than half |
| Smallest text | 44 on screen (size times `s` times zoom) |
| Baseline in a panel | cap height centred: panel middle plus 0.35 of the size |
| Contrast | ink on paper and ink on back 4.5 to 1 or better |

## Motion

- A fold: 13 to 17 frames, a big one 18 to 22, a slow and meant one 32 to 44 with `curve: "hand"`. Lifted fast to upright, then the air holds it. Closed, the crease springs back 3 percent; opened, it keeps 2.
- Several folds of one form follow each other by 5 to 8 frames; earlier folds must be nearly done when a later one runs across them. A pleat is two folds in one move.
- The sheet slides so that what is visible stays centred: a pose key with `on` (the sheet point that sits at x, y) on the same frame as the fold, 4 to 6 frames longer. When it also grows, start `s` 8 frames later in a key of its own; keys for different values may overlap.
- Rest: 24 frames after each opening; silent words 10 frames plus 6 per word. One run of quick folds per film (four in 40 frames, 252 from 506).
- A fall: 26 to 34 frames with `drift`. A turn: 16 to 22. Leaving: 12 to 15 with `curve: "fall"`. No wobble, nothing hovers for ever, except a plane.
- The camera moves twice or three times: to small print, to one word. It may crop large words only when the small one is the point.
- Ten seconds hold one fold that matters, one stamp or turn, about 15 words, and the last information stands for a third of it. A big `tip` or `turn` brings an edge nearer: at 860 px width it touches the frame, so take `s` down to 0.85.
- First 12 frames: the sheet arrives, or a corner lifts. Last 20: a panel breathes and lies down (`to: 0.07`, then back), a tap, a crease that settles.

## From a line of copy to a picture

1. Write the words of the whole film on one sheet of real paper, and fold it. If it works in your hand it works here; if the hand has to cheat, the viewer sees it.
2. For each line ask, and stop at the first that works: **(a)** a fold hides or shows exactly the word that changes; **(b)** the sheet does what the line says (shuts, tears, leaves, comes back, is refused); **(c)** the back says the opposite of the front; **(d)** the form becomes the thing (letter, ticket, plane); **(e)** only the next panel.
3. Look for a sentence that is right in two states: "Ten minutes or so" folds to "Tenor"; "The bakery is on this side", and its half tips over the street: "From Monday on this side". This is the strongest thing the sheet can do; build the film round it.
4. Plant early, pay late: small print that is read in the close-up, a torn edge that returns on the flap.

| Line | Bad | Good |
|---|---|---|
| "Send fewer." | a new card with new words | a pleat swallows "the whole list / in one day." and lets "a few / each day." out |
| "It landed in spam." | a red stamp SPAM | the sheet shuts by itself; the cover has said "In case of spam." since frame 0 |
| "Keep them apart." | two sheets side by side | the perforation gives, one half leaves, the other stays |
| "Somebody answered." | a second letter | the same letter goes out, the field is empty for ten frames, it comes back with one word on the flap |
| "Trust takes time." | a progress bar | the same stamp, once a day, in a row that fills the slip |

## Devices

Use each once. The signature needs one of the first four.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Pleat takes a line away | the same sentence, better | 22 to 32 | `pleat(w, y0, y1)`, move `["tuck", "back"]` |
| Map drops open | all of it, too much | 20 | `zigzag(w, h, n)`, all `z1..` in one move |
| Letter folds itself | finished, sent | 40 for six folds | `letter(w, h)` |
| Tear along the holes | apart, no way back | 7 open, 16 fall | `cut`, `tearOff` in `live`, a mark `holes` before |
| It shuts by itself | that was the answer | 12 to 15 | moves `to: 1` in the order they were opened |
| Cover goes up | please read | 20 | last fold of the form, dir over |
| Rolled up from below, opens panel by panel | first, then, then | 15 each | `card(w, h, n)` |
| Doors | come in, the inside | 18, both at once | `gate(w, h)` |
| Folded small | rejected, put away | 14, 14 | `quarter(w, h)` |
| Turned over | the other side of it | 16 to 22 | pose `turn: 180`, words `side: "back"` |
| Panel swings out from behind | and one more thing | 15 to 17 | open a fold while `turn` is 180 |
| Stamp | decided, day done | falls 5, lies 6, lifts 6 | `Stamp` and `how: "stamp"` |
| One stamp goes along a row | day after day | 14 to 18 a print | `Stamper` with `hits` |
| Twice as large each time | a little more, trusted | 16 each | `halves(w, h, 3)` |
| Page turns with a curl | next, another day | 18 to 24 | `page(x, h)`, `bend` |
| Card rises out of the envelope | what is really in it | 18 to 24 | `envelope(w, h)`, `between` |
| Flap only | sealed, a secret | 12 | the fold `flap` or `top` |
| Becomes a plane and goes | sent, light, free | 40 fold, 40 to 50 fly | `plane(w, h)`, `flight` |
| Goes, empty field, comes back | the answer | 13, 10, 28 | pose `y: -900` with `fall`; `drift` in `live` |
| Lets itself fall | thrown away, arrived | 26 to 34 | `drift` |
| A corner lifts | something is under it | 8 up, 9 down | a small fold with `to: 0.1` |
| Close to the small print | the joke | 26 in | `lens`, zoom 2.5 to 3.5 |

Taken by the example films, do not repeat as a signature: the sentence rewritten by a pleat with a perforation that says "Brace." and "Yes." on a flap (252); a slip that opens one, two, four, eight fields with a small stamp in each new one (253). Taken palettes: sea teal, cream, life vest orange (252); turmeric, pale paper, jamun, rani pink (253); terracotta, cream, bottle green (starter). From the references, never rebuild: white envelope with green lining and an invitation, a dark band folded to a sign with an orange corner, a yellow ticket out of a blue slot, a white plane with two trails on blue.

## Six structures

1. **The card knew.** The cover says the end; the film opens, goes wrong, shuts on the cover; then the hidden half (252).
2. **Longer and longer.** It keeps opening. Every panel makes it worse, the last one is short.
3. **Day by day.** One slip, one stamp a day in the same place of the frame; it is refused, folded, opened again a little wider (253).
4. **Front and back.** Two sentences, one on each side; the sheet is turned four times, faster each time, then stays.
5. **Torn in two.** One half goes through trouble, the other lies still. In the end the still one is the interesting one.
6. **What it becomes.** Form, letter, plane: the same words end up on the outside, and only then make sense.

## Colour, type, sound

- Ground first: a strong flat colour with a name (sea teal, terracotta, plum, moss, slate). Paper warm and near white. The back is the ground's opposite and the brightest thing. Ink is a very dark tone of the ground, never black.
- One face for the film. `besley` (Clarendon, sure of itself), `literata` (book, calm), `aleo` (slab, friendly). Weight 600 to 700. Large words are tightened by the kit; look at each at full size and set `pairs: { "Yo": -0.03 }`.
- Another face: `tools/type_outlines.py` makes the outline file from a variable woff2; add it with `addFace("name", json)`, licence into `studio/public/fonts`.
- Sound is only paper: `sheet` while a panel is in the air (starts 1 frame after the move), `crease` when it closes (2 to 4 frames before the move ends), `pat` when the whole thing lies down, `tear`, `stamp` with `ink` 7 frames later. Others: `land tap tick thud pop pluck glass air`. Give the creases notes of one chord that climbs; the bed changes chord on the turn and is away for the joke; about -36 dB under a voice; without one the mix is lifted by 15 to 20 dB, so -46 to -50, and `tear` near -6 where `sheet` has -20. No voice: folds on a pulse of 16 to 18 frames, a motif of three creases that returns, a rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py`; `tools/voice_onsets.py` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Words on real paper, folded; row height, sheet, sides. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, forms and moves, `sheet_check`. Then words, then poses, then sounds.
3. Four stills at full size: first frame, turn, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every fold frame by frame; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 15 s, a draft of 28 s film 40 s, final with both copies 2 minutes. A film one to two hours, most of it words and frames.

## Commands

```bash
cd A1/motion-one-sheet        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every form on one sheet
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/one-sheet/gallery.ts OneSheetGallery /tmp/g 20,60,110)
# new film
.venv/bin/python tools/new_reel.py --from one-sheet --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/sheet_check.ts src/v4/reel<NN>/film.ts            # paper whole, folds in order, when each word can be read; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg   # ten seconds: tile=11x6 without -t; from a final: scale=170:-1:in_color_matrix=bt709,format=rgb24
```
Exit code 1 of a check means a line that starts with FAULT.

## How the kit thinks: `film.ts`

```ts
const W = 760, H = 1200;
export const film: Film = {
  id, frames: 540, look: { ground, paper, back, ink, onBack, spot, font: "besley", wght: 650 },
  sheet: { w: W, h: H },                                   // or outline: rounded(W, H), ticket(W, H, { at: 0.7 })
  forms: { note: pleat(W, 240, 720), post: letter(W, H) }, // folds of a form in the order a hand makes them
  acts: [{ at: 0, form: "note" }, { at: 300, form: "post" }],   // another form only while all is open
  moves: [{ at: 0, fold: ["tuck", "back"], to: 1, curve: "cut" }, { at: 40, fold: ["tuck", "back"], to: 0, len: 20 }],
  poses: [{ at: 0, x: 540, y: 820, on: [W / 2, 360], s: 1.2, lift: 200, rot: -5 }, { at: 0, lift: 0, rot: 0, len: 13 }],
  says: [{ say: "Take", x: 59, y: 160, size: 120, align: "l" }], marks: [{ kind: "holes", from: [0, 240], to: [W, 240], color: "ground" }],
  rest_from, grounds: [["#2B6C72", 0]], bed: [], sounds: [{ f: 57, s: "crease", note: "D4", db: -22 }],
};
```
- **Fold**: `{ name, line: [[x, y], [x, y]], side: [x, y], dir }`. The line lies on the sheet *as folded so far*; `side` is any point on the part that moves; `dir` `over` towards us, `under` behind. More: `only: [x0, y0, x1, y1]` one layer, by its place on the flat sheet; `carry: ["back"]` takes panels along whole; `bend` degrees of curl; `max` angle that counts as closed; `quiet` no hairline; `free` stands in the air (planes).
- **Moves**: `to` 1 closed, 0 open, 0.5 upright. `curve`: `lift` (default), `hand`, `glide`, `soft`, `fall`, `cut`. `flat: true` no springing back. The first move of a closed film: `at: 0, curve: "cut"`. Open in the reverse order, or all in one move.
- **Poses** name only what changes: `x y on rot s lift tip turn len curve`. The default curve is `glide`. `live: (f, rest) => ({ ... })` for motions that keys cannot say; return `{}` outside their frames.
- **says**: `x`, `y` in sheet pixels, `y` is the baseline of the first line (`\n` for more, `lead` their distance as a multiple of `size`, 1.1). `side: "back"` as read after `turn: 180`. `seen: ["pocket", "flap"]`: x, y are meant on the sheet as it lies when these folds are closed; the kit finds the panel, the side and the direction; with `side: "back"` x is measured from the right edge of the flat sheet. It prints on one panel; a word over the edge of a pleat is printed twice, once for each panel, both `set: true`. `in`, `out`, `how: "stamp" | "write"`, `rot`, `color` (a name of `look` or hex), `last` (frame of the last spoken word), `set: true` (may be cut or tiny, not checked), `within: "stub"`.
- **marks**: `rule x y w h`, `box x y w h r line`, `ring x y r line`, `disc x y r`, `holes from to r gap`, `path d x y s`; same extras as says, `rot` turns about the middle.
- **more**: further sheets by name, each `{ show: [from, to], sheet, poses }` and, if it folds, `forms acts moves live`. Draw each with `<Sheet name="stub">`; order in the JSX is depth. Its printing stands in the film's own `says` and `marks` with `within: "stub"`.
- **lens**: `{ at, v: [x, y, zoom], len, curve }`; x, y is the world point in the middle of the picture.

## Parts, one line each

```tsx
<Scene film={film} f={f}><Sheet film={film} f={f} /></Scene>
<Sheet film={film} f={f}>{(s) => <Stamp film={film} s={s} f={f} at={120} x={380} y={600} w={420} h={180} rot={-6} />}</Sheet>
<Sheet film={film} f={f} between={{ fold: "left", node: <Sheet film={film} f={f} name="note" shadow={0.4} /> }} />
<Sheet film={film} f={f}>{(s) => <Stamper film={film} s={s} f={f} hits={[{ at: 90, x: 200, y: 300 }, { at: 106, x: 560, y: 300 }]} w={260} h={140} />}</Sheet>
<Words film={film} f={f} text="Mailinfra" y={1180} size={120} at={500} color="paper" />
```
| Form | Folds, in order | Notes |
|---|---|---|
| `card(w, h, n, dir)` | `p1` lowest .. | under: the top panel is the cover; over: its back is |
| `zigzag(w, h, n)` | `z3 z2 z1` | one move for all |
| `pleat(w, y0, y1)` | `back tuck` | one move; the band from y0 to y1 disappears; `pleat(H, x0, x1, "upright")` takes a piece out of one line ("Ten minutes or" becomes "Tenor") |
| `gate(w, h)` | `left right` | meet in the middle |
| `quarter(w, h)` | `across down` | |
| `halves(w, h, n)` | `low mid leaf` | 1, 2, 4, 8 fields, opened last first |
| `letter(w, h, { side, flap, over })` | `sideL sideR cornerL cornerR pocket flap` | sheet 1.4 to 1.7 times as high as wide; `letterBox(w, h, same)` gives `on`, `w`, `h` |
| `envelope(w, h)` | `left right bottom top` | returns `{ outline, folds, on, at, w, h }` |
| `plane(w, h)` | `cl cr dl dr half wing wing2` | flying: all 1, wings 0.5, then `flight` |
| `page(x, h, { bend, from })` | `page` | turns about the upright line x |

Two halves: `const [a, b] = cut(rect(W, H), { y: 340 }, { holes: 28, r: 7 })`, one `outline` each in `more`, both with the pose, the folds and the words the whole had, `show: [T.tear, T.end]`; the whole gets `show: [0, T.tear]`. All three stand in the JSX. `live: (f, rest) => (f < at ? {} : tearOff(f, at, rest, [W, 340], { to: [80, -1300] }))`; the corner is the last hole that holds. `shift(folds, dx, dy)` moves a ready form to a half.
A stamped block with a word in it: a mark `{ kind: "path", d: slab(cx, cy, w, h, rot, { r, line }), how: "stamp", in }` and a say with `on: "<colour of the block>"` for the contrast check; `wear: 0` for even ink. `over: true` on a say printed across creases on purpose; it must still be readable whole once. `fit(text, width, max, { font, wght })` gives the size for a width.
Others: `blend(poseA, poseB, t)` to hand a `live` motion over without a jump, `drift(f, at, len, rest, high)`, `flight(points, f, at, len)` with points `{ x, y, s, roll, lift }` in world pixels, `tap(f, at, px)` for `lift`, `spotOf(film, f, [x, y], name)` world place of a sheet point, `solve(film, f)`, `tint(a, b, t)`, all curves as `(f, at, len)`.

## Checks and traps

- "tears": a fold runs across one that is still moving. Start it later, or finish the first sooner (`len` 9). "form changes": open everything 13 frames before the act.
- The list "when each word can be read" is the film as a reader gets it. Read it aloud.
- **An old crease through a key word** looks like a strike-through. Put all forms on the same rows, words between them; `look.crease: 0.4` makes creases fainter when a word must run over them (`over: true`).
- **The wrong sentence comes back** when the sheet has to be flat for the next form. Turn it first and fold from the back.
- **A word seen too early** kills the joke: give it an `in` while its side is hidden.
- Holes: paper that is folded away behind them shows its back colour. Cover them with discs of ground colour (`reel252/index.tsx`).
- `letter` and `card` show the *back* outside. Pick the back colour for the end of the film.
- **Three quiet cards in a row** (253, 338 to 462): each new panel must also change the shape of the sheet.
- Text on the back is mirrored for you with `turn`; with `tip: 180` write `side: "back"`, `x: W - x`, `y: H - y`, `rot: 180`. A sheet that flies needs `lift` for its shadow.
- Steps in the shadow on a strong ground: `GRAIN=3` before `flow_render.sh`.
- Digits are refused by `flow_check`: write numbers as words.

## Other subjects

- **A village pool, "Closed for winter."** A notice of four rows: Closed / until the water / is warm / again. A pleat takes the middle: "Closed again." Opened once more by the first sun, it turns over: "In." Moss, cream, pale pink; Literata.
- **A repair cafe, "Do not throw it away."** A form is crossed by a fold, folded small, dropped. It lies there; a corner lifts. Opened again, the folds have joined "Throw" and "it to us". Slate, bone, mustard; Aleo.
- **A night train, "Sleep through the border."** A ticket with a stub. The stub is torn by nobody at a quiet moment; the longer half turns over and is a bed sheet with one word, "Good morning." Plum, ivory, brass; Besley.
