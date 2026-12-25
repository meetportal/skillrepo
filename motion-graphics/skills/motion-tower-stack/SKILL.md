---
name: motion-tower-stack
description: Film real-looking wooden toy blocks (1080x1920, 30 fps) with no footage. Towers stand still, are hit, and collapse in a true rigid body simulation; the rubble comes to rest as a word (SPAM) because the letters are painted on after the fall; the same blocks are then set down to spell the fix (INBOX, REPLY). A real lens with dolly, orbit, crane and focus pulls, places with low sun, courtyard tiles or a lamp at night, and one wooden knock per real contact. Use for "too much at once breaks it" stories, load, pacing, sending volume, weak foundations and any reel that should look like blocks filmed by a good videographer, in English or Hinglish.
---

# motion-tower-stack

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music: the blocks make the sound.

You are filming a heavy, small, real event. Something is built with care, one thing too many is put on it, it falls, and what lies there says what happened. Decide first which moment is worth slow motion, what the rubble says, and what the same blocks become.

## What went wrong in the first film, so do not repeat it

- Blocks fell through one another: only the floor was solid. Now every block hits every other.
- Everything was seen square from the front at one distance. Now there is a lens, and `check` counts your framings.
- A card repeated the voice line by line, and SPAM was a stamp over the picture. Now the blocks say it.
- The rubble was wiped away and new blocks popped in. Now the fix is made from the blocks that fell.
- Dashed outlines, plates, bunting and an end card turned a story into a slide. Leave them out.

## The story in pictures

A shape that works for 25 s:

| Beat | Picture | Seconds |
|---|---|---|
| Hook | low camera, a tower that is already too tall; the next block hangs over it | 2 to 3 |
| Pressure | close: blocks land, the tower shivers but holds | 3 |
| Hit | very close on the block that is too much; silence just before | 1 |
| Fall | wide, slow, one unbroken shot from the first tilt to the floor | 2 to 3 |
| Verdict | from above, still: the rubble reads SPAM | 2 to 3 |
| Turn | a hand's height over the floor: one block out of the rubble is set down | 2 |
| Fix | small towers or a word grow from the same blocks, light warmer or higher | 5 |
| Offer | the largest words of the film on blocks, the camera still moving | 4 |

- One idea per picture. The word at rest is held for at least a second and a half; nothing else in that picture has letters.
- Say with blocks what the voice says with words: heavy, narrow, leaning, wide base, one at a time.
- Cause before effect: the thing that breaks the tower is seen, named and heard. Never let a tower fall by itself.
- A small tower that stays standing beside the one that falls says more than a sentence.

## How it works

1. **Solve.** Rapier (deterministic build), one unit = one cube of 4.5 cm with gravity to match, 1440 steps a second, 480 poses a second kept in `out/tower/<id>/takes/`. Every frame is a lookup, on any machine the same.
2. **Choose.** Dozens of slightly different stackings are solved; the one that falls well and lies readably wins.
3. **Paint.** Only then letters go onto the faces that ended up towards the camera, turned upright, on sides the camera has not shown before.
4. **Film.** Cycles, eight samples and a denoiser, true motion blur and depth of field. `grade` steadies the frames along their motion, then film curve, bloom, vignette, grain.
5. **Sound** from the list of contacts.

| File | Does |
|---|---|
| `tools/tower.sh` | every step |
| `tools/tower_sim.mjs`, `tower_core.py` | solver; plan, clock, camera, seeds, letters |
| `tools/tower_blocks.py` | shapes, wood, paint, prints |
| `tools/tower_places.py`, `tower_setup.py` | sets and light; scans, models, fonts |
| `tools/tower_film.py`, `tower_grade.py` | Blender step; picture finish |
| `tools/tower_sound.py`, `tower_check.py`, `tower_finish.py` | sound, judge of the plan, delivery |

Heavy files live in `out/tower/` (ignored by git). The film is `reels/<id>/film.json`, optionally `place.py`, `shapes.py`, `prints/*.png`.

