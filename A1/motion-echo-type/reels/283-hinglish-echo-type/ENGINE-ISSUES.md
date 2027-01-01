# New parts written into the kit for 283 (general form, names as in `film.ts`)

- `blocks: [{ id, ink, x0, y0, x1, y1, at, out, keys }]` on the film: flat fields with exact edges on the screen (floor, shutter, door). Stacks with `behind: true` are drawn under them, so rows can come up out of a floor.
- `fixed: true` on a stack: stays on the screen while the camera moves (labels during a pull back).
- `lie: [0.16, 10]`, `awake: 0` and key `awake`: rows that wait lie flat and take little room; `awake: 2` lets the first two stand up, the others make way.
- `hold: "last"`: the foot of the stack keeps its place, it grows upward.
- `tools/echo_check.ts` knows all of these and measures contrast against the block under a word.
- `behind: "band"`: under the block with that id and those listed after it, above the blocks before it (rows that go up a yellow way and pass under a crossbar).
- `across` used to fill 1400 px to both sides whatever the zoom; it now fills the frame at any zoom (pull back to 0.13). Please keep this line.
- Words along a way: a stack with `rot: -90, dir: "both"` stands upright, `step` is then the distance of the columns.

Found on the way:
- `fade` on a dark picture made of blocks fades towards the ground colour, not the block. Change the ground while it is covered.
- `flow_render.sh`: a flat film needs about 4 MB; the two pass copy is filled up to 6.69 million bytes, above 6.6 MB. A copy with `-crf` is smaller, as good and quicker.
- `new_reel.py` and the commands worked as written.
