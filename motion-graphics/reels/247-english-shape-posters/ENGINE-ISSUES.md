# Engine notes from film B (247)

Nothing blocks. Fixed or added in the kit folder, all in general form. Reels 246 and 248 were looked at every 20th frame on the merged kit and play as before; `cover` lets their floods finish a few frames earlier:

- `Wall`, `Hang`, `Sheet` (`index.tsx`): frames of the film as printed sheets on a wall, a view that pulls back from one sheet to all or goes into one, sheets that swing round a nail. `Posters` is now a frame round `Sheet`.
- `diamond` (`form.ts`): a square on its corner, for gables, flaps, crystals. `extent` counts any turn, not only quarters.
- `shift` on a shape: arrives from its own place moved by so much. With `from: "bottom"` the parts of one thing travel different distances and come apart.
- `groundOver` on a poster with `leave: { "*": "stay" }`: the growing ground swallows the old poster, new shapes come on top.
- Overlaps: the shared colour popped on and off in one frame during changes and only one of several merging pieces had it; it now rises and sinks behind a level edge, on all pieces. It is also drawn directly on the upper shape instead of above everything, so a third shape can lie on it.
- `cover` (a shape grows into the ground): a quarter in a corner of the frame stays a quarter, a door stays a door, a block grows 72 px past the frame. Before, a thin line of the old ground stood at the edge for the last frames.
- `flow_render.sh`: `CRF=` and `DRIVE_MB=` from outside. Flat films need few bits, the normal copy came out smaller than the Drive copy.
- Sheets on a wall: give them whole pixels (width 306, height 544), otherwise a grey hairline shows at their lower edge.
- `flow_check.py` wants 45 frames between grounds. A run of quick posters needs 36; the brightness test covers the rest.
