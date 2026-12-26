# Engine plan (lead)

## What was weak in the first versions (trap list)

- Flat outline icons on a black panel. Nothing has thickness, so nothing overlaps, so it is not an x-ray.
- One front view of a drawn monitor for the whole film; the camera only scales the picture.
- The items are symbols (globe, thermometer, dial): the viewer reads a legend instead of finding something.
- Small status lines and captions repeat every word. The verdict is a box around an icon.
- Bad and good are the same drawing in red and green. No room, no light, no weight.
- The clinic film (72) had better material, but bones have nothing to do with email, and pills with words lie on top of the picture.

## The look

**One model, two lights.** Every prop is a true 3D object. Blender path traces it as a real thing in a real place; our own ray counter (`xray_ray.py`) sums how much paper, plastic and steel each ray passes, and turns that into the scanner colours: orange for paper and cloth, green for light mixed stuff, blue to black for steel. Overlap, dark edges and density come out by themselves. The x-ray camera is a free 3D camera: it can orbit and fly through the luggage. Scan bar: a plane in the world; on one side the real thing, on the other its inside, same camera, same pixel.

**Words are contraband.** Key words are steel letters packed inside the luggage. Nobody sees them until the bar passes, or until the camera reaches the one angle where loose steel lines up.

Two x-ray moods: `positive` (white, as on a real security monitor) and `negative` (black with glowing matter). Alarm and clear are extra colours of matter.

## Files

| File | Does |
|---|---|
| `tools/xray.sh` | every step: `setup new check look trace stills film finish` |
| `tools/xray_core.py` | film API, words to seconds, camera paths, movement of things |
| `tools/xray_props.py` | the prop library: real material and x-ray matter of each part |
| `tools/xray_ray.py` | the ray counter and the scanner colours |
| `tools/xray_places.py` | real places: hall, scanner, belt, monitors, lamps |
| `tools/xray_trace.py` | Blender step for real shots, frame by frame, resumable |
| `tools/xray_film.py` | developer step: x-ray frames, scan bar, grade, all to one film |
| `tools/xray_sound.py`, `xray_check.py`, `xray_finish.py` | sound from events, plan check, delivery |

The film is `reels/<id>/film.py`; own props in `reels/<id>/props.py`, an own place in `reels/<id>/place.py`. Heavy files go to `out/xray/` (ignored).

## Space

Metres. The belt runs along +x, its top is z = 0, the floor z = -0.75. The scanner stands around x = 0. The front camera looks from negative y to positive y. A thing stands on the belt with its origin at the middle of its foot.

## film.py

```python
def film(f):
    w = f.word                                   # w(12) = second when word 12 starts, w(12, end=True)
    f.duration = 27.5; f.voice(at=0.25)
    bad = f.scene("bad", place="hall")           # place None for a pure x-ray scene
    case = bad.add("suitcase", color="red", at=(0, 0, 0))
    bad.add("word", text="DOMAIN", height=0.13, depth=0.05, at=(0, 0, 0.2), parent=case)
    bad.move(case, 1.2, 3.0, at=(1.4, 0, 0), ease="inout")
    f.shot("hook", 0, kind="split", scene=bad, cam=f.cam(eye=(0, -2, 0.5), look=(0, 0, 0.35), fov=40), scan=[(0, -0.3), (1.0, 0.1)])
    f.shot("inside", w(9), kind="xray", scene=bad, cam=f.path([(0, eye, look, fov), (1, eye, look, fov)]), mood="negative")
    f.event("alarm", w(12))                      # sound and lamps
```

Shot kinds: `xray` (full picture, 1 to 3 s a frame), `trace` (real, 8 to 20 s a frame), `split` (real picture on one side of the scan plane, x-ray on the other).
Props get `prop(args) -> list of Part(vertices, triangles, real material, matter, solid or shell thickness)`.

## What film B may rely on

film.py with scenes, `add`, `move`, `shot`, `cam`, `path`, `event`; own `props.py` and `place.py`; the props `word`, `suitcase`, `envelope`, `stack`, `box`, `spring`, `gear`, `coil`, any Poly Haven model as an x-ray object (`model`); both moods; the finish step. Geometry of any size works (freight, plane).

## What may not come

Cloth simulation, people, soft bending of things, real camera focus in the x-ray.
