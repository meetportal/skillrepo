---
name: motion-xray-scanner
description: Film real luggage, parcels, machines or rooms and look straight through them with a physically true x-ray (1080x1920, 30 fps, no footage). Every prop is one 3D model seen in two lights: path traced in a real security hall, and counted ray by ray as a scanner sees it, orange for paper, green for plastic, blue to black for steel. Steel words hide inside things and appear when the scan bar passes or when the camera finds the one angle where loose scrap lines up. Use for audits, "what is really inside your setup", hidden causes, before and after, and any reveal, in English or Hinglish.
---

# motion-xray-scanner

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora, no music. The scanner makes the sound.

An x-ray is not a colour filter. It adds up how much matter each ray has passed. That is why overlap gets darker, edges draw themselves and a steel letter shines through a pile of paper. This skill computes exactly that, so a good x-ray shot is mostly a question of what you pack, how deep, and from where you look.

## What went wrong in the first versions, so do not repeat it

Outline icons on a black panel (nothing had thickness), one front view of a drawn monitor for the whole film, small status lines repeating the voice, a box around an icon as the verdict, bad and good as the same drawing in red and green, no room and no weight. `xray.sh check` reports views, framings, word sizes, safe area, reading time and digits. Treat its list as a to-do list.

## The story in pictures

- **The thing is the setup, the words are contraband.** One case, parcel or machine carries the story. Key words are heavy steel inside it. Nobody sees them until the scan.
- **One idea per picture.** At most two words at a time, letters 200 px high or more. The offer may have four short rows.
- **Bad and good never look alike.** Bad: one stuffed case, `negative` mood (black, glowing), red steel, everything hangs on one lock. Good: white or warm paper, green steel, several small tidy cases with air between them, slow gears, another daylight in the hall.
- **The world answers every verdict**: letters drop and make the letters below jump, the picture inverts, the lock breaks, the case goes down the chute, the lamps change.
- **Mix the two lights.** About a third real, two thirds x-ray. A film of x-ray only becomes a diagram; the real case makes the inside true.
- **The offer is packed too**: its rows slide into a clean case one by one on their words. Something keeps moving until the last frame.

A shape that works for 28 s: split hook, bar over the case (1.4 s) → into the curtains, real (2) → the innocent part passes, green (2) → over the desk, the belt stops, the camera flies into the monitor (2.7) → **through the glass into the case, scrap lines up to the cause** (2) → what is packed, word by word (2) → the one thing it all hangs on, breaks (2) → the bin, real (2) → several small cases (2.6) → slow and warm (1.8) → split again in morning light, INBOX (3.2) → offer (4.8).

### Other stories it can tell

- **Parcel**: a wrapped box looks perfect; inside, the copy is fine and the address label is missing.
- **Machine check**: a server, engine or coffee machine with one gear that turns against the others (`gear` with opposite speeds, `tint(..., "alarm")` on it).
- **Freight or plane**: a truck or fuselage in `place.py`; the bar travels along it, load after load. Metres do not matter to the ray counter.
- **Customs quiz**: three cases on the belt, which one is stopped? The bar passes one after the other.
- **Body of a team**: a jacket, a desk drawer, a locker: what does each person carry around?
- **Before and after in one frame**: `split` with the bar standing still in the middle.

## How it works

| File | Does |
|---|---|
| `tools/xray.sh` | every step |
| `tools/xray_core.py` | film API, words to seconds, movement, cameras |
| `tools/xray_props.py` | props, each part with a real material and x-ray matter |
| `tools/xray_ray.py` | the ray counter and the scanner colours |
| `tools/xray_places.py` | places: `hall`, theme `night` or `dawn` |
| `tools/xray_trace.py` | Blender step for the real shots |
| `tools/xray_film.py` | developer step: x-ray, bar, flights from plates, grade |
| `tools/xray_check.py`, `xray_sound.py`, `xray_finish.py` | plan check, sound, delivery |

Heavy files live in `out/xray/` (ignored by git).

## Steps

```bash
tools/xray.sh setup                          # once per machine, about 3 min
tools/xray.sh new 218-hinglish-my-scan       # copies starter-film.py: every kind of shot once
tools/xray.sh check 218-hinglish-my-scan     # until "no problems"
tools/xray.sh look 218-hinglish-my-scan 10,95,140   # small stills; without frames one per shot
tools/xray.sh trace 218-hinglish-my-scan     # real shots, resumable; --shot name for one
tools/xray.sh stills 218-hinglish-my-scan 0,45,90-99 [--scale 0.5 --subs 4]
tools/xray.sh film 218-hinglish-my-scan      # frames (resumable) and raw.mp4
tools/xray.sh finish 218-hinglish-my-scan my-name
```

`check` wants 24 to 29 s, 8 shots, 6 framings, no shot over a quarter of the film, words inside x 70 to 1010 and y 270 to 1300 for at least 0.55 s; in a short test ignore length and counts. `stills` go to `out/xray/<id>/stills`; `--jobs 1` when something else renders.

