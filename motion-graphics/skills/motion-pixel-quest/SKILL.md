---
name: motion-pixel-quest
description: Make voiced pixel-art game films (1080x1920, 30 fps) that look like a premium modern indie game, with no footage. A small 3D world is ray cast at 270 x 480 and shown in hard 4 x 4 pixels, with real light, shadows, fog, reflections, clouds and particles, so the camera can go anywhere: over the shoulder, straight down, macro on an eye, flights with parallax. Comes with envelope fighters, a stone gatekeeper boss with hands, words as solid blocks, swarms of envelopes, places, synthesised game sound, a plan check and delivery. Use for boss fights, quests, falls and second tries, level-up explainers, climbing or running stories, "the filter blocks you" stories and any reel that should feel like playing a game, in Hinglish or English.
---

# motion-pixel-quest

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music: the game is the sound. The world is our own: no character, block, sound or layout from a real game.

You are filming a game world with a real camera, not drawing a level from the side. First decide what the ONE big event of each beat is, what the world does when it lands, and where the camera stands. Words come after that.

## What was weak in the first films, so do not repeat it

- the side view all film long, a small hero in the middle of an empty sky
- hills and clouds as wallpaper, a flat floor of one colour
- a dialog box that repeats the voice, small words at the top edge
- problem and fix in the same light
- a list of domains; the ending a still title over a still scene

## The story in pictures

- **The same enemy carries problem and fix.** The keeper that blocks in round one opens the gate in round two. Its eye goes from red to green, its hand from wall to step.
- **The world answers every verdict**: night and storm, then a red sea of spam, then morning. Change the look, not only the colour of a word.
- **One idea per picture.** One big word or none. A swarm, an eye, a fall need no word.
- **Weight**: wind-up (0.3 s), hit, hit stop (0.07 to 0.1 s), shake that dies in 0.4 s, dust, then hold. Without the wind-up nothing feels heavy.
- **Sizes alternate**: tiny hero under a giant, face fills the frame, wide, macro. Neighbouring shots differ by a factor of two in distance or by a new height.
- **First frame is a poster with danger**: something large is already falling.
- **The offer is built by the players**: letters are put down, a plank unrolls, hands hold it, the fighters turn round and cheer. The camera keeps moving around it.

A shape that works for 29 s: threat and first hit (1.1 s), two faces (2.5), wind-up and burst (1.9), wide picture (1.4), flight (1.1), blocked (1.3), eye and fist (0.9), the fall (0.9), sea of spam (0.9), what was lost (2.4), morning (1.3), the new crew and the one who stays out (2.4), small steps (2.5), the gate opens (2.3), reply (1.3), offer (4.8).

## Other stories this stage tells

Change place, players and light; the steps stay the same. A climb up a tower or stepwell with a snake that sends you back; a train or mine cart that takes one letter at a time; a night market where a guard checks every bag; an island hop where every island is a domain; a boat through fog towards a lighthouse called INBOX; a dungeon with three doors for the three records; a shopkeeper who weighs your list; a race where the fast one overheats. Real things from the story (invoice, bag, crown, reply with a seal) are worth more than coins and hearts.

## How it works

Everything is a `Shape` made of rounded boxes, balls, capsules, cylinders, rings, cones and letters, joined, melted or cut. `pixel_trace.py` casts one ray per game pixel, lights it with one sun or moon with hard shadows, lamps and contact shade, and picks one of six painted tones per material with a little ordered dither. Then ink goes round the shapes, a lit pixel on the side of the light, particles, glow. No Blender, no browser.

| File | Does |
|---|---|
| `tools/pixel.sh` | every step |
| `tools/pixel_core.py` | `Shape`, `Stage`, `Cam`, `Paint`, sky, easing, picture size |
| `tools/pixel_trace.py` | rays, light, sea, outline, dots |
| `tools/pixel_cast.py` | paints, `fighter`, `boss`, `hand`, `letters`, `title`, `plaque`, `invoice`, `coin`, `swarm`; run it for a sheet |
| `tools/pixel_places.py` | looks, arena, gate, pillars, rocks, flame, smoke, burst, embers, rain, confetti |
| `tools/pixel_film.py`, `pixel_check.py` | frames, sheets, plan check |
| `tools/pixel_voice.py`, `pixel_sound.py`, `pixel_finish.py` | voice cut, synthesised sound, mix and delivery |

