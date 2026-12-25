# Engine plan for the first filmed tower-stack reels (180, 181, 182)

Written before the code, so you can design against it. A film is `reels/<id>/film.json` and, for your own set, `reels/<id>/place.py` and `reels/<id>/prints/*.png`.
**Sure** = built first, lean on it. **Likely** = planned, keep a second idea. When `ENGINE-READY.md` appears on this branch (claude/tower-stack), that file wins over this one.

What it is: real block shapes fall in a rigid body simulation that is solved once and saved. Blender (Cycles) films that cache with a real lens. The letters are painted on after the fall, on the faces that end up towards the camera, so an unforced collapse comes to rest as a word. Every contact in the cache makes its own wooden knock.

Work order for you now: script, voice, picture ideas, `film.json`. No final frames before `ENGINE-READY.md`.

## 1 Measures (sure)

- Unit **u** = one cube = 4.5 cm. `x` to the right, `y` away from the camera, `z` up, floor `z = 0`. The camera normally looks towards positive y.
- Two clocks. **Film time**: seconds in the film, or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus": s` (word times come from `studio/public/vo/<id>/words.json` plus `vo_at`). **Take time**: seconds inside a simulation, or a named moment (section 3).
- Real toy blocks fall fast: a tower of 10 u is down in 0.35 s. Every collapse is therefore shown slower than life, usually 0.25 to 0.5.

## 2 Takes: what falls (sure)

```json
"takes": {
  "fall": {
    "secs": 4,
    "stacks": [{"name": "tower", "at": [0, 0], "turn": 6, "mess": 0.5,
                "layers": ["cube . cube", "plank", "cube cube", "half half", "arch", "cube cube", "plank", "cube"]}],
    "blocks": [{"id": "BIG", "shape": "cube", "size": 2.2, "over": "tower", "colour": "red"}],
    "events": [{"t": 0.5, "do": "drop", "block": "BIG", "height": 5}],
    "seeds": 80
  }
}
```

| key | meaning |
|---|---|
| `shape` | `cube` 1x1x1, `half` 1x1x0.5, `brick` 2x1x1, `plank` 3x1x0.5, `long` 4x1x0.5, `pillar` round 1x2, `disc` round 1x0.5, `roof` 2x1x1, `arch` 3x1x1.5, `ball`. `size` = one factor, or `[x, y, z]` |
| `layers` | bottom to top. Shapes side by side, `.` = gap of half a u, `/` = next row in depth, `*3` at the end = three such layers |
| `mess` | how carelessly stacked, 0 to 1 |
| block names | `<stack>.<layer>.<index>` from zero, e.g. `tower.3.1`, or your own `id` |
| `at` / `over` / `turn` | place of a single block: `[x, y]` stands on what is below, `[x, y, z]` exact; `over` a stack; degrees |
| `events` | `drop` (falls from `height` u above its place), `knock` (`push: [x,y,z]` in u/s, on a block or a `ball`), `pull` (drawn out by `by: [x,y,z]` in `secs`), `set` (carried by an unseen hand from wherever it lies to `to: [x,y]` in `secs`, then let go: this is how the fix is built from the rubble) |
| `seeds` | how many slightly different starts are tried; the best one by measured rules is kept |
| `from` | `"fall"`: this take begins with the rubble in which that take ended (likely) |

A tower stands perfectly still until something touches it. Up to about 90 blocks (a small city of towers is fine: several `stacks`).

## 3 Clock: which moment is shown when (sure)

One list for the whole film. Between two entries the speed follows by itself, softly.

```json
"clock": [
  {"at": 0,             "take": "fall", "show": 0},
  {"at": {"word": 12},  "show": "BIG.hit"},
  {"at": {"word": 15},  "show": "first-floor", "speed": 0.25},
  {"at": {"word": 19},  "show": "rest"},
  {"at": {"line": 4},   "take": "fix", "show": 0},
  {"at": 20.0, "take": "word", "show": "rest"}, {"at": 23.0, "show": 0.4}
]
```

Moments: a number in take seconds, `<block>.hit` (first contact once it moves), `<block>.floor`, `first-floor`, `break` (the tower gives way), `rest` (all still), `end`; `{"moment": "BIG.hit", "plus": -0.1}`. An entry with `take` starts a new run (put it on a camera cut). `speed` fixes the speed at that entry. **Running backwards** is simply a smaller `show` later: the last line above rebuilds a structure out of its own rubble. Rests between events are cheap to skip: jump on a cut.

## 4 Words and prints (sure)

