# Added to the kit by film 273

All in general form in `studio/src/v4/kits/stripes/`; 272 passes its check and the starter still renders with them.

- `runs[].shape: [{ at, pts, len, curve }]`: the same run on another course (same number of points). Bends slide out of the frame and a belt becomes stripes, or the other way round.
- `runs[].keys[].w`: a run swells; at the distance of its rows it closes the frame.
- `runs[].near: [x, y]`: head and tail count in px from the place nearest to this point. A load stays where it is while the run changes its shape. The same `near` on a say with `ride`.
- `on: "<run>"` without `ride`: the word stands still on the frame and the run uncovers it.
- `says[].keys[].wdth`: letters get narrower or wider on the frame. "Mailinfra" makes room for ".co".
- Letters that ride a run move apart in bends, so that their feet do not collide.
- Fixed: where two bends met, a doubled point gave a hairline.

Notes: `track: 0` for words set below wdth 55, they touch otherwise. `tools/flow_render.sh`: the Drive copy aims at 6.15 MB now, 6.35 came out above 6.6 on this film. `tools/qa.py` named in the brief is not in this folder.
