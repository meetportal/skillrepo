# Engine plan: motion-echo-type

**Look.** One heavy sans, rows of one word with exactly equal steps, one ink on one ground, one accent that only ever belongs to the odd row. All letters are true outlines (no font loading), so every row is measured to the pixel. Rows can be solid, outline (3 px or more) or `edge` (a rim of ground colour, so echoes may overlap tightly and still read).

**How the kit thinks.** A film is data: a list of stacks. A stack is one word and its echoes. Row 0 is the voice itself, rows 1, 2, 3 are its echoes: each does what row 0 did, `lag` frames later. Everything else is a law over the row number.

`studio/src/v4/kits/echo-type/`: `film.ts` (types, `poses(film, f)`), `index.tsx` (`<EchoFilm film f>`), `ease.ts`, `faces.ts` with `faces/*.json`, `gallery.ts`. Starter `studio/src/v4/starter-echo-type/`. Check `tools/echo_check.ts`.

```ts
export const film: Film = {
  id: "282-english-echo-type", frames: 800,
  look: { ground: "#EAD9B8", ink: "#16264F", accent: "#D9430B", face: "block" },
  grounds: [{ at: 300, ground: "#16264F", ink: "#EAD9B8" }],       // hard change of colour
  stacks: [{
    id: "crowd", say: "BOARDING", x: 540, y: 700, width: 940,      // or size: height of a capital in px. y: middle of row 0
    rows: 1, step: 1.25, dir: "down", lag: 2,                       // step in heights of a capital; dir up down both
    at: 0, out: 300,
    keys: [{ at: 10, len: 20, rows: 8, curve: "soft" }],            // any number may be keyed: x y size rows step squeeze drift taper rot lag fade
    change: [{ at: 60, say: "DELAYED", how: "blind", each: 2, from: 0 }], // the new word runs through the rows as a wave
    odd: [{ row: 3, at: 90, len: 12, x: 1200, ink: "accent" }],    // one row (number, [list], "others", "all") does something else
  }],
  camera: [{ at: 0, v: [540, 960, 1] }],
  rest_from: 720, bed: [], sounds: [],
};
```

| Part | Prop |
|---|---|
| Opens and shuts like a blind | `rows` keyed; a row unfolds from a flat line |
| Flatter towards one end | `squeeze: 0.8` each row 0.8 as high as the last |
| Pressed flat against a gate | `gate: { y, reach, flat }`: rows are squashed by nearness to a line |
| Lag, follow a way | `lag`, `path: [[x, y], ...]` with key `go` 0 to 1 |
| Drift apart, lean | `drift` px a row, `step` keyed |
| Dies away | `taper`, `fade` |
| Runs together into one word | `step` keyed to 0 |
| Wave of a new word | `change` |
| Row leaves, stops, missing, turns | `odd` with `x y rot scale say ink hide still` |
| Wall | `across: { gap, shift, run }`; `odd` with `col` |
| Loudness | `rows` keyed by the beat, `loud([[frame, rows], ...])` |

Faces: `block` (tall capitals, film A 282), `tight` (lower case with little air, for film B), `round` (wide and friendly). `tools/add_face.py` adds another open face.

Film A (282) takes: sand, ink blue, orange; capitals; crowd pressed flat against one gate; BOARDING becomes DELAYED row after row; "RE: RE: RE:" as the good echo. B stays clear of these.
