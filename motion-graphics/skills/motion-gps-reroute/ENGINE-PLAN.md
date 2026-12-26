# gps-reroute: engine plan

Weak points of the old versions (trap list): one rear view for the whole film; box envelopes instead of vehicles; toy blocks without material; an empty dark floor; fixed cards over the picture carry the story; captions repeat the voice; bad and good share the same light; the reroute is only a cut to a flat map; the ending is a card.

## Look

A night drive that could be filmed: wet asphalt with true reflections, lit rooms behind windows, rain in the lamps, fog, long lens blur and motion blur, then a dry hill road at dawn. The hero is a **mail van** (heavy main domain, overloaded) and later **small vans** (sending domains). The route is **light lying on the road**. Words are things in that world: painted on the road, light on the road, gantry signs, giant letters. No floating cards.

Signature: **the curl**. On "Recalculating" the city ahead lifts like a wave until you see it from above, as a map, still attached to the street you stand on. Light searches through the streets, finds the new road, and the world folds flat again.

## How it is built

`tools/drive*`: a Python rasteriser (moderngl on llvmpipe, no GPU). Every frame is the sum of 12 to 24 passes, each with another moment, lens position, sun position and sky direction. That gives true motion blur, depth of field, soft shadows and sky occlusion, and no noise or crawl. Goal: 2 to 6 s per frame at 1080x1920. Every correction only renders its own shot again.

- `drive_gl.py` renderer and shaders, `drive_world.py` kit (roads, terrain, buildings, trees, lamps, signs, words, routes), `drive_places.py` built-in places, `drive_film.py` shots, `drive_check.py`, `drive_sound.py`, `drive_finish.py`, `drive_setup.py` (Poly Haven scans, OFL fonts), `drive.sh` all steps.
- Vehicles and props: Blender models exported to meshes (`drive_models.py`). Dashboard: path traced plates of a real interior, light by light, with the live world behind the glass and a live map on its screen (`drive_dash.py`).

Units: metres, x right, y forward (north), z up. Vehicles face +y. Heavy files in `out/drive/` (ignored by git).

## Film file `reels/<id>/film.json`

```json
{"duration": 27.5, "vo_at": 0.2, "place": "city",
 "looks": {"mine": {"base": "night-rain", "fog": 0.01}},
 "shots": [{"from": {"word": 3, "plus": -0.1}, "what": "hook", "look": "mine",
   "cast": [{"name": "van", "model": "van", "road": "avenue", "s": [[0, 20], [2.4, 62]], "lane": 1.8, "load": 1, "brake": [[0, 0], [2, 1]]}],
   "route": [{"name": "main", "color": "blue", "draw": [[0, 0], [2, 200]]}],
   "camera": {"on": "van", "keys": [{"t": 0, "at": [0.5, -9, 1.2], "to": [0, 6, 1.6], "fov": 50}], "ap": 0.03, "focus": 9, "shake": 0.3},
   "curl": [[0, 0], [1, 1]], "words": [{"text": "SPAM", "t": 0.5}]}],
 "sound": {}}
```

Times inside a shot count from its start; `from` is seconds, `{"word": i}` or `{"line": n}` with `plus`. Values that change are lists of `[t, value]` keys, eased. A camera is `on` a vehicle, or `world`.

`reels/<id>/place.py` with `build(W)` makes your own place from the kit: `W.road(name, points, width, lanes)`, `W.building(x, y, w, d, floors, style, seed)`, `W.lamp(x, y, dir)`, `W.gantry(name, x, y, text...)`, `W.word(text, pos, size, how=paint|light|letters)`, `W.tree`, `W.ground(height function)`, `W.box`, `W.mesh`. `update(shot, t, cast)` may move extra parts.

## Commands

```
tools/drive.sh setup | new <id> | check <id> | still <id> 0,45,90 | sheet <id> | film <id> [shots] | finish <id> <name>
```

## Film B may rely on

Roads on flat ground and in hills, the van and small vans, looks `night-rain`, `dawn-hills`, `day-clear`, `dusk`, words painted or standing, routes of light, cameras on a vehicle or in the world, the dashboard view, own places through `place.py`. Design any place you like that is made of roads, land, trees, buildings, signs and vehicles.

## May not come

People, crowds, close faces, real glass refraction, crashing physics (mail that flies and falls: yes, simple), snow. Film A uses: wet night city, curl, dawn hills, three small vans. Please take another place, light and signature.
