# Engine plan: motion-shape-posters

For the machines of films B (247) and C (248). Names below are fixed; parts may be added, not renamed.

## Look

- Every resting state is a flat poster you would print: 2 to 7 shapes (or one pattern of equal shapes) in at most 4 flat colours, plus at most two sizes of type. No outlines, shadows, gradients, textures.
- Shapes are cropped by the frame on purpose (at least a fifth of the shape outside) or stay clear of the edge. Never just touching it.
- One poster is symmetrical at most once per film. Weight sits off centre, the empty part is as designed as the full part.
- Small grotesque for the sentence (56 to 84 px), one or two very large words (240 px and up) in the whole film.
- The shapes say the line. If the poster still works with another sentence, it is decoration.

## Grid and units

Frame 1080 x 1920 = 9 x 16 units of `U` = 120 px. **All positions and shape sizes are in units**, type size in px. Halves and quarters of a unit are fine.

## Films do not share

| | A 246 | B 247 | C 248 |
|---|---|---|---|
| Typeface | Schibsted Grotesk (`schibsted`) | Host Grotesk (`host`) | Bricolage Grotesque (`bricolage`) |
| Palette | oxblood, pink, tangerine, cream | free, cool side (for example cobalt, mint, marigold) | free, earth side (for example turmeric, leaf green, brick) |
| Main form | equal discs, two fields | quarters, tiles, a different idea per poster | blocks and bars, plan view |
| Signature | fifteen discs become a stair | choose your own | choose your own |

## The one form

Every shape is a rectangle with four corner radii, so any shape can become any other on one curve and stay clean:
disc = four full corners, half = two, quarter = one, leaf = two opposite, square and bar = none, capsule = bar with full corners. `ring` cuts a hole.

```ts
type Form = { x; y; w; h;            // centre and size, units
              r: [tl, tr, br, bl];   // corner radii, units
              turn: number;          // degrees, normally multiples of 90
              hole?: number };       // 0 to 1, share of the size that is cut out
type Shape = Form & { id: string; fill: string /* palette key */; from?: string | string[] };
```

Builders (`kits/shape-posters/form.ts`): `disc(id, cx, cy, r, fill)`, `ring(id, cx, cy, r, hole, fill)`, `half(id, cx, cy, r, side, fill)` (centre of the full circle, side "top" "right" "bottom" "left"), `quarter(id, cx, cy, r, corner, fill)` (corner "tl" "tr" "br" "bl", cx cy is the centre of the full circle), `square(id, x, y, s, fill)`, `bar(id, x, y, w, h, fill, round?)` (top left corner), `leaf(id, x, y, s, "tl" | "tr", fill)`, `grid(id, cols, rows, fn)` for patterns.

## A poster and a film are data

```ts
type Words = { text; x; y; size; wght?; align?: "l" | "c" | "r"; fill; track?; pairs?;
               at?: number | number[];   // frames, one per word if taken from the voice
               out?: number; big?: boolean };
type Poster = { name: string;
                at: number;              // frame where the change INTO this poster starts
                len?: number;            // frames each shape travels, default 20
                stagger?: number; order?: "left" | "right" | "top" | "bottom" | "near" | "far" | "list";
                path?: "straight" | "grid" | "arc";
                ground: string;          // palette key
                groundFrom?: string;     // id of the old shape that grows into the new ground
                shapes: Shape[]; type?: Words[]; acts?: Act[]; overlaps?: Overlap[]; exchange?: Exchange };
type Film = { id; frames; face; palette: Record<string, string>; posters: Poster[] };
```

`<Posters film={film} f={f} />` plays all of it. Own drawing goes in as children, or `under`.

## The solver: `solve(a, b)`

1. `from: "id"` in the new poster names the parent. Several children with the same parent = **split**, cut exactly where the parent allows it (disc to halves to quarters, block to cells). `from: ["a", "b"]` = **merge**.
2. Same `id` = the same shape goes on.
3. The rest is matched by colour, distance and size. Spare new shapes split off the nearest one of the same colour, spare old ones merge into it, or leave by the nearest edge.
4. `groundFrom` grows a shape until it is the ground. `from: "ground"` lets the old ground shrink into a shape.
Turns take the short way round in quarters. Colours never cross-fade: a new colour sweeps across the shape while it travels.

## Other parts

- `Exchange`: a region (any form, moving) in which palette keys are swapped, for shapes and type: an edge, a flood, a window.
- `Overlap`: the shared part of two shapes in a third colour.
- `Tiles`: a fixed grid of cells that turn by quarters or change their corners in a wave.
- `flood`, `share` (discs in a row trade width), `fall` (gravity to a contact frame), `acts` (a shape moves within its poster).
- `PosterType`: type from outlines, exact ink edges, from the gradient-flow kit.

## Files

`studio/src/v4/kits/shape-posters/` (`form.ts`, `solve.ts`, `index.tsx`, `faces.ts`), starter `studio/src/v4/starter-shape-posters/` (`film.ts` data, `index.tsx`, `entry.ts`), check `tools/poster_check.ts` (runs on `film.ts`: balance, margins, contrast, symmetry, gaps, reading time, difference to the poster before, plus a sheet of all posters). Sound and render: `tools/flow_sound.py`, `tools/flow_render.sh` unchanged.

Keep your posters in `film.ts` in this format and you can draw them before the kit is there.
