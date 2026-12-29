# Engine notes from film B (247)

Nothing blocks. Fixed or added in the kit folder, all in general form, old films unchanged:

- `Wall`, `Hang`, `Sheet` (`index.tsx`): frames of the film as printed sheets on a wall, a view that pulls back from one sheet to all or goes into one, sheets that swing round a nail. `Posters` is now a frame round `Sheet`.
- `diamond` (`form.ts`): a square on its corner, for gables, flaps, crystals. `extent` counts any turn, not only quarters.
- `shift` on a shape: arrives from its own place moved by so much. With `from: "bottom"` the parts of one thing travel different distances and come apart.
- `groundOver` on a poster with `leave: { "*": "stay" }`: the growing ground swallows the old poster, new shapes come on top.
- Overlaps: the shared colour popped on and off in one frame during changes and only one of several merging pieces had it; it now rises and sinks behind a level edge, on all pieces. It is also drawn directly on the upper shape instead of above everything, so a third shape can lie on it.
- `flow_check.py` wants 45 frames between grounds. A run of quick posters needs 36; the brightness test covers the rest.
