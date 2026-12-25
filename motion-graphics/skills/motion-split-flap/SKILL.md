---
name: motion-split-flap
description: Film a real-looking electromechanical split-flap departures board (1080x1920, 30 fps) in a lit place, with no footage. Every letter runs forward through a real drum of falling flaps and lands on the spoken word, the board is the caption, and the sound is one click per flap. Blender renders a few plates of the board and its hall, a developer step prints the letters, drops the flaps and moves the camera. Use for "your emails are flights" stories, status, before and after, checklists, year reviews and any reel that should look like a filmed airport, railway or terminal board, in English or Hinglish. A drawn starter remains for quick drafts.
---

# motion-split-flap

> **Build to `motion-build`.** Safe zones, words and the ending come from there: no digits, no end card, the brand is Mailinfra, no Poppins or Lora. This skill has no music; the board is the music.

You are filming a machine in a place, not animating letters. Decide where the board hangs, what time it is, where the light comes from and who holds the camera. Then write the plan; the tools do the mechanics.

## Why it looks real

| What a viewer checks without knowing | How it is done |
|---|---|
| Letters do not jump | every module turns forward through one fixed drum, flap by flap (`LETTERS` in `tools/flap_core.py`) |
| A flap has weight | each one tips over its hinge under gravity with a push from the drum, lands, bounces twice; about a tenth of a second |
| Two letters at once | the standing half already shows the next letter while the falling flap still carries the old one, and its back carries the lower half of the next |
| The flap touches its world | its shadow on the halves behind it, its flash as it passes the lamp, the lit edge at its tip: all measured in Blender at a set of hinge angles |
| Motion blur | the shutter is open for half a frame; 6 to 20 moments are averaged per module |
| Nothing is perfect | every flap has its own shade, worn edge, scratches and tilt; the sheet carries dust on what faces up |
| It hangs somewhere | a modelled place with scanned materials, its lamps in the paint and on the bars, a lens with a real aperture, a floor that repeats the board |
| Somebody films it | slow hand drift, a small tremble when a row settles, cuts on the clack |

## How it works

Rendering every frame would take days here. Instead, per camera view Blender makes: the blank board at full quality, the place behind it, and all flaps together at 13 hinge angles (light on the flap) and 9 (shadow behind it), small. `flap_film.py` then prints letters with the measured light, lays falling flaps in exact perspective, moves the camera by reprojecting board and place separately, exposes and adds light grain. On four cores: 5 to 8 minutes of machine per view (the railway set up to 12) and about 13 minutes for a film of 28 s.

| File | Does |
|---|---|
| `tools/flap.sh` | every step, below |
| `tools/flap_core.py` | sizes, drum, camera, fall curve, solver |
| `tools/flap_themes.py` | one block per place: hall, light, paint, flaps, grade, room sound |
| `tools/flap_places.py` | the three sets: `airport`, `railway`, `terminal` |
| `tools/flap_plates.py` | Blender step |
| `tools/flap_film.py` | develops frames and stills |
| `tools/flap_sound.py` | clicks, clacks, echo, room, voice |
| `tools/flap_check.py`, `flap_finish.py`, `flap_setup.py` | plan check, delivery copies, downloads |

Everything heavy lives in `out/flap/` (ignored by git). The film itself is one file: `reels/<id>/film.json`.

## Steps

```bash
tools/flap.sh setup                                   # once per machine: Blender module, scans, fonts
tools/flap.sh new 200-english-my-board night-airport  # themes: night-airport, railway-morning, terminal-evening
tools/flap.sh check 200-english-my-board              # timing, sizes, spelling list, problems: repeat until clean
tools/flap.sh look 200-english-my-board read 2.0      # framing and light in one or two minutes: out/flap/<id>/look/read.png
tools/flap.sh plates 200-english-my-board             # all views of the shot list, or name some; add draft, good or best
tools/flap.sh stills 200-english-my-board 0,45,90-99  # look at full size before the whole film
tools/flap.sh film 200-english-my-board               # out/flap/<id>/raw.mp4
tools/flap.sh finish 200-english-my-board my-name     # out/flap/final and out/flap/drive, with loudness, qa.py and flashes.py
```

The voice goes in `studio/public/vo/<id>/vo.wav` with `words.json` first (`motion-voice`). Plates and film wait for each other through one lock, so several films can be made at the same time. In a remote session run the long steps detached and wait for them in the same turn.

Work in this order and look at pictures at full size each time: plan and `check`; `look` for every view; three posters (hook, key event, payoff) from draft plates; good plates; stills of one whole run; film.

## The plan: `film.json`

