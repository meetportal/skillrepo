# 303: notes for the kit

No fault stopped this film. New parts, in `studio/src/v4/kits/live-frame/acts.ts`, in general form:

- `hopBox(box, at, h)`, `hopMove(y, at, h)`: a pane that is pleased jumps twice; the same keys for what stands in it.
- `burst(from, box, { at, go, cols, rows, gap })`: cracks, then pieces with the picture still on them.

Devices worth a row in the table:

- **Word in the word.** The edge cuts a word so that another one is left ("domain", "main"). Write the two parts as two texts, the part that goes as `outside` with `inside: WHITE`: it changes colour on the edge by itself and can walk away.
- **Too close, three times.** Panes with `hold: "pane"`, one world, each with its own `view` at zoom 3.6; `shape` to `part(box, i, 3, "columns")` and `camera` to zoom 1 at the same frames: three pictures are one word. Join with a pane `from` nothing, same box.
- **A storey lower.** With each heavy word the lower edge gives way by one line, `soft`, 8 frames.
- **Flat.** A tired pane: height 90, its word at `sy: 0.36`, `sx` up to the width.

Stumbles
- A thing that falls from the white into a pane needs two copies (outside and in the world). A key such as `falls: true` on an outside thing could do it.
- On a white screen white letters in a pane eat its edge when they are cropped. Cropped letters take the dark ink.
- The check calls every piece of a burst "wholly off the screen"; that is wanted there.
- `flow_check` counts a descender for every line, also for lines without one.
- Look at cropped letters as a reader: three harmless pieces of a name spelled a first name here.
