---
name: motion-word-guess
description: Film a five letter guessing game as a heavy physical machine in a real place (1080x1920, 30 fps), with no footage. Letter tiles fall into brass slots, spin to their verdict, get bolted or lose their floor and tumble into a pit; signs with two sides, lamps, doors and the whole room answer every guess. Real geometry, free camera with lens blur, real tumbling, light that changes per frame, sound made from the events. Use for "guess the answer" hooks, wrong word against right word, myths with a one word answer, near misses, "one guess left" suspense and reveals, in English or Hinglish.
---

# motion-word-guess

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. No music: the machine is the sound.

The viewer plays along because something is at stake: every wrong word costs a lamp and falls where nobody wants to be, the right word wakes the room. Decide first what the machine guards, what a wrong guess destroys, and what the place does when the word is right. Words come after that.

## What went wrong in the first films, so do not repeat it

- One flat front view, a grid with grey, amber and green squares: a known game with other colours. Now: wrong is red and leaves, right is green and stays. No "right letter, wrong place" colour.
- Wrong words stayed on screen beside the right one. Now they fall out, and the camera goes with them.
- Letters 90 px high, captions lying on the question, three small name plates to read.
- A verdict that changed a colour and nothing else in the world.
- In film 214, first cut: START FREE stood above a red SPAM sign. Look at every frame as if it were the only one: which words are in it together?
- Tiles deep behind their dividers are unreadable from the side. Keep the dividers close to the tile faces.
- New tiles fell through the old word that still stood there for three frames before a cut. `check` now reports it: end the old word with `until` a quarter of a second before the new one lands, behind the cut, or let it leave.
- A camera that travels while the tiles spin shows only smears. Hold still during a turn, move between turns.

## The story in pictures

- **Frame 0 is the riddle**: the guard (a sign, a lock, a door), empty or masked slots, large. Something shivers or drops before 0.8 s.
- **Every guess is an event with four beats**: fall, a held breath, turn, consequence. Give each guess another camera and another consequence (seen from the pit, from the front of the pit, a dying lamp).
- **Suspense before the right word**: dark, one lamp, silence, then letters turn one at a time and the last one waits.
- **The world answers** within a third of a second: a wave of lamps, doors, letters.
- **Signs have two sides.** What accused in the first half turns over in the second: the title becomes the address, the reject sign becomes a tick, then the offer. The same object carries problem and fix.
- **After the answer leave the board**: two or three pictures that explain it (a letter taken out and stamped, a dial, separate boxes), each one idea, then a second word as the payoff.
- **The offer is built by the machine** in two or three beats, complete for at least 1.2 s, while something still falls, opens or lights up.

A shape that works for 28 s: riddle (2.5) → first guess falls, camera drops along (1.5) → verdict (1) → pit (1) → second guess and pit (2.5) → last lamp (1.5) → right word, tile by tile (1.5) → the room wakes, long pull back (1) → cause in two pictures (3) → fix in three pictures (5) → second word and an answer that flies to the lens (1.5) → brand sign turns (2) → offer (5).

Other stories for the same engine: a vault door with a password; a workshop wall where the missing letter is the missing part; a fortune teller's cabinet; a stadium scoreboard that asks the crowd; an antique cash register; a shrine wall, a stepwell or a school blackboard frame for Hinglish; two boards side by side, one per sender; a word that is right but in the wrong machine; a lock whose answer is the viewer's own mistake (then right is red).

## How it works

Everything is a real object in metres, z up, boards looking towards negative y. Blender only builds meshes and solves the tumbling. A small ray tracer on Embree films them: area lights, soft shadows, one glossy and one diffuse bounce, lens and motion blur, haze; then noise removal, glow, grade, grain. No plates: every camera, lamp and object may change in every frame, and a change costs only the frames it touches.

