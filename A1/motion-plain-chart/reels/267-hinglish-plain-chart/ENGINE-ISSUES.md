# From film 267 to the kit

Done in the kit on this branch, please keep: `axis.y.from`, the pixel x where the level rules begin, so that they stop beside a bar.

Wishes, solved in `film.ts` here and worth a general form:

1. **A column that is fed from its foot.** Bars slide along their own base line to one place and lift what is already there, so the tower rises straight. Bars that fly to their place in the stack look like a swarm. See `E`, `entry`, `order` and `stack`.
2. **A view that rises with a bar.** `follow` knows only lines. Give the view and the bar the same keys, times and curve ("even" or "fall"); `y0(value, pixel)` gives the view in which a value stands at a pixel.
3. **A point that stays put while the range of x changes.** Put it at the same part of both ranges: (x - from) / (to - from). Otherwise the tower slides sideways while it grows.
4. **Bars as lines of text.** A bar grown between two others pushes the words above it up. Words `within` a bar travel with it.
5. A line's `out` does not take its `area` away; use `erase`.
6. The note "stands without its foot on screen" is printed once for every bar: with fifty bars it hides the rest.

Taken by this film: indigo, coral, shell, lilac; Sofia Sans Condensed; words lifted by a bar; a slab that stops a bar, then takes the frame; three base lines; the fed tower that becomes the ground; an ending built bar by bar.
