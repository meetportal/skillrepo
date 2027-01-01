---
name: motion-echo-type
description: First version, see ENGINE-READY.md. One word says itself again and again and the repeats mean something.
---

# motion-echo-type

A film is a list of stacks. A stack is one word (`say`) and its echoes. Row 0 is the voice, rows 1, 2, 3 are its echoes. Repeats say "again", "all", "a crowd", "still waiting", "louder"; never decoration.

Full first example: `studio/src/v4/starter-echo-type/film.ts`. Every law on one sheet: `kits/echo-type/gallery.ts` (frames 30, 45, 60).

- **Stack**: `id say x y` (middle of the letters of row 0), `size` (height of a capital in px) or `width` (px), `rows`, `step` (1.2: from row to row in heights of a capital; lower case with g or y needs 1.45), `dir` "down" "up" "both", `align` "l" "c" "r", `at`, `out`, `ink` ("ink" "accent" "ground" or a colour), `face`, `track`, `justify` px.
- **Laws over the rows**: `squeeze` 0.86 each flatter, `taper` 0.8 each smaller, `fade` 0.2 each paler, `drift` px to the side, `lag` frames later, `outline` px (3 at least), `edge` px rim of ground so that tight echoes (`step` 0.45) still read, `front: "last"`.
- **keys**: `{ at, len, curve, ...any of x y size rows step squeeze drift taper rot lag fade go run gateY reach flat }`. `rows` 1 to 8 opens like a blind, back to 1 shuts it, to 0 and the word is gone.
- **change**: `{ at, say, how: "blind" | "push" | "cut", len, each, from, row, ink }` a new word runs through the rows, `each` frames from row to row.
- **odd**: `{ row, col, at, len, curve, each, x, y, rot, s, high, ink, hide, still, outline }` one row (number, list, "all", `{ not: 3 }`) does something else; x and y are added to its place; `still: true` it stops while the others go on.
- **gate**: `{ y, reach, flat, side, past }` rows are pressed flat near the line y. `past: "free"` lets them through to the other side.
- **across**: `{ gap, shift, alternate }` a wall; slide it with `run`.
- **path**: `[[x, y], ...]` with key `go` 0 to 1 and `lag`; `lean` turns with the way.
- **grounds**: `{ at, ground, ink, accent }` a hard change; with `from: y, len` the new ground opens from a line.
- Helpers: `loud([[frame, rows], ...])`, `centred(y, size, rows, step, dir)`, `sizeFor(say, width, face)`, `widthOf(say, size, face)`.
- Curves: `even glide soft hand fall cut`.
- Sounds may echo too: `{ f, s: "tap", note: "E4", times: 5, each: 3, decay: 2 }`.
