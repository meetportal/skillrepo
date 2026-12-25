# Engine plan for the next split-flap films (reels 163 to 166)

Written before the code, so you can design against it. Everything lives in `reels/<id>/film.json` and, if you want your own set, `reels/<id>/place.py`.
**Sure** = I build it first and you may lean on it. **Likely** = planned, have a second idea ready. When `ENGINE-READY.md` appears on this branch, that file wins over this one.

Work order for you now: script, voice, picture ideas, `film.json`. `flap.sh check <id>` will accept the new keys first; pictures come later. Do not start final plates before `ENGINE-READY.md`.

## 1 Board: from three giant modules to a wall (sure)

```json
"board": {"cols": 6, "rows": 5, "unit": 1.0, "cell": "classic", "title": "", "drum": "short"}
```

| key | values |
|---|---|
| `cols`, `rows` | 3 x 1 up to about 40 x 60. Default thinking: at most 4 or 5 rows of words |
| `unit` | size of one module against the hall. 1 = the board of the old films, 3 = giant modules, 0.25 = small flaps of a wall. Lamps and set keep their real size |
| `cell` | `classic` (tall, two halves, a bar between rows), `square` (square, for pictures plus letters), `tight` (square, hardly any frame: for picture walls) |
| `drum` | `short` (new default: each module carries only what it needs, 3 to 7 flaps a change, black flaps between, no accidental words) or `alphabet` (the old A to Z drum) |

## 2 What the flaps show: `show` (sure)

One list, any order. The old `rows` list still works and is the same thing with a row number.

```json
"show": [
  {"at": 0,             "picture": "envelope", "area": [0,0,6,5], "how": "set"},
  {"at": {"word": 4},   "big": "SPAM", "area": [0,1,6,2], "ink": "white", "paper": "red", "wave": "centre", "spread": 0.5},
  {"at": {"word": 9},   "text": "REPLY", "row": 3, "col": 0, "paper": "green", "flips": 4},
  {"at": 7.5,           "fill": "black", "wave": "diagonal", "spread": 0.8},
  {"at": 9.0,           "picture": "tick", "area": [1,1,4,4], "wave": {"point": [2,2]}, "spread": 0.6, "flips": 2, "via": "colour"}
]
```

| key | meaning |
|---|---|
| `at` | the moment it is READABLE (last flap down), as before: seconds, `{"word": i}`, `{"line": n}`, `plus` |
| `text` + `row`, `col` / `align` | one letter per module |
| `big` + `area` | a word whose letters are printed across several modules each |
| `picture` + `area` | a picture printed across the modules of the area. Built in: `envelope`, `envelope-open`, `tick`, `cross`, `cherries`, `arrow`, `arrow-up`, `eye`, `eye-shut`, `sun`, `moon`, `plane`, `bell`, `heart`, `warning`. Own: a PNG in `reels/<id>/pictures/<name>.png` |
| `pixel: true` | every flap gets one flat colour from the picture: for walls |
| `colours` | recolour a built-in picture: `{"main": "red", "back": "black"}` |
| `fill` | plain colour flaps in `area` (whole board if left out) |
| `area` | `[col, row, cols, rows]` from the top left |
| `ink`, `paper` | print and plastic colour: `white black red green amber blue cream orange pink sky` or `[r,g,b]` linear |
| `wave` | order of landing: `left right top bottom centre edges diagonal random together`, or `{"point": [col,row]}` |
| `spread` | seconds from the first module landing to the last |
| `flips` | flaps per module in this change, 1 to 12 (default by distance, about 4) |
| `via` | what the flaps between carry: `blank` (default), `colour`, `letters`, or a colour name |
| `how: "set"` | no flaps, simply shown: frame 0 or hidden by a cut |
| `stick` | `{"col": 2, "row": 1, "secs": 0.7}`: that flap hangs half way, then falls and lands on `at` |

## 3 Camera

Old still views stay as they were (small `move` up to 15 %). New:

**Path views (sure):** a true move in space. Board and hall are both rendered along the way, so parallax is real.

```json
"views": {
  "pushin": {"path": [
      {"at": [2.5,2], "across": 20, "fov": 46, "az": -14, "el": -5, "px": [540,760]},
      {"at": [2.5,2], "across": 7,  "fov": 46, "az": 8,   "el": -7, "px": [540,800]}],
    "ease": "inout", "ap": 14, "bake": 1}
},
"shots": [{"view": "pushin", "from": 0, "what": "from the hall to the board"}]
```

