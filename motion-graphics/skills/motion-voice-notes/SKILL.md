---
name: motion-voice-notes
description: Film a voice note as light you can touch (1080x1920, 30 fps) with no footage. The waveform is a row of glowing glass tubes standing in a real lived-in place next to a phone; on a key word the same tubes slide into its letters, light the wood, glasses and steam, get eaten, fall over or go out. Blender path traces a few plates per camera place, a fast developer step puts voice, lamps, steam, cars, lens and grain on top, sound comes from the events. Use for "a friend explains in voice notes", confessions, advice, late night thoughts, an unanswered message, any reel where one speaker should be seen as sound, in English or Hinglish. For typed messages between people use motion-chat-story.
---

# motion-voice-notes

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music: the place, the tubes and the voice are the sound.

You are filming a voice in a room. The voice is the only actor: it has a body (glass tubes), a mood (colour, strength) and it changes the place. Decide for every sentence what it does to the light before you decide where the camera stands.

## What went wrong in the first version, so do not repeat it

The first film was a flat chat screen: bubbles scrolled up, the waveform was four centimetres of small grey bars, every spoken word stood under it as a caption, one front view for forty seconds, a typed list and a logo card as the ending, bad news and good news in the same beige. The place did not exist. `vnote.sh check` now reports most of that; the rest is on you.

## The story in pictures

- **One key word per sentence, three to nine letters**, spelled by the voice itself on the moment it is spoken. No captions.
- **The tubes carry problem and fix.** The word that hurt comes back healed: REPLY? in dim amber at the start, REPLY in dancing green at the end.
- **Something happens to a word**, it does not just appear: it snaps together out of a loose wave, turns red, is eaten bite by bite, falls in a heap of glowing sticks, grows out of the table while tea steams, is pressed under a line.
- **The place answers** within a third of a second: bulbs die, a flame catches, the shelf light comes on, a car sweeps the table.
- **Change the place in the place**: across the table, flat from above, macro at the stove, from the street, from inside. Two neighbouring shots never share a background and a distance.
- **One designed silence** in the dark after the worst sentence, about 0.7 s, embers only. The turn is the first new light.
- **The offer** is written by the tubes in two or three rows that arrive with the voice: FREE large, the address, the pay line on two rows.

A shape for 28 s: word that asks (2) → flight, verdict snaps together (3) → flat from above, the cause (2.5) → what it costs, eaten in the dark (4.5) → first new light, one word (1) → three short right steps in three different places (7) → the name, large and far away (2) → the first word again, healed (2) → offer (4).

Other stories: a night bedroom with rain on the pane and a lamp, morning comes; a car at a red light where the wave runs along the dashboard; a workshop, the tubes lie between tools; a kitchen where a mother's advice fills the shelf; two voices as two colours that interrupt each other; a voice note nobody plays, tubes that stay dark until the thumb lands.

## How it works

Per camera place Blender makes the empty set with **every lamp group as its own layer**, plus up to ten "cells": glowing rods the camera does not see, standing where the tubes will be. `vnote_film.py` weights the layers for the moment, carries the plates to the moving camera by their depth, ray casts the tubes and their mirror image in the table, paints phone, cars and steam, then lens blur, glow, tone, grain. So **words, timing, colours, lamps, focus, steam, cars, chat and sound need no new plates**. Camera places, set, props and the position or size of words do.

| File | Does |
|---|---|
| `tools/vnote.sh` | every step; run it without arguments for the list |
| `tools/vnote_core.py` | film file, times, camera, the voice as tubes |
| `tools/vnote_places.py` | the `Set` toolbox and the tea stall `tapri` |
| `tools/vnote_plates.py`, `vnote_film.py`, `vnote_opt.py` | Blender step, developer step and its fast parts |
| `tools/vnote_phone.py` | the chat on the glass |
| `tools/vnote_cut.py`, `vnote_sound.py`, `vnote_check.py`, `vnote_finish.py` | voice cut, sound, plan check, delivery |