## Steps

```bash
tools/tower.sh setup                        # once per machine
tools/tower.sh new 200-english-blocks nursery-morning   # or veranda-tiles, table-night
tools/tower.sh sim 200-english-blocks       # solve, choose seeds, paint; prints the moments. `sim <id> fix` solves one take again
tools/tower.sh check 200-english-blocks     # until "no problems"
tools/tower.sh look 200-english-blocks 0,2.3,5   # small stills at film seconds, 5 to 10 s each
tools/tower.sh draft 200-english-blocks     # small moving film with sound: judge timing here, not in stills
tools/tower.sh stills 200-english-blocks 0,5     # final quality
tools/tower.sh film 200-english-blocks      # all frames; stopped, it goes on where it was
tools/tower.sh finish 200-english-blocks my-name # grade, sound, two copies, reports
```

Voice first (`motion-voice`): `studio/public/vo/<id>/vo.wav` and `words.json`. In a remote session run `draft` and `film` detached (`setsid nohup ... &`) and wait in the same turn. Order: `sim` and `check`, `look` at every shot, `draft`, final stills of hook, hit, verdict and offer, `film`.

`film` does not notice a changed plan: frames that exist are kept. After a change delete the frames it touches in `out/tower/<id>/frames/`, or the whole folder after a new `sim`.

## film.json

Top level: `duration` (seconds or a time), `vo_at` (when the voice starts, 0.3), `place`, `paint`, `takes`, `clock`, `words`, `views`, `shots` (`what` is a note for you), `light`, `grade`, `sound`, `samples`, `shutter` (0.4 of a frame; less is crisper).

Copy `starter-film.json` in this folder; it uses nearly everything once. Lengths in **u** (one cube): x right, y away from the camera, z up, floor 0. Film times are seconds or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`. Words and lines count from zero.

### takes: what falls

```json
"takes": {"fall": {"secs": 3.5, "seeds": 60,
  "stacks": [{"name": "tower", "at": [0,0], "turn": 8, "mess": 0.6, "layers": ["cube . cube", "cube cube", "plank", "cube cube*3"]}],
  "blocks": [{"id": "BIG", "shape": "cube", "size": 2.1, "over": "tower", "colour": "red"}],
  "events": [{"t": 0.3, "do": "drop", "block": "BIG", "height": 8}]}}
