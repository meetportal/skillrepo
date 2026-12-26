---
name: motion-tier-list
description: Film a ranking as a real machine (1080x1920, 30 fps) with no footage. A tall steel cabinet has six bays, S to F, each with a big lit letter and a trapdoor. Things to be judged fall through the doors until a tier holds them; F is a pit with a ram that crushes; what deserves S rides a lift up the same shaft and the doors bolt shut under it; the offer comes down as roller shutters. Blender renders one plate per view and only the rectangle that moves; a developer step mixes lamps, small camera moves, haze and grade. Use for ranking setups, tools, habits, mistakes or hot takes, "worst to best", verdicts with consequences, and before and after stories, in English or Hinglish.
---

# motion-tier-list

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music: the machine makes the sound.

You are filming a judge made of steel. The viewer knows that S is best and F is worst, so the machine only has to do it: hold, drop, crush or lift. Decide first what falls, how far, and what the pit does with it. Words come after that.

## What went wrong in the first versions, so do not repeat it

- Every option was the same card with another drawing. Now each option is an object with its own weight.
- A cartoon hand put cards into rows. Now a verdict is a fall that a door stops.
- One flat front view for the whole film. Now every beat has its own camera: under the doors, over the shaft, in the pit, on the gauge.
- Caption pills repeated the voice. Now the object carries the word.
- Bad and good differed only by row. Now bad is red, loud and falls; good is warm, quiet and rises.
- The ending was a text list on black. Now it closes the machine, bay by bay.

## The story in pictures

| Beat | Picture | Seconds |
|---|---|---|
| Hook | the first thing already trembles on the top door, sign above asks the question; then the whole tower, its letters coming on | 2 |
| First verdict | close on the thing, door gives way, seen from below; lands on its tier, the letter flares | 3 |
| Second verdict | the same event seen from above, shorter fall | 2.5 |
| The culprit | the biggest thing; the gauge slams into red, the bolt bends | 2 |
| Fall and crush | traced camera falls with it, takes the others along, ram, what was inside flies out | 3 |
| The loss | one detail on the floor, still, readable | 0.7 |
| Fix | the good things come up the same shaft; what they need, one close picture each | 6 |
| S | they stand, doors bolt, light | 2.5 |
| Offer | sign turns to the name, shutters fall bay by bay | 5 to 7 |

- Order the options so that the last one can knock the earlier ones down with it: far fall, short fall, all the way.
- The same gauge, door or box must appear in the bad and the good half.
- After every verdict the light answers within a third of a second.
- Never let two things fall in the same way: change `spin`, distance, camera.

**Other stories it can tell:** two things in one shaft and only one is held; a thing in S whose door opens later (a hidden flaw); the ram that stops a hand's breadth above something good; a full machine where everything sits one tier too high and one jolt moves all down; ranking subject lines, tools, habits, excuses, channels, hiring mistakes.

## How it works

| Step | File |
|---|---|
| every step | `tools/tier.sh` |
| plan: times, falls, doors, lamps, camera, as tables | `tools/tier_core.py` |
| shapes, materials, prints, things to be judged, crumpling | `tools/tier_parts.py` |
| machine, hall, lamps | `tools/tier_machine.py`, `tier_machine_cam.py` |
| Blender step: plates, crops, traced frames | `tools/tier_render.py` |
| developer step: lamps, camera breath, haze, beam, grade | `tools/tier_develop.py` |
| judge of the plan, sound, delivery, voice cut, downloads | `tools/tier_check.py`, `tier_sound.py`, `tier_finish.py`, `tier_voice.py`, `tier_setup.py` |

- **Still shot** (camera on a tripod): one plate, cleaned lamp by lamp, with depth. While something moves, only the rectangle around it is traced, with its true shadow and motion blur, and only what differs from the plate is taken over. `push`, `side`, `hand` and `shake` are made afterwards from the depth, with real parallax.
- **Traced shot** (`"trace": true`): every frame whole. For true flights.
- Files in `out/tier/<id>/raw1080` are named after their content. Change the plan and only what changed is rendered; stop at any time and run the same command again.

## Steps

