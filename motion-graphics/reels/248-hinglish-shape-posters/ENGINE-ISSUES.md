# Notes for the kit, from film C (all done here, in general form)

- `form.ts`: `zoomed(shapes, k, from, to)` a camera for a whole poster; `gate()` a half disc opening in a wall, without a hairline; `unbitten()` the same opening still outside the wall, an act moves it in.
- `solve.ts`, `offTogether`: shapes that already stand off the frame decided how far, and in which direction, the rest of the group went. They no longer count, nor does what passes beside the frame.
- `poster_check.ts`: a large block cropped by more than 0.6 units is a real crop even if that is under 15 percent of its size; up to 0.06 units is bleed.
- `voice_lines.py`: optional `"tempo"`.
- Wish: `rides` ignores acts (it measures from the poster's first state), so a word cannot travel with a shape that an act moves.
