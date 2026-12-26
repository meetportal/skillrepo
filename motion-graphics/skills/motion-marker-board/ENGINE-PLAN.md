# Marker board: engine plan

Status of this file: plan of the lead machine, written at 0:15. `ENGINE-READY.md` replaces it when the engine works.

## The look

A real surface in a real place at a real hour, and ink that behaves like ink. The drawing is not on a white page in the void: it is **on a thing** (glass wall, whiteboard, paper roll), the camera stands in front of that thing in metres, comes within a hand's width of the wet line, travels along it, and the place behind and around answers what is drawn.

Film A: paint marker on a tall loft window at night. Across the street stands a real building; the drawing is lined up with it, one drawn wire feeds it. The wire goes, and the building, the street and the room go dark.
Film B should take another surface and hour: paper roll or whiteboard, daylight.

## Why not Blender per frame

Measured: a trivial scene with baked light, 24 samples, 1080x1920, takes over 70 s a frame here. So Blender only makes **pictures of things** (once), and our own tracer films them.

## How it works

1. **Place** (`tools/board_places.py`, or `reels/<id>/place.py`): the world as flat pictures standing in 3D ("quads"), each path traced in Blender or built from CC0 scans, one picture per lamp group. Metres. The drawing surface is the plane y = 0, x to the right, z up (z = 0 is eye height), the camera is at negative y, the world behind the glass at positive y.
2. **Ink** (`tools/board_ink.py`, `reels/<id>/drawing.py`): strokes as pen paths with pressure. Each becomes a map: cover, thickness, streaks, and **the moment each point was drawn**. So growing lines, wet shine that dries, a pulse of current along a line, dripping and wiping are all one calculation at film time.
3. **Film** (`tools/board_film.py`): numba. For every pixel 4 to 64 rays spread over lens and shutter go through all quads: true perspective, true depth of field with light discs, true motion blur, reflections, any camera move, native size. Target: 3 s a frame.
4. **Sound** (`tools/board_sound.py`): marker friction from the speed of each stroke, hits, hum and room from events in the plan.

## Film file `reels/<id>/film.json`

```
duration, vo_at, place, surface {"kind": "glass" | "whiteboard" | "paper", "size", "origin"}
light   [{"at", "set": {group: strength}, "secs", "how": "fade" | "snap" | "fail"}]
windows [{"at", "which": "all" | [ids], "to": 0..1.5, "spread", "wave"}]      lamps inside pictures, one by one
ink     [{"layer": name from drawing.py, "at", "secs", "ink": colour, "wet", "drip", "erase"}]
pulses  [{"layer", "at", "secs", "width", "gain"}]                            current along the line
shots   [{"from", "path": [{"eye":[x,y,z], "look":[x,y,z], "fov", "focus", "ap", "roll"}...], "ease", "hand", "what"}]
sound   [{"at", "kind", "db"}]
words   [{"text", "at", "until", "layer"}]                                     what check measures
```
Times: seconds, or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`.

## Place file `out/board/places/<name>/place.json`

```
{"groups": ["sky", "street", ...], "quads": [
 {"name", "o": [x,y,z], "u": [x,y,z], "v": [x,y,z],      point = o + s*u + t*v, s to the right in the picture, t DOWN, both 0..1
  "tex": {"group": "file.npy"},                          float16, linear light, H x W x 3, already multiplied by alpha
  "alpha": "file.npy" | null, "add": false,              add: reflections (put the mirrored thing at its mirrored position)
  "cells": {"tex": "file.npy", "cols", "rows", "first"}  a picture of lit windows; each cell has its own strength
 }], "surface_light": {"group": "file.npy"}}             light that falls on the ink, small picture over the surface
```

## Commands

`tools/board.sh setup | new <id> | check <id> | place <id> | ink <id> | look <id> <seconds,..> | stills <id> <frames> | film <id> | finish <id> <name>`

## Film B may rely on

The two file formats above, the coordinates, the stroke functions (`pen(points, width, pressure)`, `hatch`, `write(text)`), all three surfaces, light groups, cells, any camera path. Start now with: voice cut, storyboard, `drawing.py` as plain point lists in metres, the Blender pictures of your place.

## What may not come

Hands, cloth, free 3D objects that turn in front of the lens (a thing seen from several sides needs one picture per face), moving shadows on the set.
