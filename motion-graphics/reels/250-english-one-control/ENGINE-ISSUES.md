# From film B, for the kit

New, general, in the kit folder on this branch:
- `joinAll(form, parts, reach)` and `contour()` in `form.ts`: one outline for a form and any number of small ones. `far` is exported.
- `Shed` in `index.tsx`: drops that leave the control or come home. `<Shed form={q} beads={..}>{(d) => <Control f film form={q} d={d} />}</Shed>`; free drops take the live colour with `t`.
- `Control lift={0..1}`: a switched-off button lies almost flat.

Noticed:
- `pressAt` takes the depth of the first press whose window is open; presses closer than 14 frames with different depths would use the wrong one.
- `Pair` has one gradient over both forms, so there is a small step in shade when it is replaced by two bodies. Passing `d` to `Control` and drawing the second form only once it is free hides that.
- `film.more` forms cannot be pressed (`presses` works on the main form only).
- `Wheel` centred every value for itself, so a value without tall letters stood 5 px off the words beside it. New prop `base`: all values stand on the baseline of that text.