```

- **Shapes** `cube` 1x1x1, `half` 1x1x0.5, `brick` 2x1x1, `plank` 3x1x0.5, `long` 4x1x0.5, `pillar`, `disc`, `roof`, `arch` 3x1x1.5, `ball`. `size` a factor or `[x,y,z]`. `mesh` with `"mesh": "name"`: `shapes.py` has `def name(): return verts, faces, parts` in u (`parts` = point lists, one convex piece each), optional `def material(name, block)`.
- **Stack** `layers` from the bottom: shapes side by side, `.` a gap of half a u, `/` next row in depth, `*3` that layer three times, `cube:blue` a colour. `mess` 0 to 1. `on` a single block as foundation, or `z`. `size` scales all. Blocks are called `<stack>.<layer>.<index>` from zero; `cube cube*3` makes three layers.
- **Single block** `at` `[x,y]` on what is below, or `[x,y,z]`; or `over` a stack with `off` `[x,y]`; `turn`, `colour`, `style`, `density` (3 for something heavy), `mess` (each seed puts it down a little differently), `bounce`, `friction`.
- **Events** in take seconds:

| `do` | what |
|---|---|
| `drop` | falls from `height` u above its place |
| `knock` | gets the speed `push` `[x,y,z]` in u/s; use it on a `ball` (60 to 90) or a `pillar`, not on a tower block without a cause |
| `pull` | drawn out `by` `[x,y,z]` in `secs` |
| `set` | carried by an unseen hand from where it lies (or `from`) `to` `[x,y]` in `secs`, let go just above. `turn`, `face`, `stand`, `on: true` when it shall stand on others |
| `lower` | comes straight down into its place in the stack from `from` u above, in `secs`; let go `height` (0.06) above it |
| `bump` | the floor jumps for an instant, `push` `[0.3,0,3]` |

Blocks that wait for `drop`, `lower` or `set` with `from` are not there before their time.
- **To make it really fall.** The solver is honest: a sound tower takes a block on its middle and stays up. Give it a weak foot (one or two cubes under a plank), let the heavy block land off its centre (`off` 0.5 to 0.8 u, `density` 1.5 to 3) and read `down` in the output of `sim` (1 = every block fell). Two cubes deep and ten high makes a dense heap; a single column throws its blocks far apart.
- `bounce` 0.15, `friction` 0.55, `floor_bounce`, `floor_friction` in a take keep the rubble together; the defaults (0.28, 0.42, 0.3, 0.5) are livelier.
- `"from": "fall"`: the take begins with the rubble in which that take ended, same blocks, same paint.
- `free.0`, `free.1` ... in such a take stand for cubes without a letter and with nothing on top, the nearest to their target. Use them in `set` and in `blocks` of a word, then the fix works with every fall.
- **Which way it falls decides the word.** The side it falls away from ends up on top. Let the tower fall to the side, and film the standing tower from the other side, so the letters lie on faces nobody has seen. It then lies along the picture, not into it, and a word finds its row. The hit side goes down: `off` `[-0.7, 0.1]` throws this kind of tower across the picture.
- `seeds`: about 1 s of one core each. 24 to try, 60 to 160 for a word. `"seed": 27` fixes the choice; write it in when you like a fall. `wish`: `{"falls": ["tall"], "stands": ["small"], "within": 9, "down": 0.8, "up": {"BIG": "front"}}`: which stacks fall and stand, how far (u) blocks may roll, which share must fall, which face ends up. In the list `sim` prints, lower is better; `far` counts blocks beyond `within`, `word` is how well each word reads.

### clock: which moment is seen when

```json
"clock": [{"at": 0, "take": "fall", "show": 0.2},
          {"at": {"word": 9}, "show": "BIG.hit", "speed": 0.22},
          {"at": {"word": 12}, "show": "first-floor", "speed": 0.3},
          {"at": {"word": 15}, "show": "rest"},
          {"at": {"line": 3}, "take": "fix", "show": 0, "speed": 0.8}]