Two or more camera places; the camera flies through them over the length of the shot. `bake` is the point of the path (0 to 1) where most flaps fall. Recipes: push-in as above; orbit past the edge (az -50 to 20, `across` about equal); crane down (el 22 to -8, `at` row from above to the middle); pass along the flaps (`at` col 0 to 7, `across` 3, az 55, ap 16).
A path view costs a lot more machine time than a still view (guess: 10 to 20 minutes for 3 s). Plan **one or two per film**, 2 to 4 s each.

## 4 Light that changes, no new plates (sure)

Every lamp is kept as its own layer. Named groups: each entry of `theme.lights` by its `name`, `house` = all lamps inside the set, `sky` = everything outside. Add your own lamps to the theme and start them at 0.

```json
"theme": {"base": "night-airport", "lights+": [
   {"name": "alarm", "at": [0.9,-1.1,0.9], "to": [0,0,0], "size": [0.3,0.3], "power": 60, "color": [1,0.05,0.03]}]},
"light": [
  {"at": 0, "set": {"alarm": 0}},
  {"at": {"word": 4}, "set": {"key": 0.1, "house": 0.15, "alarm": 1}, "secs": 0.25},
  {"at": 6.0, "set": {"key": 1, "house": 1, "alarm": 0}, "secs": 1.5, "how": "fade"},
  {"at": 8.0, "lamp": "house", "how": "fail", "secs": 0.8}
]
```

`how`: `fade` (default), `snap`, `fail` (uneven dying, never a strobe). A value may be `[r,g,b]` to colour a lamp.
**Likely:** `"beams": [{"lamp": "key", "from": [-1,2], "to": [7,2], "at": 4.0, "secs": 1.2, "width": 1.6}]`, a patch of light travelling over the board on top of the lamp.

## 5 Things that move

- **Sure:** `"people": [{"at": 3.0, "secs": 2.2, "way": "right", "near": 1.5, "who": "bag"}]`: a dark, soft person crossing between camera and board. `near` in metres in front of the board; `who`: `walk`, `bag`, `coat`, `pair`.
- **Likely:** `"movers": [{"name": "train", "at": 5.0, "secs": 4}]`: a train, plane or trolley built in the set, really moving in the rendered hall. Per second of film as dear as a path view; keep to one shot.
- **Likely:** `"dust": {"amount": 0.5}`: motes in the light of the strongest lamp.

## 6 place.py

As before: `build(spec, tools)` returns a `flap_places.Set`. Metres, floor z = 0, board looks to negative y. New, all sure unless marked:

```python
S.emit(name, color, power, group="house")        # which light layer an emitter belongs to; any name you like
S.surface(tex, size, wear=0.5, wet=0.0, tint=(1,1,1))   # scanned floor or wall with large-scale wear, stains, and puddles if wet > 0
S.floor(x0, x1, y0, y1, mat)                     # floor slab
m = S.mover("train", start=(x,y,z), end=(x,y,z)) # likely; then with m: S.box(...), S.model(...) builds into it
```

Sets by name in `theme.hall.set`: `airport`, `railway` (new floor and dressing), `terminal` (new floor area), and a new plain `gallery`: a tall dark concrete hall made for big walls and giant modules (sure, theme name `gallery-night`).

## 7 Sound (sure)

```json
"beat": {"bpm": 112, "grid": 4, "from": 2.0, "to": 20.0},
"hits": [{"at": {"word": 4}, "kind": "low"}],
"hush": [{"at": {"word": 4}, "secs": 0.35}]
```

With `beat`, all landings of a change fall together on the grid (grid 4 = sixteenths) counted back from its `at`, so a run becomes a pulse and the verdict is its last stroke. `hits`: `low` (deep case thump under a verdict), `lamp` (relay click and hum stop), `lift` (relays switching on). When `house` goes dark the room tone goes down by itself. No music.

## 8 How to use it well

- One idea per picture, at most 4 or 5 rows, key word letters at least 200 px high. The read view must not fill more than a third of the film.
- Bad = dark, red, one lamp left. Good = green or warm, lamps back. SPAM and REPLY must not look alike.
- Something in the room answers every verdict: light, a person, a train, silence.
- Ending in two or three beats: picture or START FREE large, then the address, then the pay line; light or a person keeps moving to the last frame.
- `MAILINFRA.CO` needs 12 modules, or MAILINFRA (9) with .CO below; or as `big` text on any board.

If you need something that is not here, write it in `reels/<id>/ENGINE-ISSUES.md` on your own branch.