Pictures live in `out/pixel/<id>/` (ignored by git). A film is `reels/<id>/film.py` and `voice.json`. A new film needs no change in `tools/`.

## Steps

```bash
tools/pixel.sh setup                            # once per machine
tools/pixel.sh cast                             # out/pixel/cast.png, all players
tools/pixel.sh new 220-english-my-quest         # copies the starter film
tools/pixel.sh voice 220-english-my-quest       # after editing voice.json; or put vo.wav and words.json there yourself
tools/pixel.sh stills 220-english-my-quest 0,1.2,3.4   # up to ten times at once: out/pixel/<id>/look.png
tools/pixel.sh check 220-english-my-quest       # until "no problems"
tools/pixel.sh draft 220-english-my-quest       # every third frame
tools/pixel.sh sheet 220-english-my-quest 5 draft      # contact sheets, 5 pictures a second
tools/pixel.sh film 220-english-my-quest        # all frames that are missing
tools/pixel.sh film 220-english-my-quest hook reply    # these shots again, after a change
tools/pixel.sh finish 220-english-my-quest my-name     # sound, mix, two copies, report in out/pixel/<id>/final
```

Order: voice, shot list with times, stills of every shot at start, event and end, `check`, draft and sheets, critic, film, finish. **Frames are not redrawn by themselves after a change**: name the changed shots.

Times on four cores: about 0.5 s of clock per frame; a still 1 to 3 s after a start of 5 s; a draft of 29 s 2.5 minutes; the whole film 7 to 8 minutes; finish about 4. The first run on a machine compiles for half a minute.

## voice.json

`{"seconds": 29.0, "cuts": [{"src": "127-english-fight-game", "from": 9.44, "to": 10.06, "at": 8.30, "text": "Blocked."}]}`. `src` is a folder in `studio/public/vo`. Cut in the silences: the tool warns when a cut clips a sound. Word times of a source are in `studio/public/vo/<src>/words.json`; start in the silence about 0.05 s before the word. Never deliver a cut with a warning. `text` is optional; give it when the word times of the source are off at the end of a line (they often are). `seconds` here and `SECONDS` in film.py must be the same.

`W(i)` in the film is the start of word i, `W(i, True)` its end. Words are counted through all cuts; `voice` prints the number of the first word of each cut in brackets: count again after a change. Keep the line `from pixel_core import word as W` below the star import, else `W` is the picture width.

## film.py

Start from `skills/motion-pixel-quest/starter/film.py`; `reels/208-english-pixel-quest/film.py` is the full example.

```python
def stop(S, t, s):                                # S stage, t film seconds, s seconds since the cut
    S.cam = Cam((2.4, 1.4, 11.5), (0, 4, -4), fov=52, roll=-3)       # eye, target; y up, metres
    Q.arena(S)
    C.fighter(S, (1.5, 0, 4), math.pi, S.t2, dict(face="shock", hands=((-0.9, 0.8, 0.3), (0.9, 0.8, 0.3))), "teal")
    C.title(S, "BLOCKED", "red", 135, 118, 212, 60, rot=turn(0.1, 0, 0.05))
SHOTS = [dict(name="stop", at=0.0, fn=stop, look="night", view="low behind")]       # move=True, signature=True once each
SOUND = [(0.45, "block", 0, 0, 0)]                # time, name, level dB, side, pitch, length
BEDS = [("storm", 0, 1.8, -28, 0.1)]              # name, from, to, level dB, fade
```

- Players use `S.t2` (time in steps of a fifteenth: that is the hand-drawn feel); cameras, falling words and swarms use `t`.
- `ease(t, a, b, how)`: `io` soft, `out` lands, `in` falls, `hit` very fast then soft, `back` overshoots, `lin`. `keys(t, (time, value), ...)`. `spring(t, at)` rings after a hit.
- Hit stop: compute the action with `held(t, hit, 0.1)`, a time that stands still after the hit.
- `SECONDS`, `PAINT = C.paints()`, `SHOTS`, `SOUND`, `BEDS` are needed; `LOOKS` for own looks.