```

`show`: take seconds, or `X.hit`, `X.floor`, `first-floor`, `break`, `rest`, `end`, or `{"moment": "X.hit", "plus": -0.1}`. Between entries the speed changes softly. `speed` fixes it at that entry. `take` starts a new run: do that on a cut. A smaller `show` later runs time backwards, which builds a structure out of its own rubble.

Write the clock after `sim`: the moments depend on the tower (hit to first floor 0.25 to 1.1 s of take). To reach the rest pose without rushing, end the falling run on the cut and start a new one: `{"at": 4.2, "take": "fall", "show": "rest"}`. A few blocks still settling (`{"moment": "rest", "plus": -0.4}`) look more alive.

Real blocks fall fast. Show falls at 0.2 to 0.4 of life, hands at 0.7 to 1. Put the hit exactly on its word and the first quarter second after it slowest: that is where weight is seen. **Slow down before the hit, not at it.** Give the clock an entry about 0.4 s of film before the impact with the same `speed` as at the impact (`{"at": 1.75, "show": {"moment": "BIG.hit", "plus": -0.108}, "speed": 0.24}`); if the speed drops on the hit itself, the heavy block seems to stop like foam. Do not cut inside the first half second after the hit unless the next shot shows the same moment larger.

### words and prints

- `{"text": "SPAM", "take": "fall", "when": "rest", "view": "rubble", "ink": "red"}`: painted after the fall, needs a view with `"at": "word:SPAM"`. Three to five letters, 14 cubes or more, 24 is comfortable. `sim` prints the cost; under 1.5 reads well. The engine may turn that view by up to 24 degrees and tilt it by 12 (`az_free`, `el_free`); start with `el` 45 to 50. If the letters show in an earlier shot `check` says so: cut away sooner.
- With `"blocks": [...]` in reading order: the face each of them turns to the view gets the letter. Spaces in the text are skipped.
- `{"text": "BLAST", "take": "fall", "block": "BIG", "face": "all"}`: a word on one block; `front back left right top bottom`, `quarter` turns it. `"field": true` puts a cream panel under it.
- `{"print": "envelope", "share": 0.2}` scattered on cubes (or on one `block` and `face`, `size` 0.7 of its smaller side), kept off every face that is in view while a word reads. Prints: `envelope invoice domain plane warning clock sun moon star heart tick cross bell shield key arrow`, own black shapes in `prints/<name>.png` at 1000 px.
- Inks `red blue green yellow orange cream black white` or `[r,g,b]`.
- `paint`: `style` `natural` (bare wood, coloured line and print), `painted` (matte, worn to the wood), `lacquer` (glossy courtyard toys); `wear` 0 to 1; `font` `alfa ultra holtwood rozha bevan`; `colours` list. On painted blocks letters stand on a cream panel, so they read on any colour.

One cube per letter in the safe width gives about 135 px letters for four, 110 px for five. A word on one block (`brick`, `plank`, `[6,1,1.4]`) can be larger.

### Camera

View: `at` a point, a block, `stack:tower`, `word:SPAM`; `across` u that fill the width there, or `wide` pixels the word fills; `az` to the right plus, `el` above plus; `lens` mm for a picture 24 mm wide; `f`; `px` where the target sits; `focus`; `roll`; `path` list of places flown through (every key may stand inside an entry), `ease` `soft inout linear in out whip`; `follow` a block with `lag`, `keep` `[1,0,1]` (axes), `off`.
Shot: `from`, `view`, `push` (0.05), `orbit`, `rise` (degrees over the shot), `hand` (0.25), `shake` (0.4, only from real hits, slowed with the clock), `focus` `[{"at","on","secs"}]`.

| Shot | Numbers to start from |
|---|---|
| hook, toy height | across 15 to 12, az -26 to -16, el 4 to 2.5, lens 32, f 3.2 |
| the hit | across 7, el -10 (looking up at the top), lens 40, f 4 |
| the fall | across 16, el 5 to 10, lens 30, f 4, hand 0.5, shake 0.5 |
| the word in the rubble | wide 920, el 52, lens 50, f 8, push 0.05 |
| hands, a row of letters | across 8.5 to 7, el 14 to 9, lens 45, f 5.6 |
| macro on an edge | across 3, el 8, lens 70, f 5.6 |

- No view over a quarter of the film (films over 8 s). Neighbours differ by 1.6 times in size or by 25 degrees.
- Low cameras make blocks big. Above `el` 20 they are toys on a floor again; keep that for words.
- The eye may not go into the floor: height = `at` z + distance times sin(el). `check` tells.

### Light

`light`: `[{"at": 0, "set": {"sun": {"az": 60, "el": 14}}}, {"at": 9, "set": {"sun": {"az": 95, "el": 40}, "sky": 0.6}, "secs": 4}]`. Without `secs` it is a step: put it on a cut. A number is strength against the balance of the set. `az` 0 is the camera side, plus is right, 180 behind the blocks.

- Low sun (12 to 20) for standing towers. For a word seen from above raise it to 30 or more or letters that lie on top go dark.
- One key from the side, the other colour in the shadow. Let a shadow edge cross the floor, not the key word.
- `grade` `{"exposure","contrast","saturation","white","grain","vignette","bloom"}`, or a list with `at`, `set`, `secs`.

## Places

| Base | What | Groups |
|---|---|---|
| `nursery-morning` | old oak boards, barred window sun, blue-green wall, shelf, basket | `sun sky` |
| `veranda-tiles` | patterned cement tiles, lime wall, red step, steel tumbler, brass, plants | `sun sky` |
| `table-night` | walnut table, one lamp, window lights far away | `lamp sky town dawn` |

Own set in `reels/<id>/place.py`, metres, `U = 0.045`:

```python
import tower_places as tp
def build(spec):
    P = tp.base("nursery-morning", spec)                 # or tp.Place()
    P.floor("oak", wear=0.4)                             # "oak", "tiles", a Poly Haven name, a material
    P.model("wicker_basket_01", at=(0.4, 0.6, 0), turn=20, solid=True)   # fetched when missing
    P.box("shelf", (0, 1.2, 0.3), (0.8, 0.2, 0.02), P.wood())
    P.lamp("bulb", at=(0.4, -0.2, 0.6), to=(0, 0, 0), size=0.05, watts=8, colour=(1, .7, .4))
    return P
