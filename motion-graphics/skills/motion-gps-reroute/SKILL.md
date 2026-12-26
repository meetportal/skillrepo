---
name: motion-gps-reroute
description: Film a real-looking drive (1080x1920, 30 fps) with no footage. A loaded mail van on a wet city avenue at night, the route as light lying on the road, a red dead end, then the street lifts like a wave and becomes a map on which a new route is found, a dawn road through hills, small vans in convoy, a warm hall at the end and an offer on turning road signs. Own places of roads, land, trees, houses, signs and words are thirty lines of Python. Real motion blur, lens blur, wet reflections, rain, shadows, no GPU. Use for "you are on the wrong road" stories, reroutes, two roads to choose from, journeys, warnings, convoys, arrivals, before and after, in English or Hinglish.
---

# motion-gps-reroute

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music here: rain, engine and road are the score.

You are filming a drive, not showing a map screen. Decide first what the vehicle carries, what the wrong road costs it, what the world does at the moment of rerouting, and where the right road ends. Navigation is the narrator; the road, the signs and the light are the graphics.

## What went wrong in the first films, so do not repeat it

One rear view for the whole film. Envelope boxes with wheels instead of vehicles. A dark empty floor. Cards floating over the picture that carried the story, and captions repeating the voice. The reroute was a cut to a flat map. Problem and fix under the same light. A card as the ending. `drive.sh check` now reports the ones that can be measured: treat its list as work, not advice.

## The story in pictures

- **One vehicle, one load, one road per part.** The load shows the mistake (a tower of mail on one roof) and its loss is the cost (invoices on wet asphalt). The fix is seen as other vehicles, more room, less speed.
- **Bad and good never share light.** Night, rain, red against dawn, dry road, green. The change of light is the change of fortune.
- **The route is light on the road**: blue while we believe in it, red when it is wrong, green when it is right, amber while it searches.
- **Words are things there**: painted on the road (`SLOW`), light on the street (`ONE DOMAIN`), a gantry sign, letters on a steel frame that strike like neon, boards that turn over. Never a card over the picture, never the whole sentence.
- **One big move.** The curl (below) or another moment that only this world can do: a bridge that opens, headlights failing, a fork seen from above. Give it three to four seconds and silence before the next sentence.
- Vary: chase, top view, wheel height, face to face, wide, cab, landscape. Neighbouring shots differ by a factor of two in distance or by 25 degrees.

A shape that works for 28 s: chase to a promising sign (2.7 s), cab (1.4), top view with the cause in light (1.1), wheel height at speed (1.4), brakes in red light (1.3), the sign strikes (1), the load bursts (2), the curl (4), home and convoy (2.2), slow (1.3), first sun on the vans (1.4), arrival (2.4), the offer on road signs in two views (6).

**Other stories**: two roads at a fork, once each, with the first as a warning; a toll gate that closes; a mountain pass in fog with one lamp; a convoy where one breaks down and the others drive on; a delivery against the clock; a jam on the main road and an empty lane beside it; a road that is still being painted; day instead of night with `day-clear`. Topics: deliverability, onboarding, migration, "you are doing it the hard way".

## How it works

Own models: `<name>.npz` in the reel's folder (same arrays as `drive_models.py` writes) work like the built-in ones. The cab plates lie packed in `skills/motion-gps-reroute/dash/`, so nobody needs to path trace them again.

`tools/drive*`: Python and an OpenGL rasteriser on the CPU (moderngl, llvmpipe). A frame is the mean of 16 passes. Each pass has its own moment, place on the lens, sun angle, sky direction with its own shadow map, group of lamps and alpha threshold; the set is the same for all frames, so the picture is smooth and never crawls. Reflections in wet streets are a true mirror picture, roughened. The paint of vehicles reflects the real surroundings. The world is flat for light and shadow and bends only when it is drawn.

| File | Does |
|---|---|
| `tools/drive.sh` | every step |
| `drive_setup.py`, `drive_paint.py` | scans, skies and fonts from the net; drawn pictures (emblem, letters, leaves) |
| `drive_core.py` | film file, times, looks, cameras, vehicles |
| `drive_gl.py` | renderer and shaders |
| `drive_world.py` | kit: materials, roads, land, houses, lamps, signs, words, routes |
| `drive_places.py` | `city`, `hills`, `hall`, `spam_yard`, `cheap_fir`, `net`, `fbm` |
| `drive_film.py`, `drive_cab.py` | shots, rain, spray, mail, grade; the view from inside |
| `drive_models.py`, `drive_dash.py` | vehicles and props (Blender); interior plates (path traced once) |
| `drive_look.py` | contact sheet of any run of frames |
| `drive_voice.py`, `drive_sound.py`, `drive_check.py`, `drive_finish.py` | voice cut, sound, plan check, delivery |

