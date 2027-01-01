# motion-guide-lines: engine plan (film B designs against this)

**Look.** One flat ground. Guides are even hairlines, 3 px (never under 2 px on screen), in one quiet tone; `strong` guides 4 px in the darker ink. One solid colour for what is decided, one accent if the film needs it. Labels are words, never digits. No grid, no blueprint. The construction is *true*: a solid is a region that the guides bound, worked out by geometry, never a finished letter with lines laid on it. The check measures this.

**Film = one data file**, `studio/src/v4/reel<NN>/film.ts`, drawn by `<GuideFilm film={film} f={f} />`. Kit folder: `studio/src/v4/kits/guide-lines/`, everything imported from its `index.tsx`.

```ts
export const film: Film = {
  id: "301-hinglish-guide-lines", frames: 780,
  look: { ground: "#...", line: "#...", ink: "#...", solid: "#...", accent: "#...", font: "jost" },
  vars: { r: [{ at: 0, v: 120 }, { at: 60, v: 200, len: 20, curve: "hand" }] },   // named numbers that move; any geometry may read them
  items: [ ... ],                    // back to front
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 90, v: [540, 820, 1.6], len: 24 }],
  rest_from: 690, bed: [...], sounds: [{ f: 40, s: "tick", note: "D4", db: -24 }],
};
```
Pixels, y down, angles in degrees: 0 right, 90 down, -90 up.

**Items** (each has `id`, `at`, most have `len`, `curve`, `out: { at, len }`, `move: [...]`, `with: "<id>"`):

| Item | Key | |
|---|---|---|
| Line | `line: [[x, y], [x, y]]`, `over: 60` | grows from its middle or start, runs past its ends by `over`; `trim: { at, len, over: 0 }` cuts it back |
| Circle | `circle: [x, y, r]`, `start: -90`, `compass: true` | `compass` shows the centre point and the swinging radius |
| Arc | `arc: [x, y, r, from, to]` | |
| Path | `path: shape` | outline of any shape as a guide |
| Point | `point: [x, y]` | small mark, centre or crossing |
| Measure | `measure: [[x, y], [x, y]]`, `label: "apart"`, `off: 40` | two ticks, a line, a word |
| Solid | `solid: shape`, `fill: "grow" "sweep" "flood" "rise" "cut"`, `from: [x, y]` or angle, `ink: "solid"` | `sweep` runs round a centre, `flood` spreads from a point, `rise` from below |
| Text | `say: "Small parts."`, `x, y` base line, `size`, `align`, `how: "rise" "cut" "wipe"` | `rise` comes out of its base line |
| Group | `group: true` | something for others to be `with`: a page that is turned away |

Every geometric value may be a function of `vars`: `circle: (v) => [540, 800, v.r]`, `solid: (v) => ring(540, 800, v.r, 60)`. So a pulled handle really changes the curve.

**move**: `[{ at, len, x, y, rot, s, curve }]`: `x, y` is a shift from where it was drawn, `rot`, `s` about `pivot: [x, y]`. `along: { path: [[x, y], ...] or arc: [x, y, r, a0, a1], at, len, curve }` sends it on a way.

**Shapes** (true regions): `disc(x, y, r)`, `ring(x, y, r, w)` (r is the middle of the stroke), `bar(a, b, w)`, `arcband(x, y, r, w, from, to)`, `box(x, y, w, h)`, `poly(points)`; `join(a, b)`, `cut(a, b)`, `common(a, b)`.

**Geometry**: `meet(a, b)` for lines and circles (all crossings), `tangents(point, circle)`, `bridges(c1, c2, "outer" or "inner")` (common tangents), `fillet(line, line, r)`, `polar(x, y, r, angle)`, and for balls: `contact(from, angle, r, target)` (where the moving ball stands when it touches), `after(from, angle, r, target)` (the two ways after the hit).

**Letters**: `word("Mailinfra", { x, y, height, weight, align })` gives real parts, each with its own guides (circles, axes, base line, x height). `letter("a", ...)` the same for one. Parts can move on their own.

**Curves**: `even glide soft hand fall roll cut`. `roll` slows down like a ball on a floor.

**Lead film 300 takes**: a word that falls into sorted parts; an @ built of four circles of one measure; one small dot left over, which at the end is the dot of an i; a page swept away. Jost as typeface. Light stone, graphite, ultramarine. Please take another face and other moments.