```json
{"theme": {"base": "night-airport", "grade": {"exposure": 0.1}},
 "duration": 26.4, "vo_at": 0.3,
 "board": {"cols": 8, "rows": 7, "title": "DEPARTURES", "status": [7]},
 "rows": [{"row": 2, "steps": [
    {"text": "EMAIL", "at": 0, "how": "set"},
    {"text": "SPAM", "at": {"word": 10}}]}],
 "hush": [{"at": {"word": 10}, "secs": 0.35}],
 "views": {"read": {"at": [3.5, 2.6], "across": 9.2, "fov": 34, "az": 9, "el": -9, "ap": 14, "px": [540, 800]}},
 "shots": [{"view": "read", "from": 0, "what": "hook", "kick": 2, "move": {"to": {"in": 0.05}}}]}
```

Times are seconds in the film, or `{"word": i}`, `{"word": i, "end": true}`, `{"line": n}`, each with `"plus"`. Columns and rows count from zero at the top left.

**Rows.** `text` must be READABLE at `at`; the solver works backwards. `col` or `align` places it, `"only": [a, b]` turns just those modules, `ink` on a row gives it another printed colour for the whole film (a drum cannot change its ink). An empty `text` clears a row. `how`:

| how | Feels like | Use |
|---|---|---|
| (none) | all modules leave together, each stops when its letter arrives; near letters first, the last one on the word | verdicts, the normal way |
| `sweep` with `spread` | landings run left to right | lists, the offer, calm good news |
| `set` | the row simply shows this | frame 0, or during a cut while the row is out of the picture |

**The drum** is space, A to Z, then `. ' ? ! - &`. Going back one letter means a whole turn. A module listed in `board.status` carries painted flaps instead: `r` red, `g` green, `a` amber, `w` white, space black.

**The solver** runs at 14 flaps a second and speeds up only if a run would last over 1.5 s (`max`). Above 19 a second it warns: start from a nearer letter by a `set` inside a cut, to a real word, never to noise. Useful: pick the word before so the letters are few steps behind (INBOX before REPLY is long, MAIL before SPAM is short). A row that leaves together starts with a roar and thins out to one last clack; that last clack is your cut and your word.

**Views.** `at` is the module in the centre, `across` how many module widths fill the frame, `az` plus is from the right, `el` minus is from below, `px` where the target sits in the frame, `ap` aperture in millimetres (more is shallower), `focus` [col, row, millimetres towards us], `floor` {z, k, blur} for the board repeated in the floor (k near 0.3 for polished stone, 0.05 for a dusty platform). Per view also `exposure`, `light`, `lights: {"key": 0.6}`, `rot`.

**Shots.** `from` may be `{"land": [row, "SPAM"], "plus": -0.1}`: a cut on the clack. `move` goes `from` to `to` over the shot with `in` (share of the distance), `x`, `y`, `az`, `el`, `roll`, `zoom`, `sx`, `sy`; keep `in` under 0.15, `az` under 3 and `sx`, `sy` under 45 so the picture never runs past its plate. `hand` scales the hand (0 tripod, 1 normal), `kick` is the tremble in pixels when a row lands.

## Camera grammar

| View | Numbers to start from | Job |
|---|---|---|
| macro on a hinge | across 2 to 2.6, az 25 to 40 either side, el -14 to -18, ap 18 to 24 | a decision being made; flaps fall towards us |
| rake along a row | across 4 to 5, az 52 to 62, ap 14 to 18, focus on the letter that lands last | speed, many rows, distance |
| hall | across 18 to 24, fov 44 to 50, el -4 to -6, floor on | where we are, scale, a pause; every film needs one |
| read | across 7 to 9.5, az 6 to 12, el -7 to -11 | every word that matters |
| close read | across 5 to 6.5 | a verdict of up to five letters |

- Never dead on: even the read view stands a little to the side and below. A film of front views only is a failure.
- Cut on clacks. Vary the shot lengths (0.7 to 3.5 s). Go from macro to read as the last flap lands: the ear carries the cut.
- Hold a result still. Move while the board moves or while nothing must be read.
- The same row that failed is the row that succeeds, in the same view, so the eye compares.

## Light

One key, one colour that disagrees with it, and dark. The key comes from the side so each flap throws a shadow. Expose for the ink: it should sit just under white, the flaps near black. If flaps turn grey, lower `exposure`, then raise `contrast`. Raking views catch sheen: lower that view's key instead of the grade. Lamps above the ceiling of a set light nothing; the ceilings are about 1.2 board metres over the centre. A light with `"gobo": true` can carry the turning shadow of a fan (`"fan": {"at", "blades", "turns", "dark"}` in the theme).

## Themes and places

