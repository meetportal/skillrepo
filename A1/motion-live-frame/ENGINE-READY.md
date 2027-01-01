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
