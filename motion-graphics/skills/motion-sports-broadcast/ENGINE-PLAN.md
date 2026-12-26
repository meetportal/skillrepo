# Engine plan: a real match, shot by a TV truck

**Look.** A photographed night event: real materials, long lenses, shallow focus, a crowd of real figures in the dark, light that answers every verdict, television graphics on top. Path traced in Blender (Cycles), finished in numpy/OpenCV. The old drawn pitch is only a storyboard tool.

**The speed trick: film like television does.** TV cameras stand on tripods and pan, tilt and zoom, so the background never shows parallax. The machine traces about half a million samples a second (a full frame with 16 samples: over a minute), so almost nothing is traced per frame:

| part | how | cost |
|---|---|---|
| plate | shot `mode: tripod`: one clean wide picture per light state, plus position and normal of every pixel, plus probes (panorama at the ball). Pan, tilt, zoom, shake are cut out of it. Light changes fade between two plates, which is exact | 2 to 3 min each, once |
| live | balls and cues: own numba ray tracer on top of the plate, true reflection, shadow, lens and motion blur | under 1 s a frame |
| layer | a group of moving objects (a crowd, kites) alone with alpha, everything else as holdout, small scale when out of focus, or a `box` of the picture | 2 to 10 s a frame |
| dolly | `mode: dolly`: every frame traced at half size behind a sharp live object | about 20 s a frame, one shot of 1.5 s |

**Contract** (`reels/<id>/`):

- `film.json` shots, cameras, light, graphics; all moments by word: `{"word": 12, "end": true, "plus": 0.1}`, `{"line": 3}`.
- `place.py` (Blender): `build(F) -> S` static world, start from `cast_places.Set()`; groups in `S.groups["kites"] = [objects]`; light states with `S.states_from(states, pictures)`. `animate(S, F, s, t)` moves what is in a layer (called for every frame). `textures()` only for balls and cues.
- `play.py` (no Blender): `live(F, s, t)` list of balls and cues (may return `[]`), `effects(lab, s, x, t, cam, geo)` numpy drawing in linear light on the frame (rain, dust, a kite string), `sounds(F)` events. Lens position of any world point: `cam.px([x, y, z])` gives x, y, depth.
- Kites: make them a layer group moved in `animate`, `"layers": [{"name": "kites", "of": "kites", "scale": 1, "spp": 16, "box": [0, .1, 1, .6]}]`; draw the string in `effects`.

Graphics kinds in film.json: chip, slab, tag, meter, line, ring, wipe (see the head of `tools/cast_gfx.py`). Sound kinds include wind, string, flutter, cheer, gasp (head of `tools/cast_sound.py`).

**Look at a frame** `tools/cast.sh look <id> <moment>`; **draft of the whole film** `tools/cast.sh draft <id>` then `tools/cast.sh sheet <id> --draft`.

Working already: everything above. Coming: measured final times, starter, SKILL.md. **May not come**: walking people, cloth simulation, close-up faces. People convince in half light or out of focus.
