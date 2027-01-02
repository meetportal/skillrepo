# motion-plain-signs: engine plan

**Look.** Solid flat pictograms cut from blocks. Every sign is two to five blocks and **between two blocks there is always the same gap** (1.5 units). Grid 32 units (-16 to 16, middle 0,0), ink inside -14 to 14. Two weights: heavy 6, light 3. Flat ends, sharp wedges, radius 1.5 on blocks. One wedge (a solid triangle) is arrow head, flap of an envelope, roof. One sign at a time at 600 to 1000 px, three flat colours: `ground`, `ink`, `paper`.

**Kit** `studio/src/v4/kits/plain-signs/`
- `signs.ts`: the signs as data. `"folder"`, `"folder:open"`: name and state. 40 signs or more: arrow (right left up down back corner), letter, folder, page, door, stairs, posts, limit, clock, sun, calendar, bell, lamp, tick, cross, bin, cup, umbrella, chair, bed, ladder, flag, plug, house, bridge, boat, drop, scales, lock, window; for a station: train, track, platform, case, ticket, signal, loudspeaker, bench, lift.
- `morph.ts`: part to part by matched corners and radii, true turning for parts that only turn, splits (one block becomes three) and joins. `part: { head: "flap" }` says what becomes what.
- `film.ts`, `index.tsx`: `<SignFilm film={film} f={f} />`. `type.ts`: type as outlines, faces `atkinson` (film 314), `radio` (suggested for 315), `reddit`, `lexend`.

**Film file** (pixels, y down)
```ts
export const film: Film = {
  id: "315-hinglish-plain-signs", frames: 800,
  look: { ground: "#FFC700", ink: "#111111", paper: "#FFFFFF", accent: "#FF6A13", font: "radio", wght: 800, track: -0.01 },
  signs: [
    { id: "a", sign: "folder", x: 540, y: 820, size: 800, at: 0, in: "grow",
      do: [
        { at: 40, len: 12, to: "folder:open" },                 // one clean change, how: "morph" | "flip" | "slide" | "cut"
        { at: 60, len: 16, act: "hop" },                        // hop bump refuse tip nod drop press ring spin peek push
        { at: 90, len: 18, x: 300, y: 600, size: 400, rot: 90 } // goes somewhere, grows, turns
      ], out: { at: 200, how: "drop" } },
    { id: "b", sign: "train", plate: "round", ... },           // on a plate; grid: { cols, rows, dx, dy, wave } for many
  ],
  words: [{ id: "w", say: "Way out", x: 90, y: 1180, size: 180, at: 10, out: 80 }],
  view: [{ at: 0, v: [540, 960, 1] }], grounds: [{ at: 300, color: "ink" }],
  rest_from: 700, bed: [...], sounds: [...],
};
```
**Checks** `tools/signs_check.ts` (names, weight of each sign, reading time, safe area, digits, how long a sign stands) and `tools/flow_check.py`.

Film 314 uses: arrow, folder, letter; the head of an arrow that changes sides; a plate "Occupied" that ends as "Vacant"; the envelope that is the M of the name. Keep 315 clear of those.
