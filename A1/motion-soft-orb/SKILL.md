---
name: motion-soft-orb
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion with one soft ball of coloured light as the only actor. It beats, breathes, listens, is pressed flat, loses its rhythm, goes dull, divides, jumps, swells to be the whole ground.
---

# motion-soft-orb (first version, grows while you work)

A film is one data file, `studio/src/v4/reel<NN>/film.ts`. Every field has its comment in `studio/src/v4/kits/soft-orb/film.ts` (types at the top, 60 lines); every part as a copyable entry and one frame: `kits/soft-orb/gallery.tsx`. All parts in one film: `starter-soft-orb/film.ts`.

- Orb keys name only what changes. A `mood` sets edge, flow, tension, power and dull together; a value beside it wins.
- `onOrb` on every word that may lie over the orb. `foot: true` when something presses on it.
- A `heart` wants 24 to 40 frames a beat, never under 16. `amount` 0.03 to 0.08.
- Colours: core light, body middle, rim deep and saturated. Neighbours on the colour circle stay clean; the kit mixes in OKLab.
- Type is flat, one weight (600). Largest word 200 to 640 px.
