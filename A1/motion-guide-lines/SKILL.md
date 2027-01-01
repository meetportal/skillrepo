---
name: motion-guide-lines
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) or one scene in Remotion in which hairlines, circles and measures come first and a letter, a sign, a word or a layout appears where they agree. Real geometry - crossings, tangents, fillets, regions cut and joined - a compass that swings, a handle that is pulled and changes the curve, a part that does not fit and is drawn again, balls that hit at the true point. Use for logo construction, logo reveal from guides, letter construction, type design animation, geometric drawing, compass and ruler, wireframe fills in, connect the points, "how it is made", "built exactly", assembly, aim and alignment, with a voice or with sound only.
---

# motion-guide-lines

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice).

Examples, each with `STORYBOARD.md` and `sheet.jpg`, code in `studio/src/v4/reel300/` and `reel301/`: `reels/300-english-guide-lines` (an at sign built of equal circles; one small part is left over and is the missing dot of an i), `reels/301-hinglish-guide-lines` (marbles as pure circles; the one best marble is exactly the hole of an a, in three words). Starter: `studio/src/v4/starter-guide-lines/` (two circles, one bite, the sign of a late bar, 18 s). Kit: `studio/src/v4/kits/guide-lines/`; every constructed letter and every region and construction on two sheets: `gallery.ts` (Commands).

## When to use, and when not

- Yes: something is built, aimed, aligned, decided, corrected; a mark or a name that deserves to be looked at; care against haste; parts that have to fit.
- No: dots and lines that act out a sentence (`motion-dot-and-line`), shapes that travel as posters (`motion-shape-posters`), a technical plan with legend and measures (`motion-blueprint`), handwriting (`motion-ink-line`).
- Test: take the guides away. If the solid would have looked the same without them, the film is decoration. If you can say "this edge is that circle", it belongs here.

## The look, as rules

1. **Guides first, form second.** Nothing solid stands that the lines did not bound. `guide_check` measures it.
2. **One ground, one hairline tone, one solid colour.** The solid means "decided". An accent only if a second thing must be told apart in the whole film.
3. **Hairlines are even.** 3 px for all, 2 is the floor, 4 for one that matters. They keep their weight when the camera moves. No dashes, no arrows, no grid.
4. **Few guides at a time.** A letter needs four to eight, a word up to forty for a second. Over that it is a net.
5. **One measure rules.** Choose one radius and make everything of it: once, twice, three times. That is why it looks right.
6. **Guides overshoot, then leave.** They run 40 to 120 px past the form, and go before the form speaks. One may stay: the base line becomes the underline.
7. Labels are one or two plain words. Never digits, no signs for degrees or diameter.

| Thing | Value |
|---|---|
| Constructed key letter | 300 to 800 px high; `weight` is the stroke in px, leave it out for 0.24 of `height`, or `height * 0.28` |
| Constructed word | `height` (small letter) 150 to 260; 9 letters fill 900 px at about 150 |
| Spoken line | 96 to 200 px; label 52 to 68, never under 44 |
| Reading zone | x 70 to 1010, y 270 to 1300 for words, tails of g and y counted: a line of 96 px stands at y 1278 at most. Circles and lines run off the frame |
| Optical middle | y 820. Large circles may reach down to y 1700 |
| Ground and hairline | contrast 2.2 to 3.5; ground and solid 4.5 and more |

## Motion

- A line 8 to 12 frames, a circle 14 to 24, a compass move 20 to 30. Next guide 2 to 5 frames later, in the order a hand would draw them: axis, circle, tangent.
- One breath of 8 to 12 frames when all stand. Then the solid in 8 to 14, then the guides go in 5 to 8.
- Solid by `sweep` for rings and arcs (it follows the compass), `wipe` for bars, `flood` for a region between guides, `grow` for dots.
- Words 8 to 12 frames, rest 10 plus 6 per word. `beats` lets each word come with the voice: frames of the film, one for each word.
- A handle pulled: 20 to 30 frames, `hand`. The guides and the solid follow in the same frame: put the number into `vars`.
- Something heavy that sits: `click` (4 percent over, so only for ways up to 120 px: on a long way it runs into its neighbour). A block that hits another: `fall`, and what it hits gives way 7 to 9 px for 3 frames and comes back in 9. A ball on a floor: `roll`.
- First frame: a guide is already half drawn (`at: -8`). Last second: one small act (the last circle closes, a dot arrives, a line trims); `flow_check` with the mp4 demands movement in the last 20 frames.
- A thing has the same size and colour as long as it is the same thing. What two forms of one tone do while they cross is a blot: lead them past each other, or make it quick.
- **Ten seconds** hold one turn and two texts. `rest_from` is the frame on which the last information stands: 75 frames before the end, in a scene of ten seconds 100.

