---
name: motion-one-bit
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s, or one scene of 5 to 12 s) in Remotion in which every picture is made of hard square points in two flat inks. Simple solid bodies (ball, slope, steps, box, letter, words) stand under one light; true shading and true cast shadows are turned into points, and when the light turns the grain crawls. Signature part is a wall that reads one word lit from the left and another lit from the right. Use for dither, dithering, 1-bit, one bit, two inks, pixel grain, Bayer pattern, bitmap shading, hard pixels, light and shadow film, shadow play with type, "the light turns", with a voice or with designed sound only.
---

# motion-one-bit

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/330-english-one-bit` (a report under one sun; a wall full of SPAM has said INBOX all the time). Code: `studio/src/v4/reel330/film.ts`. Starter: `studio/src/v4/starter-one-bit/film.ts` (a bakery before sunrise, 18 s, no voice; most parts once). Kit: `studio/src/v4/kits/one-bit/`; every field with its comment in `types.ts` there; every body and law on sheets with `gallery.ts` (Commands).

## When to use, and when not

- Yes: a thing that has two sides, a claim and its correction, something that grows or sinks with the light, a big shadow of a small thing, too much and then one, morning, heat, something that goes dark.
- No: round dots that travel and form things (`motion-dot-field`), a light on a wall with soft edges (`motion-soft-light`), a game (`motion-pixel-quest`), print and paper (`motion-newsprint`).
- Test: does the picture say something else when only the light moves? Then it belongs here. If it would be the same with flat colour, the points are decoration.

## The look, as rules

1. **Two inks a picture**, flat, no greys, no glow, no transparency. A third colour exists only as the ink of another scene, and has a reason.
2. **Shade is the number of points.** Nothing fades in any other way, not even type: it comes and goes through the points.
3. **Points never leave the grid.** One cell size a film: 8 px. Larger cells only as a clean step while a picture arrives.
4. **The points hold still, the light moves.** At rest nothing flickers.
5. **One light, few bodies.** One to four bodies, plain. What they stand for is printed on them or written beside them once.
6. **Calm fields.** At least half of each picture is bare ground. Small type is drawn sharp and stands on it.
7. Not a computer of the past: no windows, no cursor, no pixel letters as text face, no green on black, no game figures.

| Thing | Value |
|---|---|
| Cell | 8 px. 6 for one fine picture, 10 or 12 for a coarse, poster like film. Allowed: 6 8 10 12 15 20 24 30 40 60 |
| Step | 3 frames (ten pictures a second) for light, bodies and scene changes; sharp type moves at 30 |
| Word made of points | `size` (height of a capital) 200 to 320; under 112 (14 points) it falls apart |
| Sharp type | key word 100 to 200, second line 55 to 90, never under 44 |
| Main body | 500 to 860 px wide; at least one picture where form or shadow leaves the frame |
| Reading zone | x 70 to 1010, y 270 to 1300; shadows, floors and rows use the rest |
| Inks | contrast 5 to 1 or more for type, never under 3 (the check says so) |

## Light is the actor

- **Sun** `light: [{ at, az, el, power, amb }]`: `az` -90 from the left, 0 from behind the viewer, 90 from the right, 180 from behind the scene; `el` 90 overhead, 40 normal, 5 to 12 long shadows. It goes the way the numbers go: 150 to -40 passes the front, 150 to 210 passes the back.
- **Lamp** `lamp: [{ at, x, y, z, reach, power }]`: stands in the scene, so near things are lit and far ones not. `z` negative is towards the viewer. `reach` is where it has half its strength.
- Light from behind: front dark, print shines, shadow comes down the frame to the viewer. From the front: bright front, shadow goes up the frame, upright and readable.
- Length of a shadow on screen: height x sin(tilt) / tan(el). For a word 110 high at `tilt: 34, el: 8` that is 440 px.
- One turn of the light a scene: 27 to 50 frames, `curve: "hand"`; under it a creep over the whole scene, `curve: "even"`, 10 to 25 degrees, so that the grain lives.
- Going out: `power: 0, amb: 0` in 14 to 18 frames. The dark ground of the next scene may then begin with a plain `cut`, nobody sees a cut.

## Motion

- Bodies arrive in 10 to 14 frames (`soft`, `fall`), move in 20 to 30 (`hand`, `glide`). The steps of 3 swallow anything shorter than 6 frames.
- Scene change: `density` 9 to 15 frames (all over), `wipe` 12 to 15 (`angle` 0 to the right, 90 down), or none when both sides are the same flat ink.
- Rest: 10 frames plus 6 a word. At most two strong brightness changes in any second.
- First frame: a finished picture with the light already on its way (`{ at: 0, az: 148 }, { at: 0, len: 50, az: -38 }`).
- Last second: the light creeps on and one small thing lands.
- **Ten seconds** hold two or three scenes and one turn of the light; the last information stands for a third of it.

## From a line of copy to a picture

Ask in this order and stop at the first that works: **(a)** the same thing under another light says it; **(b)** the shadow says more than the thing; **(c)** the shade or the light covers or uncovers a word; **(d)** a body does it under the light (rolls, falls, rises from the ground, turns its back); **(e)** only the word, very large, and a light that creeps.

| Line | Bad | Good |
|---|---|---|
| "Nobody sees it." | an eye, crossed out | the sun goes out and the whole frame is ink; one sharp line stays |
| "Actually quite good." | five stars | a modest word; its shadow grows until it is the picture, and the shadow of the full stop makes it an exclamation mark |
| "The invoices were missing too." | documents fly off | the word Invoices lies on the ground in ink; the shadow of the block runs over it, ink on ink |
| "A correction." | the old word is crossed out | the lamp passes the wall, and the same wall reads the other word |
| "Warm it up first." | a thermometer | points of orange spread over the ground round the thing |

## Devices

| Device | Says | Frames | Kit |
|---|---|---|---|
| Wall with two words | it was there all along, think again | 27 to 36 | `relief a b`, a lamp that passes from x -1500 to 1500 |
| Many rows, then one | too much, then the one that counts | 27 | `relief a: "NO\|NO\|NO\|NO\|NO"`, `b: "YES"`, `lead: 1.24`, `set: true` |
| Shadow larger than the thing | pride, rumour, fear | 30 | `word`, `crisp: true`, sun to `az: 0, el: 8` |
| Shadow eats a word | taken along, lost | 30 to 60 | text in ink on the ground, `set: true`; sun sinks behind a box |
| Out goes the light | nobody, over, silence | 14 to 18 | `power: 0, amb: 0` |
| Out of the dark | now look | 15 | `power: 0` to 1, points "light" |
| The other side | reply, truth, price | 20 to 24 | `letter` or `box` with `print` and `back`, `turn` by 180, `pivot: "middle"` |
| Sundial | time passes, patience | 90 to 150 | sun `az` 128 to 212, low `el` |
| Rises from the ground | there, built | 12 | `y: -660` to 0 |
| Falls and lands | and that is final | 12 to 16 | `bounce(at, {...})` |
| Try and fall | again, and again | 50 a try | `tryAndFall(slope, r, {...})` |
| Slope against steps | the way was wrong, not you | cut | `slope` and `steps` with the same `w h d` |
| Warmth spreads | slowly, carefully | 30 to 60 | a `lamp` whose `reach` grows, `ground_light: 0.9` |
| Pool of light | only this one | rest | `lamp` with `reach` 300 to 600, `ground_light: 0.3` |
| Coarse to fine | it gets clear | 12 | `cells: [{ at, cell: 24 }, { at, cell: 12 }, { at, cell: 8 }]` |
| The inks change places | the other way round | cut | `swap: [frame]` |
| Ground fills up | flood, crowd | 20 to 60 | `fields` with `from` and `to` shares |
| The last point | full stop | 15 | a `fields` entry of 16 by 16 px that falls |
| A row at an even beat | steady | 12 apart | several bodies, same `move`, `at` plus n x 12 |

Taken by film 330, do not repeat as a signature: SPAM rows that become INBOX; quite good!; the shadow over Invoices; a letter with Re: on its back; the falling full stop. Taken palettes: ink blue, cream, warm orange (330); night violet, flour, crust (starter). From the references, never rebuild: a cream ground with a dark and a red brown ball under a turning light; a classical statue passed by a dither line; points that leave a box round a small word.

## Six structures

1. **Two sides.** A thing is shown, believed, goes dark; the light comes from the other side and it was something else (330).
2. **One day.** One scene, the sun goes once round it; morning, noon and evening are the three acts.
3. **Again.** The same act three times under a lower and lower light; the fourth time the ground is changed.
4. **Out of the dark.** A lamp finds one thing after the other; at last the light goes on and they were one thing.
5. **The shadow's story.** Things keep still; only shadows act, meet, cover, let go.
6. **Point by point.** Coarse cells get finer with every sentence; only the last step can be read.

## Colour, type, sound

- Name the pair before you choose the numbers: ink blue on cream, dark brown on turquoise, bottle green on blush. The dark one is never black, the light one never white. On a dark ground set `points: "light"`: the points are then the light.
- One warm or bright scene in a film, for the one line that has earned it.
- Faces: `chivo` (sober, news), `slab` (Bevan: posters, food), `baloo` (round, friendly); sharp text takes `<face>-text` by itself, `face: "chivo"` gives it the heavy cut. Heavy, open letters only: thin strokes die in the grid. More with `tools/add_face.py`. Film 330 has chivo.
- A word as a body may be `crisp: true`: its front is drawn sharp, only its shadow is points. Best for names and for words under 200 px.
- Sound: every step the turning points rustle; the kit makes it from the real number (`grain`, -34, `false` for none). Add: `switch` for a light, `sift` while many points run, `thud` or `deep` when it is dark, `land` or `pat` for a body, `pluck` for an arrival, `tap` for the last point. Others: `tap click tick key glass pop air drag draw stretch rim tom hat sheet crease stamp tear swish`. One key; bed -37 to -40, silent before the turn.
- Without a voice: arrivals on a pulse of 18 or 24 frames (steps of 3 need multiples of 3), one bar of dark before the turn, `grain: -24`.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Read the lines; write beside each where the light stands. Find the one turn. Word starts into `T` in `film.ts`.
2. `new_reel.py`, scenes and texts, `bit_check`, twelve stills at half size. Move the light before you move a body.
3. Four stills at full size as PNG. Would you hang them up?
4. Sounds, draft, a sheet of 6 frames a second, a fresh critic with stills and the rules above.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check of 28 s film 15 s, 12 stills 20 s, draft 30 to 40 s, final with both copies 2 to 3 minutes. A film one to two hours, most of it the idea and the light.

## Commands

```bash
cd A1/motion-one-bit        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# sheets: every body (0), every law (1 to 5), light from behind (6), a wall between its words (7), a lamp (8)
(cd studio && FORMAT=png SCALE=0.5 node stills.mjs src/v4/kits/one-bit/gallery.ts OneBitGallery /tmp/g 0,1,2,3,4,5,6,7,8)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from one-bit --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/bit_check.ts src/v4/reel<NN>/film.ts [--scene]     # names, values, safe area, flicker, what is read when; writes reels/<id>/film.json; --scene: ten seconds or less
FORMAT=png SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flow_check.py reels/<id>/film.json out/v4/<NN>_draft.mp4 [--scene]
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
.venv/bin/python tools/bit_clean.py out/v4/final/<file name>-drive.mp4 reels/<id>/film.json   # are the points still clean in the small copy
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=230:-1:flags=area,tile=11x4" -frames:v 1 /tmp/sheet.png     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id: "400-english-my-film", frames: 540, step: 3, cell: 8, law: "ordered", face: "chivo",
  scenes: [{
    at: 0, ink: "#1E2B72", ground: "#F4EAD3", points: "shade", floor: 1290, tilt: 20,
    light: [{ at: 0, az: 148, el: 26 }, { at: 0, len: 50, az: -38, el: 34, curve: "hand" }],
    bodies: [{ id: "email", kind: "letter", w: 860, h: 620, print: { say: "Great|email.", size: 150 }, turn: -14 }],
  }],
  texts: [{ say: "Nobody sees it.", x: 90, y: 860, size: 88, at: 82, out: 112, color: "ground" }],
  rest_from: 440,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F#3"], db: -39, fade: 30 }], sounds: [{ f: 81, s: "thud", note: "D2", db: -18 }],
};
```
**World**: 1 unit = 1 px. `x` right from the middle of the frame, `y` up from the ground, `z` away from the viewer. A body at 0,0,0 has the middle of its foot at screen x 540, y `floor`. `z` lifts it up the screen by z x sin(tilt). No perspective: nothing gets smaller. `tilt` 0 looks straight from the front (then the ground is a line: set `ground_light: false`), 20 to 36 is normal, 50 shows lying words.

- **Scene**: `at ink ground points law cell cells floor tilt wall ground_light light lamp camera soft bodies fields enter swap`. `soft` edge of shadows 0 to 1 (0.3). `ground_light` how much light the ground gives back: 1 on light scenes, 0.16 on dark ones, 0 for bare dark. `wall: 500` an upright wall behind. `camera: [{ at, x, y, zoom }]` looks at a screen point, start 540, 960, 1.
- **Keys** (`light lamp camera move`): the first key is the start, later ones `{ at, len, what changes, curve }`. Curves `even glide soft hand fall rise cut`, default `glide`. `move` keys start from the body's own `x y z turn lean tip s` and may have `arc: 200`, a jump on the way.
- **Body**, all kinds: `id`, place, `turn` degrees (front to the right), `lean` (falls to the right), `tip` (top away), `s`, `pivot: "middle"`, `from` `to` frames it exists, `albedo` 0 black to 1, `edge: false` no thin outline, `shadow: false`, `set: true` its text is not held to the safe area.
- **Text**: `x` is the left edge (`align: "c"` middle, `"r"` right), `y` the base line, `size` the height of a capital. `enter` `"points"` `"wipe"` `"cut"`, `len` 8, `beats: [frame for each word]`, `color` `"ink"` `"ground"` or a colour, `clear: 24` cuts the grain away round it, `move`, `set`.
- **Field**, a tone without a body: `{ at, out, x, y, w, h, angle, keys: [{ at, from, to, x, y }] }`; `from` and `to` are shares of points along `angle`. With `say` and `size` it is a flat word filled with that tone.

| Body | One line | |
|---|---|---|
| `ball`, `dome` | `{ id, kind: "ball", r: 120 }` | `dome` is half a ball on the ground |
| `box`, `letter` | `{ id, kind: "box", w: 400, h: 500, d: 200, print: { say: "Main\|domain", size: 90 }, back: { say: "Re:" } }` | `letter` has an envelope flap as print, `h` and `d` by itself |
| `can`, `cone`, `ring` | `{ id, kind: "can", r: 80, h: 200 }`, `{ id, kind: "ring", r: 120, thick: 50 }` | |
| `slope`, `steps` | `{ id, kind: "slope", w: 760, h: 400, d: 300 }`, `{ id, kind: "steps", n: 4, w: 760, h: 400, d: 300 }` | rise to the right; `w` negative: to the left |
| `profile` | `{ id, kind: "profile", d: 90, points: [[-110, 0], [-110, 170], [0, 90], [110, 170], [110, 0]] }` | any outline, x and y up, made thick: arrow, house, heart |
| `word` | `{ id, kind: "word", say: "Sun", size: 300, d: 110 }` | stands on its base line; `lies: true` on the ground; `crisp: true` sharp front |
| `relief` | `{ id, kind: "relief", a: "CLOSED", b: "OPEN", w: 1080, h: 640, size: 150, sizeB: 232 }` | `a` lit from the left, `b` from the right, `\|` parts lines; use `tilt: 0, ground_light: false, points: "light"` |

Helpers: `fit("INBOX", 930, "chivo")` the size at which it is 930 wide, `widthOf(say, face, size)`, `onSlope(slope, share, r)` x and y of a ball on a slope, `tryAndFall(slope, r, { at, up, hang, down, from, to })`, `bounce(at, { x, height, n, len, dx })`, `endOf(keys)`.
**Laws**: `ordered` calm, even, the default; `blue` organic, for soft balls; `lines` slanted hatch; `cluster` fat points, coarse posters; `diffuse` finest, for one still picture: it crawls more than the others. One law a film.
**A new body**: a distance function as one `case` in `build()` in `engine.ts`, its line in `types.ts`, its line in `KINDS` in `tools/bit_check.ts`.

## Checks and traps

- The list "what can be read when" is the film as a reader gets it. Read it aloud. A wall counts as read only when its other word is gone.
- **Never judge a small or JPG still**: points turn to grey mud. PNG, and look once at full size.
- **Front face a flat grey**: the light grazes it. Nearer to the front (`az` within 40, `el` under 35) it is bare, behind it is solid. Both are better than half.
- **A body has vanished**: fully lit on a light ground only its thin outline is left. Turn the light until one side is dark.
- **Text on points**: the check names it. Move the light, set `ground_light: 0`, shorten `reach`, or `clear: 24`.
- **Shadow of a low sun never ends**: `soft` 0.1 and lower keeps it dark, 0.3 lets it run out in points.
- **Turning a wall**: a sun turns all of it at once, a lamp writes the new word from the side it passes to. Start and end the lamp at x 1500 or more.
- **Wrong way round**: from `az` 150 to -40 the sun passes the front; for the way behind write 150 to 320.
- **Restless**: the check says when more than 16 % of the points turn each step for a second. Two things moving the light and the ground at once are too much.
- **Small copy**: `bit_clean` tells if the encoder ate points. Long scenes of full frame grain are what costs; bare ground is free.
- Frames not divisible by 3 are seen up to two frames late: put contacts and their sounds on multiples of 3.

## Other subjects

- **A night bus, "Still running."** Cream points on bottle green. A low box, two lamps of light pass over it; on its side the print "Last bus" is seen for a second. The third lamp stays: the back reads "Hop on."
- **A climbing hall, "Fall here."** Brown on blush. Ball and slope, three tries, each shadow longer. The slope becomes steps, the ball is at the top before you have seen how; the word "Up" throws the shadow of a hill.
- **A sleep clinic, "Lights out."** Pale yellow on ink violet. A wall reads THINK in nine rows; the lamp passes; one row, REST. Then the lamp goes down in steps of 3 until a single point is left, and it is the full stop.
