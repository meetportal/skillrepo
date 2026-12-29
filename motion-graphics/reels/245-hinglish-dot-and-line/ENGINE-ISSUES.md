# From film C (245)

New in the kit, in general form, on branch `claude/dot-and-line-c`:
- `rod.ts`: `rod({x, y, a, len, bow, waist, pin})` one stiff line as an actor (stand, lean, lie, bow, point), `bows(...)` keys for its bow, `aim(from, to)`, `seesaw({x, y, tilt, w}).on(f, u, r)` for dots on a tipping line, `toss({at, len, from, to, lift, bounce})` a throw between two places with `.hit`.
- `floods: { how: "swell", line }`: a straight line grows thick until it is the next ground.

Wishes: `stills.mjs` copies the whole `public` folder at every start (several seconds on a small machine); an option for an own, small public folder would help. `dot_film.ts` counts 13 shapes and up as one note per count, one note per stretch would do.
