# Engine plan: motion-one-bit

**Look.** Hard square points on an exact grid (cell 8 by default; 6 8 10 12 15 20 24 30 40 60 allowed, all divide 1080 and 1920). Two flat inks a scene. Shade is only the number of points. One sun (or a lamp) lights plain bodies on an empty ground; they cast real shadows. Points keep their place, the light moves, so the grain crawls. Light and bodies step every third frame (`step: 3`), crisp small type moves smoothly on calm ground.

**How.** Pure TypeScript: each scene is ray marched on the coarse grid (true shading, true cast shadows), turned to points by a law, drawn on a canvas on whole pixels. The same code runs in `bun`, so the check sees every point of every step without a browser.

## Film file: `studio/src/v4/reel<NN>/film.ts`

```ts
export const film: Film = {
  id: "331-hinglish-one-bit", frames: 780, step: 3, cell: 8, law: "ordered", face: "baloo",
  scenes: [{
    at: 0, ink: "#3A2012", ground: "#35C6C0", points: "shade",          // "light": points are the light, for a dark ground
    floor: 1420, tilt: 24,                                              // y on screen of the world's 0,0,0; camera looks down by 24 degrees
    light: [{ at: 0, az: -60, el: 35 }, { at: 40, len: 30, az: 50, el: 20, curve: "glide" }],   // az: -90 from the left, 0 from the viewer, 90 from the right; power, amb
    bodies: [
      { id: "hill", kind: "slope", w: 760, h: 420, d: 300, x: 0, z: 0 },
      { id: "try", kind: "ball", r: 80, x: -430, z: 0, move: [{ at: 20, len: 24, x: 100, y: 260, curve: "even" }] },
    ],
    enter: { how: "density", len: 15 },                                 // cut, density, wipe, light
  }],
  texts: [{ say: "Phir se.", x: 90, y: 480, size: 150, at: 10, out: 80, color: "ink" }],     // y is the base line
  rest_from: 640, bed: [...], sounds: [...],
};
```
World: 1 unit = 1 px, x right from the middle, y up from the ground, z away from the viewer. No perspective: what you place stays that size.

## Components and parts
- `<OneBitFilm film f>` (`studio/src/v4/kits/one-bit/`), `renderGrid(film, f)` gives the points of a frame to anybody.
- **Bodies**: `ball r`, `box w h d`, `can r h`, `cone r h`, `slope w h d` (`-w`: rises to the left), `steps n w h d`, `ring R r`, `dome r`, `letter w h d` (envelope slab, flap engraved), `word say size d` (extruded type, standing or `lies`), `relief a b size w h` (a wall: lit from the left it reads `a`, from the right `b`).
  All take `x y z turn lean tip s albedo edge print back` and `move: [{ at, len, x, y, z, turn, lean, tip, s, curve }]`, `from`, `to` (frames it exists).
- **Helpers**: `onSlope(slope, share, r)` place on a slope for a ball; `roll(...)`, `fallDown(...)` keys from simple physics, same in every render.
- **Laws**: `ordered` (calm pattern, default), `blue` (organic), `lines` (slanted hatch), `cluster` (fat points), `diffuse` (error diffusion, held steady).
- **Type**: as body (`word`), as wall (`relief`), flat in points (`flat`), crisp (`texts`), with a calm clearing round it (`clear`).
- **Scene changes**: through the threshold (`density`), by a slanted front of density (`wipe`), cell size in clean steps (`cells`), `swap` of the inks on a beat.
- **Check** `tools/bit_check.ts`: names, values, safe area, grid, share of points that flip per step, brightness changes, when each word can be read. **Tools**: voice cut, sound (grain crackle made from the real flips), render, copies as in the family.
- **Faces**: `chivo` (used by 330), `baloo` (meant for 331), `slab`; each with a lighter text cut, `tools/add_face.py` for more.

Taken by film 330: the relief wall as signature, the long shadow that swallows what stands behind it, ink blue and cream, warm orange. Film 331 has: slope, ball, steps, sand and turquoise.
