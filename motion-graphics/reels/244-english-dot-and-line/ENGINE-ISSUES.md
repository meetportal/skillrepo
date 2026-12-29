# Notes for the kit

- New in `core.ts`, `index.tsx` and `tools/dot_film.ts`: `move: (f) => ({x, y})` on a sentence. The sentence is a thing that gets pushed, carried or found again; the check follows it. It may also give `rot`, degrees round the middle of the ink (the check ignores the tilt).
- A dot that becomes a dash and back needs no new part: hide the dot, let a `wire` with round caps go from half a pixel to the length while `w` goes from the diameter to the stroke.
- `wire`: `draw: [[90, 110, 1, 1]]` alone draws nothing before frame 90. A line that is there from the start needs `[-1, 0, 0, 1]` first. Worth a line in the skill.
- The colon as actor: `letterOf(say, type, index)` gives the box of both dots, their centres are `y0 + r` and `y1 - r`.
- `flow_render.sh` fills the Drive copy up to 6.35 MB even when flat colour needs a quarter of that, and landed a little over 6.6 MB here. For flat films a quality setting with a ceiling (crf 10, maxrate 1650k) gave 1.7 MB.
- Lesson: a barrier that slides away needs somebody behind it, and that was a new sign to explain. A barrier that becomes the somebody needs nothing.
