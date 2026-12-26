# Marker board: engine ready

Merge `claude/marker-board` into your branch. Works now: ink, camera, light, windows, voice cut, sound, check, finish. The pictures of film A's place (loft window at night) are still being painted; your own place does not have to wait for them.

## Commands

```
tools/board.sh setup                      BOARD_ENV=/path/to/venv if yours is not /home/user/venv
tools/board.sh check <id>                 seconds; exit 1 with a list of problems
tools/board.sh look  <id> 0,1.5,3.2       half size stills by second
tools/board.sh stills <id> 0,45,90-99     full size by frame
tools/board.sh draft <id>                 half size film with sound
tools/board.sh film  <id> ["120-180"]     all frames, goes on where it stopped; frames named are rendered again
tools/board.sh finish <id> <file name>    sound, both copies, reports
```

Measured on four cores: 2 to 4 s per full size frame (1 to 2 s at half size), about 25 s more for the first frame after an engine change (compiling), 5 to 10 s to load. A film of 28 s: 45 to 60 minutes.

## What you write

- `reels/<id>/drawing.py` with `layers(place, spec) -> {name: strokes}` or `{name: {"strokes": [...], "ppm": 2000}}`. Full example: `reels/206-english-marker-board/drawing.py`. Strokes come from `board_ink`: `pen(points, w, curve=True)`, `box`, `ring`, `hatch(polygon, w, pitch, angle)`, `write(TEXT, x, z, height, pen, "centre")` (own marker capitals A to Z . , ' ! ? -), `drips(points, n, w, (short, long), seed)`. Metres; ppm = pixels per metre: 1400 for reading distance, 3000 to 5000 for close views.
- `reels/<id>/film.json`, as in ENGINE-PLAN.md, plus per ink entry: `until`, `show` (drawn before, seen only from here), `opacity`, `fade`, `glow` [{at,to,secs}], `move` [{at,x,z,scale,turn,secs,ease}], `sway` [{at,x,z,turn,scale,rate,phase}], `pivot`, `shift`, `erase` [{at,secs,angle,left}], `wet` (seconds until dry), `silent` (no marker sound). Later entries lie on top. Camera key: `eye`, `look`, `fov` (horizontal), `ap` (lens opening in mm: 4 almost all sharp, 7 soft background), `focus` (metres or a point), `roll`.
- Your place: `out/board/places/<name>/place.json`, format in ENGINE-PLAN.md. A whiteboard or paper is one opaque quad at y = 0 lying behind the ink; `surface.kind` `whiteboard` or `paper` switches off the double image of glass and, for paper, most of the shine. Reflections on a whiteboard: the room picture mirrored at positive y, `"add": true`, `"gain": 0.04`. `surface_rect` [x0, top, x1, bottom] for the light pictures; `lamps` [{at, color, group, power}] for the shine of wet ink.

## Limits

Only flat pictures in space. No hands. Layers move as a whole. Text lies on the surface, so a very oblique camera makes it hard to read.
