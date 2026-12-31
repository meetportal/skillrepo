# New in the kit from film 263 (branch of film B)

- `kits/ink-line/meander.ts`: `rows(ys, w, { from, count, writing, head })` one line from side to side: written rows, a snake; `rungs(ys, w, { from, count })` the same way laid level; `turns` and `lineUp(before, after, a, b)` give the `match` for a glide, any two forms with known points; `tongue(l)`. One copyable line in the head of the file.
- `swell` on a mark and on `becomes`: the end of the line has that many times the weight of its beginning. Known to `ink_check`.
- `rows(..., { signs })` rows of joined at signs; `signs(n, r, gap)` single ones on a base line.
- An `ink` may be a pair, wet and dry: `"#1E0A33/#7C62AA"`. Forms that dry paler than the writing stay behind it; this untangled words standing on rungs.
- A `becomes` keeps the dry brush of the old line and lets it fill up, so no jump at its first frame.
- Two marks that join (`from`) thin at the joint, because each stroke tapers at its ends. A short mark over it hides that (`joint` in film 263); an option without taper would be better.
- Words with a close base line: the space of the hand `note` is narrow at small sizes; film 263 sets words one by one (`line` in its film.ts), a `space` on a mark would do it.
- Wishes, some done since: `from` always starts at the last stroke of a word, which is often an i dot or a t bar; an option to start at the end of the last letter (`from: "email", exit: true`) would save measuring. `ink_check`: "may touch" compares boxes in the world although words on neighbouring rungs are meant to be close.
- Pen `brush` makes strokes that go up or level thin and broken; posts, rungs and long bodies want `pen: "round"` with `dryBrush` 0.35 to 0.6.