```bash
tools/tier.sh setup                           # once per machine, 2 minutes
tools/tier.sh new 300-english-my-ranking      # copies starter-film.json: 12 s, runs without a voice
tools/tier.sh voice 300-english-my-ranking    # optional: cuts a voice from recorded tracks, reels/<id>/voice.json
tools/tier.sh moments 300-english-my-ranking  # every shot and every event with its time
tools/tier.sh check 300-english-my-ranking    # until "no problems"
tools/tier.sh look 300-english-my-ranking 0,2.5,5   # one sheet of small stills at film seconds, 5 to 8 s each
tools/tier.sh draft 300-english-my-ranking    # whole film small, with sound: judge timing here
tools/tier.sh stills 300-english-my-ranking 0,5     # full quality
tools/tier.sh film 300-english-my-ranking     # everything missing, then out/tier/<id>/raw.mp4
tools/tier.sh finish 300-english-my-ranking my-name # sound, two copies, loudness, qa, flashes
```

Voice first: `studio/public/vo/<id>/vo.wav` and `words.json` (`motion-voice`). In a remote session run `draft` and `film` detached (`setsid nohup ... &`) and wait in the same turn. Order: plan, `check`, `look` at every shot, `draft`, full stills of hook, fall, crush, S and offer, `film`. `check` judges films from 20 s on by all rules: 24 to 29 s, 8 shots, 6 framings that differ, no view over 25 percent, traced frames at most 150, words of the offer inside x 70 to 1010 and y 270 to 1300, no digits, offer complete for 1.2 s; shorter ones are taken as test scenes. It needs one `look` before it can measure words, and it does not know the words on your own kinds: look at them. Times: see `ENGINE-READY.md`.

## film.json

`starter-film.json` in this folder is the smallest complete film; `reels/210-english-tier-list/film.json` uses everything. Times are seconds of the film, or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`. Words and lines count from zero.

Metres: x right, y away from the camera, z up. Floor of F is z 0, each tier 0.6 higher (D 0.6, C 1.2, B 1.8, A 2.4, S 3.0), the floor of the hall -0.32. The front of the machine is y 0; letters stand at x -0.5, things on the doors at x 0.26, y 0.29. A thing may be 0.6 wide and 0.45 high.

### machine, place

`machine`: `paint`, `trim`, `letters` `{"S": [r,g,b]}`, `sign` two faces (`|` = new line), `tag` words on the edge of the lift, `heat` the bay with glowing bars (or `""`), `dial` `{"text", "at": [x, z], "r"}`. Colours: `blue mint yellow coral cream red green petrol ink white grey beige brass gold orange violet teal steel black` or linear `[r,g,b]`.

`place`: `{"base": "brick-hall"}`. If `reels/<id>/place.py` exists it is used instead, whatever `base` says:

```python
import tier_machine as tm, tier_parts as tp
def build(T):
    fl = tp.mat("floor", (0.2, 0.2, 0.2), 0.4, tex="concrete_floor_02", size=3)      # a Poly Haven name, fetched when missing
    tp.box("floor", (14, 14, 0.1), fl, (0, -1, -0.37), 0)
    T.model("wooden_crate_02", (1.8, 1.5, -0.32), turn=20, size=1.2)
    T.lamp("key", at=(2.6, -2.9, 4.6), to=(0.1, 0.2, 1.9), size=0.9, watts=330, colour=(1, 0.8, 0.58))
    T.lamp("fill", (-3, -2.4, 2.2), (0, 0.2, 1.8), (1.6, 2.6), 75, (0.42, 0.62, 1))