## From a line of copy to a picture

1. Draw the letters of the key word as circles and bars. Which of them is already the thing the line speaks of? (The o a wheel, the a half an at sign, the i a part with a small part.)
2. For each line ask, and stop at the first that works: **(a)** two guides agree, and that is the decision; **(b)** one value is wrong and is pulled right; **(c)** a part does not fit, or is missing; **(d)** the same parts make another thing; **(e)** a text obeys, or leaves, its guide.
3. Plant early what will fit late. A hole, a hairline circle with nothing in it, a part too many: the eye keeps it in mind for twenty seconds.
4. If a form stands for something (a ring for a domain), write the word beside it once.

| Line | Bad | Good |
|---|---|---|
| "Some assembly required." | tools and screws | the title falls into its rings and bars, and they lie sorted by length |
| "Do not use it." | a red cross fades in | one ring and one bar of the title's own letters are the sign |
| "People skip this page." | a book | the page that says so is turned away while it is read |
| "Slowly." | a clock | one ring closes in four seconds and nothing else happens |
| "We listen." | a drawn ear | two arcs with one middle; the third is drawn only when the first is finished |
| "Off by a hair." | a warning sign | a circle beside the true circle: the thin crescent between them is the only colour |

## Devices

Use each once. The signature needs one of the first six.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Form out of crossings | that is exactly it | 30 to 60 | circles and lines, then `solid: common(...)` or `cut(...)`, `fill: "flood"` |
| Handle pulled | better; no, more | 20 to 30 | a number in `vars`, guides and solid read it |
| Word falls into its parts | it is only parts | 20 to 26, 1 apart | `word(...).parts.map(...)`, each with a `move` to its shelf (film 300) |
| Part missing, hole stays | something is wrong | 8, then long | `cut(ring, disc)` and a hairline `circle` in the hole |
| Same parts, other thing | that is what they are for | 18 | parts kept as items, moved; `vars` for a ring that grows and keeps its weight |
| Ball hits at the true point | consequence | 14 to 20 | `contact`, `after`, `along`, curve `roll`; its way stays as a line |
| Aim, then the shot | what will happen, and it does | 30, rest 10, 8 | `line`, two parallel tangents (`beside`), a `circle` where the ball will touch, then `along` (film 301) |
| The ball is the hole of a letter | it belongs here | 14 | radius `(height - weight) / 2 - weight / 2` of the letter, `arrive: true` at the middle of its bowl |
| Disc opens and is a letter | that is who it is | 12 to 16 | `vars` for the hole: `v.h < 1 ? disc(...) : ring(...)` |
| House of tangents | kept safe | 10 each | floor, walls and roof are `tangents` of one circle |
| Circles that touch, filled one by one | a few at a time | 5 to 10 apart | rows of `circle` one diameter apart, each with its `disc` |
| Compass move | care, a new measure | 20 to 30 | `circle` with `compass: true` |
| Equal circles on one axis | one measure for all | 18 each, 8 apart | `line` and three `circle` |
| Ring that closes slowly | patience | 90 to 140 | `fill: "sweep"`, `curve: "even"` |
| Does not hold, drops | that was not enough | 8 to 10, bounce 4 and 4 | a `group` with `move`, `curve: "fall"` |
| Belt round two circles | they belong together | 12 | `bridges(a, b)` as lines, `join(...)` as solid |
| Line of aim | intent | 12 to 20 | `line` with `grow: "start"`, `tangents(...)` |
| Points, then one line | a riddle that closes | 3 a point, 40 | `point` items, then `path: poly([...])` |
| Blocks become the page | the plan holds | 14 | `box` as `path`, then as `solid` in the same place; text on top |
| Text stands on its line | order | 8 to 12 | `say` with `rule: true`, or text on a long `line` |
| Page turned away | skipped, next | 10 | two groups 1180 px apart, same `at`, `len` and `curve: "glide"`, a line as edge |
| Arrives finished | already done | 12 to 16 | a `group` moved in from x 1150, `box(...)` and `solids(W, { id, fill: "cut", with: "block", set: true })` on it |
| Knocked away | no room for it now | 11 | find the frame of contact with `CURVES.glide(f, at, len)`, then `along` out of the picture |
| Falls down the plumb line | it was meant for this place | 12 | a `line` first, then `along` with `fall`; word spaces can stand over the place |
| Ground turns solid | it stands | 12 | `solid: box(...)`, `fill: "rise"` under the base line |

