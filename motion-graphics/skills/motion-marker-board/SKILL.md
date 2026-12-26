---
name: motion-marker-board
description: Film a drawing that comes alive on a real surface (1080x1920, 30 fps, voiced, no footage, no fake hand). Wet paint marker on a loft window over a real street, on a whiteboard or on a paper roll; lines grow, shine, dry, glow with current, snap, drip and get wiped; the camera flies along the ink a hand's width away and pulls back to a place whose lamps and windows answer what is drawn. Blender paints the place once, a tracer films it in 2 to 4 seconds a frame. Use for "let me draw it for you" explainers, cause and fix stories, systems, maps, plans, and any reel where a sketch should take over the real world, in English or Hinglish.
---

# motion-marker-board

> **Build to `motion-build`.** Safe zones, words and the ending come from there: the brand is Mailinfra, no digits, no end card, no Poppins or Lora. No music here; pen, relays and room are the sound.

You are not animating a board, you are filming a window (or a wall, or a table) on which somebody draws, and the world behind it obeys. Decide first: what is the surface, what real thing lies behind or around it, and what does the drawing DO to that thing?

## What went wrong in the first films, so do not repeat it

- A flat white page filled the frame from start to end. No room, no hour of the day, nothing in front or behind.
- The camera only drifted and scrolled, always square to the board.
- Icons in a grid with small labels, arrows between boxes: a slide, not a story.
- Ink was a coloured line of even width. It had no wet edge, no overlap, no weight; it could not break or run.
- Letters came from fonts, a glossy clip-art pen floated over them without a hand, and pill captions repeated every spoken word. Half of the page stayed empty.
- Red cross and green tick carried the verdict alone. The world never answered.
- White line drawings over a bright background vanished. **Paint the sheet, the sign, the bubble solid and letter on top of it**; under small lines lay a black patch.

`tools/board.sh check` reports what can be measured of this. Treat its list as a to-do list.

## The story in pictures

- **The drawing controls something real.** A wire feeds the house across the street, a drawn tap fills a glass on the sill, a route on the map lights the real road. Good and bad are then visible without a word.
- **Line it up once.** Seen from one exact point, the drawing lies on the real thing; from anywhere else it floats before it. Start beside that point and glide onto it: the sketch snaps onto the house. This is the opening nobody scrolls past.
- **One line can be several things**: a wire that becomes an envelope, a road that becomes a face. Draw it in one stroke and let the camera ride behind its tip.
- **Break the ink itself.** The bad moment happens in the paint at macro distance: it heats, thins, sweats, snaps. Then cut wide and let the world go dark, floor by floor.
- **Fresh place for the fix**: pass the window frame, or the edge of the board, to clean surface. Never erase and redraw in the same framing.
- **The offer is a painted sign**: a solid patch of marker, white capitals on it, address and pay line under it, world alive behind.

A shape that works for 28 s: glide onto the real thing (3 s), one line becomes the subject (1.5), flight along it past two or three painted things (2.5), the crowd that is too much (2.5), macro of the ink giving way (2.5), lights out wide (1.5), the same from the other side of the glass (1), past the frame to clean glass (2), the right way (2.5), the world comes back (3), painted offer in two views (6).

Other stories: a paper roll on a workshop table where a drawn city gets its post offices; a whiteboard in a school corridor whose drawn plumbing leaks onto the floor tiles; a shop window at dawn, lettered letter by letter while the street wakes; a glass door between two rooms, each drawing its half of a contract; a car's fogged side window with the route home.

## How it works

| File | Does |
|---|---|
| `tools/board.sh` | every step |
| `tools/board_places.py`, `reels/<id>/place.py` | Blender paints the place as flat pictures in space, one per lamp group, once |
| `tools/board_ink.py` | pen, box, ring, hatch, lettering, drips; turns strokes into maps: cover, relief, streaks and the moment each point was drawn |
| `tools/board_film.py` | the tracer: 5 to 56 rays per pixel over lens and shutter |
| `tools/board_core.py` | times, camera, light over time |
| `tools/board_check.py` | judges the plan |
| `tools/board_voice.py`, `board_sound.py`, `board_finish.py` | voice cut, sound from the strokes themselves, delivery |

Changing text, strokes, timing, light or camera needs no new Blender pictures. World: metres, the surface is y = 0, x right, z up from eye height, the camera at negative y; positive y is behind the glass.

## Steps

```bash
tools/board.sh setup
tools/board.sh new 210-english-my-window          # starter: a small scene of six seconds, runs as it is
tools/board.sh place loft-night --draft           # once per machine; without --draft for the final pictures
tools/board.sh voice 210-english-my-window        # needs voice.json, see tools/board_voice.py; or put vo.wav and words.json in studio/public/vo/<id>
tools/board.sh check 210-english-my-window        # until "no problems"
tools/board.sh look 210-english-my-window 0,1.5,3 # half size stills by second
tools/board.sh draft 210-english-my-window        # half size film with sound
tools/board.sh film 210-english-my-window         # goes on where it stopped; "120-180" renders these frames again
tools/board.sh finish 210-english-my-window my-name
```

