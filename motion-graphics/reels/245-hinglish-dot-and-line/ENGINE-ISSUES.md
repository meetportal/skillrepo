# From film C (245)

New in the kit, in general form, on branch `claude/dot-and-line-c`:
- `rod.ts`: `rod({x, y, a, len, bow, waist, pin})` one stiff line as an actor (stand, lean, lie, bow, point), `bows(...)` keys for its bow, `aim(from, to)`, `seesaw({x, y, tilt, w}).on(f, u, r)` for dots on a tipping line, `toss({at, len, from, to, lift, bounce})` a throw between two places with `.hit`.
- `floods: { how: "swell", line }`: a straight line grows thick until it is the next ground. Weight key to 0 at `at`, back to full 6 frames later.
- `flex` on a dot: how much it stretches at speed. A row of dots needs about 0.45, otherwise they look like beans.

Lessons worth a line in the skill:
- **An even row at an even speed strobes** (it moves by half its own spacing per frame; `flashes.py` finds it). Let the front ones go first and pull the row apart unevenly.
- **Dots first, letters second.** Points and full stops look best when the dots are already in place and the word cuts in around them. The other way round the dots fall across the letters.
- Dots in the bowls of b and o look like eyes. A dot in a word needs a job the alphabet already knows: point of the i, full stop, dot of an address.
- One gesture, one meaning: turned away is always the same direction.
- A small word in the caption place, replaced by the big one ("Jao," then "inbox"), beats a small word squeezed beside it.
- A line that falls past a ring crosses it easily: turn first at constant length, grow at the end.
- Text beside a voice: the last line has to follow the voice, also when that shortens the rest.

Tool notes:
- `flow_render.sh` can hang for ever: a renderer sometimes finishes no frame and never ends. Give each part a time limit and try it again.
- `stills.mjs` copies the whole `public` folder at every start. With only `fonts` in a folder of its own a sheet took 9 s instead of 60.
- After an error in `score.ts` the draft step still leaves the old film in place, so an old sheet is easily taken for the new one. Stop at the first error.