| File | Does |
|---|---|
| `tools/word.sh` | every step |
| `tools/word_core.py` | shapes, materials, lamps, camera, developing, easing |
| `tools/word_board.py` | the tiles: fall, turn, bolt, leave |
| `tools/word_physics.py` | tumbling, solved once and cached |
| `tools/word_film.py`, `word_trace.cpp` | plan to frames |
| `tools/word_check.py`, `word_sound.py`, `word_finish.py`, `word_voice.py` | plan check, sound, delivery, voice cut |

A film is `reels/<id>/film.json` (times, guesses, lamps, cameras) and `reels/<id>/place.py` (the world). Starter in `starter/`; the full example is `reels/214-english-word-guess`.

## Steps

```bash
tools/word.sh setup                        # once per machine; WORD_ENV=<venv folder> to choose where
tools/word.sh new 300-english-my-guess
tools/word.sh voice 300-english-my-guess   # only when cutting from recorded tracks, see Voice
tools/word.sh sheet 300-english-my-guess   # the whole film as small pictures, under a minute
tools/word.sh check 300-english-my-guess
tools/word.sh stills 300-english-my-guess 0,120
tools/word.sh draft 300-english-my-guess   # small, with sound
tools/word.sh film 300-english-my-guess    # goes on where it stopped; REDO=1 with frames renders them again
tools/word.sh finish 300-english-my-guess my-name
```

`sheet <id> 0-240:12,300 8` takes frames from-to:step and the number of columns; it writes over `sheet.jpg`. `sound <id>` makes the sound alone. `check` only judges length, shots and framings from 400 frames on; words half gone such as TRUS are tiles on their way.

Order: voice, place, sheet, `check` until only choices are left, stills of every shot, a stranger as critic, dense sheet of every fast moment (`sheet <id> 600-648:3 12`), film. In a remote session run `film` detached and wait in the same turn. After a change delete or redo the frames it touches: frames that exist are kept.

Times on four cores: set 2 to 6 s; small frame 0.3 to 0.6 s; final frame 5 to 8 s at 5 samples, a film of 28 s under two hours (film 214: 864 frames at 6.7 s, plus about 350 frames rendered again after critics). More than 5 samples is hardly visible after noise removal.

## film.json

```json
{"duration": 28.8, "vo_at": 0.35, "samples": 5, "ambient": 0.012, "look": {"exposure": -1.25},
 "guesses": [
  {"board": "lock", "word": "?????", "set": true, "marks": "blank", "rattle": 0.22, "leave": {"word": 6}},
  {"board": "lock", "word": "WORDS", "marks": "no", "land": {"word": 7}, "turn": {"word": 8}, "leave": {"word": 9}},
  {"board": "lock", "word": "TRUST", "land": {"word": 18}, "turn": {"word": 18, "plus": 0.55}, "turn_spread": 0.44, "until": {"word": 38}}],
 "light": [{"at": 0, "set": {"alarm": 0}}, {"at": {"word": 8}, "set": {"key": 0.35, "alarm": 1}, "secs": 0.25}],
 "kicks": [{"at": 4.2, "amount": 1}],
 "shots": [{"from": 0, "what": "riddle", "cam": [{"at": [-0.7,-2.2,1.2], "to": [0,0,1.6], "fov": 46, "aperture": 0.006}, {"at": [-0.4,-2.0,1.3], "to": [0,0,1.6]}]}]}
```

A time is seconds, or `{"word": i}`, with `"end": true` and `"plus": s`.

**guesses**: `land`, `turn`, `leave` are the moments of the first tile, `spread` (0.4), `turn_spread` (0.36), `leave_spread` (0.16) carry them over the word; `late` `{"4": 0.5}` lets one tile come late; `spins` adds full turns before the verdict; `set` stands there from the start; `until` hides a word behind a cut; `rattle` shivers. `marks` is `no`, `yes`, `near`, `blank` for all or a list; without it the engine judges honestly against the board's `answer` (then `near` appears: usually say `no`). A right letter that stays keeps its slot, the next guess brings only the others.

**sky** `[[above], [below]]` is the light from where nothing stands, **ambient** the last bounce; keep both near 0.01 indoors.

