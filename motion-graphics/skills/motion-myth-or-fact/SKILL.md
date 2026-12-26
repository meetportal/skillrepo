---
name: motion-myth-or-fact
description: Make a filmed-looking quiz show reel (1080x1920, 30 fps) in which a machine with one big eye judges claims and every myth is physically destroyed - shredded, crushed by a falling word, swallowed by a trapdoor - while the fact is built from houses, lamps and doors. Real 3D stage with velvet, brass, bulbs, an audience of envelopes, soft shadows, lens blur, motion blur and synthesised sound, rendered on a plain processor at about 6 seconds a frame. Use for myth busting, "everyone thinks", verdicts, bad advice against good advice, a judge or gatekeeper who explains himself, before and after, in English or Hinglish.
---

# motion-myth-or-fact

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora, no music. The stage makes its own sound. Its Remotion parts (components, `Grain`, Geist, captions, `EASE`) do not apply here.

You are filming a show in a theatre, not laying out cards. Decide for each claim: which **object** is the claim, how does it **die**, what does the **room** do. Only then the words.

## What went wrong in the first versions, so do not repeat it

Flat cards on one colour; the same front view with two buttons for the whole film; a stamp or a red mark as the only verdict, nothing ever broke; myth and fact differed by one colour; small captions; a list as the ending. `stage.sh check` reports views, sizes, cropped words and timing. Treat it as a to-do list.

## The story in pictures

- **Somebody judges.** The host is a character: eye, lids, brow, lean, a jaw that follows the voice. Give him an attitude in every shot (squint before a verdict, wide eye in the flood, drooping lid for "sorry").
- **Every myth dies in another way**, and bigger each time: a banner is shredded, a heap is crushed by the word itself, two things on one rope go down a hole. Then a clear turn: light, sign, audience.
- **The fact is built**: houses rise, bulbs fill one after the other, doors open, envelopes ride in.
- **Bad**: red lamp up, key and bulbs down, low hits, silence after. **Good**: warm lamps, bulbs, green sign, soft chord.
- One idea per picture; the claim as an object of two words at most.
- Hold a verdict half a second. Let the audience answer it (`mood`).
- The offer stands on a board on the stage in three beats and the show goes on around it.

A shape that works for 28 s: host looks up (1.5) → claim on a banner, he reads (2.5) → macro of the eye (0.9) → shredded, sign turns to MYTH (0.7) → what really counts, in his beam (1.4) → second claim (1) → avalanche (2) → SPAM falls (1.2) → two on one rope, trapdoor, from below (3.7) → "sorry", close (1.1) → turn, wide (1) → fact built (3) → flight through the gate (1.6) → brand (1.9) → offer (4.8).

Other stories for the same stage: a talent show where bad subject lines drop through the floor; a courtroom of advice where the judge is a mailbox; a customs officer who explains what he stops; three doors with one right one; an auction of excuses. Change curtain, arches, floor, host paint, iris and lamps first (`theatre`, `host`), then the way things die (own acts), so that no two films look like one.

## How it works

`stage_gl.py` draws every frame about 16 times with ordinary raster graphics and takes the mean: each time through another point of the lens, at another moment of the shutter, with each lamp lit from another point of its disc and the room light from another direction with its own shadow map. So shadows, occlusion, blur and reflections are soft and true, there is **no noise and nothing crawls**, and the camera is free. Path tracing the same stage took 55 s a frame at the lowest useful quality.

| File | Does |
|---|---|
| `tools/stage.sh` | every step |
| `tools/stage_acts.py` | the ready acts |
| `tools/stage_kit.py`, `stage_mesh.py` | paints, prints, letters, shapes |
| `tools/stage_core.py` | film file, time, light, camera, base class `Act` |
| `tools/stage_sim.py` | falling boxes with Blender's physics, cached |
| `tools/stage_gl.py`, `stage_film.py` | the renderer; film curve, glow, grain |
| `tools/stage_sound.py`, `stage_check.py`, `stage_finish.py`, `stage_voice.py` | sound, plan check, delivery, voice cut from recorded tracks |

Heavy files live in `out/stage/` (ignored by git).

## Steps