def update(P, frame, seconds, pose): ...                 # optional, before every frame; pose("BIG") = 4x4 in metres or None
```

Look at it alone: `/opt/towerenv/bin/python tools/tower_places.py nursery-morning out.png az=.. el=..`. Plain `bpy` is allowed; film frame n is scene frame n. Keep x -0.55 to 0.55 and y -1 to 0.6 free for blocks. Everything stands on something. No signs, no clocks with numerals, no real names on scans.

## Sound

One synthesised wooden knock per contact: size sets the pitch, force the level, the floor its body; slow motion lowers and lengthens it; backwards it swells and stops. `sound`: `hush` `[{"at","secs"}]` empties the room (0.4 s before the hit), `room` level, `clear_db` how far effects stay under the voice (8), `gain`, `hits` `[{"at","kind":"low"}]`. Put the hit in a gap of the voice of a quarter second; under a word it is held down. You cannot hear: read the report, and say that sound was only measured.

## Checks

- [ ] `check` prints no problem, or you can say why you keep one
- [ ] `sim` reported no block in the way of a `set`, and no word cost over 1.5
- [ ] hook, hit, verdict and offer side by side at thumb size: four different pictures
- [ ] the standing tower does not give the word away
- [ ] draft with the sound off: a stranger can say what was too much and what helped
- [ ] in every frame around the hit: no block inside another, no block that stops in the air
- [ ] 20 final frames in a row at full size: shadows and wood stand still, no patches crawl
- [ ] `finish` reports about -14 LUFS and peaks at or under -1 dB; look at each frame `flashes.py` names
- [ ] the last two seconds still move

## Limits and traps

- Walls are plain on purpose: do not let them fill more than a third of a picture; go nearer, lower, or let the window light fall on them.
- **Time:** see `ENGINE-READY.md` for measured numbers. Six samples are enough; more cost time and are hardly seen (`"samples": 8`).
- Changing blocks, events, seeds count or the solver changes the fall. Fix `seed` once the film is approved.
- At 218 u/s2 the solver's default contacts are too soft: blocks sank a quarter of a cube into each other. `contact_natural_frequency` 150 in `tower_sim.mjs` cures it; `check` measures it (over 0.05 u).
- A word is most believable when some of its letters lie a little off the line and at different heights, and when the camera arrives while the last blocks still roll. Cut to it before `rest`, not after.
- Luck needs cubes: with fewer than 14 on the floor a word of four is rare. Raise cubes first, then `seeds`.
- Blender's persistent data is off on purpose: with motion blur it let single blocks flash black in every fourth frame, and it kept old shading on blocks that had turned. It saves no time here. `film` names every frame with a dead black patch.
- No hand, no string, no soft things, no liquid. Blocks do not break.
- Letters are only painted on cubes automatically. Long words go on one long block.
- `set` passes through other blocks on its way; send it over them (it lifts by itself) and look.
- Sound is measured, never heard.

## Quick storyboard

The old drawn version can still sketch a script in a minute: `python3 tools/new_reel.py --from tower-stack`. Flat, front view, blocks fall through each other. **Never deliver it.**
