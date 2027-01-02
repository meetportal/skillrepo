---
name: motion-lit-edge
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which all light lives on an edge. Draft, the full text follows.
---
# motion-lit-edge (first version)

Everything is in `studio/src/v4/starter-lit-edge/film.ts`; all keys and their meaning stand as comments in `studio/src/v4/kits/lit-edge/film.ts`, all paths in `path.ts`.

- One line of light, one thing that happens to it. `keep` 0.1 to 0.3 leaves the form standing as an ember, `fade` 24 to 50 is the afterglow, `level` dims.
- Words: `lit: "near"` (the light finds them) or `"on"`. Two or three words at 110 to 300 px.
- `u` is the share of the way, or a place `[x, y]` on the path. Closed forms start at the top and run clockwise; `from(path, u)` moves the start, `flip(path)` turns the direction. More than 1 = another lap.
- `becomes` with `bend` for open to closed and back, `glide` for forms that are alike; `hold: "start"` keeps that end in its place.