Voice first (`motion-voice`): `studio/public/vo/<id>/vo.wav` and `words.json`. Then `film.py` with x-ray shots only, small stills until the pictures tell the story without sound, then `look` at the real ones, then trace. `trace` and `film` skip what exists: after a change delete the frames of that shot (`out/xray/<id>/frames`, and `trace/<shot>` if the real picture changed). One small thing wrong in a filmed shot: give it a `name`, correct it, and `trace <id> --shot x --patch thatname` traces only the region around it (4 s a frame) and lays it into the frames. In a remote session run long steps detached and wait in the same turn.

Times on four cores, full size: x-ray 1 s a frame; traced frame 25 to 33 s; good plate 60 to 100 s; a depth frame 3 to 6 s. A film with 11 s of real shots takes 60 to 75 minutes to trace once and 12 minutes to develop as often as you like.

## film.py

`def film(f):` describes everything. Metres; belt along +x, top z = 0, floor -0.75; the usual camera looks from negative y. Things stand with the middle of their foot at `at`.

| Call | Meaning |
|---|---|
| `f.duration`, `f.voice(at=0.25)` | seconds; start of the voice |
| `w = f.word`; `w("domain")`, `w(("domain", 2))`, `w(7, end=True)` | film second of a word (always its first time!), of its second time, of its end |
| `s = f.scene(name, place="hall", theme="night")` | without `place` a pure x-ray scene |
| `x = s.add(prop, at=, rot=, scale=, parent=, real=, xray=, **args)` | `real=False` only the x-ray shows it: use it for everything inside a case |
| `s.move(x, t0, t1, at= or by=, rot=, scale=, ease=)` | `inout soft in out linear fall back settle` |
| `s.ride(x, t0, t1, metres, ease)` | belt and thing together |
| `s.wobble(x, t, (0, 4, 0), hz, decay)`, `s.show(x, t, on)` | after a blow; appear or vanish |
| `s.tint(x, t0, t1, "alarm" or "good" or "warm", amount, density=)` | change of matter; density below 1 keeps a pile lighter than the word in it |
| `x.drive = lambda t: {"at":, "rot":, "scale":}` | endless movement, added to the rest. Bind times: `lambda t, a=a:` |
| `s.light(t, secs, key=, house=, window=, tunnel=, alarm=, clear=, monitor=)` | lamps of the hall, level or `[r, g, b]` |
| `f.shot(name, at, kind, scene, camera, ...)` | see below |
| `f.cam(eye, look, fov, roll)`, `f.path([(u, eye, look, fov, roll), ...], how=)` | fov across the picture; `cam_to=t` ends the flight before the cut |
| `f.key(text, at, until, thing)` | every word to read, for `check`; instead of the thing `box=(x0, y0, x1, y1)` in pixels |
| `f.event(kind, at, secs, gain)`, `f.room(t, level, "hall" or "tunnel" or "inside")`, `f.kick(t, amp)` | sound; echo; a blow to the camera |
| `f.feed(scene, "monitor", inside, cam, cam_from=, cam_to=)` | live x-ray on a screen of the place |

### Kinds of shots

| kind | keys | cost |
|---|---|---|
| `xray` | `mood` `positive` `negative` or `[(t, 0), (t + 0.3, 1)]`: the picture inverts behind a running bar. `scan=[(t, x), (t, x, "linear")]` builds it up: x is the bar in metres of the world, start and end outside the thing. `sweep` in the same form: the bar passes and changes nothing, good for the last second. `paper`, `power`, `glow` | cheap |
| `split` | real on one side of the bar, scanner on the other, same camera. `still=True`, `inside=[case]`, `scan`, `keep=-1` (scanned side is left). `ghost=True`: only the case turns to glass | one plate |
| `trace` | filmed. `aperture` in mm, `focus`. `still`, `crop=[things]`, `plates=9` save time | dear |

- `crop`: camera and lamps must stand still. Give the list of everything that moves.
- `plates`: camera flies, the world stands. What a near thing hid in all plates is only painted in: look at the edges beside it, and add plates there with `more_plates=[seconds]`. Screens may move: give their `corners`. `lit=[(t, 0), (t + 0.1, 1)]` crosses to the lamps of the end of the shot (also for `still`).
- Full tracing: at most two seconds of a film, where things touch (curtains, chute).

### Camera

- X-ray has no focus and no light, so depth comes only from **movement**: turn 15 to 40 degrees round the thing in every x-ray shot, fast in, slow out.
- A flight inside is the move people replay. Lens 21 to 25 outside, 34 to 45 inside. End at rest.
- **Match cut through the glass**: end the real shot where the screen fills the picture exactly (width of the screen / 2 / tan(fov / 2)), start the x-ray shot with the camera of the feed.
- Look from below at what hangs, from above at what is packed. Two front views in a row are one too many.
- Letters 5 cm deep read well up to 25 degrees from the side. Beyond that they become slabs: good before a reveal, bad after.

### The scrap that becomes a word

