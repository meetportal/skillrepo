---
name: motion-sports-broadcast
description: Film a live match the way television shoots it (1080x1920, 30 fps, voiced), with no footage. A photoreal arena with a dressed crowd that hushes, holds its head and jumps, long lenses, slow motion, a replay with a drawn line on the frozen picture, a lens inside the pocket, LED walls that answer every verdict, own broadcast graphics without digits. Ready place - a cue-sport final at night where the ball is the email; any other sport or contest by writing a place. Blender traces plates once, a developer step adds balls, cues, light, crowd and graphics in minutes. Use for play-by-play stories, first try and second try, "what went wrong", comebacks, rituals of quiet and tension, in English or Hinglish.
---

# motion-sports-broadcast

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, no music, the brand is Mailinfra, no Poppins or Lora.

You run the TV truck at a final. Something small is about to decide everything, the hall holds its breath, and the cameras are in places nobody in the hall can be. Decide first what the ball is, what the two goals are, and which single moment people will want to see again. Words come after that.

## What went wrong in the first films, so do not repeat it

`reels/46` and `reels/108`: drawn figures on an empty green pitch, one tilted view for most of the film, words of 50 px in four boxes at once, goal and miss in the same light, a crowd of paper dolls that never cared, a card with a list as the ending. `check` reports most of this. Traps met while building this version are at the end.

## The story in pictures

| Beat | Picture | Tricks that carry it |
|---|---|---|
| Hush | the ball fills the frame, the tip trembles in front of it, QUIET on the wall behind | something moves in frame zero |
| Place | the whole arena once, wide, from the player's end | the big screen names what is played for |
| Duel | face to face over the ball | the only face, half in the dark, out of focus |
| Cause | the ball turns and shows its sender | the object itself carries the words, as big as the screen |
| Fear | the faces, then from behind the spectators | hands go up before the ball has fallen; `smooth` lets a group change pose without a jump |
| Verdict | the bad goal | red light in a sixth of a second, whole hall, one word |
| Damage | from above, what was dragged along follows | slow, silent, one after the other |
| Turn | replay wipe, the balls run backwards, a line is drawn to the right goal | the same table, calm light |
| Fix | the same ball with another sender, small calm strokes | a warm-up you can see |
| Chase | the camera flies with the rolling ball | the one shot with parallax |
| Signature | the lens sits inside the goal, the ball hangs on the lip with its sender in full view, and drops past us; cut on the word to the goal from outside, crowd up | hold it a third of a second too long |
| Joy | the same crowd, now jumping, paper in the light | the mirror of Fear |
| Offer | big screen in two or three beats, the hall still living | tilt up, then one other angle |

- **The same object fails and wins.** Bad and good differ in sender, speed, light, crowd and sound.
- **One word per picture**, on the object, on a wall, on the big screen or on one slab. Never two places at once.
- **Every verdict is answered** by lamps, screens, crowd and sound within five frames.
- Shots of 1.2 to 3 s; the longest view under a quarter of the film. Neighbours differ by a factor of 1.6 in size or 25 degrees.
- A slow-motion factor per shot (`clock`), never a slowed-down video.

Other stories this skill can tell: a penalty in the rain (keeper = filter), a last throw of darts (the board = the inbox), a chess clock (warm-up = patience), a relay whose baton is the invoice, a kite duel over roofs (film B, `reels/217-hinglish-sports-broadcast`), a cooking or typing contest covered like a final. A script that whispers fits better than one that shouts.

## How it works

TV cameras stand on tripods: pan, tilt and zoom show no parallax. So Blender traces one wide clean **plate** per camera and light state, with position and normal of every pixel, and a **probe**, the panorama the ball sees. `cast_live.py`, an own small ray tracer, puts balls and cues in with real reflection, shadow, lens and motion blur. Pan, zoom, shake, light changes, slow motion, graphics, grade and timing are free afterwards. People who move are a small **layer** of their own. One shot per film may really travel (**dolly**).

