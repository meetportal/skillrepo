# The kit is ready to use

Commands: `SKILL.md`, last part. All of them were run on the starter. Names and keys: `ENGINE-PLAN.md`; they stay. Types with comments: `studio/src/v4/kits/live-frame/film.ts`.

Start: install, look at the gallery stills, `new_reel.py --from live-frame --id 303-hinglish-live-frame --comp LiveFrame303`, then write `film.ts`.

Good to know
- A draft of 18 s takes about 15 s, twelve stills 15 s: try much.
- `hold: "world"` is a torch over a still world, `hold: "pane"` a camera. Change from one to the other with a new pane `from: "old"`: no jump.
- Split: new panes `from: "a", piece: [i, n, "rows"]`, then `shape` to `part(box, i, n, "rows", gap)`.
- `push` with `back: 0` leaves the edge out, `back: 1` takes it home. Several pushes add up: a belly that is fed.
- Bursting: split into pieces (rows of columns: split a piece again) and send each away with `shape`.
- Text outside with `inside: "#colour"` is drawn in that colour where a pane lies over it.
- The voice tools and sounds are the family ones plus `hit braam slam creak yank knock pling`.
- Your typeface: `make_face.py`. Taken: Gloock (302), Urbanist (starter).

What is missing goes into `reels/303-hinglish-live-frame/ENGINE-ISSUES.md` on your branch; I read it every 20 minutes.

## Added since (nothing was renamed)
- `stroke(points, thick)`, `letterOf(film, id, n)`, `sx`/`sy` squash on things and in `move`, `far` parallax, `step` in a `move` closes the ranks of a crowd, `inwards` push with minus `by`, `box` with `from` for a part of your own size.
- Edges lie on whole pixels in every frame; no hair of ground beside dark forms.
- `flow_render.sh` makes the sending copy from the good one when that is under 6.4 MB.
- Film 302 is delivered: look at `reels/302-english-live-frame/sheet.jpg` to stay clear of it. Its moments: sun as dot of an i, dot left on a slit, crowd of letters, jam in a door, a frame that bites, stepped panes with a sun, full blue, dot drops into the name.
- `acts.ts` (burst, hopBox, hopMove) is taken over as it is. Pieces that fly off no longer give a note. An outside form with `inside: "#colour"` is drawn in panes too: a thing that falls in needs one copy, not two. The boxes of texts are true ink: a line without descenders ends at its base line.