```bash
tools/stage.sh setup                          # once per machine
tools/stage.sh new 220-english-my-show        # copies starter-film.json, runs without a voice
tools/stage.sh check 220-english-my-show      # until "no problems", or until you can defend what is left
tools/stage.sh stills 220-english-my-show 0,45,90 4 0.4   # small and quick; look at out/stage/<id>/stills/sheet.jpg
tools/stage.sh draft 220-english-my-show      # moving, with sound
tools/stage.sh film 220-english-my-show       # goes on where it stopped
tools/stage.sh again 220-english-my-show 312-345          # after a change: only these pictures
tools/stage.sh finish 220-english-my-show my-name         # sound, two copies, loudness, qa, flashes
```

Voice first: `studio/public/vo/<id>/vo.wav` and `words.json` (`motion-voice`, or `stage_voice.py` with `reels/<id>/voice.json`). In a remote session run `film` detached (`setsid nohup … &`) and wait in the same turn. A still of the whole film: `stills` at the middle of every shot and at every event plus 5 frames.

Times on four cores: check 15 s, twelve small stills 30 s, draft 6 min, film of 28 s about 90 min (6 s a frame), one second of film again 3 min; plan another hour for the frames a critic sends back. Text, light, camera and timing are as cheap as a still; nothing is baked except the physics (seconds).

## film.json

`starter-film.json` is small and complete; `reels/204-hinglish-myth-or-fact/film.json` uses nearly everything. Metres, z up, floor 0, audience at negative y, host at y 0.6. Times: seconds, `{"word": i}`, `{"end": i}`, `{"act": name, "event": kind}`, each with `"plus"`.

### Acts

| act | main keys |
|---|---|
| `theatre` | `curtain` rgb, `apron` (stage front), `arch`, `arch2` paints, `hall` rgb, `front` (y of the stage edge), `arches` [[y, half width, height]], `floor` rgb, `floor_scan`, `bulbs` rgb, `hall_lights` |
| `audience` | `rows seats z tints seat`, `mood` [{at, do: duck gasp jump calm, secs}] |
| `host` | `body foot face brow` paints, `iris` rgb, `look` [{at, to: point, "camera" or act}], `lids` [{at, open, low, brow, tilt, pupil, jaw}], `lean` [{at, deg, nod, turn, up}], `sign` [{at, text, tone: name bad good}]; `"text": ""` shows bulbs only, for shots that would cut the word |
| `letters` | `text` line or lines, `size`, `width` (shrink to), `pos`, `yaw`, `style` myth fact good plain cream, `way` set drop rise pop, `at`, `since`, `step`, `out` {at, how: cut sink fall}, `lit` [{at, level, step}], `rail` true or "each", `rail_from`, `board` [width, bottom, top], `board_paint`, `board_frame`, `paint` {face: [rgb, glow], side}, `lead`, `font` lilita anton bowlby alfa titan bungee rubik |
| `banner` | `text`, `size`, `pos`, `at`, `shred`, `until` |
| `flood` | `at`, `count`, `pos`, `press`, `solids`, `faces`, `until` |
| `press` | `text`, `at`, `pos`, `paint`, `block` [w, d, h], `until` or `lift` |
| `trap` | `labels` two, `pos`, `open` [w, d], `at`, `pull`, `pull_g` (5 falls slowly enough to read), `since`, `until`, `side`, `gone` (from then on plain floor); look up from inside with a camera at z -5 and `"roll": 180` |
| `houses` | `paints`, `at`, `warm`, `warm_secs`, `until` |
| `gate` | `pos` (its own place, x 40), `text`, `at`, `ride`, `riders`, `hurry` {at, secs}; behind it a wall of pigeonholes |
| `figures` | `cast` [{path [{at, pos, yaw, lean, scale, secs, hop}], label, tint, edge, wide, look, tremble, from, until}] |
| `podium`, `confetti` | `pos size paint from until`; `at count tints` |

Paints: `brass gold chrome steel iron black cream white marigold red maroon teal green blue pink paper "white paper" rope`, or any rgb (linear light). Velvet and deep colours come out much darker than written: write them brighter, or raise the lamp `back` to about 800 for a light curtain. Change `apron`, `seat`, `bow` and `board_frame` too, or every colour world keeps the red and orange of the first.

A complete example with an own act (a wrecking ball that breaks a claim, blue and yellow world): `example-own-act/` beside this file; copy both files into `reels/<id>/`.

A trial scene: `"test": true` in film.json, then `check` leaves out length and number of shots.

A new way to destroy or build something is an own act in `reels/<id>/acts.py`:

