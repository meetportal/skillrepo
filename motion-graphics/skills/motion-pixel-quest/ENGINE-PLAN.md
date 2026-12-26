# Engine plan: pixel stage

**Look.** A small 3D game world, ray cast at 270 x 480 and shown four times larger, so every pixel is one hard 4 x 4 block at 1080 x 1920. Real light: one sun or moon with hard shadows, coloured lamps, contact shade, fog, mirror floors, a living sea. Colours come from painted ramps of six tones with a little ordered dither; ink outside each shape, a lit pixel on the side of the light. Every camera is possible: over the shoulder, from the floor, straight down, macro on an eye, flights with true parallax. No Blender, no browser: Python with numba. First measured cost 0.5 to 1.5 s a frame on four cores.

**What was weak before** (reels 27, 80, 127): flat side view all film long; hero small in an empty sky; a dialog box repeating the voice; HUD text at the top edge; hills and clouds as wallpaper; good and bad in the same light; a list of domains; ending = still title over still scene.

## Files

| File | Does |
|---|---|
| `tools/pixel.sh` | every step: `setup`, `new`, `voice`, `check`, `stills`, `sheet`, `film`, `finish` |
| `tools/pixel_trace.py` | ray caster, light, sea, outline, particles |
| `tools/pixel_core.py` | `Shape`, `Stage`, `Cam`, `Paint`, `Canvas`, sky, easing |
| `tools/pixel_cast.py` | envelope fighters with poses, the gatekeeper, stone hands, letters as blocks, invoice, coin, swarm |
| `tools/pixel_places.py` | places and looks (light, sky, fog, sea) |
| `tools/pixel_voice.py`, `pixel_sound.py`, `pixel_finish.py`, `pixel_check.py` | voice cut, synthesised sound, mix and delivery, plan check |

A film is `reels/<id>/film.py` + `voice.json`. Nothing else changes for a new film.

## film.py

```python
from pixel_core import *
import pixel_cast as C, pixel_places as Q
SECONDS = 28.5
def hook(S, t, s):                      # S stage, t film seconds, s seconds since the cut
    S.cam = Cam((3, 1.6, 13), (0, 4.6, -3), fov=52)      # eye, target, vertical angle; y is up, units are about a metre
    Q.arena(S)
    C.fighter(S, (0, 0, 5), yaw=3.1, t=S.t2, pose=dict(face="shock"), skin="main", bag=True)
    C.letters(S, "BLOCKED", "red", (0, 6, 0), cell=0.2, depth=0.4, key="BLOCKED")   # key: a word to be read
SHOTS = [dict(name="hook", at=0, fn=hook, look="night", view="behind low")]
SOUND = [(0.3, "slam", 0)]; BEDS = [("storm", 0, 14, -30)]
```

`W(i)` gives the start of spoken word i. Characters use `S.t2` (time in steps of a fifteenth), cameras use `t`.
Own things: build a `Shape` from `box ball cap cyl ring cone word flat` with `op` union, smooth, cut; own paints with `paint.add(name, "six hex colours", pattern, scale)`, patterns `blocks planks bricks metal rock mossy tiles bark cloth lines stripes envelope`.

## Film B may rely on

Everything named above, the shot function signature, `Shape`, `Cam`, `Stage.add/lamp/dust/draw`, `Paint.add`, fighters with `skin` main teal amber violet red. Build your own place, props and characters as functions in your film folder (`from place import *` works).

## May not come

Water you can swim in, soft bodies, cloth other than the two headband ends, faces that speak in sync.
