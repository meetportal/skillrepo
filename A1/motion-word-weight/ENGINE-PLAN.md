# motion-word-weight: engine plan

Film B designs against this file. Names below will not change; more may be added. Palette and face of film 278: lagoon ground, deep indigo words, papaya accent, cream; Archivo wide black. B: another ground, not dark if you like (278 is light, so B may be dark), and another face: `rubik` is reserved for you.

## Look
Solid words in one heavy face are the bodies. One or two plain supports. One ground, one support colour, one accent. A shadow only where two things touch. Caps make the best bodies (flat top, flat foot); lower case with descenders (p g y) stands on the descender, so hang it from a cord, let it float, or use a face size where it is alone.

## How it works
1. `film.ts` is plain data. World pixels, y down, 1080 by 1920 is the frame at zoom 1; the world may be larger.
2. `bun ../tools/weigh.ts src/v4/reelNN/film.ts` runs the physics (rigid bodies with the true outline of the glyphs, 240 steps a second), tries many takes with tiny differences, keeps the one that ends nearest to your layout, corrects the last pixels while things still move, and writes `motion.json` beside `film.ts`. The render only plays `motion.json`: same result every time. It also prints contacts with frames and strength, and writes `reels/<id>/film.json` for sound and checks. Every contact makes its own sound.
3. You say **on which frame a word lands** and **where it lies in the end**; the kit finds the start.

## film.ts
```ts
export const film: Film = {
  id, frames, gravity: 7,           // px per frame per frame
  look: { ground, ink, support, accent, paper, font: "archivo", wght: 900, wdth: 110 },
  bodies: [
    { id: "list", say: "THE LIST", size: 200, x: 700, on: "beam", weight: 3, drop: { land: 120, from: 1200 } },
    { id: "one", say: "ONE", size: 300, x: 300, y: 820, acts: [{ at: 10, push: [18, 0] }] },
    { id: "stop", disc: 40, x: 500, on: "ledge" },          // also block: [w, h]
  ],
  supports: [
    { kind: "floor", id, y, color },                         // fills to the bottom
    { kind: "ledge", id, x, y, w, h },                       // y is the top edge
    { kind: "beam", id, x, y, w, h, foot: { h: 160 }, limit: 24, stiff: 1 },   // or say: "MAIN DOMAIN", size: the beam itself is a word
    { kind: "cord", id, from: [x, y], body: "word", at: "c" },   // two cords "l" and "r" keep it level
    { kind: "bowl", id, x, y, w, h }, { kind: "bin", id, x, y, w, h, lid: true },   // drawn with one line
    { kind: "pool", id, y, x, w, h, color },                 // a level: weight under 1 floats, over 1 sinks
  ],
  texts: [{ say, x, y, size, in, out }],                     // words without weight: small lines, offer
  lens: [{ at, v: [x, y, zoom], len }], grounds: [[color, frame]], bed: [], sounds: [], rest_from,
};
```
`x` is the middle of the ink, `y` the baseline, `rot` degrees. `on: "id"` finds y by itself (exactly touching).

`acts` of a body: `{ at, push: [vx, vy], spin }` (px and degrees per frame), `{ at, carry: { x, y, rot }, len, curve }` (moved by an unseen hand, pushes others), `{ at, hold }`, `{ at, free }`, `{ at, rest: { x, on } }` (must lie exactly there on that frame), `{ at, weight }`, `{ at, color }`, `{ at, gone }`.
Supports take `carry`, `gone`; beam also `lock`, `free`; cord `cut`, `length`; pool `level`; bin `lid`.
`tempo: [[0, 1], [90, 0.25], [110, 1]]`: slow motion of the physics alone.

## Parts
`<Scene film={film} f={f}>` ground and camera; `<World film={film} motion={motion} f={f} />` supports, bodies, contact shadows; `<Texts film={film} f={f} />`; `poseOf(motion, id, f)` for anything of your own that must stick to a body.

## Files
`studio/src/v4/kits/word-weight/`, starter `studio/src/v4/starter-word-weight/`, `tools/weigh.ts`, `tools/flow_*.py|sh`, `tools/new_reel.py`.
