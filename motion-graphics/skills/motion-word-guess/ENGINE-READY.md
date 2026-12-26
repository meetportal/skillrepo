# Word-guess engine: ready

Works on this branch now. Look at `reels/214-english-word-guess/` (film A: `place.py`, `film.json`) for every feature in use, and at `skills/motion-word-guess/starter/` for the smallest working film.

```bash
tools/word.sh setup                      # once: Embree, bpy, OIDN, scans, fonts (WORD_ENV=<venv> if yours is not /opt/bl/v)
tools/word.sh new 215-hinglish-word-guess
tools/word.sh voice <id>                 # optional: reels/<id>/cut.json -> vo.wav, words.json, takes.json
tools/word.sh sheet <id> 0-863:14 11     # small pictures of the whole film on one sheet, 30 to 60 s
tools/word.sh check <id>                 # every word: size, safe area, cut, hidden; framings; clashes
tools/word.sh stills <id> 0,120,400      # full size
tools/word.sh sound <id>
tools/word.sh draft <id>                 # whole film 270x480 with sound, about 6 minutes
tools/word.sh film <id> [frames]         # final, goes on after a stop; REDO=1 renders given frames again
tools/word.sh finish <id> <name>         # out/word/final, out/word/drive, reports
```

Measured on four cores: set 2 to 6 s, small frame 0.3 to 0.6 s, final frame at 5 samples 5 to 7 s (a 28 s film in about 90 minutes). 5 samples plus denoise is within 1.3 of 255 of a 48 sample picture; more is wasted.

## What place.py gets

- `S.box(at, size, mat, r)`, `S.cyl`, `S.ball`, `S.lathe(profile, mat, at, axis)`, `S.tube(points, r, mat)`, `S.outline(loops, depth, mat, bevel)`, `S.sheet(at, (w, h), mat, face)` for own pictures, `S.text(word, at, cap_height, mat, width=, font=, face=, m=)`, `S.model("poly_haven_name", at, rot)`.
- `S.mat(name, base, rough, metal, scan="poly haven material", scale=, colour=, wear=, picture=, trans=, kind="std|glass|lamp", tint="base|glow", glow=)`. `S.light(name, at, to, (w, h), watts, colour, cone=, seen=, haze=)`; without `to` a ball of `radius`.
- `S.mover(name)` has the same methods; show it in `act(A, t)` with `A.move(name, lambda q: pose, tint=, glow=)` (moving, with motion blur) or `A.put(name, pose)`. A mover that is not shown is not there. One mover can be shown many times. `A.lamp(...)` adds a lamp for this frame.
- Poses: `T(x,y,z) @ R("x|y|z", degrees)`, `wc.about(point, R)`, `wc.keys`, `wc.smooth`, `wc.ramp`, `wc.settle`, `wc.ease_out`.
- `Board(S, name, at, cols, rows, tile, gap, drop, answer, pit, pose, traps)`; guesses in `film.json`: `land`, `turn`, `leave`, `until`, `spread`, `turn_spread`, `leave_spread`, `spins`, `late`, `marks`, `set`. `wb.materials(S, front, ink, back_ink)` restyles tiles. Letters A to Z and `. ! ?`.
- `sounds(F)` adds `(seconds, kind, dB, pan, pitch)`; kinds are listed in `word_sound.py`.

## Traps

- A lamp counts as light, not as a thing: build the bulb yourself (`kind="lamp"`). A lamp inside a shape is blocked by it, except by glass and `shadow=False` materials.
- Lamps that belong to a later moment must be set to 0 at 0.
- Signs with two sides are readable from behind: hide them when the camera is inside.
- Width of the frame at distance d is 1.125 x d x tan(fov / 2). A board of five standard tiles (0.86 m) needs about 2 m at fov 46.
- Focus follows `to` unless `focus` is given. Aperture 0.005 to 0.010 for a readable word, 0.02 to 0.03 to melt a background.
- A right letter that stays keeps its slot; the next guess brings only the others.