| File | Does |
|---|---|
| `tools/cast.sh` | every step |
| `tools/cast_core.py` | film file, clock, cameras |
| `tools/cast_places.py`, `cast_arena.py` | set building helpers; the arena, table, ball and cue pictures |
| `tools/cast_people.py` | people: body, clothes, hair, skin, poses (CC0 data, own skinning) |
| `tools/cast_sim.py`, `cast_arena_play.py` | ball physics and rolling, how a cue is played |
| `tools/cast_render.py` | Blender: plates, probes, layers, dolly |
| `tools/cast_live.py`, `cast_dev.py`, `cast_film.py`, `cast_gfx.py` | balls and cues, film curve, frame assembly, graphics |
| `tools/cast_check.py`, `cast_voice.py`, `cast_events.py`, `cast_sound.py`, `cast_finish.py` | plan check, voice cut from old tracks, sound, delivery copies |

A film is three files in `reels/<id>/`: `film.json` (shots, cameras, light, graphics), `play.py` (what happens, without Blender: `live`, `effects`, `sounds`), `place.py` (the set in Blender: `build`, `animate`, `textures`). Heavy files live in `out/cast/<id>/`.

## Steps

```bash
tools/cast.sh setup                                # once per machine, about 3 minutes
tools/cast.sh new 220-english-my-final             # copies the starter: a complete 28 s film
tools/cast.sh check 220-english-my-final           # until "no problems"; --part for a test of a few shots
tools/cast.sh look 220-english-my-final 2.0        # a rough frame of the set, prints a PNG (no balls, no graphics)
tools/cast.sh draft 220-english-my-final           # small plates and layers; also "draft <id> <shot> ..."
tools/cast.sh sheet 220-english-my-final --draft   # one picture of every shot; stills <id> 4.1 '{"word": 26}' --draft
tools/cast.sh animatic 220-english-my-final        # draft film with sound
tools/cast.sh all 220-english-my-final             # final plates, probes, layers, dolly; also "all <id> <shot>"
tools/cast.sh film 220-english-my-final            # develop: out/cast/<id>/raw.mp4
tools/cast.sh finish 220-english-my-final my-name  # sound, two copies, loudness, qa, flashes, contact sheets
```

Voice first: `studio/public/vo/<id>/vo.wav` and `words.json` (`motion-voice`, or a cut from old tracks with `voice.json` and `cast_voice.py`). `film.json` may borrow a voice with `"voice": "<other id>"`. Every step skips what exists; when a camera changes, its old plates are thrown away by themselves, **when light, set or people change delete `out/cast/<id>/light/<shot>` (and `draft/<shot>`) yourself**. In a remote session run long steps detached and wait in the same turn.

Times on four cores (half a million samples a second): building the hall 15 s; `look` 25 s; draft of a whole film 12 to 15 minutes; a final plate 80 to 120 s, a probe 12 s, a crowd layer 7 s a frame, a dolly frame 13 s; the whole final film about 90 minutes; developing it about 15 minutes; `finish` about 5.

## film.json

```json
{"duration": 28.4, "vo_at": 0.1,
 "light": [{"at": 0, "state": "calm"}, {"at": {"word": 26}, "state": "spam", "secs": 0.16}],
 "grade": {"all": {"contrast": 1.04, "ev": 0.2}, "grain": 0.011},
 "shots": [{"name": "hook", "from": 0, "what": "ball, tip, QUIET", "hide": ["player"], "probes": [[0, -0.72, 0.0286]],
            "cam": {"at": [0, -1.07, 0.066], "to": [0, -0.72, 0.085], "mm": 54, "f": 22, "focus": [0, -0.745, 0.03]},
            "reads": [{"text": "QUIET", "at": [0, 6.35, 2.12], "h": 0.76, "w": 2.0}]}],
 "graphics": [{"kind": "slab", "text": "SPAM", "tone": "bad", "size": 300, "y": 1290, "align": "centre", "at": {"word": 26}, "until": {"line": 6}}]}
```

A moment is seconds, or `{"word": i}`, `{"line": n}`, `{"shot": "name"}`, each with `"end": true` and `"plus": s`.