```

Give it `key`, `fill` and `sky` lamps, a floor, a wall two to four metres behind and a roof; the camera looks up often. Everything stands on something, no signs with real names.

### items: what is judged

| kind | keys |
|---|---|
| `envelope` | `text`, `small` (little line above), `colour`, `ink` |
| `calendar` | `text`, `colour` of the head |
| `mailbox` | `text` (`|` new line), `badge: "envelope"`, `colour`, `flag`, `flag_down`, `stuffed: true` with `letters: [...]`; can be crushed |
| `letter` | `text`, `ink`, thin envelope |
| `crate` | `text` |

All take `size`: `mailbox` `[width, depth, height]`, all others `[width, height, depth]`. Own kinds: `reels/<id>/items.py`, `def trophy(name, spec)` returns one object (an empty with children is fine) with its foot at the origin (say how tall it is with `"height"` in the item); parts from `tier_parts`:

```python
import tier_parts as tp
def clock(name, spec):                                   # size 0.36 wide and high; put "height": 0.36 into the item
    e = tp.empty(name)
    tp.cyl(name + ".case", 0.18, 0.12, tp.mat("red", "coral", 0.35, coat=0.4), at=(0, 0, 0.18), axis="y", parent=e)
    im = tp.print_image(name, ["TOO", "LATE"], (0.24, 0.16), "white", "ink")          # lines, size in metres, paper, ink
    tp.panel(name + ".face", (0.24, 0.16), im, at=(0, -0.062, 0.18), parent=e)       # looks to the camera
    tp.box(name + ".foot", (0.20, 0.10, 0.03), tp.mat("steel", "steel", 0.4, 1.0), at=(0, 0, 0.015), parent=e)
    return e