Heavy files live in `out/drive/` (ignored by git). A film is `reels/<id>/film.json` and usually `place.py`.

## Steps

```bash
tools/drive.sh setup                          # once per machine, a few minutes
tools/drive.sh new 230-english-my-drive       # starter: a city ride and an own country road
tools/drive.sh voice 230-english-my-drive     # only if you cut the voice from recorded lines (reels/<id>/voice.json)
tools/drive.sh check 230-english-my-drive --words
tools/drive.sh still 230-english-my-drive 0,45,90 --passes 8
tools/drive.sh sheet 230-english-my-drive --passes 8 --scale 0.5
tools/drive.sh finish 230-english-my-drive --animatic   # stills with the real sound
tools/drive.sh preview 230-english-my-drive   # whole film small and coarse with sound: judge the motion here
tools/drive.sh film 230-english-my-drive      # all frames; again after a change: film <id> <shot names> --redo
tools/drive.sh finish 230-english-my-drive my-name
```

`still` takes frame numbers of the whole film (seconds x 30) and writes `out/drive/<id>/stills/`. `check` ends with an error code as long as it has remarks; for a small test its remarks on number and length of shots do not matter. It warns below 80 px; the aim for a key word is 200.

Voice first (`studio/public/vo/<id>/vo.wav`, `words.json`), then the plan until `check` is quiet, then a still of every shot at full size, then the film. Run `film` detached (`setsid nohup`) and wait in the same turn; it goes on where it stopped.

Times on four cores: setup about 3 minutes, a place loads in 5 s, a still with 8 passes 4 to 8 s, the coarse preview of a whole film 6 to 7 minutes, the film with 16 passes 5 to 6 s per frame (three processes side by side; `film` does that), so 28.5 s of film took 73 minutes, and one shot again 2 to 10. Rendering again only what changed: delete those frames in `out/drive/<id>/frames/` and run `film` with the shot's name. Triangles cost as much as pixels: use `car_low` for parked cars, `cheap_fir` for forests, and grass only along the part of the road that is seen.

## film.json

```json
{"duration": 28.5, "vo_at": 0.25,
 "looks": {"mine": {"base": "night-rain", "fog": 0.012}},
 "sound": {"beds": [], "events": []},
 "shots": [
  {"from": {"word": 12, "plus": -0.02}, "what": "arrive", "place": "city", "look": "night-red",
   "cast": [{"name": "van", "model": "van", "road": "avenue", "lane": 3.2, "s": [[0,512],[0.5,523],[1.5,530]], "brake": 1, "load": 1}],
   "route": [{"name": "wrong", "color": "red", "draw": 900}],
   "camera": {"keys": [{"t": 0, "at": [-0.6,441.8,0.62], "to": [3,430,2.9], "fov": 46}], "ap": 0.02, "focus": [[0,24],[1,11]], "shake": 0.6},
   "words": [{"text": "SPAM", "t": 0.7}]}]}
```

`from`: seconds, `{"word": i, "end": true}`, `{"line": n}` or `{"shot": name}`, each with `"plus"`. All times inside a shot count from its start. A value that changes is `[[t, value], ...]`, eased.

**Where things are.** `s` counts from a road's first point and is not y: `W.s_at(road, x, y)` finds it, and `W.roads[name].at(s, lane)` gives point and direction. A curved road swings past its points, so take the place of words, signs and gates from `at`. Camera heights and road words count from the ground; `place`, `box`, `board`, `building`, `lamp`, `light` and standing words need the absolute height, `W.height(x, y)`. `box` stands on the middle of its base, `board` and `word` on the middle of their lower edge. `face` 0 is read by somebody driving towards +y: film it from behind the vehicle, from ahead it is mirrored and `check` does not notice.

**Shot**

| key | meaning |
|---|---|
| `place` | `city`, `hills`, `own` (`build` in place.py) or any `build_<name>` there; `build_city` in place.py replaces the built-in one and usually calls it first |
| `look` | a name, or `[[0,"a"],[1.3,"b"]]` to change light inside the shot |
| `hide`, `show`, `move` | named groups of the place. `move`: `{"name": {"shift": keys, "rx","ry","rz": degrees, "turn": degrees about W.axes[name], "scale": keys}}` about `W.anchors[name]`; scale 0 hides, so two groups can swap (dark sign, lit sign) |
| `clock` | the shot's own time, `[[0, 2.5], [1.6, 0]]` runs it backwards (mail flies home, vehicles reverse), a flat slope is slow motion |
| `lights` | own lamps: `{"pos", "color", "power": keys, "radius", "on": vehicle, "dir", "cos"}` |
| `lamps`, `lamp_groups` | all street lamps; lamps with a tag (`shop`, `spam`, `hall`) |
| `words` | words that must be readable at `t`; `min` px height. Only for `check` |
| `ev`, `rain`, `passes`, `shutter`, `draw`, `mirror_draw`, `sun_extent`, `extent` | exposure in stops; rain 0..1; quality; 0.5 = film. `draw` (420 m) is where buildings and trees end; land never ends. `near` 1.0 for signs beyond 60 m, not in the cab |

