# New in the kit from film 263 (branch of film B)

- `kits/ink-line/meander.ts`: `rows(ys, w, { from, count, writing, head })` one line from side to side: written rows, a snake; `rungs(ys, w, { from, count })` the same way laid level; `turns` and `lineUp(before, after, a, b)` give the `match` for a glide, any two forms with known points; `tongue(l)`. One copyable line in the head of the file.
- `swell` on a mark and on `becomes`: the end of the line has that many times the weight of its beginning. Known to `ink_check`.
- Wishes: `from` always starts at the last stroke of a word, which is often an i dot or a t bar; an option to start at the end of the last letter (`from: "email", exit: true`) would save measuring. `ink_check`: "may touch" compares boxes in the world although words on neighbouring rungs are meant to be close.
- Pen `brush` makes strokes that go up or level thin and broken; posts, rungs and long bodies want `pen: "round"` with `dryBrush` 0.35 to 0.6.
