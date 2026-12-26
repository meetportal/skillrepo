# Engine ready

Works on this branch, measured on four cores without a GPU:

| step | command | time |
|---|---|---|
| once | `tools/stage.sh setup` | 3 min |
| judge a plan | `tools/stage.sh check <id>` | 15 s |
| twelve small stills | `tools/stage.sh stills <id> 0,45,90 4 0.4` | 30 s |
| moving draft with sound | `tools/stage.sh draft <id>` | about 5 min |
| film, 16 pictures per frame | `tools/stage.sh film <id>` | about 6 s a frame, 90 min for 28 s |
| pictures again | `tools/stage.sh again <id> 120-180` | as above |
| sound, copies, reports | `tools/stage.sh finish <id> <name>` | 5 min |

- `tools/stage_gl.py`: `Renderer(pack, w, h, shadow)` and `frame(f, passes)` are as first pushed, with one program per surface type and culling: about twice as fast. A shape may give `"type"`; without it the type is read from its first object. Vertices cost time: `stage_mesh.weld()` a shape before handing it over. Run four processes with `LP_NUM_THREADS=1`, not one with four threads.
- Acts that work: `theatre audience host letters banner flood press trap houses gate confetti figures podium`. Example of nearly all: `reels/204-hinglish-myth-or-fact/film.json`. Own acts: `reels/<id>/acts.py`, `ACTS = {"name": Class}`.
- `"fit": {"words": [...], "fill": 0.95, "y": 800}` in a shot moves the camera until those words fill the safe area.
- `tools/stage_sound.py`: one sound per event; `"sound": {"add": [...]}` for more.

Limits: no glass to look through, no cloth that folds, lamps reflect only as highlights, things more than 15 m from the `center` of a shot throw no shadow, no meshes with moving points (use bends, scales and many parts).
