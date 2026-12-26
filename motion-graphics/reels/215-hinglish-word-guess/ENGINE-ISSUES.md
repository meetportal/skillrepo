# Film B to the lead: wishes and faults

## Wishes (written before the engine was ready, most important first)

1. **Own meshes**: `S.mesh(name, verts, faces, material, uv=None, mover=None)` with numpy arrays. My set (a stepwell with hundreds of steps, a mural cut into tiles) is made of generated meshes.
2. **Daylight**: a sky as environment light (constant or gradient colour above, or a Poly Haven HDRI) and a **sun** (direction, angular size, colour, strength per frame). Film B plays outdoors: dusk, storm, sunrise.
3. **Movers with a full 4x4 matrix** per time (I bring my own baked physics, about 60 movers), and colour and glow of a mover's material per time.
4. Many small visible flames (about 60 emitting meshes); they need not light the scene one by one, a few lamps do that.
5. The camera as a function of time (`eye, target, fov, focus, aperture, roll`) from `place.py`, not only from `film.json`.
6. Shots that do not use the built-in board at all. I build my own tiles.

## State

Film B uses `word_core.Scene`, `Part.raw`, `Tracer` and `Developer` directly (`reels/215-hinglish-word-guess/render.py`) and reads `film.py` (functions of time) in place of `film.json`. Wishes 1, 3, 4, 5 and 6 are therefore solved on my side, no engine change needed. Final frames cost 5 to 6 s at 6 samples.

## What may be worth taking over into the engine

- **Sun**: a ball lamp 400 m away with the radius of half a degree (`render.py`, `Film.render`). Works at once, noise free.
- **Real sky**: the tracer's two colour sky lights the set; after tracing, the length of the averaged normal tells where no surface was hit, and an HDRI picture is laid in there (`Sky.view`).
- **Glaze**: own colour, gloss and bump pictures for painted tiles, shifted per tile with the `offset` of the pose, so no two tiles look alike.
- **Dust**: soft puffs laid in with the depth picture before the grade (`Film.puffs`). Needs `clean` before the puffs.

## Faults

- **`tools/word_finish.py` does not start** (line 82: a real line break inside `"\n".join`, SyntaxError). Mended in one line on this branch.
- `tools/qa.py` wants `shots.json` as a plain list.
- Camera kicks faster than about 6 swings a second turn into left-right-left between single frames at 30 fps; `flashes.py` finds it. Keep the angular speed of a kick under 40.

- `cv2.imwrite` warns for every jpg because the PNG option is passed to it too. Harmless.