**light**: every lamp starts at 1, so set those of later moments to 0 at 0. `"how": "fail"` lets one die in two gasps.

**shots**: `cam` is one place or several; between them `ease` `glide` (default) `soft` `linear` `in` `out`; `t` seconds inside the shot; `"path": "line"` stops at each place, otherwise three or more places make one sweep. `focus` a point, `aperture` the lens radius in metres, `roll`, `shift`, `hand` 0 to 1. Per shot `fog`, `look`, `samples`, `"crop": true` when a cut word is meant.

- The frame is `1.125 x distance x tan(fov / 2)` metres wide. Five standard tiles are 0.86 m: about 2 m away at fov 46, letters about 220 px.
- `aperture` 0.005 to 0.010 for words, 0.02 to 0.03 to melt what is behind.
- One pull back or crane of more than a metre at the turn of the story, one drop with the tiles; the rest small moves.
- Change the side for each guess: front, 35 degrees left, from below, along the pit. Beyond 45 degrees a word is lost.

## place.py

`build(S)` makes things once. `plan(F)` names moments in `F.m` from `F.when({"word": 3})`. `act(A, t)` shows what moves. `sounds(F)` adds sounds. Optional `camera(F, t, shot)` returns `wc.cam_row(at, to, fov, aperture, focus)`.

```python
import word_core as wc
from word_board import Board
from word_core import R, T
def build(S):
    S.mat("enamel", (0.02, 0.095, 0.07), 0.55, scan="blue_metal_plate", colour=False, scale=0.8, bump=0.35, wear=0.35)
    S.box((0, 0.3, 1.2), (3, 0.05, 2.4), "enamel", 0.01)
    Board(S, "lock", at=(0, 0, 1.5), answer="TRUST")
    p = S.mover("sign"); p.box((0, 0, 0), (0.9, 0.04, 0.24), "enamel"); p.text("SPAM FILTER", (0, -0.02, 0), 0.15, "tile_ink", width=0.8)
    p.text("mailinfra.co", (0, -0.02, 0), 0.13, "tile_ink", width=0.8, m=R("x", 180))      # read after half a turn
    S.light("key", (-1.5, -1.9, 2.9), (0, 0, 1.4), (0.7, 0.5), 150, (1, 0.8, 0.56), cone=0.55)
def act(A, t):
    A.move("sign", lambda q: T(0, -0.1, 1.85) @ R("x", -180 * wc.smooth(wc.ramp(q, 6, 6.4))))
```

- Shapes on `S` (fixed) or on `S.mover(name)`: `box cyl ball lathe tube outline sheet text model raw`. `A.move(name, function of time, tint=, glow=)` has motion blur, `A.put(name, pose)` stands still; what is not shown is not there; one mover may be shown hundreds of times.

```text
box(at, size, mat, r=0.004)                     cyl(at, radius, length, mat, axis="z")      ball(at, radius, mat)
lathe([(radius, height), ...], mat, at, axis)   tube(points, radius, mat)                   raw(V, F, N, UV, mat)   own triangles, N per corner
outline([[(x, z), ...], hole, ...], depth, mat, bevel, at)                                  sheet(at, (w, h), mat, face="-y")
text(word, at, cap_height, mat, depth=0.006, font="barlow-condensed-700", align="center", width=limit, face="-y")
model("poly_haven_name", at, rot, scale)        every shape also takes m=4x4
mat(name, base, rough, metal, scan=, scale=, colour=, bump=, wear=, wear_size=, turn=, picture=, trans=, glow=, tint=, kind=, shadow=)
light(name, at, to, (w, h), watts, colour, radius=, cone=0..0.95, seen=1, reach=0, haze=False)
```

