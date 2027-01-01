# Plan of the kit `clean-slice`

Design against this. Names below will not change; details may grow. Ready signal: `ENGINE-READY.md`.

## Look
One ground, one dark ink, one signal colour. One very heavy face, lower case or capitals. Every cut of a film lies at one angle (or that angle and upright).
A cut takes real outline geometry apart: parts are closed solids. Whole means whole: no seam. The cut is a hair of ground (`kerf`, 6 px).
Small text lives in an opened cut, parallel to it. Nothing fades.

## Film file `studio/src/v4/reel<NN>/film.ts`
```ts
export const film: Film = {
  id: "285-hinglish-clean-slice", frames: 780,
  look: { ground: "#40C4BE", ink: "#3A2418", signal: "#FFF3DC", face: "geologica", kerf: 6, angle: -9 },
  bodies: [
    { id: "copy", word: "copy", x: 540, y: 960, size: 420, in: 60, out: 150, cuts: [{ at: 0.5 }],
      moves: [
        { at: 70, len: 7, do: "cut" },                         // the blade runs through (a hair opens behind it)
        { at: 80, len: 10, along: [60, -60] },                 // one value for each part, from the top; px along the cut
        { at: 80, len: 10, apart: 160 },                       // gap opens across the cut
        { at: 120, len: 8, along: 0, apart: 0, curve: "click" },   // joins, whole again
      ] },
    { id: "inside", word: "Clean.", size: 110, gap: ["copy", 0] },   // a line that lives in gap 0 of "copy"; seen only as far as the gap is open
  ],
  camera: [...], rest_from, bed, sounds,
};
```
- **Body**: `id`, `word` or `form` (`rect(w,h)`, `disc(r)`, `bar(w,h)`, `frame()`, any polygon), `x y` (base line, middle; `align`), `size` (height of a capital), `ink`, `in`, `out`, `cuts`, `moves`, `part inks`, `with: ["slab", 1]` (rides on a part of another body), `behind`.
- **Cut**: `{ at, angle }`: `at` 0 to 1 is the share of the ink height (upright cuts: of the width), or `after: "do"` for an upright cut between two letters. Two to six strips. Cuts of different angle give cells, numbered from the top, then from the left.
- **Move**: `at`, `len`, `curve`, and any of `along`, `apart`, `x`, `y`, `s`, `rot`, `ink` (a number for all parts or a list; `part: 1` for one only).
  Curves: `soft glide hand fall even cut click jam`. `click` = quick and stops dead. `jam` = sticks half way, trembles and stays.
  `do: "cut"` blade runs through; `do: "hit", part, by` a blow that moves it by a few px and comes back; `do: "turn", to: "bodyId"` a strip turns over its long axis and shows the strip of another word; `do: "heal"` closes the hair.
- **Helpers** that return bodies or moves: `trade(a, b, at)` the strips of one word leave along the cut, those of the next arrive and click; `graft(top, bottom)` half of one word on half of another; `split(word, after)` parts that go separate ways and become words of their own; `louvre(n, step)` strips fan out; `frame()` cut divides the whole picture and shows the next ground.

## Checks `tools/slice_check.ts`
Names and values, slivers (and the nearest place for the cut that has none), largest offset at rest at which the word still reads, text in gaps fits, safe area, overlaps, joins really whole, digits, when each word can be read.

## Lead film 284, so stay away from it
Pale grey, charcoal, orange. Suspects are opened and are clean; the frame itself is cut open and holds too much. Cuts at -9 degrees. Face: Libre Franklin. The end: two halves that do not meet until the last second. B: other angle, other face, jam as the signature.