Taken as a signature: the part left over that is the dot of the i (300); the aim with everything drawn before the shot, the marble in the a (301); the crescent that is an o (starter). Taken palettes: stone, graphite, ultramarine (300); terracotta, cream, turquoise (301); pale blue grey, tangerine (starter). From the references, never rebuild: a monogram of two letters joined point by point on grey; a page of grey blocks washed with colour; round bubbles with abbreviations on lines.

## Six structures

1. **The manual.** Steps, each obeyed a little less. What was skipped comes back (300).
2. **The correction.** Drawn, checked, one value is wrong; the whole film is the way to the right one.
3. **The aim.** A line, a miss, a tangent, a hit (301).
4. **One measure.** Everything in the film is one circle, once, twice, three times; the last is the name.
5. **The riddle.** Guides that seem to belong to nothing; the last one shows what they were.
6. **The layout.** Margins and base lines stand first, a text refuses them, and what it says changes when it obeys.

## Colour, type, sound

- Ground: a tone with a name (stone, chalk, pale clay, terracotta, slate), flat. Hairlines the same hue, darker, or paler on a strong ground. One solid that is clearly the darkest or the brightest thing. Name ground, line, solid and ink before the first still.
- Face: geometric, near to the constructed letters, so that label and construction are one family: `jost` calm, `spartan` firm, `urbanist` friendly, `kumbh` wide and dry. One in a film. Big words constructed, sentences set.
- Captions may not stand in one place for the whole film: on a line, under the form, right, in two sizes.
- Sounds: every contact has one, on its frame, in one key. Names: `tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink`. `{ f, s, note, db, len, to, pan }`: `len` frames for air, drag, draw, stretch, sheet; `to` the note where draw and stretch end; db -18 an event, -24 a contact, -30 a detail. Good here: `tick` a circle closes, `draw` a line that matters, `click` a part sits, `stamp` a block, `rim` a small ball on a floor, `sheet` a page.
- `pencil`: level of the drawing sound, made from the guides by itself (-32; `false` for none). Bed `{ from, to, chord, db, fade, fall }` in frames, -36 to -39, with a hole before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `.venv/bin/python tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames: write them into one table `T` at the top of `film.ts` and count everything from it. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. Words as circles and bars on paper; the signature; what is planted when. Voice cut, word starts.
2. `new_reel.py`, the geometry as constants, then items. `guide_check` until it is clean. Twelve stills, half size.
3. Four stills at full size: first second, turn, signature, end. Would you hang them up?
4. Draft, a sheet of 6 frames a second, every change frame by frame; a fresh critic with stills and the rules above.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 12 stills 10 s, a draft of 28 s film 25 s, final with both copies about 2 minutes. A film one to two hours, most of it the idea and where words stand.

## Commands

```bash
cd A1/motion-guide-lines        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# all letters with guides (28), solid (50), all regions and constructions with names (100)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/guide-lines/gallery.ts GuideLinesGallery /tmp/g 28,50,100)
# JOBS=2 before node: fewer stills at once on a shared machine. Use your own folder instead of /tmp/g and /tmp/s if others work there too.
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from guide-lines --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/guide_check.ts src/v4/reel<NN>/film.ts          # names, values, words, truth of the construction; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/s/sheet.jpg     # seven seconds; ten: -t 10, tile=12x5
```
Exit code 1 of a check means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { cut, disc, Film, rails, scaffold, solids, word } from "../kits/guide-lines";
const W = word("moon", { x: 540, y: 980, height: 180, align: "c" });        // y is the base line
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { ground: "#DCE5E8", line: "#73858F", ink: "#1F2C35", solid: "#D9481F", font: "urbanist" },     // accent, hair (3) if needed
  vars: { d: [{ at: 0, v: 62 }, { at: 172, v: 150, len: 26, curve: "hand" }] },
  items: [
    { id: "one", circle: [540, 800, 300], compass: true, at: -12, len: 26, out: { at: 268, len: 9 } },
    { id: "two", circle: (v) => [540 + v.d!, 800, 258], at: 24 },
    { id: "moon", solid: (v) => cut(disc(540, 800, 300), disc(540 + v.d!, 800, 258)), fill: "flood", from: [240, 820], at: 84 },
    { id: "s1", say: "Two circles.", x: 84, y: 420, size: 150, at: 6, out: { at: 74 } },
    ...rails(W, { id: "r", at: 268, out: { at: 356 } }), ...scaffold(W, { id: "g", at: 272, out: { at: 352 } }), ...solids(W, { id: "w", at: 296 }),
  ],
  reads: [{ say: "moon", ids: "w.", from: 330, to: 540 }],       // a word made of solids, so that the check reads it
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 84, v: [540, 930, 1.06], len: 40 }],
  rest_from: 440, bed: [{ from: 0, to: 540, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }], sounds: [{ f: 25, s: "tick", note: "D4", db: -26 }], pencil: -32,
};
```
Camera: `v: [x, y, zoom]` is the point that stands in the middle of the picture (540, 960 and 1 is no change); the key at 0 is the start, others need `len`, or `curve: "cut"`. Hairlines keep their weight. Text under a zoom is as much larger: `inPicture([x, y, zoom], { id, say, x, y, size, at })` takes picture pixels and puts it right for that camera.
Pixels, y down. Angles in degrees: 0 right, 90 down, 180 left, -90 up. The order of the list is the order from back to front.