Stills lie in `out/board/<id>/stills/`, named by frame (seconds times 30). `check` judges a scene under 20 s only on its words and layers.

Run `film` detached with a log and wait in the same turn. Only one heavy step at a time (they share a lock).

Times on four cores: the place once, 7 minutes as `--draft`, about 50 at full quality (a finished part is skipped next time); half size still 1 to 2 s, plus about 10 s to load and once 30 s to compile after a change of the engine; full size frame 3 to 5 s, macro and heavy blur up to 8; a film of 28 s about 75 minutes; sound 4 s; finish about 3 minutes. Twice that while Blender runs beside it.

## drawing.py

`layers(place, spec)` returns `{name: strokes}` or `{name: {"strokes": [...], "ppm": 2200}}`. `ppm` is pixels per metre of the map: 1400 at reading distance, 2200 at an arm's length, 3000 to 5200 for macro (only for small layers).

| Function | Draws |
|---|---|
| `pen(points, w, curve=True, seed=, speed=, press=, nib=, dry=)` | one touch; `curve=False` keeps corners; `nib` 1 is a chisel tip; `press` pressure at both ends |
| `box(x0,z0,x1,z1,w)`, `ring(cx,cz,rx,rz,w)` | by hand: ends run past each other |
| `hatch(polygon, w, pitch, angle)` | solid marker fill; pen 0.04 to 0.08 m and pitch 0.6 for a painted sign |
| `write(TEXT, x, z, height, pen, "centre")` | our own marker capitals, stroke by stroke; pen about 0.165 of the height; A to Z and `. , ' ! ? -` |
| `drips(points, n, w, (short, long), seed)` | paint that runs down |

- Draw like an illustrator: the outline of a thing first, in one or two confident strokes, then paint, then ink on the paint. A thick line for the subject, thin for the rest.
- `box`, `hatch`, `write`, `drips` return a list of strokes; `pen` and `ring` one stroke, so put those in `[ ]`. For a closed round line use `ring`.
- To line up with the place use `place["marks"]` and project from the eye, `d` its distance from the glass: `x_glass = eye_x + (X - eye_x) * d / (Y + d)`, the same for z. With a long lens five centimetres of eye movement already push the drawing off.
- `loft-night`: house front at Y 23.4; `marks.main` 35 windows `[x0,x1,z0,z1]`, five a floor, 17 is the middle, 32 is above the entrance; entrance x -1.05 to 1.05, z -15 to -12.75; `marks.houses` nine windows, three a floor. The surface: x -3.4 to 3.5, z -1.9 to 2.15, bars at x -1.14, 1.14, 3.44. Lamp groups `sky street city lamp`.
- Do not hatch light on the ground, it looks like a rug: raise the lamp group.
- Paint first, letters after: start the letters when the patch is dry on its far side too, about 0.3 s later, or they stand in the air.
- Something that broke in the macro must be drawn broken in the wide shot that follows: a second layer with `show`.
- Split a drawing in layers where something changes later: outline, paint, ink, mouth.
- Letters 0.40 m high are about 200 px from 2.5 m with `fov` 46.

## film.json

