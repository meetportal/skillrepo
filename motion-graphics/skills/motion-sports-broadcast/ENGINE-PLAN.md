# Engine plan: a real match, shot by a TV truck

**Look.** A photographed night event: real materials, long lenses, shallow focus, a crowd of real figures in the dark, light that answers every verdict, television graphics on top. Path traced in Blender (Cycles), finished in numpy/OpenCV. The old drawn pitch is only a storyboard tool.

**The speed trick: film like television does.** TV cameras stand on tripods and pan, tilt and zoom; the background never shows parallax. So:

| shot `mode` | what is traced | cost |
|---|---|---|
| `patch` | one clean plate per camera and light state, then per frame only the box around what moves (ball, kite, cue) with its true shadow, reflection and motion blur | about 2 to 5 s a frame |
| `full` | every frame. For the one or two real camera moves (dolly, crane) and for a crowd that moves close to the lens | 10 to 16 s a frame, so 3 to 5 s of film |
| `hold` | plates only; light and screens fade between states, graphics move | almost free |

Light adds up linearly, so a change from calm to red is a fade between two plates and is exact.

**Files** (`tools/`): `cast.sh` all commands; `cast_core.py` film file, time, cameras; `cast_people.py` people (CC0 body, clothes, hair; poses); `cast_places.py` set helpers and the arena; `cast_sim.py` ball physics to a cache; `cast_render.py` Blender step; `cast_gfx.py` broadcast graphics and telestrator; `cast_film.py` developer step; `cast_sound.py`, `cast_check.py`, `cast_finish.py`.

**A film is** `reels/<id>/film.json` (shots, cameras, light over time, graphics, sound cues, all timed by word: `{"word": 12, "plus": 0.1}`) and `reels/<id>/place.py`:

```python
def build(S):                     # bpy scene; S has helpers: S.surface, S.mat, S.emit, S.lamp, S.crowd, S.screen
    ...                           # static world. Name every lamp, screen and moving object
def pose(S, t, shot):             # called for every frame (film time): move S.obj["ball"], bend a line, set a figure
    ...                           # physics comes from a cache you compute in play.py, never live
MOVING = ["ball", "cue"]          # what the patch boxes follow (bounding boxes are projected for you)
```

`film.json` shot: `{"from": <time>, "what": "hook", "mode": "patch", "cam": {"at": [x,y,z], "to": [x,y,z], "mm": 85, "f": 2.8, "focus": "ball"}, "move": {...}, "light": "calm", "speed": 1.0}`.

**Commands** `tools/cast.sh setup | new <id> | check <id> | look <id> <t> | animatic <id> | plates <id> | frames <id> [shot] | film <id> | finish <id> <name>`. Every step resumes frame by frame.

**Film B may rely on**: the `build / pose / MOVING` contract, film.json timing, the three modes, `cast_gfx` (lower third, slab, replay wipe, telestrator line and circle glued to world points, tags glued to objects), `cast_people` for a crowd on roofs, sound events, check and finish. Build your roofs, kites and sky now in your own `place.py` with plain bpy; it will plug in.

**May not come**: walking or running people, cloth simulation, close-up faces. People convince in silhouette, half light or out of focus.
