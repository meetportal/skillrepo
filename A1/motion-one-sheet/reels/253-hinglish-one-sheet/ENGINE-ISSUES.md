# Notes for the kit from film B
Added in the kit, all optional, no name changed:
- `stamper.tsx`: `Stamper` (one block goes from place to place, `hits: [{ at, x, y, rot, hold }]`), `stamperAt`, `slab(cx, cy, w, h, rot, { r, line })` the inked face as a path, `fit(text, width, max, { font, wght })` type size for a given width.
- `Say.on` colour of the slab a word stands on (contrast check), `Say.over` printed across creases on purpose, `wear` on stamps (0 even ink, 1 as before).
- `sheet_check.ts`: a short second appearance of a word that has already been read long enough is not reported.
- `Look.crease` strength of the crease lines; `wear` also sets how much an old print shows through a stamp.
- Later stamps lie over earlier prints; ink runs over open creases without a hairline seam (`wider`, `later` in `index.tsx`).
- `strip` and `behind` in `reel253/film.ts` place words on panels that show their front while the sheet is seen from behind.
Found (1 and 2 are fixed in the kit since):
1. A fold that is still 2 percent open (REST) tears the sheet as soon as an earlier fold that crosses it moves: up to 37 px. Way round: `flat: true` on every fold but the last one to open. Better in the kit: let REST go to 0 when an earlier crossing fold starts.
2. `seen` finds the panel on the front only; what is seen from behind (turn 180) on a folded sheet has to be placed by hand, with `rot: 180`.
Lesson: three halvings (`low` y/2, `mid` y/4, `leaf` x/2, all `under`) give 1, 2, 4, 8 fields. From the front they open to the page, from behind (turn 180) the sheet shows paper until the last fold, then the whole inside at once. That is one form with two different openings.