### Players

`fighter(S, at, yaw, t, pose, skin, bag, crown, size)`: about 1.6 wide and 1.7 high, stands on `at`. `hands` are measured from the middle of the body (1.12 up), `feet` from the ground. Front is +z, `yaw=math.pi` looks away from a camera at +z. Skins `main teal amber violet red`. Pose keys: `face` fierce calm happy shock hurt; `hands`, `feet` two points each; `lift pitch roll twist`; `squash` plus is flat, minus is tall; `look`; `wind`; `blink`. `C.blend(a, b, k)` goes between poses, `C.RUN(t)` runs.

`boss(S, at, yaw, t, mood, look, lid, jaw, brow, nod, blink, body)`: `mood` 0 red, 1 green. `hand(S, at, rot, side, curl)`: palm +z, fingers +y; curls `FIST PALM CUP REST POINT`. Fist from above `turn(0, math.pi)`, fist at the camera `turn(0, math.pi / 2)`, open step towards us `turn(2.75, -math.pi / 2)`.

Own things: build a `Shape`, then `S.add(shape, at, rot, size)`; `size` may be `(x, y, z)`.

```python
@functools.lru_cache(4)
def boat(P):                                          # P is S.paint; P["wood"] is the paint, not the bare name
    s = Shape("boat", noise=(0.03, 1.5))              # noise: height and fineness of a rough surface
    s.box(P["wood"], (0, 0.4, 0), (0.9, 0.5, 2.2), 0.3).box(P["wood"], (0, 0.8, 0), (0.7, 0.5, 1.9), 0.2, op=2)
    return s.cap(P["brass"], (0, 0.8, 2.2), (0, 2.0, 2.6), 0.1, 0.06)
```

| part | sizes (all half sizes, axis y) |
|---|---|
| `box(paint, at, (x, y, z), r, rot)` | r rounds the edge |
| `ball(paint, at, r or (x, y, z), rot)` | |
| `cap(paint, a, b, r1, r2)` | round stick from a to b |
| `cyl(paint, at, r, half, edge, rot)`, `cone(paint, at, half, r_low, r_high, rot)`, `ring(paint, at, r, thick, rot)` | |
| `word(paint, text, at, cell, depth, rot, tall)` | letters on a sign |

Parts work in order: `op=1` melts into what is there (`k` how much), `op=2` cuts it away. Turn with `rx ry rz turn(yaw, pitch, roll)` in radians. Put `lru_cache` on what does not change; never change a shape after its first use.

Paints: `paper sheet invoice ink stone slab rock skin iron brass wood boot board leaf void fire eye tar water`, and `blue teal amber violet red green gold cream`, each also as `-cloth` and `-glow`. Paint: `PAINT.add(name, "six colours dark to light", pattern, scale, emis=, gloss=, alt=)`; shift the hue from cold dark to warm light, never only the brightness. Patterns `blocks bricks tiles planks metal rock mossy bark cloth lines stripes envelope`.

### Words

- `title(S, text, paint, x, y, wide, high)`: solid letters in front of everything, in picture pixels of 270 x 480. Safe area x 18 to 252, y 68 to 325. With a tilt keep `wide` at or under 212. High 48 to 74 gives 200 to 300 px.
- `letters(S, text, paint, at, cell_for(text, wide, distance, fov), depth, tall=, key=text)`: words that stand in the world, cast shadows and can be walked round. `rise`, `drop`, `turns` move single letters.
- `letters` that must be read want a plain paint, not `-glow`, with `side="ink"` or a dark one; `gap=1.6` parts thin letters.
- `plaque` after a title when the picture behind is busy (bars, bricks).
- `check` measures where words stand, not what flies in front of them: keep confetti, drops and players off them yourself, and shadows too (`S.add(..., mask=5)` throws none).
- `key` marks what `check` measures. Two words per picture at most.
- `letter_dots` in film 208: a swarm that becomes a word. Use narrow gaps or the word falls apart.

