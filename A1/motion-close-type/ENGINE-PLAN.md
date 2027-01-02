# motion-close-type: engine plan (names below will not change)

**Look.** One flat world made of letters only. True outlines at every scale, one to three flat colours, no shadow, no blur, no frame, nothing that is not a letter. The camera moves, the type mostly stands. Inside a stem the ink IS the ground; inside a counter the ground is the ground. So passing into a letter needs no trick: the next word is set there, tiny, from the start.

**Everything in one file, `film.ts`:**
```ts
export const film: Film = {
  id: "311-hinglish-close-type", frames: 780,
  look: { ground: "#F4EAD5", ink: "#14284B", accent: "#F06A1D", face: "serif" },
  words: [
    { id: "fine", text: "Fine.", x: 540, y: 1000, size: 420 },                       // base line, centre; size = height of a capital; the world is the first screen
    { id: "no", text: "No reply.", shot: "arch", x: 540, y: 860, size: 110 },        // placed in the pixels of a named shot: tiny in the world, 110 px when the camera is there
    { id: "hm", text: "on every email", sit: "fine:n/top", size: 6, gap: 1 },        // sits on a giant edge (bend: true follows the curve; hang: under it)
  ],
  shots: {                                                                           // named camera poses
    far:  { see: "fine", px: 940, on: [540, 860] },                                  // the word 940 px wide, its middle at that point of the screen
    arch: { see: "fine:n/bay", px: 1500, on: [540, 1000], turn: 0 },                 // a place in a letter: this many px wide
  },
  camera: [
    { at: 0, to: "far", drift: 1.05 },                                               // drift: zoom during the rest
    { at: 60, len: 34, to: "arch", how: "dive" },
    { at: 200, len: 90, to: "after", how: "follow", along: "atSign", lean: 1 },      // rides a lane, turning with it
  ],
  lanes: { atSign: { of: "addr:@", from: [0.5, 0.5], to: [1, 0.8], mid: true } },    // a way along the real outline; mid: middle of the stroke (a street), else an edge with `off`
  queues: [{ lane: "street", n: 14, form: "dot", size: 0.5, gap: 0.3, ink: "accent", stop: 0.7 }],   // things that drive or stand in a lane
  rest_from: 690, bed: [], sounds: [],                                               // as in motion-ink-line
};
```
**Places** `word:letter/place`, found from the outline: `counter` (closed hole), `bay` (open counter), `stem`, `bar`, `heavy` (thickest ink), `dot`, `joint`, `top`, `foot`, `left`, `right`, `mid`, `end`. Letter: the character, `e2` the second e, or `#3` the third letter. `word` alone is the whole word; `{ u, v }` shares of the letter box also work.

**Moves** `how`: `dive` (logarithmic zoom to a place), `drop` (the same, falls through), `pull` (back, the mirror), `glide` (at one height), `hop` (glide that lifts in between), `tip` (turns about a point), `follow` (along a lane), `cut`.

**Words** also take: `ink` ("ink", "ground", "accent", "#hex"), `inks: { "#5": "accent" }`, `turn` degrees, `track`, `face`, `from`/`until` (frames; the check demands that a swap is not seen), `move: [{ at, len, x, y, s, turn, ink, curve }]`, `set: true` (a landscape, not to be read).
**looks**: `[{ at, ground, ink, accent }]` a new palette, only while one colour fills the frame.
**Curves**: `even glide soft hand fall cut`.
**React**: `<CloseFilm film={film} f={f} />`.
**Check** `tools/close_check.ts`: unknown names, when each word can be read, speed of edges and of zoom, how long the viewer is lost, swaps that are seen, digits, safe area; writes `film.json` for sound.

**Faces planned**: a fat high contrast serif, a wide round grotesque, a slab, a rounded one. Film A takes the high contrast serif; film B takes one of the others.
**Film A** (310): cream, deep blue, orange; "Fine." far away, then through the letters to an @ whose stroke the camera rides; all stations come back changed on the pull back; the whole world was the counter of a letter in the name. Stay away from these.