Times are seconds, or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`.

**ink**: `{"layer", "at", "secs", "ink"}`; colours `white red green amber yellow blue sky black orange pink grey` or linear `[r,g,b]`. Later entries lie on top.

| key | meaning |
|---|---|
| `until`, `show` | gone from here; drawn before, but seen only from here (use both to change a layer behind a cut) |
| `wet` | seconds until the shine is gone |
| `glow` | `[{"at","to","secs"}]` the ink gives light itself; 0.2 to 0.5 keeps letters readable in the dark, above 1 is hot |
| `fade`, `opacity`, `erase` | `erase` `{"at","secs","angle","left"}` a sweep with streaks |
| `move` | `[{"at","secs","x","z","scale","turn","ease"}]` metres from where it is, entries add up, `turn` in degrees against the clock |
| `sway` | `[{"at","x","z","turn","scale","rate","phase"}]` swings, `rate` per second |
| `shift`, `pivot` | `[x,z]` moves the whole layer; the point it turns round, normally its middle |
| `tail` | only the newest piece shows, in seconds: sparks |
| `silent` | no pen sound (things that slide in, copies) |

**pulses**: `{"layer","at","secs","ink","gain","width","span"}` a wave of light along the line; with `span: [1,1]` and `swell` heat that gathers at one end, `off` the time it starts to cool.

**light**: `{"at","set": {group: 0..1.5}, "secs", "how": "fade"|"snap"|"fail"}`. **windows**: `{"at","of": "main"|"houses","which": [ids],"to","secs","spread","wave": "up"|"down"|"random"|"list"|"together"}`, numbered from the top left.

**shots**: `{"from","path": [{"eye","look","fov","ap","focus","roll","t"}, ...],"ease","hand"}`; `ease` `soft` `land` `out` `linear` `inout`. `fov` is the horizontal angle, normally 46: the picture shows 2 d tan(fov / 2) metres of surface across and 1.78 times that in height, `d` the distance; 10 to 13 is a long lens onto something across the street. Words stay inside x 70 to 1010, y 270 to 1300 of the frame.

| Move | Numbers | Use |
|---|---|---|
| glide onto the real thing | from 1 m beside to the lined-up eye, `land` | hook |
| ride behind the tip | 0.2 m off the glass, looking 0.2 m ahead, `ap` 5 | a line that becomes something |
| climb a line | 1 m off, 1.2 m in 2.5 s, `linear`, the eye crossing from one side to the other | two or three things in a row |
| macro | 0.15 m off, `ap` 6, `focus` on the line, push in 8 cm | the ink gives way |
| wide from the sill | 3 m off, bars and sill in view | the world goes dark |
| past the frame | 0.6 to 0.9 m off, 1.5 m sideways | new chapter |
| other side of the glass | eye at positive y | the room answers; words are mirrored, so nobody must read there |

`ap` 4 keeps street and drawing sharp, 7 turns windows into discs of light. **kicks** `{"at","amount"}` shake the camera. **words** lists what must be readable for `check`. **sound** `{"at","kind","db","secs","count"}`: `spark crackle hum snap powerdown relay relays lift thump cap ding pops whoosh squeak paper wind`; the pen itself is heard without an entry; put hits into pauses. `clear_db` 10 keeps everything well under the voice.

## Light and colour

- White paint reads on dark, black ink on painted sheets. Over lit windows nothing thin reads: lower the windows to 0.6, blur them, or paint a patch behind.
- Red is crowd and heat, green is the way that works. A failing lamp browns out first (0.45, 0.3), then dies.
- After the blackout keep the sky near 0.55: silhouettes stay, and the first green line is the only bright thing.
- Never more than two big brightness changes in a second: let floors go dark one after another.

## A place of your own

Write `reels/<id>/place.py` with `GROUPS = [...]` and `PICTURES = {name: function(place, draft)}` and run `tools/board.sh place <id> --draft`; the film's `place` is then the id. Take the functions of the loft in `tools/board_places.py` as patterns: a house front with lit windows, a room seen from outside, bars, things on the sill, light on the ink. This route is young: look at every picture before you build on it. What comes out is `out/board/places/<name>/place.json`, flat pictures in space:

```
{"groups": [...], "surface_rect": [x0, top, x1, bottom], "surface_light": {"lamp": "file.npy"},
 "lamps": [{"at": [x,y,z], "color": [r,g,b], "group": "lamp", "power": 1}],          shine on wet ink
 "marks": {"main": [[x0, x1, z0, z1], ...]},                                          places to line up with
 "quads": [{"name", "o": [x,y,z], "u": [x,y,z], "v": [x,y,z],                         point = o + s*u + t*v, t runs down
   "tex": {"lamp": "a.npy", "sky": "b.npy"}, "alpha": "c.npy", "add": false, "gain": 1, "side": "in",
   "cells": {"tex": "d.npy", "cols": 5, "rows": 7}}]}
```

Pictures are linear light, float16, H x W x 3, already multiplied by alpha; `add` is for reflections (the mirrored picture at its mirrored place, gain 0.05); `side` `in` or `out` limits a picture to cameras on that side; a quad with `cells` is a picture of lit windows whose lamps are switched one by one.
 A whiteboard or paper is one opaque picture at y = 0; set `surface.kind`. Things near the lens and bars of a frame give the parallax; stand something on the sill. Separate every lamp that should ever change into its own group, and lamps in windows into `cells`.

## Checks

- [ ] `check` prints no problem
- [ ] hook, break, dark, turn, offer side by side at thumb size: five different pictures
- [ ] with the sound off a stranger can say what failed, why, and what to do
- [ ] every frame of the break and of one flight at full size: no jump, no double edge, no cut word
- [ ] each drawn thing is recognised in half a second
- [ ] `finish` reports about -14 LUFS, true peak at or under -1 dB; look at each frame `flashes.py` names
- [ ] the last two seconds still live

## Limits

- The world is flat pictures. From more than about 40 degrees beside, a house front looks like a front. No people walking, no hands, no cloth.
- Layers move as a whole; a figure that walks needs several layers shown in turn.
- Drops and lines throw no shadow on things behind them.
- Sound is measured, never heard.
- Camera shots may leave out things that get in the way: `"without": ["anglepoise"]` names pictures that start with these words.
- For paper that folds, stands up and throws moving shadows in sunlight there is a sister tool in the film `207-hinglish-marker-board` (`tools/popup*.py`), if it is in your branch.

## Quick drafts

The old drawn boards still work for a storyboard: `python3 tools/new_reel.py --from 13`. Never deliver them.