**cast**: `model` `van` (`load`, `doors` 0..1), `mini`, `car`; `road`, `lane` (metres right of the middle), `s` distance along the road, or `pos` and `yaw` to park (a height may be the name of an anchor); `paint`, `paint2`, `lights`, `head_gain`, `brake`, `steer`, `sway`, `lean` (load), `bounce`, `reverse`. Speeds: 6 m/s calm, 17 fast in town. Make `s` smooth: braking needs three or four keys.

**camera**: `on` a vehicle (metres from its middle, +y ahead) or the world. Points are `[x, y, height over the ground]` or `["road", s, lane, height]`. Two keys: even move, good for cuts; three or more: a smooth path; `"ease": "soft"` comes to rest. `ap` aperture in metres (0.012 normal, 0.03 to 0.05 shallow), `focus` metres, `shake` 0.2 to 1.2, `kick` `[[t, strength]]`. Low cameras (0.5 to 1 m) make weight and use the wet street; `fov` is vertical, 46 to 60 wide, 36 long: at fov 44 and 30 m the picture is 24 m high but only 13.6 m wide. A painted word behind a waiting vehicle needs a high camera (5 to 8 m up, 10 to 20 m behind) and `stretch` 2.6 to 3.5.

**route**: `name` of a W.route, `color` (name, rgb or keys of names), `draw` how far it is lit, `tail` where it is already gone, `width`, `power`, `pulse` speed of the arrows in m/s (0 to 2 under a moving vehicle, so that the road rushes past; 5 to 10 when the camera stands), `head` bright front.

**mail**: `keys` moves one hero letter, `{"kind":"keys","size":3,"keys":[[t,[x,y,z],[rx,ry,rz]],...]}`, rx 90 = upright with its address towards -y: use it when a word on a letter must be read. `stream` (from a moving vehicle), `burst` (`t`, `over`), `lying`; `on`, `from`, `spread`, `vel`, `vel_spread`, `carry`, `n`, `size`, `invoices` share, `face` keeps the address side readable. **spray**: `[{"on": "van"}]` on wet roads.

**curl**: `{"at": [x,y,0], "dir": [0,1], "max": 74, "zoom": 0.016, "flatten": 0.9, "keys": [[0.1,0],[1.6,0.0125],[3.3,0.0125]]}` lifts everything ahead of `at`; the value is one over the radius. `zoom` shrinks the far part so a whole town fits a portrait picture. `map` keys melt it into calm map colours from `map_from` (radians of bend). Set `draw` to 2600 and `far` to 4000. Lay names on the map as large road words in a group. Streets must be split into short pieces to bend (the kit does it). Let it end: in the last second bring the value back to near 0 and `map` to 0 while the camera drops behind the vehicle and the look turns to dawn. The map becomes a lit town again and the shot never stands still.

**dash** (van or mini): `{"title": "INBOX", "speed": [[0,.5],[1.4,.9]], "wiper": 0.95}` in a shot whose camera is on the van at `[0,1,1.75]` looking to `[0,11,0.166]`, fov 62: the real street outside, drops and wipers on the glass, interior lit by the lamps that pass, a live map with the shot's routes on the screen. More keys: `interior`, `sky` (light from outside, about 9 at night, 3.5 by day), `front` (rgb or keys), `screen`, `drops`, `shake`.

## Looks

`night-rain`, `night-red`, `blue-hour`, `dawn-hills`, `day-clear`, `dusk`. Any key can be overridden: `sky` (Poly Haven name, fetched by itself), `sky_tint`, `sun`, `sun_az` (degrees right of +y), `sun_el`, `hemi`, `fog`, `fog_col`, `fog_sun`, `haze`, `haze_col`, `wet`, `puddles`, `ripple`, `lamps`, `glow`, `win` (share of lit windows), `rain`, `exposure`, `contrast`, `sat`, `lift`, `gain`, `bloom`, `grain`.

- Shoot against or across the sun: long shadows, glowing grass. With the sun behind the camera the land looks flat, so use it only for a face or a front.
- By day set `head_gain` 0 on vehicles, or pale patches lie on the road; amber then looks yellow.
- Keep blacks. If a night picture turns brown, lower `glow` and `fog_col` first, not the lamps.
- An emitter above about 3 turns white; for a deep red or blue stay near 2 in its main channel and under 0.05 in the others.