### Camera and light

- `fov` is the height; the picture is only 0.56 times as wide. What must be seen whole at distance d and fov 50 is at most 0.5 d wide.
- 46 to 58 degrees for action, 40 to 48 for faces. Low eye (y 0.7 to 1.5) makes things large. Roll of 2 to 6 degrees belongs to danger; none in calm shots.
- A flight needs near things: pillars, rocks, falling sheets. Move 60 to 90 degrees or 10 m in 1.5 s, then hold.
- Neighbouring shots never at the same distance and height.
- `Q.LOOKS`: `night spam dawn day`. Copy one, change `key` (dir, color, power), `ambient`, `fog`, `sky`, `sea`.
- `fog` `from`, `to` in metres from the eye, `color`, `most` 0 to 1. It does not touch the sky: for a foggy place give the sky bands and clouds the colour of the fog.
- `sea` `dict(y=, mat="water" or "tar", scale=, bump=)` or None. The looks have it 10 m under the floor (`spam`: 0); set y=0 for boats and keep the inside of a hull above it.
- `S.lamp(at, color, power, reach)` is a point light. `S.dust(points, color, size, glow, alpha)` draws points: mist, spray, sparks, light beams (nothing is see-through, a beam is many points).
- World helpers: `flame(S, at, size)`, `rock(P, seed)`, `pillar(P, h)`, `gate(S, at, open, lit, word)`, `burst(S, at, t0, n, speed, color)`, `smoke(S, at, t0, n, speed, paint)`, `embers(S, n)`, `rain(S, n)`, `confetti(S, at, t0, n, spread)`.
- The key comes from the side or behind the camera; a face in the shade turns to the ambient colour, so keep ambient pale.
- `S.tune = dict(key=..., ambient=...)` changes the light in a frame. No more than two strong changes of brightness in any second.
- `S.layer(mask)` puts a second scene into the picture (split screen).
- `S.shake = (x, y)` in pixels, 3 to 9 at the hit.

### Sound

Names: `step step_soft hop land dash whoosh whoosh_big swarm paper paper_burst charge block slam stone crack eye_alarm eye_calm punch fall splash bubble sink title pop chime perfect confetti button sign unfurl coin gate thunder day`; beds `wind storm tar dawn drone warm`. `python tools/pixel_sound.py --test out/pixel/sounds` (with the venv) renders and measures them all. `whoosh_big` and `charge` peak at their end: start them early. Put heavy hits in the gap just before the word: on a word they are held down. One sound per event, small ones 8 to 14 dB lower. You cannot hear: read the report of `finish` and say that sound was only measured.

## Checks

- [ ] `check` prints no problem; read its "look at" lines too
- [ ] hook, verdict, turn and offer side by side at thumb size: four different pictures and colours
- [ ] sound off, a stranger can say who failed, why, and what to do
- [ ] every hand and foot in the sheet: nobody stands inside a wall, nothing goes through anything
- [ ] 20 consecutive full frames of a still view: only what should move moves
- [ ] every key word whole, inside the safe area, nothing in front of it for longer than a blink
- [ ] `finish` reports about -14 LUFS, peak at or under -1 dB, and the biggest hits are not in its list `effects_held_down_by_voice` (move them into a pause); look at each frame `flashes.py` names
- [ ] the last two seconds still move

`qa.py` marks `edge_clipping` and `unsafe_frames` for every frame, because the scene fills the picture; the safe area is measured by `check`.

## Limits

- Slow camera moves let edges step pixel by pixel. That is honest pixel art; still, prefer a clear move or a still camera to a creep.
- Under about 45 parts per thing and 600 things per frame. A picture of glass, hair, cloth or faces that speak is out of reach.
- Thin things (under one game pixel, 4 px) flicker: make ropes and masts thicker than life.
- Envelopes and hands are the players that exist. People are not among them.
- Tiles seen very flat lose their lines on purpose, else they shimmer.
- Sound is measured, never heard.

The old drawn kits (`studio/src/v4/kits/quest.tsx`, `pixel-quest-pro.tsx`, starter `starter-pixel-quest`) still run for a storyboard. Do not deliver them.