**Every item**: `id`, `at` (may be negative), `len`, `curve`, `out: { at, len, how }`, `tone` ("line" "ink" "solid" "accent" "ground" or a colour), `with: "<id>"` (goes along with that item), `pivot: [x, y]`, `set: true` (not checked), `weight` (px of this guide, 4 for the one that matters). Geometry in any item may be a function of `vars`: `(v) => ...`.

| Item | One line to copy |
|---|---|
| line | `{ id: "axis", line: [[100, 800], [980, 800]], over: 80, grow: "mid", at: 0, trim: { at: 60, len: 12, over: 0 } }` |
| circle | `{ id: "c", circle: [540, 800, 300], start: -90, turn: "left", compass: true, at: 10, len: 24 }` |
| arc | `{ id: "a", arc: [540, 800, 300, 180, 360], at: 10 }` |
| path | `{ id: "o", path: ring(540, 800, 200, 60), at: 10, len: 20 }` outline of any region |
| point | `{ id: "p", point: meet(A, B)[0]!, size: 12, tone: "ink", at: 30 }` |
| measure | `{ id: "m", measure: [[300, 800], [500, 800]], label: "apart", off: 60, size: 56, at: 40 }` |
| solid | `{ id: "s", solid: ring(540, 800, 200, 60), fill: "sweep", from: 0, to: -360, at: 50, len: 16 }` |
| say | `{ id: "t", say: "Small parts.\nEasy to lose.", x: 84, y: 420, size: 130, align: "l", how: "rise", rule: true, beats: [10, 16, 40, 44, 48], at: 10 }` |
| group | `{ id: "page", group: true, move: [{ at: 80, len: 10, x: -1200, curve: "fall" }] }` |

- `fill`: `sweep` (`from`, `to` angles, `about: [x, y]` if the centre is not the middle of the form), `flood` (`from: [x, y]`), `rise`, `wipe` (`from` an angle), `grow` (`from: [x, y]`), `cut`.
- `compass: "swing"`: the cross in the middle goes with the radius, for a circle that text comes near.
- `how`: `rise` out of the base line, `wipe`, `trace` (outline, then full), `cut`. `rule: true` draws the base line first. x is the left edge of the ink, so lines align optically.
- **move**: `[{ at, len, x, y, rot, s, curve }]`: `x, y` shift from the drawn place (not added up: each key says where it stands then), `rot`, `s` about `pivot` or the middle. **along**: `{ at, len, curve, arc: [x, y, r, from, to] }` or `path: [[x, y], ...]` sends it on that way from where it is; a list of them goes from one to the next. With `arrive: true` the way ends where the item is drawn, and before `at` it stands at the way's beginning.
- **vars**: `name: [{ at: 0, v: 62 }, { at: 172, v: 150, len: 26, curve: "hand" }]`.
- **Curves**: `even glide soft hand fall roll click cut`.
- **Faces** (`look.font` or `font`): `jost spartan urbanist kumbh`. Another one: `tools/make_face.py <font file> --name <name> --wght 600 --license <file>` and a line in `faces/index.ts`. `fit("Small parts.", 900, "jost")` is the size at which it is 900 wide, `widthOf("Small parts.", "jost", 120)` its width, `setLine(say, font, size).words` the place of each word. `<GuideFilm film={film} f={f}>` draws all; its children (SVG) lie above.