```python
import stage_mesh as sm
from stage_core import Act, drop, ramp
from stage_kit import R, S, T
class Safe(Act):
    def build(self, K):
        super().build(K)
        self.box = K.add(sm.box(1.2, 1.0, 1.2, 0.08), K.mat("steel", tex="concrete_floor_worn_001", bump=0.3))
        self.at = self.time("at")
    def plan(self):
        self.event(self.at, "slam", shake=1.5)                       # sound and camera shake
        # a word on it must be told, or check and "fit" do not see it: self.word("SAFE", four corners, from, to)
    def where(self, t, part=None):                                   # makes "look": [{"to": "safe"}] and "focus": "safe" work
        return [0, -1, 0.6]
    def pose(self, t):                                               # only from t, never from the frame before
        if t > self.at - 1:
            self.K.put(self.box, T(0, -1, 0.6 + drop(t, self.at, 6)))
ACTS = {"safe": Safe}
```

Shapes (`sm.`): `box lathe ball shell tube sheet envelope curtain arch band along letter merge move`. Kit (`K.`): `add(mesh, mat, n)` moves, `fix(mesh, mat, place)` never moves, `put(id, matrix)`, `hide`, `glow(id, rgb)`, `print(picture)`, `text(word, size, face, side)`. Many boxes that fall: `stage_sim.run`, see `Flood`. Sound kinds: `slam sign letter rise pop shred flood trapdoor rope fall house warm gate confetti topple lift lid whoosh riser drum hum crowd_jump crowd_duck crowd_gasp`.

### Camera

`at`, `to`, `fov` (vertical degrees), `focus` point, `aperture` metres (0.03 deep, 0.05 normal, 0.07 dreamy), `move` one place or a list (a path), `ease` soft linear in out, `ride`, `hand`, `kick`, `roll`, `exposure`, `passes` and `shutter` (for shots with very fast things: 28 and 0.5). **`fit`** {words, fill, x, y} keeps direction and lens and moves the camera until these words fill the safe area: use it for every shot with a word. Portrait is narrow: at 7 m and fov 44 the frame is 3.2 m wide.

- Neighbouring shots differ by a third in distance or 17 degrees. Low for weight (z 0.7), high for a flood (z 5), from behind the audience for a turn.
- With the camera behind y -5.5 keep it above z 1.3 or the audience covers the stage.
- Far away sets need their own `probe`, `box`, `center` and `room_size` (see the `gate` shots): reflections and shadows are taken from there.

### Light

`lights` are lamps with `at to color power cone radius beam level`; `at` and `to` may be an act (`"host.eye"`). `light` changes levels: also `bulbs hall host sign letters pit rollers bad good room haze`. Key from the left front, a cool rim from behind, a soft front lamp for faces, a lamp for the audience. For bad news keep the key at 0.2 to 0.3: a pure red room has no form. Change light within 0.15 to 0.4 s, at most twice in a second. A change that belongs to a cut goes 0.015 s before it with `"secs": 0.01`, or the first picture of the new shot still has the old light; look at the first picture after every cut.

### Sound

Every event sounds by itself; `"sound": {"gain": {"slam": 1.2}, "add": [{"at", "kind", "secs", "gain"}], "clear_db": 8}`. Extra kinds: `whoosh riser drum hum lid`. Effects step back while the voice speaks. You cannot hear: read the numbers and say that sound was only measured.

## Checks

- [ ] `check` is clean; what is left can be defended
- [ ] stills of hook, each verdict, turn and offer side by side at thumb size: different pictures, one idea each
- [ ] each word is read in full before it is covered or cut; no half word at an edge
- [ ] slam, shred, fall and flight looked at frame by frame at full size
- [ ] the last two seconds still live
- [ ] `finish`: about -14 LUFS, true peak at or under -1 dB; look at each frame `flashes.py` names

`qa.py` lists `edge_clipping` for every frame because the scene fills the picture; `check` measures the words.

## Limits

- No glass to look through, no folding cloth, no mimicry beyond eye, lids and jaw.
- Fast things show 16 steps of blur: above about 100 px a frame give the shot `"passes": 28, "shutter": 0.5`.
- Things more than 15 m from the `center` of a shot throw no shadow.
- `flood` heaps are boxes: no bent paper in the heap. What lies under the press is pressed flat, not torn.
- Anton and other sharp fonts need `"bevel": 0.028`.
- The pit and the gate hall are plain from other sides than the ones shown.