| shot key | meaning |
|---|---|
| `mode` | `tripod` (default) or `dolly` (at most one, 1 to 2 s) |
| `cam` | `at`, `to` in metres, `mm` (36 mm on the long side; 25 wide, 85 macro), `f`, `focus` point or metres |
| `keys` | later camera values: `{"u": 0..1 or "when": moment, "to", "mm", ..., "ease"}`; a tripod may change `to`, `mm`, `roll`, never `at` |
| `follow` | true: `at` and `to` are offsets from the first live thing, `"focus": "it"`; for the dolly |
| `hand`, `shake` | operator's hands 0 to 1 (0.35); blows `[{"at", "px", "secs"}]` |
| `light` | own light state for the shot; otherwise the film's `light` list |
| `clock` | `[[moment, action second], ...]`: slope below 1 is slow motion, backwards is a rewind |
| `probes` | points where the ball will be; two where it travels far, one more inside a pocket. The two nearest to the first ball are mixed; `probe_mix: [0.8, 0.2]` fixes the shares when several balls come and go |
| `layers` | `[{"name", "of": group, "scale": 0.4, "spp": 20, "soft": 1, "box": [x0, y0, x1, y1]}]` moving people |
| `hide` | groups or objects that are not in this shot |
| `reads` | words that live in the world, so that `check` can measure them |
| `spp`, `scale` | samples of the plate (40), size of dolly frames (0.5) |

All other keys belong to your own `play.py` and `place.py`. In the starter: `side` bad or good, `face` compass angle of the envelope in radians (0 = +x, pi/2 = +y; the sender is on its back), `rest` moment a twisted ball stops, `spin`, `hit` moment of the stroke, `cue_in`, `amp`, `speed`, `swap` moment the ball changes, `show`, `cue: false`, `live: false` (no balls at all), `crowd` hush, shock or joy with `mood_at` and `smooth`, `paper` start of the falling paper, `winner` place of the winner, `slack`.

`stills` writes `stills.jpg` and full size frames in `out/cast/<id>/stills/`; `sheet` shows every shot at 70 percent of its length. The `y` of a slab is its lower edge, two lines grow upwards.

Graphics: `chip slab tag meter line ring wipe`, described at the top of `tools/cast_gfx.py`. `line` and `ring` lie on the cloth in metres; `tag` hangs on a live thing (`"on": "ball1"`).

## Map of the arena

Metres, z up. Cloth z 0, hall floor -0.80. The player stands at -y and looks to +y. Ball spot (0, -0.72); cloth x ±0.635, y ±1.27; bad pocket (-0.665, 1.30), good pocket (0.665, 1.30).

- Boards round the ring: x ±2.75, far side y 3.35, z -0.72 to -0.10.
- LED band: far wall y 6.35, side walls x ±5.75, z 1.65 to 2.60, middle 2.12. `band()` repeats its word every 2.45 m, one copy at x 0; `gap=4.9` leaves one word in most lenses. `reads` must name the copy you aim at.
- Big screen: a cube 2.7 m wide, 2.1 high, front y 0.75, back 3.45, middle z 3.35.
- Two light boxes: x ±0.98, y -1.55 to 1.35, z 2.2. They and the cube fill the top of high or wide pictures.
- Far crowd from y 4.1, upper tier above the band, near stand from y -7.6, sides from x ±3.5.
- Groups: `fans fans_far fans_pit fans_low`; the starter adds `player winner party`. Hide `winner` wherever he has not won yet.

## Light

States are written in `place.py`: `{"calm": {"lamps": {"key": 1, "crowd": [0.5, 0.35, 0.35]}, "screens": {"band": "quiet", "big": "b_live"}}}`. A lamp takes a level or a colour. Names in the arena: `key rim crowd crowdl beam flood bad good plain`, screens `ring band big`. A lamp that a state does not name stays at 1, `"*"` sets all the others; a screen without a picture is black.

- Key warm and from above, crowd cool and three stops darker. Lit evenly, the crowd looks like a game.
- Red verdict: key down to a third, rims and crowd red. Green verdict: key up, beams up.
- A lamp that shines on the ball from 5 cm (the rings in the pockets) needs a tenth of what looks right on the plate.
- Cut on a light change or let it take 0.12 to 0.2 s. No flicker.

## People

`people.cast(n)` makes different ones; `S.crowd(seats)` seats them, `S.mood(t, "hush" | "shock" | "joy", since)` moves them. A single figure: `Person(...)`, `pose(watch=0.4, cheer=0.6)` or a dict with `spine`, `head`, `hand`, `elbow`, `sit`, `curl`. They hold up in half light, from behind, or out of focus, also large. Never sharp and close.

## Another sport or place

Write `place.py` with `build(F)` that starts from `cp.Set()` and returns it. The hall (`arena.hall(S)`) works without the table.

