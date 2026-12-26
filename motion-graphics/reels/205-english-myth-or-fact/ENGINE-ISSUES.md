# Notes from film B to the engine

Film B runs on `tools/stage_gl.py` as first pushed: about 6 s a full-size frame with 24 pictures, no noise, no faults found so far.

- Geometry comes from Blender (`world.py`, bevelled boxes, text, envelopes, Voronoi pieces) and is handed over as plain arrays by `stage.py`. Text meshes from bmesh bevel grow spikes on M and N; the bevel of the text curve plus a clamp to the letter height does not.
- Wish: a mesh whose points may change each frame. `Camera` in `stage.py` adds it with a dynamic vertex buffer (soft wax being crushed).
- Wish: sparks and dust drawn through the shot's lens; see `sparks` and `dust` in `film.py`.
- Please keep `Renderer(pack, w, h, shadow)`, `frame(f, passes)` and the eight rows per object as they are.
- Fault: a degenerate normal gives NaN in the picture shader, `min(L,60)` turns it into 60 and the lens blur makes a white star of it. `stage.py` patches the shader (`isnan` guard before the output) and drops faces without area.
- Names chosen by prefix are a trap: `pick("wa")` for the letters also lit `wallB`. Use names nothing else starts with.
- A piece that flies through the reflection probe colours every shiny thing for some frames: put the probe elsewhere for that shot (`"probe"` in the camera).
- Text with an M: voxel remesh of the unbevelled letter gives a clean rounded solid; bevels fold in its notches.
- Measured on the ready engine, 24 pictures a frame, 1536 shadow maps, four processes: 5 to 7.5 s a frame.
