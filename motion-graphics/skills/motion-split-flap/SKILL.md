---
name: motion-split-flap
description: Film a real-looking electromechanical split-flap board (1080x1920, 30 fps) in a lit place, with no footage. Flaps carry letters, colours, giant words and whole pictures, from three giant modules to a wall of about 40 x 60. The camera truly flies through the hall, lamps fail and come back, people and trains pass, and the sound is one click per flap in rhythm. Blender renders plates of board and hall, a developer step prints the flaps, drops them on their hinges and mixes the light. Use for "your emails are flights" stories, status, before and after, verdicts, year reviews and any reel that should look like a filmed airport, railway or exhibition board, in English or Hinglish.
---

# motion-split-flap

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. This skill has no music; the board is the music.

You are filming a machine in a room where something happens. Decide first what the ONE big picture of each beat is, what the room does when it lands, and where the camera travels. Words come after that.

## What went wrong in the first films, so do not repeat it

A front view for half the film, seven to nine rows of small words, SPAM in the same white as REPLY, a room that never answered, a still list at the end. `flap.sh check` now reports each of these. Treat its list as a to-do list, not as advice.

## The story in pictures

- **One idea per picture.** At most 4 or 5 rows of words; most beats need one giant word or one picture. A key word is at least 200 px high.
- **Bad and good never look alike.** Bad: red flaps, one lamp left, low thump, silence. Good: green or amber flaps, lamps back, relays, warm room.
- **The room answers every verdict** within a third of a second: light, a person, a train, or a designed silence.
- **Vary the size**: picture, giant word, one row of letters, picture. Never two word lists in a row.
- **First frame is a poster**: a big picture or word and something about to happen. Something falls or flies before 0.8 s.
- **The offer builds in two or three beats** (START FREE large, then the address, then the pay line) and the last seconds still live: a person passes, the camera creeps, the light settles.
- Hold a result still for a second after it lands; move in between.

A shape that works for 25 s: picture (2 s) → flight in, verdict lands on the way (3) → red room, close hinge detail (3) → the cause as one or two giant words (4) → turn: light comes back, picture sweeps in (3) → the right way, three short words (5) → offer in three beats (6).

## How it works

Per camera view Blender makes the blank board and the hall with **every lamp as its own layer**, and all flaps at 13 hinge angles for the light on them and 9 for their shadow. `flap_film.py` then follows every pixel through the lens to the flap it meets, at 8 to 44 moments per frame, so letters, falling flaps, blur and depth come from one calculation. Words, pictures, timing, lamp strengths, people, beams, grade and sound need **no new plates**; camera, board size, lamp positions and paint do.

| File | Does |
|---|---|
| `tools/flap.sh` | every step |
| `tools/flap_core.py` | sizes, drum, camera paths, light over time, solver |
| `tools/flap_ray.py` | the ray caster |
| `tools/flap_pictures.py` | built-in pictures and giant words; run it with a file name to see them all |
| `tools/flap_themes.py`, `flap_places.py` | places: lamps, paint, grade; the sets |
| `tools/flap_plates.py`, `flap_film.py` | Blender step, developer step |
| `tools/flap_sound.py`, `flap_check.py`, `flap_finish.py` | sound, plan check, delivery |

Heavy files live in `out/flap/` (ignored by git). The film is `reels/<id>/film.json`, optionally `place.py` and `pictures/*.png`.

## Steps

```bash
tools/flap.sh setup                                  # once per machine
tools/flap.sh new 200-english-my-board night-airport # themes: night-airport railway-morning terminal-evening gallery-night
tools/flap.sh check 200-english-my-board             # until "no problems"
tools/flap.sh look 200-english-my-board read 2.0     # framing and light in about a minute; a path gives start, middle, end
tools/flap.sh plates 200-english-my-board read draft # draft first for all views, then good; a stopped path goes on where it was
tools/flap.sh stills 200-english-my-board 0,45,90-99
tools/flap.sh film 200-english-my-board              # out/flap/<id>/raw.mp4
tools/flap.sh finish 200-english-my-board my-name    # sound, copies, loudness, qa, flashes
```

Voice first (`motion-voice`): `studio/public/vo/<id>/vo.wav` and `words.json`. In a remote session run long steps detached and wait in the same turn. Order: plan and `check`; `look` at every view; draft plates and stills of hook, verdict, turn, payoff; good plates; film.

Times on four cores, good quality: still view 3, path of 3 s 10, moving hall 6 to 10 per second of film, a film of 28 s 10 to 15 minutes to develop. Draft plates take a third.

## film.json

```json
{"theme": {"base": "night-airport", "lights+": [{"name": "alarm", "at": [0.9,-1.2,0.95], "to": [0,0,0], "size": [0.35,0.35], "power": 90, "color": [1,0.05,0.03]}]},
 "duration": 15.5, "vo_at": 0.3,
 "board": {"cols": 10, "rows": 8, "cell": "square", "bars": false},
 "show":  [{"at": 0, "picture": "envelope", "how": "set"},
           {"at": {"word": 4}, "big": "SPAM", "area": [1,2,8,4], "paper": "red", "wave": "centre"}],
 "light": [{"at": 0, "set": {"alarm": 0}}, {"at": {"word": 4}, "set": {"key": 0.32, "house": 0.2, "alarm": 0.7}, "secs": 0.3}],
 "views": {"read": {"at": [4.5,3.5], "across": 12.2, "fov": 40, "az": -8, "el": -7, "ap": 14, "px": [540,780]}},
 "shots": [{"view": "read", "from": 0, "what": "hook"}]}
```