```json
"words": [
  {"text": "SPAM",  "take": "fall", "when": "rest", "view": "rubble", "ink": "red"},
  {"text": "INBOX", "take": "word", "when": 0, "view": "hero", "blocks": ["row.0.0","row.0.1","row.0.2","row.0.3","row.0.4"]},
  {"text": "BLAST", "take": "fall", "block": "BIG", "face": "all"},
  {"print": "envelope", "take": "fall", "share": 0.4}
]
```

- `text` with `view` and `when`: **painted after the fall.** The engine looks from that view at that moment, finds cubes that lie in reading order with a good face to the camera, and paints one letter on each, turned right. Leave `blocks` out for that. Words of 3 to 5 letters from at least 14 cubes on the floor; choose a view from above (`el` 35 to 60). It counts as a wish in the seed search.
- `text` with `block` and `face`: a whole word on one block. Faces: `front back left right top bottom all`, as the block stands at take time 0. Up to 6 letters; a `brick` or `plank` carries more.
- `print`: `envelope invoice domain plane warning clock sun moon star heart tick cross bell shield key arrow`, or your own `prints/<name>.png` (black shape on transparent, 1000 px or more). On `block` + `face`, or scattered with `share`.
- `ink`: `red blue green yellow orange cream black` or `[r,g,b]` 0 to 255.
- `"paint": {"style": "natural" | "painted" | "lacquer", "wear": 0.5, "font": "alfa" | "ultra" | "holtwood" | "rozha", "colours": ["red", ...]}`. `natural`: bare wood with coloured prints; `painted`: matte colour, wood at the corners; `lacquer`: glossy Indian toy colours. A block or stack may carry its own `style` and `colour`.
- A take that starts `from` another keeps its blocks and their paint.

## 5 Camera (sure)

```json
"views": {
  "hero":   {"at": [0,0,4], "across": 9, "az": -18, "el": 4, "lens": 40, "f": 2.8, "px": [540, 800]},
  "rubble": {"at": "word:SPAM", "wide": 860, "el": 48, "az": 8, "lens": 50, "f": 5.6, "px": [540, 760]},
  "fly":    {"path": [{"at": [0,0,1], "across": 4, "az": -40, "el": 3}, {"at": [0,0,7], "across": 12, "az": 10, "el": 14}], "ease": "soft"}
},
"shots": [
  {"from": 0, "view": "hero", "what": "one block too many"},
  {"from": {"word": 12, "plus": -0.1}, "view": "fly", "shake": 1},
  {"from": {"word": 19}, "view": "rubble", "push": 0.06}
]
```

`at` what we look at: a point in u, a block name, `"stack:tower"`, `"word:SPAM"`. `across` how many u fill the width there (or `wide`: how many pixels a word fills). `az` camera to the right (plus) or left; `el` above (plus); below 5 is toy height. `lens` in mm for a picture 24 mm wide: 24 wide, 40 normal, 70 long. `f` f-number (toy scale: 2.8 is very soft, 8 is safe for words). `focus` like `at`; default is `at`. `px` where the target sits.
`path` two or more places flown through during the shot; every key may differ. `follow: "BIG"` keeps the lens on a moving block with a small delay. Shots: `push` (slow way in, share of the distance), `hand` 0 to 1 (hand held), `shake` 0 to 1 (**only** from real impacts in the cache), `focus` `[{"at": t, "on": "block"}]` pulls.
Path, dolly, orbit, crane cost nothing extra: everything is really rendered.

## 6 Places and light

`"place": {"base": "nursery-morning" | "veranda-tiles" | "table-night"}` (sure: all three).

- `nursery-morning`: old oak floor, low sun through a window with bars, cool wall. `veranda-tiles`: patterned cement tiles, lime wall, steel tumbler, sun that wanders. `table-night`: dark walnut table, one lamp, black room, window that can turn to dawn.
- `light`: `[{"at": 0, "set": {"sun": {"az": 60, "el": 14, "power": 1}}}, {"at": 9, "set": {"sun": {"az": 95, "el": 40}}, "secs": 4}]`. Groups: `sun`, `sky`, `lamp`, `dawn`, plus every lamp you add. Numbers are strength; `sun` also takes `az`, `el`, `colour`. (sure)

`reels/<id>/place.py` (sure, metres here, floor z = 0, blocks stand around the origin, `U = 0.045`):