- Names: any material or model of polyhaven.com is fetched on first use; own fonts with `python tools/word_setup.py font:<fontsource name>:<weight>`, already there: `barlow-condensed` 600 700, `barlow-semi-condensed` 600, `league-gothic` 400, `oswald` 600, `jost` 600, `caveat` 700.
- A sign that turns about its middle needs an opening of its full height behind it (half its height deep) and free space in front. Tiles fall behind it: close gaps above the slots or let them be seen on purpose.
- Materials: large areas need a Poly Haven `scan` or `wear`, never a plain colour. `picture=` for own images (paper, dials), `trans` for paper, `kind` `glass` or `lamp`, `tint="base"` or `"glow"` takes colour or light from `A.move(..., tint=, glow=(r, g, b))`; a bulb is `kind="lamp", tint="glow"` and a pose glow of 5 to 15.
- Lamps: `S.light` with `to` is a panel, without it a ball; `A.lamp(...)` for one frame. A lamp gives light but is no object: build the bulb. `seen=0` keeps it out of mirrors. One lamp may have `haze=True`; its beam shows when a shot has `fog` (0.05 a hint, 0.3 thick).
- `Board(..., pit={"walls": [...], "old": 13, "room": (x0, x1, y0, y1, z0, z1)})` makes leaving tiles tumble for real; walls are for the physics only, build the visible ones too, and leave a shaft at least 0.3 m deep behind signs that turn. `pose=` leans or moves a whole board, `traps=False` leaves out floors and bolts, `tile=`, `gap=`, `cols=`, `rows=`, `drop=` change it. `word_board.materials(S, front, ink, back_ink)` restyles the tiles.
- Fill the frame with a place that belongs to the story, with depth in front and behind, and at least one thing in it that can answer.

## Light

One warm key from the side, one cool rim, dark between them, and a small lamp of the machine's own just above the slots so that words read in every mood. Wrong: key to a third, red from below. Right: key back, warm light from behind the walls. Green lacquer under red light is brown: bring the lamps back before green shows. Judge `exposure` in the brightest moment; cream letters on a glossy sign wash out near a bulb, so make sign paint dark and rough (0.55).

## Sound

Every tile, verdict, bolt, trap and collision sounds by itself at its frame and place; the right letters climb a scale. Add your own in `sounds(F)`: `(seconds, kind, dB, pan, pitch)` with `land turn stop no near yes bolt trap clack pop relay latch paper sign stamp swell tick`. The report names the words with the least distance between voice and effects: 6 dB is the floor, 9 is good. You cannot hear: say that it was only measured.

## Voice

See `motion-voice`. Without a voice service cut whole phrases from recorded tracks: `reels/<id>/cut.json` with `pieces` of `{"from": reel, "words": [first, last], "gap": seconds}`; the tool cuts in the quiet spots only. After it, look at the word times in `words.json`: they are estimates, trust the energy when an event must hit.

## Checks

- [ ] `check`: only choices left; every guess whole, safe and still for a moment; at least six framings, none above a quarter
- [ ] every frame alone: no word pair that says the opposite of the story
- [ ] hook, verdict, turn, payoff side by side at thumb size: four different pictures
- [ ] sound off, a stranger can say what was asked, what was wrong and what to do
- [ ] every fast moment as a dense sheet: nothing passes through anything, doors open before things come in
- [ ] 20 frames in a row at full size: no crawl, no jump
- [ ] `finish`: about -14 LUFS, peak at or under -1 dB; look at each frame `flashes.py` names
- [ ] the last two seconds still move

`qa.py` lists `edge_clipping` and `unsafe_frames` for every frame because the scene fills the picture; `check` measures the safe area.

## Limits

- Glass is a thin sheet without refraction. No cloth, liquid, hair or people.
- Very small bright things far out of focus can grain; more `samples` on that shot cures it.
- Fins hide letters from the side, see above.
- Haze has one lamp per film moment.
- Tiles carry A to Z and `. ! ?`.
- Sound is measured, never heard.

## Quick drafts

The drawn versions (`kits/word-guess.tsx`, `kits/tile-game-pro.tsx`, reels 45 and 89, `new_reel.py --from word-guess`) still work for a storyboard in a minute. Never deliver them.