## place.py

```python
import numpy as np
import drive_places as dp
def build(W):                                   # shots with "place": "own"
    W.height = lambda x, y: ...                  # land; calm near roads; must accept arrays
    r = W.road("lane", [(0,-60),(0,40),(12,130),(0,340)], 7.0, 2, "asphalt_dry", pavement=0, gap=[(150,156)])
    W.ground(-300, 300, -80, 700, 6, flat=["lane"])
    W.grass("lane", 0, r.length, .2, 9, 10)
    p, d = r.at(150)
    W.word("SLOW", (p[0], p[1], .02), 5, "road", width=5.4, stretch=2.6)   # long letters: read at a flat angle
    z = float(W.height(6, 120))
    W.board((6,120,z+2), 3.6, 1.3); W.word("HOME", (6,119.9,z+2.3), .8, "flat", width=2.8)
    W.place("house", (30,100,float(W.height(30,100))), -90)       # garage towards -x; W.building() for town houses
    W.lamp(8, 40, 180, z=z); W.light((0,0,3), (1,.6,.3), 80, 20, "tag")
    W.route("way", "lane", 0, r.length, 1.7)                       # last number: lane
    W.anchors["arm"] = (-4, 292, z+1)                              # hinge of a part that moves
    with W.group("arm"): W.box((0,292,z+.92), (8,.1,.18), "steel", bottom=True)
    # in the shot: "move": {"arm": {"ry": [[1.5,0],[2.8,-82]]}}  (minus lifts an arm that points to +x)
```

A valley: `np.clip((-x - 16) / 95, 0, 1) ** 1.1 * 85` for the left wall, the same with +x for the right one, and a third across the end of the road, or half of the picture is empty sky.

`W.place` names: barrier, bench, bin, bush, car, car_low, fir, gantry, house, hydrant, lamp, mini, parcel, post, rail, sack, signal, tree, van. Materials: asphalt, asphalt_dry, pavement, concrete, brick, brickdark, plaster, stone, corrugated, rust, wood, steel, iron, trim, land, earth, signface (tint), signword, glow. By day use `fir` within 80 m and `cheap_fir` behind it, many together.

`W.mat(name, like=..., tint=, rough=, kind=, emit=)` makes materials (kind 0 surface, 3 glowing, 6 picture, 9 worn paint, 10 land, 12 lacquer). `update(stage, shot, t, items, lights)` in place.py may add moving things per pass. Large surfaces need a scan (`tex`), never a plain colour. Everything stands on something.

## Sound

`sound.beds` and `sound.events` in film.json, times as everywhere; `~/venv/bin/python tools/drive_sound.py --list` names all. Beds follow `speed` and `keys`. Good levels: engine -30, rain -35, hum -31, birds -35; hits -18 to -22, brakes and letters -23, small things -28. Put the big sounds into pauses: under a word their middle is lowered until the voice is `clear_db` (8) above them, and the report names each case. You cannot hear: say that sound was only measured.

## Checks

- [ ] `check` prints "no problems"; `--words` shows key words 200 px high where the shot allows
- [ ] stills of hook, verdict, big move and payoff side by side at thumb size: four different pictures
- [ ] every shot: vehicle not cut by accident, no word half behind something, nothing standing in the air
- [ ] twenty consecutive full-size frames of the fastest shot, and every frame of the big move
- [ ] with the sound off a stranger can say who failed, why and what to do
- [ ] the last two seconds still move; the whole offer stands at least 1.2 s
- [ ] `finish`: about -14 LUFS, peak at or under -1 dB; look at each frame `flashes.py` names

`qa.py` lists `unsafe_frames` and `edge_clipping` for most frames because the scene fills the picture; the safe area is measured by `check`.

## Limits

- When the curl folds down again, buildings cut through the names on the map: let the name groups shrink away first (`scale` keys about `W.anchors`).

- Wet reflections work on flat ground at height 0 only; hills are dry.
- Vehicles do not collide and suspension is only suggested. No people. Glass is dark, the cab behind it is simple.
- The dashboard is one interior from one place, always night or dawn from the front.
- Mail flutters but does not pile up; add `lying` letters.
- `city` has straight streets. Trees far away are cards: keep the camera 15 m from them; `fir` and `tree` are for near.
- A wrong word order of events cannot be heard here: compare `events` with `words.json`.
- Strongly blurred bright lamps show as 16 dots: `passes` 24 for such a shot, or hide them.
- Lamps give no shadows, only sun and sky do.
- Sound is measured, never heard.

## Quick drafts

The old Remotion version (`python3 tools/new_reel.py --from gps-reroute`) still makes a storyboard in minutes; never deliver it.
