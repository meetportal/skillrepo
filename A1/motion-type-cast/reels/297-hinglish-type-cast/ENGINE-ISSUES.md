# From film 297 to the kit: new parts, all in general form, nothing renamed

In `kits/type-cast/film.ts`, `index.tsx` and `tools/cast_check.ts` on this branch; film 296 is not touched by them.

- `exit: "topple"` (18): the whole line falls over the corner of its foot, right, or left if it leans left.
- `tip: [{ at, len, rot, curve }]`: the whole line leans on the corner of its foot. One line: `tip: [{ at: 125, len: 16, rot: 2.2 }]`.
- `enter: "knock"` (5): slides in from the left at full speed and stops dead. The `x` is where it touches; `moves` takes it on.
- `exit: "shoved"`: pushed out by a ground that comes with `how: "right"` or `"left"` at the same frame.
- `open: [{ at, len, px }]`: the letters of a row step apart, `px` more between two; the first stays.
- `recast: [{ at, word: "*", to, how: "blend" }]`: the whole line changes its face at once.
- Grounds: `top`, `bottom` keep one to a band (a floor: `{ at: 0, colour, top: 1290 }`), `from` is where a rising or sinking one starts. `behind(film, f, x, y)` gives the colour behind a point; the contrast check now uses it and only reports what lasts longer than ten frames.
- `shove: "c1"`: this line keeps its front on line `c1` while that one topples, until it has come to its own `x`. With `enter: "knock"`; `at` five frames before the other one's `out`.
- `under: { at, colour }`: from frame `at` the letters show in `colour` where a ground of their own colour comes over them (the floor rises, the name turns white in it).
- `climb` with `y` on the same height makes a tower that always stands on the floor while it grows.
- `deep: true`: with `enter: "rise"` or `exit: "sink"` there is no clip, the letters come out of a floor of their own colour.
- **Fault mended:** `climb` was worked out after `moves` and held back every move downwards: the line froze, then jumped. Now `climb` comes first and `moves` on top of it.
- A ground that comes in reaches the far edge a little earlier: before, a hair of the old ground stood there for five frames.
- Trap: a line that gives way must start two or three frames before the next one comes, else they lie on each other for a frame. `cast_check` only looks at pictures at rest.
- Face `archivo` (width 80, weight 640): upright and solid. `shrikhand` + `archivo` are 1.85 apart.
- `tools/add_face.py` needs `skia-pathops`; worked at once.
