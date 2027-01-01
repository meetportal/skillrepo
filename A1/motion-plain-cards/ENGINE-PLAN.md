# Engine plan, motion-plain-cards

Design against this. Names stay; numbers may still move. `ENGINE-READY.md` comes when it runs.

**Look.** A table seen from straight above. Cards of one size and one radius, one word (or one plain form) each, a real thickness, one short shadow that grows with height, one strong flat ground. No suits, no pips, no corner marks, no pattern on the back (a back is one flat colour, or one word). Everything is drawn as vectors through a true 3D mapping, so words on turning and bending cards stay sharp.

**How it thinks.** A film is data: `cards` (the cast) and `moves` (what happens to them). You rarely write a single move: deals, fans and shuffles are functions that return lists of moves. Pixels of a 1080x1920 picture, y down, degrees clockwise, frames at 30 fps.

```ts
import { Film, deal, fan, square, flip, grow, stack, row } from "../kits/plain-cards";
export const film: Film = {
  id: "289-hinglish-plain-cards", frames: 780,
  look: { ground: "#7FC4EA", card: "#FFFFFF", ink: "#3A1E12", back: "#FFFFFF", font: "hanken", w: 520, h: 728, r: 40 },
  cards: [
    { id: "news", word: "Bounce", x: 540, y: 860, z: 1 },                 // first pose; x y rot z turn h w s
    { id: "b", word: "Reply", back: { word: "Kal" }, color: "#F2765A", ink: "#FFFFFF", y: 2400 },
  ],
  moves: [
    ...deal(["news", "b"], { at: 10, each: 8, from: [540, 2500], to: stack(540, 860, { mess: 0.5 }) }),
    ...flip("b", { at: 60 }),
    { card: "b", at: 90, len: 20, to: { x: 300, rot: -8 }, lift: 120, curve: "glide" },     // the single move under all of them
  ],
  texts: [], camera: [], bed: [], sounds: [], rest_from: 690,
};
```

**Card**: `id`, `word` (may have `\n`), or `form`, `size` px (left out: as large as the card allows), `color`, `ink`, `back: { word, form, color, ink }`, `faces: [{ at, word }]` (the word changes, only while face down), `wear`, `w h r` for one that differs, and the first pose.

**Pose, every channel can be moved**: `x y` middle, `rot` degrees, `z` layer (whole number, higher lies on top), `turn` 0 face up, 180 face down, `h` height over the table in px (makes shadow and size), `s` scale, `w h-size (hh) r` the size of the card itself, `swing` degrees round a pivot `px py`, `bend`, `curl`, `wear` 0 to 1, `fs` size of the word, `wx wy` its place on the card.

**Places** (each gives one pose per card, bottom card first): `stack(x, y, { mess, seed })`, `row(x, y, { gap })`, `column`, `grid`, `heap(x, y, { spread, seed })`, `arc`.

**Actions** (each gives moves): `deal` from a point to places, one after the other; `gather` back to a stack; `fan` and `unfan` round a true pivot; `flip` with thickness; `square` two taps and the pile is exact; `riffle`; `overhand`; `cut` the deck; `pull` one card out of the middle; `tuck` one card back in; `swipe` the front card goes to the back; `carousel` a row steps on; `grow` a card becomes the ground, `shrink` the way back; `slump` the pile slides over; `push` one card pushes others; `peek` a corner is lifted; `toss` away with friction.

**Words on the table**: `texts: [{ say, x, y, size, at, out, color }]`, they lie under the cards: a card that moves off shows them.

**Order of layers**: the kit looks for the frame in which a card is clear of the others before its layer changes. `cards_check.ts` faults every frame in which a layer jumps while cards touch, a word that changes while it can be seen, text too small, too short, covered or outside, and lists when each word can be read.

**Sound**: contacts are made from the moves (`card`, `snap`, `slide`, `tap`), you add notes and the bed.

**Folder**: kit `studio/src/v4/kits/plain-cards/`, starter `studio/src/v4/starter-plain-cards/`, `tools/new_reel.py --from plain-cards --id 289-hinglish-plain-cards --comp <Comp>`, fonts as outlines by `tools/type_outlines.py`, sound and render tools as in `motion-ink-line`.

The lead's film takes: a card that is worn by being played, one that stays home while plain ones go out. Typeface of the lead's film: a heavy old style serif; take a grotesque.
