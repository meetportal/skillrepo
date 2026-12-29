# Notes for the kit

- New in `core.ts`, `index.tsx` and `tools/dot_film.ts`: `move: (f) => ({x, y})` on a sentence. The sentence is a thing that gets pushed, carried or found again; the check follows it.
- A dot that becomes a dash and back needs no new part: hide the dot, let a `wire` with round caps go from half a pixel to the length while `w` goes from the diameter to the stroke.
- `wire`: `draw: [[90, 110, 1, 1]]` alone draws nothing before frame 90. A line that is there from the start needs `[-1, 0, 0, 1]` first. Worth a line in the skill.
- The colon as actor: `letterOf(say, type, index)` gives the box of both dots, their centres are `y0 + r` and `y1 - r`.
