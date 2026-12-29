# Notes for the kit, from film C (all done here, in general form)

- `form.ts`: `zoomed(shapes, k, from, to)` a camera for a whole poster; `gate()` a half disc opening in a wall, without a hairline; `unbitten()` the same opening still outside the wall, an act moves it in.
- `solve.ts`, `offTogether`: shapes that already stand off the frame decided how far, and in which direction, the rest of the group went. They no longer count, nor does what passes beside the frame.
- `poster_check.ts`: a large block cropped by more than 0.6 units is a real crop even if that is under 15 percent of its size; up to 0.06 units is bleed.
- `voice_lines.py`: optional `"tempo"`.
- `index.tsx`: `rides` measures from the place where the shape comes to rest, acts included, so a word can appear on the voice while its disc is still flying, and leaves with it.
- `form.ts`: `sweep` on a shape gives the direction in which its new colour crosses it.
- Device worth taking over: offices that slide out of one another (`line` and `spread` in `reel248/film.ts`): every block follows its parents' acts unseen beneath them, then goes one cell further on its own.
- Trap: ground-coloured shapes that wait for their entry still cover what passes under them. Keep them at size nought until the frame before.
- Trap: a word that `rides` has to be placed where the shape ends, not where it starts.