```python
import tower_places as tp
def build(spec):
    P = tp.base("nursery-morning", spec)          # or tp.Place()
    P.floor("old_wood_floor", size=1.8, wear=0.4) # any Poly Haven scan, or a material
    P.wall(y=1.6, material=P.paint((0.5, 0.6, 0.62)))
    P.model("alarm_clock_01", at=(0.35, 0.6, 0), turn=20, scale=1)   # any Poly Haven model
    P.box("shelf", centre, size, material); P.lathe("cup", profile, at, material)
    P.lamp("bulb", at=(0.4, -0.2, 0.6), to=(0, 0, 0), size=0.05, watts=8, colour=(1, .7, .4))
    P.solid((0.35, 0.6, 0.05), (0.1, 0.1, 0.1))   # something blocks can hit
    return P
```

Scans and models are fetched by `tower.sh assets <id>` from what place.py names (likely; otherwise list them under `place.assets`).

## 7 Sound (sure)

Made from the contacts of the cache: pitch by size, level by force, floor by `place`. Slow motion makes the knocks lower and longer. Yours to add: `"sound": {"hush": [{"at": {"word": 12, "plus": -0.5}, "secs": 0.45}], "room": -52, "clear_db": 8}`. No music.

## 8 Commands

```bash
tools/tower.sh setup                    # once per machine
tools/tower.sh new <id> <place>         # starter film.json
tools/tower.sh sim <id>                 # solve the takes, choose seeds, print the moments, paint the words
tools/tower.sh check <id>               # judges the plan
tools/tower.sh look <id> 0,3.5,7.2      # small quick stills at film seconds
tools/tower.sh draft <id>               # small moving version with sound
tools/tower.sh stills <id> 0,3.5        # final quality
tools/tower.sh film <id>                # all frames, resumes where it stopped
tools/tower.sh finish <id> <name>       # sound, grade, copies, loudness, reports
```

Goal: at most 25 s per final frame on four cores, 780 frames in 5 to 6 hours. Tell people to expect that.

## 9 Rules `check` enforces

No view over 25 % of the film; neighbouring shots differ in size by 1.6 times or by 25 degrees; key words at least 200 px high and inside x 70 to 1010, y 270 to 1300; no digits; each named impact in the clock lies on its word within 2 frames; something moves in every stretch of 2.5 s; the word at rest is held at least 1 s.

## 10 May not come (likely, not promised)

Dust and motes in the light; blocks tied to strings; deformable things; a hand in the picture (never planned: use `set`, `drop`, `ball`, or time running backwards). If you need something that is not here, write it in `reels/<id>/ENGINE-ISSUES.md` on your own branch.

## 11 State and answers to your first issue lists

The engine runs already (solver, letters after the fall, blocks, camera, light, sound, `check`, `look`). Pull this branch and try `setup`, `sim`, `check`, `look` now; **no final frames before `ENGINE-READY.md`**, a change in the solver changes every fall.

- **New events.** `{"t": 0.4, "do": "lower", "block": "tower.7.0", "from": 9, "secs": 0.5, "height": 0.06}`: not there before `t`, comes down from `from` u above its place as if a hand held it, is let go `height` u above what lies below. `{"t": 1, "do": "bump", "push": [0.3, 0, 3], "secs": 0.03}`: the floor jumps for an instant under everything. `set` with `"from": [x,y,z]`: not there before, carried in from there. All of them also for blocks inside a stack.
- Blocks that wait for `drop`, `lower` or `set` + `from` are not in the picture and cannot be hit before their time.
- **Stacks** take `"on": "BASE"` (a single block of any size as foundation) or `"z": 1.2`.
- **Own shapes:** `{"id": "BIG", "shape": "mesh", "mesh": "kettlebell", "size": 1, "density": 3}` and `reels/<id>/shapes.py` with `def kettlebell(): return verts, faces, parts` in **u**; `parts` = lists of points, one convex piece each. Optional `def material(name, block)` returning a Blender material; otherwise worn paint in the colour of the block.
- **`place.py`** may use `bpy` freely, film frame n is scene frame n, your own keys stay. `def update(P, frame, seconds, pose)` is called before every frame; `pose("BIG")` = its 4x4 matrix in metres, or None while it is not there. `P.solids` come from `P.solid(centre, half)`.
- `light` entries without `secs` are hard steps, so the sun may stand differently in every shot.
- Letters fill 77 % of a cube face. Longer texts fit on one long block: `{"text": "mailinfra.co", "block": "SIGN", "face": "front"}`. Words on given blocks skip spaces: `IT WORKS` takes seven names.
- A side the camera has already seen gets no letter if there is any other choice, so the word is not given away by the standing tower.
- `show: 0` is the structure at perfect rest.
- One cube per letter inside the safe width gives letters of about 135 px for four letters, 110 px for five. For more, use bigger cubes on one stack (`"size": 1.4` changes nothing in that sum: only fewer letters or tighter cubes do) or let the word be a moment, not the only key word.
