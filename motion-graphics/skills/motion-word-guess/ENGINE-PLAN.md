# Word-guess engine: plan

For film B: design against this now. `ENGINE-READY.md` replaces it with exact commands and measured times.

## What was weak in the first versions (trap list)

- One flat front view for nearly the whole film; the "camera" slides a picture.
- Grid with grey, amber and green squares: looks like a known game, and wrong words stay on screen beside the right one.
- Letters 90 px high in 170 px tiles; the clue and the reply card smaller still; caption pills lying on top of the question.
- Nothing is at stake: a wrong guess changes a colour and nothing else happens in the room.
- Three small name plates to read during "separate domains". The end is a green card with a list.

## The look

A physical letter machine or board in a real place, filmed. Tall heavy tiles (about 2:3) with raised letters, ivory on the front and lacquer on the back (red, amber, green). A guess **falls** into its slots, each tile **flips** in its cradle to show the verdict, and then: right letters are **bolted**, wrong ones lose their floor and **drop out**. Lamps, doors and the room follow the verdict.

## How it is built

- Everything is real geometry in metres, z up, the board looks towards negative y. Blender (`bpy`) only builds meshes (bevels, lettering, scanned models); it renders nothing.
- `tools/word_trace.cpp` is our own small ray tracer on Embree: area lights with soft shadows, one glossy and one diffuse bounce, lens blur, motion blur by moving real objects in the shutter, haze. OIDN cleans the picture; the developer step adds bloom, grade and grain.
- So there are **no plates**: any camera path, any light, any moving thing in every frame. Changes cost only the frames they touch. Target 4 to 7 s per final frame, about half a second for a small draft frame.

## Files of a film

- `reels/<id>/film.json`: words and times (a time is seconds, or `{"word": i, "plus": s}`), guesses, lamps over time, cameras, shots, look.
- `reels/<id>/place.py`: `build(S)` makes the set: `S.box`, `S.cyl`, `S.lathe`, `S.text`, `S.model` (Poly Haven), `S.surface` (scanned materials), `S.light`, `S.mover(name)` for things that move; `act(A, t)` says where movers are at time `t`. Everything can move and everything can change light and colour.
- Physics: tumbling tiles are simulated once and cached.

## Commands

`tools/word.sh setup | new <id> | check <id> | look <id> <times> | stills <id> <frames> | film <id> [draft] | finish <id> <name>`

## Film B can rely on

Tile word with drop, flip, bolt and fall; letters A to Z plus full stop; own boards at any place and size, several at once; boxes, cylinders, turned shapes, raised lettering, Poly Haven models and materials; up to about 20 lamps with free strength and colour per frame; free camera with paths, focus pulls and shake; haze; check, sound and finish tools.

## May not come

Cloth, liquids, true refraction (glass is a thin sheet), people. A tile game needs none of them.
