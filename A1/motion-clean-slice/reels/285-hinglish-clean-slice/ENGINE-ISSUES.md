# From film 285 to the kit. All of it is done on this branch, in general form

1. **`run: true`** on a gap text: in a steep gap the text runs along the cut, read from below to above; `x` is its way down the gap. Without it a steep gap only takes text across it. (`film.ts`, key in `slice_check.ts`)
2. **`spent: <frame>`** on a body: from this frame it has been read and is only a picture. Without it a word that stays on a broken slab is a FAULT for ever, and `set: true` loses its reading time. (`film.ts`, `slice_check.ts`)
3. **Check, steep cuts**: the offset between parts counts, not the way they all went together (strips that have each slid 1600 px are in line). With two whole letters on each side the limit is 0.65 of the size ("dom | ain"), else 0.35.
4. Wish: `follow` counts from the place a slab has in `y`, not from where its first move puts it. Good to know: give `y` the place of rest and put the slab away with `{ at, len: 0, curve: "cut", y }` in its first frame.
5. Wish: a word with `cuts: { like: "slab" }` that arrives later than the slab needs the slab's moves again. Here: one list `STUCK` for both, silent the second time.
6. `sound: "thud"` on a move sounds at its beginning; a slab that lands needs it at the end. Here by hand in `sounds`.
