# Notes from film B to the engine

Film B runs on `tools/stage_gl.py` as first pushed: about 6 s a full-size frame with 24 pictures, no noise, no faults found so far.

- Geometry comes from Blender (`world.py`, bevelled boxes, text, envelopes, Voronoi pieces) and is handed over as plain arrays by `stage.py`. Text meshes from bmesh bevel grow spikes on M and N; the bevel of the text curve plus a clamp to the letter height does not.
- Wish: a mesh whose points may change each frame. `Camera` in `stage.py` adds it with a dynamic vertex buffer (soft wax being crushed).
- Wish: sparks and dust drawn through the shot's lens; see `sparks` and `dust` in `film.py`.
- Please keep `Renderer(pack, w, h, shadow)`, `frame(f, passes)` and the eight rows per object as they are.