Heavy files live in `out/vnote/` (ignored by git). A film is `reels/<id>/film.json`, optionally `place.py`, `layer.py`, `pictures/*.png`.

## Steps

```bash
tools/vnote.sh setup                       # once per machine
tools/vnote.sh new 210-english-my-note     # starter plan and voice, runs as it is
tools/vnote.sh check 210-english-my-note   # until "no problems" (the 8 s starter itself is too short to pass)
tools/vnote.sh look 210-english-my-note    # small plates, then look.jpg: three moments of every shot
tools/vnote.sh plates 210-english-my-note "" good
tools/vnote.sh stills 210-english-my-note 0,45,90
tools/vnote.sh film 210-english-my-note
tools/vnote.sh finish 210-english-my-note my-name
```

Voice first. New takes with `motion-voice`, or cut from recorded tracks: `studio/public/vo/<id>/takes.json` lists `track`, `line`, `at` (seconds in the film), optionally `from_word` and `to_word`; `vnote.sh cut <id>` finds the silence around each phrase, fades 5 ms and writes `vo.wav` and `words.json`.

`look` shows three moments of a shot: see an event in between with `vnote.sh stills <id> <frames> look`. With views named, the sheet holds only those.

Which voices are recorded: `reels/*/script.json` (`voice_name`, texts) and `studio/public/vo/*/words.json`; every line of a track is a take you can cut.

Do not start good plates before `look` convinces you: hook, verdict, turn and offer side by side at thumb size must be four different pictures. In a remote session run plates and film detached and wait in the same turn; both go on where they were stopped.

**Times**, four cores: `look` 10 to 20 s a plate; good plate 160 to 220 s, less with `"spp": 0.5` in a view whose set is mostly out of focus; developing 2 to 7 s a frame and core. 25 to 30 plates carry a film of 29 s. Every later change of words, light or timing costs only the frames it touches (`fresh`, then `film`).

## film.json

`reels/200-hinglish-voice-notes/film.json` uses nearly everything, `starter-film.json` the basics. Metres: table top z = 0, x right, y away from the usual camera, z up. Times are seconds in the film, `{"word": i}` or `{"word": i, "end": true}`, each with `"plus"`. Words count from zero in `words.json`.

### says: words of tubes

| key | meaning |
|---|---|
| `word` or `picture` | capitals; or `envelope tick cross up heart`, or a white shape in `reels/<id>/pictures/<name>.png` |
| `at`, `from`, `lead`, `until` | readable at; waveform is there from; seconds the change takes; leaves at |
| `pos`, `size`, `yaw`, `lie` | middle of the foot, width and height, turn in degrees, `lie` 90 = flat on the table. From behind (street) `yaw` 180 |
| `columns` | 7 to 10 per letter, for small rows 8 to 9. Every letter gets whole tubes and a dark gap |
| `enter` | `wave` out of the live waveform, `grow` out of the foot, `set` already there; `order` `left right centre random together`, `stagger` 0 to 0.9 |
| `leave` | `off`, `cut` (at a cut, always use it there), `wave`, `sleep` (sinks, dims), `drop` (breaks, falls, lies); `leave_secs`, `leave_order` |
| `color`, `color_from`, `turn` | name or linear `[r,g,b]`: `amber warm gold white red pink violet blue ice teal mint green`; `turn` `{"at","color","secs"}` changes it while it stands |
| `bites` | `[{"at","x","y","r"}]`: round pieces eaten, x and y 0 to 1 in the word, r in letter heights |
| `scatter`, `eye`, `gather` | tubes hang at different depths and only from `eye` (= last place of the flight) stand as a word; `scatter` 0.5 to 0.7; `gather` `[a,b]` seconds after `at` in which they slide together |
| `alive`, `gain`, `wave_height` | how strongly it moves with the voice, its light, height of the waveform before the word |
| `only` | `[views]` it belongs to; always set it for a heap that fell, or it lies in the next shot too |