```python
import cast_arena as arena, cast_places as cp
from PIL import Image                      # band() draws a wall picture: copy it from the starter's place.py
def build(F):
    S = cp.Set(); arena.hall(S, crowd=14)
    S.box("plinth", (1, 1, 0.8), (0, 0, -0.4), S.mat("oak", (0.2, 0.1, 0.05), 0.4), bevel=0.01)
    S.states_from({"calm": {"screens": {"band": "hush"}}}, {"black": Image.new("RGBA", (8, 8), (0, 0, 0, 255)), "hush": band("QUIET", (4, 22, 84), (245, 244, 238))})
    return S
```

Give all three screens a picture (copy `band`, `ring`, `big` from the starter). The key hangs overhead, so an upright object needs its own lamp: `S.lamp("spot", at, to, (0.3, 0.3), 10, (1, 0.9, 0.78), 1.0)`; the part of a lamp's name before a dot is its name in the light states. `play.py`, `animate` and `textures` may be missing.

Shapes: `S.box(name, size, centre, mat, bevel)`, `S.quad(name, four corners, mat)`, `S.lathe(name, [(radius, height), ...], mat)` around z, `S.shape(name, [outline, hole, ...], z0, z1, mat, bevel)`, `S.ball(name, r, mat, at)`, `S.model(name, at, rot, scale)`; materials `S.mat(name, colour, rough, metal)`, `S.surface(...)`, `S.printed(name, picture, rough)`, `S.emit(name, colour, level)`, `S.screen(name)`. Everything is in `S.obj[name]`: `S.obj["dart"].location = (x, y, z)` in `animate` moves it.

Things that move and are not balls or cues become a group (`S.groups["kites"] = [...]`), move in `animate(S, F, s, t)` and are named in `layers`. Rain, dust, paper and strings are drawn in `effects` (see `confetti` in the starter): `cam.px([x, y, z])` tells where and how far. Large surfaces take `S.surface(<Poly Haven name>)`, fetched with `tools/cast_setup.py tex:<name>`.

## Sound

`play.py: sounds(F)` returns events from the same clock as the picture; kinds are listed at the top of `cast_sound.py`. The starter's `sounds` names its shots and word numbers: new shots or another voice mean rewriting it; the smallest version is `return [dict(t=0, kind="room", secs=F.duration)]`. The room is the instrument: hush before the stroke, one dry click, the drop, then everybody. Nothing plays under a verdict word but the blow itself. Crowd voices are synthetic: keep them short, or behind claps. You cannot hear: read the report and say that sound was only measured.

## Checks

- [ ] `check` prints no problem
- [ ] the sheet at thumb size: no two shots look alike, bad and good are clear without a word
- [ ] every frame of the chase and of the signature shot at full size
- [ ] the ball never touches a cushion it should not: distance of its path to the jaws is at least its radius
- [ ] slabs and chips cover neither the goal nor the ball at the moment that counts
- [ ] type on a ball stands upright in the frame that shows it (`"show": [action second, compass angle]` in the starter's `play.py`)
- [ ] `finish`: about -14 LUFS, peak at or under -1 dB, no strobing; look at each frame `flashes.py` names

## Traps already paid for

- This machine traces about half a million samples a second. A full frame per frame of film is out of the question; think in plates.
- A crowd that stands between the lens and the play hides it. Put the camera over the heads.
- LED walls show words cut by the frame. Give walls near the edge a picture without type.
- Glowing parts and pale cloth burn out: watch exposure in the brightest state first.
- In a travelling shot the objects must be traced with the camera's own movement during the shutter, or they smear. The engine does this in `ride`; keep it if you change the tracer.

- Two frames after a cut tell more than the middle of a shot: a person who sits in one frame and stands in the next, a plate of type that hangs over, a light one frame late. Look at both sides of every cut.
- Mirror a scene, do not repeat an event: when two shots show the same fall, the second starts just before its end.

## Limits

- Live things are balls and cones only. Everything else is a layer or drawn in `effects`.
- The spectators in a plate stand still; only a layer moves. In shots under two seconds with a soft background nobody notices.
- Reflections of the ball in polished wood are missing.
- No walking people, no faces in focus, no cloth in the wind.

The drawn football pitch (`kits/sports-broadcast.tsx`) and golf green (`kits/golf-broadcast-pro.tsx`) still serve for a storyboard; do not deliver them.
