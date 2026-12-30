# motion-soft-light: engine plan

A room, a wall, one source of light. Everything is computed as light (linear, float), not drawn as glow: a light has a place, a distance from the wall, a size and a colour. Falloff, shadow direction, shadow length and softness all follow from these, so they always agree.

## Look
- One wall, one colour; one source per film (a disc on a cord, a lamp's cone, a window, a slit under a door). Several small lights only when the story is about several.
- Words belong to the wall: raised letters with a shadow (`raised`), painted (`ink`), or made of light (`cast`). Never a word that glows by itself.
- Light type weights, large. Warm against cool: the lamp is warm, the dark is cool and never dead black.
- Slow: light has inertia. Hard cuts only when a switch is thrown.

## Film file `studio/src/v4/reel<NN>/film.ts` (data; `index.tsx` is only `<Room f film />` plus rare extras)
```ts
export const film: Film = {
  id: "259-hinglish-soft-light", frames: 780, rest_from: 660, face: "newsreader",
  room: [{ at: 0, wall: "#C9BBA6", dark: "#1B2438", ambient: 0.06 }, { at: 300, len: 60, ambient: 0.3 }],
  lights: [
    { name: "lamp", kind: "disc", cord: true,
      keys: [{ at: 0, x: 540, y: 420, z: 260, r: 44, k: 2700 }, { at: 90, y: 600, len: 40 }],
      power: [{ at: 0, to: 1, how: "cut" }, { at: 200, to: 0, how: "tungsten" }],
      swing: { at: 0, dx: 90, period: 96, half: 80 } },
    { name: "sun", kind: "window", keys: [{ at: 0, x: 540, y: 760, w: 620, h: 900, slant: 0.35, soft: 10, far: 60, k: 4200 }],
      cols: 2, rows: 3, bar: 26, slats: 0, power: [{ at: 0, to: 1, how: "cut" }] },
  ],
  words: [{ say: "Seven.", in: 0, out: 120, x: 540, y: 820, size: 220, wght: 300, as: "raised", lift: 26 }],
  grounds: [["wall", 0]], bed: [...], sounds: [...],
};
```
- Keys name only what changes, like the other kits. `len` frames, `curve`: `hand` (default: starts and ends at rest), `soft`, `glide`, `cut`, `even`.
- Lights. Shared: `x y` place on the picture, `z` distance from the wall in px (near = small bright pool and long shadows), `r` size of the source (softness), `k` kelvin 1800 to 9000 or `tint` hex, `power`.
  - `disc`: the source is seen. `cord: true`, `swing`, `cover: {x, y, r}` in radii for an eclipse (light falls with the area that is left).
  - `cone`: a shaded lamp out of the picture: `aim` degrees, `spread` degrees, `soft`.
  - `window`: the patch of a sun through a window: `w h slant`, static `cols rows bar`, `slats` with key `tilt` 0 to 1 for a blind; `soft` edge near the frame, `far` edge at the far end (penumbra grows with distance).
  - `slit`: a line of light: `w`, `r` its thickness; `fall` for the light it throws on the floor.
- `power.how`: `tungsten` (slow on, afterglow that turns red), `dimmer`, `led`, `cut`, `flicker` (once a film), `trip` (dips, then gone).
- Words. `as`: `raised` (`lift` px off the wall, face lighter than the wall), `ink` (painted), `cast` (`by: "<light name>"`: the light has the shape of the word). `in`/`out` with `how`: `light` (default: it is always there and only the light shows it), `focus` (comes out of the blur, letter by letter), `cut`. `focus: [{ at, v }]` blur in px. `color`, `track`, `pairs`, `align: "c" | "l" | "r"`, `ats` frames for each word.
- x, y of a word: centre, baseline of the capitals middle (optical middle). Safe area x 70 to 1010, y 270 to 1300.

## Components (`studio/src/v4/kits/soft-light`)
`<Room f film lens />` draws wall, light, words, shadows, dither on one canvas. Helpers: `lightAt(film, f, name)`, `powerAt`, `swingAt`, `day(t)` (0 night, 0.25 dawn, 0.5 noon, 0.75 evening: gives `slant k strength ambient dark`), `coverShare`, `place(film, word)`, `letterOf(word, i)`, `luxAt(film, f, x, y)` for the checks.

## Tools
`tools/light_check.ts` (reading contrast from the light really on each word, reading time, safe area, one source, strobing), `tools/band_check.py` (steps and dirt in the encoded copy), `flow_render.sh`, `flow_sound.py`, `new_reel.py`, `stills.mjs`.

## Faces
`jost` (lead film, taken), `newsreader` (light serif), `albert` (light sans). Film B: `newsreader` or bring your own.