`lanes`: a waveform along a `path` with `height`, `pitch`, `speed`, `floor` (least height), `color`, `color_to`, `leave`. `rods`: a line of light from `a` to `b`.

### Views and shots

`views`: `path` one or more `{"eye","at","fov","roll"}`; `keys` plates along it; `ap` aperture in mm (5 to 9 at the table, 13 behind a text block, 18 for a wide view); `hide`, `phones`, `props`, `grade` for this view.

- A view with a small move of up to 10 cm: two places and `keys` 1. A push of 20 to 40 cm: 2 or 3. A flight: one key per 20 cm. Too few keys show as smears behind near objects.
- `shots`: `view`, `from`, `focus` (a say, a point, or a list `[{"at","to","secs"}]` to pull focus), `ride` (part of the path), `secs` (when inside the shot the move happens), `ease`, `hand`, `move`.
- Always a small move: a still camera makes the plates look like photographs.
- Hide the phone where it stands before a word. Lift the word 10 cm over the table when the phone should be seen under it.
- The flight is the one move with speed: start low between the tubes at one end, close to the glass, end on the axis of the word, arrive on the word and stay.

### Light

Groups of `tapri`: `bulbs bulbs2 tube stove street sky phone`, cars come from `cars`. Your own set: every name you give to `T.emit` or `T.lamp`. `light`: `{"at","set": {group: 0..2 or [r,g,b]},"secs","how"}`, `how` `fade snap fail`. Every group starts at 1.

- Tubes must stay the brightest thing that matters: with a text block turn the street down to 0.2.
- Bad: red tubes, bulbs at 0.1, sky at half. Good: all lamps back, warm. Never green and red in one picture.
- `hits` `{"at","kick"}`: camera jolt and a low blow, for the verdict and little else.

### The rest

- `phone`: `voice` (with `span`), `text`, `note` (banner), `on`, `off`; `phone` names which; `chat` `{"name","accent","avatar"}`, no digits there either.
- `steam` `{"pos","height","width","at","until","amount"}`, `cars` `{"at","secs","track","y","kind","light"}`.
- `sound` `{"place": "street|rain|quiet", "gain": {"place","tubes","events"}}`. `grade` `exposure contrast sat bloom grain vignette tint`.

## Own place

`"place": "own"` and `reels/<id>/place.py` with `build(T, spec)`. Real metres, everything stands on something, no plain large surfaces. A whole small set (a workshop bench at night, made in minutes) is `example-place.py` beside this file, its film `example-place-film.json`.

```python
def build(T, spec):
    hide = spec.get("hide", [])                                     # your set reads hide and phones itself
    wood = T.surface("wood_table_worn", 0.95, 0.35)
    T.box((0, 0, -0.020), (1.6, 0.8, 0.036), wood)
    top = T.mirrors(T.surface("wood_table_worn", 0.95, 0.35))       # only the top mirrors: a quad at z = 0, never the whole box
    T.quad([(-0.8, -0.4, 0), (0.8, -0.4, 0), (0.8, 0.4, 0), (-0.8, 0.4, 0)], top)
    T.table = [(-0.8, 0.8, -0.4, 0.4)]
    T.box((0, 1.1, 0.4), (3, 0.05, 2.4), T.surface("worn_plaster_wall", 1.7, 0.6))
    T.lamp("lamp", (0.6, 0.3, 0.5), (0, 0, 0), 6, (1, 0.6, 0.3), (0.12, 0.12))
    if "main" not in hide:
        T.phone("main", (-0.2, -0.26, 0.0015), 0, 66)               # leaning; tilt 0 lies flat. Put something behind it
    for p in spec.get("phones", []):
        T.phone(p["name"], p["at"], p.get("yaw", 0), p.get("tilt", 0))
    T.sky = {"hdri": "qwantani_dusk_2_puresky", "strength": 0.1, "tint": (0.5, 0.66, 1.3), "rot": 0}
```

