# Engine plan: the verdict stage

Written before the build so that a second film can be designed at once. `ENGINE-READY.md` will say what really came.

## What was weak before (trap list)

Seen in stills of the first two versions: flat cards on a plain colour; one front view for the whole second film; the claim is always a text panel; two buttons filling the lower half in every shot; the myth is only stamped or marked red, nothing breaks; the room does not answer a verdict; myth and fact look the same apart from one colour; small captions; the ending is a list.

## The look

A real quiz show stage: velvet, lacquered floor with reflections, lamps with visible beams in haze, brass and enamel, an audience of envelopes. A verdict costs something: the myth is an object and is destroyed (shredded, crushed, swallowed), the fact is built.

## How it is built

No path tracing (55 s a frame on this machine at the lowest useful quality). `tools/stage_gl.py` is a raster renderer on the processor that takes the mean of about 20 whole pictures per frame, each through another point of the lens, another moment of the shutter, another point of every lamp and another direction of the room light with its own shadow map. That gives soft shadows, room occlusion, lens blur, motion blur and glossy floor reflections **without any noise, so nothing crawls**. First measurement: 6.8 s a full-size frame with 24 pictures. The camera is free in every shot; there are no plates and no baking.

## Film files

`reels/<id>/film.json` describes the film; own objects go into `reels/<id>/acts.py`.

```json
{"duration": 28, "vo_at": 0.1, "theme": {...},
 "acts":  [{"act": "press", "name": "spam", "text": "SPAM", "at": {"word": 22}, "pos": [0,0,0]}],
 "lights":[{"name": "key", "at": [-4,-5,6], "to": [0,0,1.5], "color": [1,0.85,0.65], "power": 160, "cone": 50, "radius": 0.4, "beam": 1}],
 "light": [{"at": {"word": 22}, "set": {"key": 0.3, "alarm": 1}, "secs": 0.2}],
 "shots": [{"name": "hook", "from": 0, "at": [0.8,-7,1.2], "to": [0,1,2.2], "fov": 50, "focus": [0,0,3], "aperture": 0.05,
            "move": {"at": [0,-6,1.4]}, "ease": "soft", "hand": 1}]}
```

Units are metres, z up, the audience sits at negative y, the stage is at y -3 to 5. Times are seconds, or `{"word": i, "plus": s}`, or `{"end": i}`.

An own act is a small class: build objects once, then `pose(t)` places them at any time. It also lists its events (sound, shake) and its words (size check).

## Planned acts

| act | what happens |
|---|---|
| `theatre` | curtain, arch with bulbs, floor, truss, hall behind the audience |
| `audience` | rows of envelopes with eyes that look, duck, jump |
| `host` | a machine with one big eye, lids, jaw that speaks with the voice, three-sided sign on its head |
| `letters` | standing bevelled letters: rise, drop, light up, fall over |
| `banner` | a paper sheet with print that is shredded into curling strips |
| `flood` | hundreds of envelopes with physics |
| `press` | a heavy word that falls and crushes what is below |
| `trap` | trapdoors with things roped together |
| `booths` | small doors or stands with one envelope each |
| `gate` | great doors that open on light, to fly through |
| `buzzer`, `confetti`, `prop` | a dome button, paper bits, one object of the mesh kit |

## Commands

```bash
tools/stage.sh setup | new <id> | check <id> | stills <id> 0,30,60 | draft <id> | film <id> | finish <id> <name>
python tools/stage_voice.py <id>      # cuts a voice from recorded tracks, see its header
```

## What film B may rely on

The renderer, the act interface, `film.json` keys above, `letters`, `press`, `audience`, `theatre`, light and shot lists, voice cutter, sound from events, check and finish. Design another place with other colours, light and camera; bring your own `acts.py`.

## What may not come

`gate`, `booths`, `confetti` as general acts; faces with mimicry beyond eyes; cloth that folds; glass you can look through.
