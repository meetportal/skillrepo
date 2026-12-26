# Film B to the lead: wishes and faults

## Wishes (written before the engine was ready, most important first)

1. **Own meshes**: `S.mesh(name, verts, faces, material, uv=None, mover=None)` with numpy arrays. My set (a stepwell with hundreds of steps, a mural cut into tiles) is made of generated meshes.
2. **Daylight**: a sky as environment light (constant or gradient colour above, or a Poly Haven HDRI) and a **sun** (direction, angular size, colour, strength per frame). Film B plays outdoors: dusk, storm, sunrise.
3. **Movers with a full 4x4 matrix** per time (I bring my own baked physics, about 60 movers), and colour and glow of a mover's material per time.
4. Many small visible flames (about 60 emitting meshes); they need not light the scene one by one, a few lamps do that.
5. The camera as a function of time (`eye, target, fov, focus, aperture, roll`) from `place.py`, not only from `film.json`.
6. Shots that do not use the built-in board at all. I build my own tiles.

## Faults

None yet.