```

`at` is the middle of a part, `rotation_euler` is in radians as always in Blender, angles in `film.json` are in degrees. Small words are printed (`print_image` and `panel`), solid `letters` need 15 cm or more. Make things as big as the bay allows, 0.4 to 0.6 wide;

One or two short words per thing. A word fills the width: MONDAY on 0.46 m is 120 px high at `across` 0.9.

### play: what happens

| do | keys | what |
|---|---|---|
| `put` | `item tier at`, `dx dy turn`, or `pos rot` | stands there from then on |
| `hide` | `item` or `items`, `at` | gone, do it on a cut; also `"ram"`, `"lift"` |
| `set` | `open: "SAB"`, `shut: "C"`, `at` | doors changed unseen, on a cut |
| `open`, `shut` | `tiers`, `at`, `step` | seen and heard |
| `tremble` | `tier items at secs amount`, `grow: false` strong at once | a door that hardly holds |
| `drop` | `item to`, `land` or `start`, `g` (5 to 8), `spin [x,y,z]`, `turn`, `rock`, `close: false` doors stay open, `rest [x,y,z,rx,ry,rz]` (metres, degrees; rx -90 lies on its back) another end | opens every door on its way |
| `crush` | `item at secs share up lift` | one item; send others out of the pit with `rest` or hide them on the cut. `at` = steel meets steel; `up` = the ram goes back |
| `burst` | `at n words power seed pos` | letters fly out and stay lying |
| `flutter` | `item land secs rest` | one sheet comes down like a leaf |
| `rise` | `items {name: dx or [dx,dy,turn]}`, `from`, `to`, `land`, `start` or `secs` | the lift |
| `move` | `item pos from_rot to land secs arc ease` | anything else |
| `needle` | `at to secs` (0 empty, 0.64 red begins, 1 end) | the gauge |
| `flag`, `lid` | `items at up` / `open` | mailbox |
| `sign` | `land secs` | turns to its second face |
| `shutter` | `tier land` | needs an entry in `shutters` `{tier, text, paint, ink}`; without `text` a plain one, good to close the empty bays below the offer |
| `sound` | `kind at secs hard` | an extra sound |

`land` is the moment to put on a word. Doors that are open stay open until `shut` or `set`: a thing that lands on an open door stands in the air. Reset them on every cut to a new thing.

### light

`[{"at", "set": {"key": 0.5, "red": 1}, "secs", "how"}]`, 1 = balance of the set. Groups: `key fill sky hall`, one per letter `S A B C D F` (together `letters`), `sign0`, `sign1`, `dial`, `red` (pit), `gold` (from above, down the shaft), `heat` (or its four bars `bar1` to `bar4` one by one). `how`: `fade`, `flare` (up at once, settles; `peak`), `start` (an old tube). Without `secs` it is a step: put it on a cut.

- Bad: `red` 1.1, `key` 0.2, letters 0.15 except F. Good: `gold` 0.4 to 0.7, `key` 0.75. Gold above 0.8 washes out light paint and white paper.
- Changing a lamp that **changes during the shot** is free. A lamp that stands still belongs to the plate, and frames with movement carry their light: both are rendered again.

### views and shots

View: `at` `[x, z]` (or `[x, y, z]`), `across` metres over the width there, `az` from the right plus, `el` from above plus, `lens` (22 to 60), `f`, `focus` a point or `focus_plus` metres behind `at`. `path` with two or more of these, `ease`, `follow` `{"item", "lag"}`: needs `"trace": true` in the shot.

Shot: `from`, `view`, `push` (0.03 to 0.05), `side` (metres, up to 0.06), `hand` 0.4, `shake` 0.6 (2 in the pit), `trace`.

| Picture | Start from |
|---|---|
| a thing on the top door | at [0.22, 2.86], across 0.9, az ±18, el 2 |
| tier with its letter | at [-0.05, tier + 0.15], across 1.35, az ±24 |
| under the doors | at [0.26, 0.3, 2.62], across 1.1, el -66, lens 22 |
| into the shaft | at [0.16, 0.22, 3.0], across 1.1, az 24, el 36, lens 28 |
| fall | see `fall` in the starter, 1 to 1.3 s |
| pit | at [0, 0.2], across 1.4, az -26, el 13; the lower third stays floor until letters lie there (`burst`) |
| a loss on the floor, wreck behind | at [0.15, -0.14, -0.24], across 0.8, az -14, el 9, a `flutter` letter leaning at the plinth, rest [0.12, -0.17, -0.315, -19, 0, -5] |
| gauge | at [1.05, 2.95], across 0.6 to 0.75, lens 55 |
| offer, three bays | at [0, 1.81], across 1.8, az 0, shutters on A, B, C |

- For a tier with its letter set `focus` to the front of the thing (`[0.2, 0.25, tier + 0.2]`) and `f` 4.5, or its word is soft.
- Aim below the thing: with `at` 0.35 lower than the middle of the thing it sits at y 650, in the safe area, and the sign stays out of the picture. A half-cut sign looks like a mistake.
- Looking up (`el` below -6) the front lip hides the lower part of the thing.
- Neighbouring shots: a third larger or smaller, or 20 degrees apart.
- A traced path that ends in the exact values of the next still view cuts without a seam.

## Sound

Every event makes its own synthesised sound at its own time. `sound`: `space` `hall dry stone`, `room` dB, `gain`, `clear_db` 8, `hush` `[{"at","secs"}]`, `hits` `[{"at","kind":"low"}]`. Kinds for `do: sound`: `latch door shut bolt land_paper land_box land_metal thud creak strain ram crush paper lift settle heat gauge chime glow lamp lamp_off buzz plate flutter whoosh tick shutter`. Effects are ducked under every word: put the crush into a gap of the voice, or it loses its force. You cannot hear: read the report, and say that sound was only measured.

## Checks

- [ ] `check` prints no problem, or you can say why you keep one
- [ ] the sheet from `look`: nothing stands in the air, no ram or lift left over from an earlier beat, no word cut by the frame
- [ ] hook, crush, S and offer side by side at thumb size: four different pictures
- [ ] sound off: a stranger can say what is worst, what is best and why
- [ ] 20 frames of the fall and of the crush in a row at full size
- [ ] `finish`: about -14 LUFS, true peak at or under -1 dB, small copy under 6.6 MB; look at each frame `flashes.py` names
- [ ] the last second still moves

## Limits

- One film at a time: a second render or `look` on the same four cores slows both.
- Things do not collide with each other. Plan falls so that they miss, or use `rest`.
- Only `mailbox`, and own kinds with a fine mesh, crumple well. Boxes just get flat.
- In a still shot the camera cannot travel: `push` over 0.06 or `side` over 0.08 tears edges. Take a path.
- Light that a moving thing throws far away (beyond its rectangle) is missing.
- No people, cloth, liquid or hands.
- `qa.py` reports edges and safe area for every frame because the scene fills the picture; words are measured by `check`.
- Sound is measured, never heard.

## Quick storyboard

The old flat board (`python3 tools/new_reel.py --from tier-list`, kits `tier.tsx` and `tier-board-pro.tsx`, reels 40 and 86) still sketches a script in a minute. Never deliver it.
