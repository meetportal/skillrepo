# Engine plan: motion-peel-off

Kit folder `studio/src/v4/kits/peel-off/`, starter `starter-peel-off`, tools as in the sister skills (`new_reel.py --from peel-off`, `peel_check.ts`, `flow_check.py`, `flow_sound.py`, `flow_render.sh`). All is drawn as outlines in SVG, so print bends exactly with the sticker.

## Look
Flat labels in few strong colours on one flat ground. Fine soft sheen, hair of a shadow at the edge, nothing else until something lifts: then a true cylinder curl, pale back, short soft shadow. Large type. No texture, no photo, no hand.

## Film file
```ts
import { film as F, peel, curl, snap, rip, press, slap, straighten, carry } from "../kits/peel-off";
export const film: Film = {
  id, frames,
  look: { ground, ink, back, font, light? },
  stickers: [ ... ],   // list order is layer order, last on top
  texts: [ ... ],      // printed on the ground, always under every sticker
  moves: [ ...rip("shortcut", { at: 40, from: "tr" }), ... ],
  camera?, rest_from, bed, sounds,
};
```
**Sticker** `{ id, shape, color, x, y, rot, word?, size?, ink?, print?, back?, on?, tear?, clear?, patch?, at?, out? }`, x and y are its middle.
- `shape`: `label(w, h, r)`, `dot(d)`, `strip(w, h)`, `burst(d, n)`, `cut("Word", size, edge)` die cut round its own word, `sheet()` the whole frame (a ground that can be peeled), `pile([...])` many as one, `loops` own outline.
- `word` + `size` + `ink` for one text in the middle; `print: [{ say | form, size, x, y, color, font }]` for more.
- `back: { color?, say, size, x, y, ink, stop }`: print on the back, placed as it is read when the peel rests at `stop`.
- `on: "other"`: sticks on that sticker and bends and leaves with it. So a whole scene can go with its ground.
- `tear: { at, rough, seed }`: comes off up to there, the rest stays. `clear`: see-through tape; `takes: text id` lifts that text off the ground.
- `patch`: the cleaner place it leaves behind.

**Text** `{ say, x, y, size, color, font, at, out }`.

**Moves** (each gives keys for one sticker; `at`, `len` in frames; `from` is a corner "tr" "br" "bl" "tl", an edge "t" "r" "b" "l", or degrees)
| | |
|---|---|
| `curl(id, { at, from, to: 0.2 })` | a corner lifts and stays |
| `peel(id, { at, len, from, to })` | fold line goes to share `to` of the way, 1 is just free |
| `snap(id, { at })` | falls back flat |
| `rip(id, { at, from, slow, len })` | slow start, sudden release, out of the frame |
| `press(id, { at, len, from })` | laid on with one stroke, air goes out before it |
| `slap(id, { at })` | put on at once |
| `straighten(id, { at, rot })` | crooked, put right |
| `slide(id, { at, x, y })`, `carry(id, { at, x, y })` | moved on the ground; taken off and stuck on elsewhere |
| `bubble(id, { at, x, y, to })` | air under it, pushed out |

Contacts make their sounds by themselves (peel noise follows the speed of the fold). `peel_check.ts` says when each word can be read, finds layer errors, peels that uncover nothing and words nobody can read, and writes `reels/<id>/film.json`.

## Lead film 322 takes
Typeface Gabarito. Palette apricot, ultramarine, white, lemon. A sticker that covers only the last word of a sentence; the truth printed on the back; a pile that comes off as one; the whole first ground peeled off at the turn; under "Replies" stands the same word; a label carried from over the price to beside it. B please choose other ones: free are strip through the frame, torn rest, clear tape that takes a word, bubble that will not go, sentence in layers of one colour, peel stopped by itself.
Faces in the kit for B: bricolage, onest, rubik (or make your own with `tools/type_outlines.py`).