`shards` saws a word and moves each piece along the line of sight of `eye` (nearer and smaller, or farther and larger). `s.add("shards", text=, height=, width=, eye=, base=, pieces=6, spread=(0.8, 1.17), one=i, at=shift)`: `base` is the place of the word, `eye` the camera, both in the space of the prop. Add piece by piece with `one=i`, shift each by some centimetres, let them slide home while the camera arrives at exactly that `eye`. `len(text) * pieces / 2` pieces; `spread` 0.8 to 1.2. After that only zoom or roll: a camera that leaves `eye` breaks the word.

## Props

`suitcase` (`w h d color ribs handle`) · `word` (`height` of a capital, `width` the most metres it may be wide, `depth`, `look` for a real sign: `("emit", rgb, strength)`) · `shards` · `envelope` (`open`, `lines`) · `invoice` · `tag` · `lock` · `keys` · `clock` · `bulb` · `bottle` · `gear` (`r teeth d`) · `spring` (`r wire length turns`) · `coil` · `cable` (`points r`) · `roller` · `box` (`w h d r`, `skin` or `solid`, `look`) · `ball` (`r solid look`) · `model` (any Poly Haven model as thin skins: `setup model:rubber_duck_toy`).

Own props: `reels/<id>/props.py`

```python
def battery(P, r=0.012, h=0.05):
    P.add(P.disc((0, 0, h / 2), r, h, edge=0.001), ("paint", (0.02, 0.1, 0.05), 0.3), "metal", skin=0.12)   # thin wall
    P.add(P.disc((0, 0, h * 0.45), r * 0.8, h * 0.8), "steel", "mixed", solid=60)                          # filled: depth per metre
```

Use it by name: `s.add("battery", at=...)`. Shapes: `P.box(at, size, r)`, `P.slab(at, w, h, d, r, edge=)` upright with its depth along y, `P.disc(at, r, d, rot=)` and `P.lathe([(r, z), ...], at=, rot=)` round the z axis (`rot=(90, 0, 0)` faces the camera), `P.tube(points, r)`, `P.plate([(x, z), ...], d)`, `P.text(...)`. `at` is the middle of the shape; build the prop upwards from z = 0.

`skin`: darkness of one thin wall, 0.05 paper to 0.4 sheet metal. `solid`: closed body, darkness per metre: 10 water, 50 steel letters, 100 to 300 thin steel parts. Aim at a sum of 1 to 3 along a ray; above 5 everything is black. Kinds: `organic mixed metal alarm good warm`. Real materials: `steel chrome alu brass glass` or `("paint" | "plastic" | "rubber" | "paper" | "cloth" | "emit", colour, roughness)`. Argument names `at rot scale parent name real xray` are taken.

**Inner life** is what separates an x-ray from an outline: zip teeth, rods with rivets, wheels with axles, springs in latches, pins in the lock, the filament in the bulb. Give every own prop at least three things that nobody sees from outside.

## Places

`hall` by night (blue apron, parked plane, cold lamps) or at dawn. Free front view at x = 1.7 and -1.7, the machine at 0, the curtains at ±0.9, the bin at (3.55, 0), the monitor at (-1.92, -1.90, 0.70) turned 8 degrees. Own place: `reels/<id>/place.py` with `build(name, args)` returning a `xray_places.Place`, or None for the built-in ones. No readable signs of real companies.

## Sound

`python tools/xray_sound.py --kinds` lists all. Belt and rollers under movement, `scan` with the bar, `steel` plus `thump` for a letter that lands, `align` for the scrap (`at` is the moment it locks), `latch` then `burst`, `slide` then `bin`, one `alarm` a film, `clear` for good news. Loud ones belong into a pause or two frames before the word. `room` makes the inside dry and the hall wide. You cannot hear: read the levels, and say that sound was only measured.

## Checks

- [ ] `check` prints no problem
- [ ] with the sound off a stranger can say what was found, why it is bad and what to do
- [ ] hook, cause, break and offer side by side at thumb size: four different pictures
- [ ] every frame of the flight and of the alignment at full size
- [ ] in a split shot case, wheels and belt meet at the bar
- [ ] a word never stands half behind the bar for longer than half a second
- [ ] `finish`: about -14 LUFS, peak at or under -1 dB; look at each frame `flashes.py` names
- [ ] the last two seconds still move

`qa.py` lists `edge_clipping` and `unsafe_frames` for every frame, because the scene fills the picture; `check` measures the words.

## Limits

- Things are rigid. No cloth, no bending bags, no people.
- The bar is a flat upright plane that moves along x.
- Blur of the x-ray is made of eight moments: a very fast part shows them.
- In `plates` flights mirror images on glossy things slide a little; more plates help.
- A filmed shot with moving things and a moving camera must be traced frame by frame. If a film needs more than two seconds of that, `reels/219-english-xray-scanner` (film B) rebuilds such shots from every sixth traced frame with its own small renderer.
- Traced frames have nine samples and a denoiser: fine in motion, slightly painted when you stop them.
- Sound is measured, never heard.
