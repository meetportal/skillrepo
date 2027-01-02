# motion-water-line: engine plan (for film B)

**Look.** One flat liquid, one exact surface. Vessels are fine outlines or there is none and the frame itself holds the liquid. Large type stands dry, stands in it, floats, rides the wave or lies under it. What is under the surface changes colour exactly at the line. Type in the colour of the ground is **unseen until it is wet**. No splash, no shine, no gradient, no bubbles for decoration.

**How it works.** Everything is data in `film.ts`. The physics (volume, level, slosh, floating) is worked out from that data in memory, the same in every render; nothing to bake. `tools/tide.ts` reads the same data, prints levels, overflows, landings, reading times and writes `reels/<id>/film.json` for the sound and the checks.

## film.ts

```ts
export const film: Film = {
  id: "319-hinglish-water-line", frames: 780,
  look: { ground: "#F6D9DC", water: "#E5482F", ink: "#1E2A5A", wet: "#F6D9DC", accent: "#1E2A5A", line: 9, font: "nunito", wght: 900, wdth: 100 },
  vessels: [ ... ], pours: [ ... ], drops: [ ... ], pipes: [ ... ], marks: [ ... ], words: [ ... ],
  lens: [{ at: 0, v: [540, 820, 1] }], grounds: [["ground", 0]],
  bed: [], sounds: [], rest_from: 700,
};
```
World pixels, y down; at zoom 1 the frame is 1080 by 1920. **Levels are always shares of the vessel: 0 empty, 1 the rim.** `x` is always the middle.

| Part | Props |
|---|---|
| vessel | `id`, `form`: `frame` (no outline, the frame holds it; rim = top edge), `glass`, `bowl`, `bottle`, `flask`, or `points`; `x`, `y` (foot), `w`, `h`, `taper`, `r`, `line`, `color` of the liquid, `level` at the start, `in`, `out`, `spill: "id"` where the overflow goes (else it runs out of the picture), `acts` |
| acts of a vessel | `{ at, level: 0.6, len: 90 }` rises or sinks by itself; `{ at, x, y, tilt, len, curve }` is moved (the liquid stays level, sloshes, runs out over the lower rim when tilted far enough); `{ at, slosh: 40 }` a push in px; `{ at, swell: 14, len: 40 }` a slow swell, 0 ends it |
| pour | `{ into, x, at, len, to: 0.7, w: 60, say?: "ek din mein" }` a stream from above, **`at` is the frame it meets the surface**, `to` the level at the end; more than 1 goes over the rim after a short bulge; `say` runs down inside the stream; `from: "id"` out of another vessel |
| drop | `{ into, x, at, r: 16 }` one drop, `at` is the landing |
| pipe | `{ a: "one", b: "two", at: 120 }` joins two vessels; they settle to one level |
| mark | `{ in: "one", level: 0.7, never: true, color: "accent", len?, out? }` a line; with `never` the check refuses a film whose surface crosses it |
| word | `say`, `x`, `y` (base line), `size` or `width`, `color`, `wet` (colour under the surface), `in`, `out`, `arrive`: `cut`, `fill` (fills with colour from its feet), `drop`, `surface` (comes up from below); `leave`: `cut`, `drain`; `be`: `still` (stays, gets wet), `float`, `ride` (every letter on its own piece of wave), `sink`; `water: "id"`, `up: 0.5` share above the surface when floating; `acts: [{ at, be, up, x, len }]`; `with: "id"` moves with a vessel |
| lens | `{ at, v: [x, y, zoom], len, curve }` puts world point x, y at screen 540, 820 |
| grounds | `[colour, frame]`; use it when the liquid covers the whole frame: it is the next ground |

Components: `<WaterFilm film={film} f={f}>` draws all, children lie on top. Functions: `levelAt(film, "id", f)`, `surfaceAt(film, "id", f, x)` world y, `poseOf(film, "word", f)`.

Faces: `anek` (wide and narrow, film 318), `nunito` (Nunito Sans, wide and narrow, **for film 319**), `fraunces` (starter).

Taken by film 318: a word in the colour of the ground that the flood uncovers; six glasses in a row with one letter each; a vessel that steps aside for a drop; a name that rides on the surface in the last picture. Find others.