The starter film (`starter-film.json`) uses most features once; read it. Times are seconds in the film, or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`. Columns and rows count from zero at the top left.

### board

`cols`, `rows`; `unit` size of a module (1 normal, 2 to 3 giant, 0.25 to 0.3 for a wall); `cell` `classic` (tall) | `square` | `tight` (hardly any frame, for picture walls); `bars: false` leaves out the bar between rows so big letters run through; the gaps of `classic` still cut a giant word into stripes, so for a board that lives from giant words take `square` or `tight` with more rows; `title` a painted header, usually leave it out; `drum` `short` (default) or `alphabet`.

`short`: each module carries only what it needs. All leave together, black flaps run, letters land from left to right, so no gibberish and no accidental words. `alphabet` is the true A to Z drum: long runs of half letters; use it at most once, for one short word, when the machine itself is the point.

### show

| key | meaning |
|---|---|
| `at` | the moment it is readable, the last flap down |
| `text` + `row`, `col` or `align`, `only: [a,b]` | one letter per module; the rest of the row is cleared unless `only` |
| `big` + `area` | a word printed across many modules. On a number of columns that is a multiple of its letters each letter gets its own modules, otherwise the word is set like type with even gaps (MAILINFRA.CO on 8 to 12 columns). `size` 0.86 of the height, `font` another cached font |
| `picture` + `area` | `envelope envelope-open tick cross cherries arrow arrow-up eye eye-shut sun moon plane bell heart warning`, or your own `reels/<id>/pictures/<name>.png` (flat shapes, few colours, transparent or full). `colours` recolours: `main second shade line light back`. `fit` `contain` or `cover`. `pixel: true` one flat colour per module |
| `fill` | plain colour flaps, `black` empties |
| `area` | `[col, row, cols, rows]` |
| `ink`, `paper` | `white black red green amber blue cream orange pink sky grey mint` or linear `[r,g,b]`. Black ink is `[0.012,0.012,0.012]` |
| `wave` | `left right top bottom centre edges diagonal random together` or `{"point": [col,row]}` |
| `spread` | seconds from first to last landing; 0.4 to 0.7 for a word, 0.8 to 1.5 for a wall |
| `flips`, `via` | flaps per module; between them `blank` (default), `colour`, `letters` (consonants), a colour name or a list |
| `stick` | `{"col","row","secs"}` one flap hangs half way, then falls and lands on `at` |
| `how: "set"` | shown at once, only at 0 or behind a cut |
| `churn: true` | modules that already show the right thing turn too |

An older `rows` list still works.

### Camera

Still view: `at` module in the centre, `across` module widths that fill the frame, `az` plus from the right, `el` minus from below, `fov`, `px` where the target sits, `ap` aperture in mm (more is shallower), `focus` [col, row, mm towards us], `floor` {z, k, blur}. Shots may add `move` (`in` up to 0.15, `x y az el roll zoom`), `hand`, `kick`, `exposure`.

Path view: two or more such places under `path`, flown through over the length of the shot (`ride: [0, 0.6]` uses a part). `ease` `soft` (default choice) `inout` `linear` `in` `out`. `bake` = where on the path (0 to 1) most flaps fall. Both layers are moved by their true depth: pillars, windows and floor slide behind the board.

| Move | Numbers to start from | Use |
|---|---|---|
| push-in | across 28 to 11, az -16 to 9, fov 46 | hook: the verdict lands on the way |
| orbit past the edge | az 66 to 14, across equal, fov 44 | reveal, the turn of the story |
| crane down | el 14 to -8, `at` row from above to the middle | the offer |
| pass along the flaps | `at` col 0 to 6, across 3.4, az 56 to 50, ap 22 | a run of words, speed |

- One or two flights a film, 2 to 4 s each, never slower than half the frame in 3 s; between them still views with a hand on the camera.
- No view more than a third of the film. Neighbouring shots differ in distance by a factor of two, or by 25 degrees.
- Cut on the clack. `from` may be `{"land": "SPAM", "plus": -0.1}`.
- A close view must frame whole letters or a hinge on purpose (`"crop": true`); a word cut by the border looks like a mistake.
- `macro`: across 2.6 to 3.5, az 30 to 40 either side, el -14, ap 18: aim at modules that turn during the shot.

### Light

Groups: every lamp of `theme.lights` by its `name`, `house` (lamps in the set), `sky`, and those a set adds (gallery: `wash`, `door`; terminal: `city`; train: `train`). `light` is a list of `{"at", "set": {name: 0..2 or [r,g,b]}, "secs", "how"}` or `{"at", "lamp", "to", "how"}`; `how` `fade`, `snap`, `fail` (dies unevenly, below three flickers a second). Add lamps with `lights+`, and set them to 0 at 0.

- One key from the side, one colour that disagrees, and dark. A warning lamp comes from the other side than the key.
- When bad news lands keep `key` near 0.3 and the red lamp near 0.7: with less white light white letters turn pink, and green flaps under pure red are brown. Bring the lamps back before green shows.
- Never above 1.6 for a lamp: ink burns out. Judge exposure in the brightest moment.
- `beams` `{"lamp","from":[c,r],"to":[c,r],"at","secs","width","gain"}`: a patch of light that wanders over the board. One per film.

### World

- `people` `{"at","secs","way","near","who","head"}`: dark soft figure between camera and board; `who` `walk bag coat pair`; `near` 1.2 to 2 real metres in front of the board; `head` height of the head in the frame (0 top). Let them cross where nothing must be read, or low in the frame. Always out of focus: with a small `ap` they look cut out.
- `movers` `{"name","at","secs"}`: drives a part of the set (railway: `train`). Every frame of the hall is then rendered.
- `dust` `{"amount": 0.5, "gain": 1}` only where a strong lamp is seen.
- `rain` `{"amount","from","until","pane": [x0, x1, y, z0, z1]}` falls behind the board; `pane`, in board metres, keeps it behind one window. Indoors always give a pane.

### Sound

One synthesised click per flap at its landing. `beat` `{"bpm","grid","from","to"}`: landings of a change fall on the grid counted back from its `at`, with a deeper stroke on every fourth and eighth: the verdict is the last stroke of a bar. 100 to 120 bpm with grid 4. `hits` `low` under a verdict, `lamp` when light dies, `lift` when it returns. `hush` `{"at","secs"}` empties the room before a key word; no flap may land in it. The room tone follows `house`. The board always stays `clear_db` (7) under the voice. You cannot hear: read the report of `finish`, and say that sound was only measured.

## Places

`theme.base`: `night-airport` (cool, wet floor, runway lights), `railway-morning` (low sun, haze, red roof, train), `terminal-evening` (brass, walnut, city lights), `gallery-night` (tall concrete hall, for walls and giant modules). Override any key of a theme in `film.json`.

Own set: `reels/<id>/place.py` with `build(spec, tools)` returning a `flap_places.Set`: real metres, floor 0, board above the origin looking to negative y.

```python
import flap_places as fp
def build(spec, tools):
    S = fp.gallery(spec, spec["theme"])                  # start from a set, or fp.Set(3.4)
    S.floor(-9, 9, -8, 3, S.surface("hangar_concrete_floor", 3.4, wear=0.6, wet=0.4), 0.002)
    S.box((3, 1, 0.5), (1, 0.6, 1), S.mat("desk", (0.1, 0.05, 0.02), 0.4))
    S.box((3, 0.7, 1.2), (0.5, 0.05, 0.3), S.emit("screen", (0.3, 1, 0.5), 4, group="screen"))
    S.case((1.4, 0.2, 0), 20)
    m = S.mover("cart", (-9, 2, 0), (9, 2, 0)); m.box((0, 0, 0.5), (1.2, 0.6, 1.0), S.mat("cart", (0.3, 0.3, 0.3)))
    return S