A theme names its set (`hall.set`), sky, haze, lamps, paints (`frame`, `rail`, `box`, `title`), flaps (colour, ink, font, cap height, wear), `grade` and `room`. Override any key in `film.json`. For another place write `reels/<id>/place.py` with `build(spec, tools)` returning a `flap_places.Set` (see `airport`): real metres, floor at zero, board above the origin facing negative y. Use scans and scanned objects, repeat things in depth, put small lamps far behind for the lens to turn into discs, and leave signs blank: no real airline, railway, airport or company name, and check scanned objects for stickers. `python tools/flap_setup.py tex:name model:name hdri:name` fetches more from Poly Haven (CC0).

Fonts in the cache are OFL: Barlow Semi Condensed, Jost, Overpass, Archivo Narrow, Roboto Condensed, Saira Semi Condensed, League Gothic. Choose one with an open A and R; the split runs through the middle of every letter.

## Sound

One synthesised click per flap at its landing time: a tick, short plastic tones, a little case, with its own pitch per module, its place left to right from the picture, louder and drier in close views, wetter in the hall. The last flap of a module is heavier and bounces; a settling row adds a thud. Behind it a room tone and the echo of the place from `room`. The voice gets the same chain as other reels and the board steps back under it. `hush` empties the room before a key word; no flap may land inside it, and `check` says so. `board_db` lifts or lowers the machine, `duck_db` how far it steps back, and `clear_db` (7) is the distance it always keeps below a spoken word, even in a full clatter; the tool prints that distance per line.

You cannot hear: compare `landings.json` with the peaks in `board.wav`, read the loudness report, and say that the sound was only measured.

## Writing for the board

- At most 8 letters a row for words that matter on an 8 column board (about 108 px high in the read view), 10 on a 10 column board (about 85 px). The hall view shows 45 px letters: mood, or a word already read.
- One idea a row, nouns and verdicts: SAME EMAIL, SPAM, REPLY, WARM UP, SLOW, INBOX. Every spoken line has its short form up while it is spoken.
- Break the web address where it reads well: MAILINFRA then .CO on the next row, or `MAILINFRA.CO` on 12 columns.
- The offer is spelled out by the board in its own flaps and stands for the last 2 to 3 s: start free, the address, the pay line as the voice says it.
- Spell-check the list `check` prints. Rude words that appear while modules stop one after another are reported; change the previous word or use `sweep`.

## Checks

- [ ] `check` prints no problem; every word that matters is readable for 36 frames inside x 70 to 1010 and y 270 to 1300
- [ ] frame 0 is a poster: a word and something about to happen
- [ ] hook, key event and payoff side by side would pass for photographs
- [ ] every frame of two runs at full size: no letter off its flap, no light jump when a flap comes to rest, no seam at a module border
- [ ] macro, rake, hall and read views are all in the film, and no two neighbouring shots share an angle
- [ ] landings within 2 frames of the word; `finish` reports about -14 LUFS and peaks at or under -1 dB
- [ ] `qa.py` lists every frame under `edge_clipping` and `unsafe_frames`, because the scene fills the picture; the safe area is measured by `check` instead. Read its pops, holds, spec and loudness, and look at each frame `flashes.py` names (a flap may flicker, a lamp may not)
- [ ] the small copy still holds the dark areas and the fast flaps at full size
- [ ] with the sound off a stranger can say who failed, why, and what to do

## Pitfalls

- Changing a view's camera, the board size, a theme's light or paint needs new plates for that view (`film` refuses an old camera, but it cannot see a changed lamp). Words, times, shots, moves, exposure, grade, ink and font need none.
- A `set` while the row is in the picture is a jump. Hide it behind a cut to a view without that row.
- A row cannot start a new word before the last one has landed; `check` reports the module.
- Aim the macro at modules that turn for longest, not at the first ones; `check` counts the landings in the middle of close shots.
- Two rows running in the hall view at once are 100 flaps: fine to look at, too much under a sentence.
- Black flaps under a lamp mirror nothing but still shine at a flat angle: check rakes early with `look`.
- A rake from the side of the key meets the mirror angle: the whole board burns white. Rake from the other side, or give those views their own key (`lights` per view, the other lamp at 0).
- Hold back the last letter for the verdict: write `SP M`, keep a `hush`, then `SPAM` with its A on the word. One flap says more than a roar.
- To empty a full board as one wave, send every row through a line of `&` (the last flap of the drum) with `sweep`, a little later per row, then to an empty text; show it in the hall view.
- When a row goes to a far word in a close shot, `set` it a few flaps before the word exactly on the cut; nobody can have seen that row jump.
- Do not add glow, vignettes that show, or lens dirt. The light in the plates is enough.

## Quick drafts

The old drawn version still works for a storyboard in a minute: starter `studio/src/v4/starter-split-flap/`, kit `studio/src/v4/kits/flap.tsx`, example `reels/22-english-split-flap/`, started with `python3 tools/new_reel.py --from split-flap`. It fakes its flips and shows one flat front view, so never deliver it.