| toolbox `T` | |
|---|---|
| shapes | `box(centre, size, mat, rot)` `tube(a, b, r, mat, r2=)` `ball(c, r, mat, squash=)` `lathe(at, [(radius, height)...], mat)` `curve(points, r, mat)` `quad(points, mat)` `floor(x0, x1, y0, y1, mat, z)` `prism(outline, a, b, mat)` `cloth(at, size, mat)` `wave(x0, x1, y0, y1, z0, z1, mat)` corrugated sheet |
| things | `model(name, at, rot, size, tint=)` from Poly Haven, `phone(name, at, yaw, tilt)` |
| lamps | `lamp(group, at, to, power, color, size)` an unseen lamp, `emit(name, color, power, group)` a glowing material, `picture(name, path, power, group)` a glowing image |
| materials | `mat(name, color, rough, metal)` `scan(tex, size, tint, rough, bump)` `surface(tex, size, wear, wet, tint)` `glass(name, tint)` `mirrors(mat)` |

`ls out/vnote/cache/models out/vnote/cache/tex` shows what is on disk; more with `/opt/vnote-env/bin/python tools/vnote_setup.py model:name tex:name hdri:name`. `props` in film.json: `{"kind": "chai" | "jar" | any model name, "at", "size", "yaw"}`.

`fov` is across the narrow picture: at 1 m distance and 38 degrees you see 0.7 m across and more than 1.2 m of height, so build the wall, what hangs over the table and what is under its edge. A flight looks along the table: it needs side walls or a street there.

Keep free: |x| < 0.42, y -0.12 to 0.12 for words. Put something near, something behind and lights far away; one thing that steams or flickers.

`reels/<id>/layer.py` with `draw(im, t, cam, buf)` draws the film's own effect in linear light before the lens (rain on a pane, dust, fire).

## Traps already paid for

- A lit line behind small letters (shop lights) reads as a strike-through: turn that lamp group to 0 behind a text block.
- A glass closer than 20 cm to the lens shows double in a flight: `hide` it in that view.
- A bar of light on the phone is the reflection of a lamp: set that group to 0 for the shot. Headlights behind a word: move the car half a second, or `"light": 0.3`.
- Lamps that come back right after a cut make three strong changes in a second (dark, cut, light). Let them return inside the shot before the cut.
- A crowd of thin bars is not a letter: wide words take `"font": "archivo"` and 10 or more columns a letter, A and N most of all.
- Finish framing and hiding in `look`. In the first film five views were rendered twice for a sticker, a jar and a prop, about an hour.
- Never wait for a render with `pgrep -f` on a text that your own waiting command contains; it finds itself. Chain steps in one script, the lock does the rest.

## Checks

- [ ] `check` prints no problem, and every "look at" line was looked at
- [ ] with the sound off a stranger can say what went wrong and what to do
- [ ] every key word can be read at thumb size; no phone, glass or lamp stands in it
- [ ] all frames of the flight and of falling tubes at full size: no smears, no double edges, no jump at a plate change
- [ ] `finish`: about -14 LUFS, peaks at or under -1 dB, voice 12 dB or more above the bed; look at each frame `flashes.py` names
- [ ] the last two seconds still live

`qa.py` lists `edge_clipping` and `unsafe_frames` for the whole picture, because the scene fills it; the safe area of words is measured by `check`.

## Limits

- The tubes light the set through ten cells per view; a single tube has no shadow of its own.
- Mirror image only in a table at z = 0. Tubes seen through a glass are the cells, not the letters.
- No people, no hands. Cars are soft shapes and convince only out of focus.
- Plates know one position of every prop: props do not move.
- Fallen tubes settle by formula and may cross each other a little.
- Sound is measured, never heard: say so.