```

Large surfaces need `surface` (stains, no visible repeat), never a plain colour. Put things where the lens will find them: under the board, far behind as light discs, close in front. Everything stands on something and throws a shadow. Leave signs blank: no real company, airline or station names, and check scans for stickers. More scans: `python tools/flap_setup.py tex:name model:name hdri:name` (Poly Haven, CC0).

## Checks

- [ ] `check` prints no problem
- [ ] hook, verdict, turn and payoff side by side at thumb size: four different pictures, one idea each
- [ ] with the sound off a stranger can say who failed, why, and what to do
- [ ] every frame of one run and one flight at full size: no jump when a flap comes to rest, no double edges, nothing cut by accident
- [ ] every spoken key word is on the board at its word, inside x 70 to 1010 and y 270 to 1300
- [ ] `finish` reports about -14 LUFS, peaks at or under -1 dB; look at each frame `flashes.py` names
- [ ] the last two seconds still move

`qa.py` lists `edge_clipping` and `unsafe_frames` for every frame, because the scene fills the picture; the safe area is measured by `check`.

## Limits

- Movers have no motion blur of their own; keep them behind the board, out of focus.
- People are flat silhouettes. They convince only out of focus and dark, in side view.
- The board throws no moving shadow into the hall, and its reflection exists only with `floor`.
- Lamps change strength and colour, not place. A lamp that moves must be a `beam`.
- In a path the floor's mirror images slide a little wrongly between two hall pictures; more `hall_keys` cures it.
- Views of a wall from very near take about 20 s for their first frame after every cut.
- A close view with few modules shows every fault of a picture: draw PNG files at 1500 px or more.
- Sound is measured, never heard.

## Quick drafts

The old drawn version still works for a storyboard in a minute: `python3 tools/new_reel.py --from split-flap`. It fakes its flips; never deliver it.