**Regions**: `disc(x, y, r)`, `ring(x, y, r, w)` (r is the middle of the stroke), `arcband(x, y, r, w, from, to)`, `sector(x, y, r, from, to)`, `bar([x, y], [x, y], w)`, `box(x, y, w, h)`, `poly([[x, y], ...])`; `join(a, b)`, `cut(a, b)`, `common(a, b)`, `shift(a, dx, dy)`, `turn(a, rot, scale, about)`.
**Constructions**: a line is `[[x, y], [x, y]]`, a circle `[x, y, r]`. `meet(a, b)` crossings, left to right; `tangents([x, y], circle)` the two touching points, none from inside; `bridges(c1, c2, "inner")` common tangents; `fillet(p, corner, q, r)` gives `{ circle, from, to }`; `beside(line, d)`; `polar(x, y, r, angle)`, `angleOf(p, q)`, `dist(p, q)`, `arcPoints(x, y, r, from, to)` for `poly`. Balls, also of unequal size (`r` the moving one, the target `[x, y, r]` has its own): `contact(from, angle, r, target)` where it stands when it touches, `after(from, angle, r, target)` gives `{ ball, at, hit, self, share }`, the two ways after the hit.
**Letters**: `word(text, { x, y, height, weight, align })` (x the left edge with `align: "l"`) has `parts` ("2.bowl", "2.stem": letters count from 1, then the part), `guides`, `left`, `right`, `base`, `top`, `pos`. `solids`, `scaffold` and `rails` write the items; `only: [1, 2, 4]` letters, `only: ["3.bowl"]` or `["dot"]` parts; `step` frames from letter to letter. `at(x, y, r, w)` is the at sign of four equal measures: `parts` bowl, stem, hook, outer.
Part names: a b d g p q `bowl stem` (g `hook`), o `bowl`, c `bow`, e `bow bar`, f `hook stem bar`, h n `stem arch leg`, m `stem arch1 leg1 arch2 leg2`, i `stem dot`, j `stem hook dot`, k `stem arm leg`, l `stem`, r `stem arm`, s `upper lower`, t `stem bar`, u `stem bow leg`, v w `slant1 slant2 ...`, M `left down up right`, N H U `left ... right`, E F L `stem bar1 ...`, A `left right bar`. A part: `{ id, name, letter, char, shape, kind, from, to }`; `shape.mid` its middle, `bounds(shape)` gives `[left, top, right, bottom]`.
**A new letter**: one line in `letters.ts`, left edge at 0, base line at 0, from `stem`, `bow`, `bowl`, `level`, `slant`. Missing: digits, accents, comma; such words are set with `say`.

## Checks and traps

- The list "when each text stands" is the film as a reader gets it. Read it aloud.
- **"fill without guides along their edges"**: the line that makes this skill what it is. Draw the circles first, or the thing arrives finished on purpose (`set: true`).
- **Word too wide**: 900 divided by `W.right - W.left`, times `height`, fits it. A radius from `vars` stays above 0.5.
- **A number that moves in two places** (ring and its guide) belongs into `vars`; two `move`s drift apart. A ring that grows by `s` gets thick: read radius and weight from `vars` instead.
- **Parts of one form that go together**: `with`. A part keeps its own `move` on top of it.
- **Text under the form**: descenders touch a ring at less than 0.25 of the size. `guide_check` finds overlaps of boxes with solids, not near misses.
- **One letter is your own form** (a planet for the o): `bounds(W.parts[0]!.shape)` or `.mid` gives its place, the others come with `only: [2, 3, 4, 5]` in `solids` and in `scaffold`.
- **A line leaves the way it grew**, its beginning first. To pull it back, give its length to `vars`.
- **A white pin or hole in a solid**: cut it (`cut(ring, disc)`), do not paint it in the ground colour, if the part will ever move.
- **Dot of the solid colour passes over a solid**: it vanishes. Lead its way round, or let it be short.
- **Two pages over each other** in a page turn: both groups need the same curve and length.
- **"nothing moves for more than 1.5 s"**: fine once, as the breath. Not twice.

## Other subjects

- **A bicycle shop, "True".** Chalk and orange on slate. A wheel turns beside its true circle, the difference is a thin crescent. Three spokes are pulled, the crescent closes. The rim rolls along the base line and is the e.
- **A tailor, "Measured twice."** Pale clay, oxblood. One measure with the word "once", a second laid on it that does not agree; the cut waits. They agree: the bar is cut, and is the l of the name.
- **A choir, "Same breath."** Deep slate, bone. Five arcs of different radius start at different times and sound like a mess; one middle is found, they close together and are the rings of an o.
