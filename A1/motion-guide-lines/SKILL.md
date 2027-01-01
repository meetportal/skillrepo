---
name: motion-guide-lines
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) or one scene in Remotion in which hairlines, circles and measures come first and a letter, a sign, a word or a layout appears where they agree. Real geometry - crossings, tangents, fillets, regions cut and joined - a compass that swings, a handle that is pulled and changes the curve, a part that does not fit and is drawn again, balls that hit at the true point. Use for logo construction, logo reveal from guides, letter construction, type design animation, geometric drawing, compass and ruler, wireframe fills in, connect the points, "how it is made", "built exactly", assembly, aim and alignment, with a voice or with sound only.
---

# motion-guide-lines

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice).

Starter: `studio/src/v4/starter-guide-lines/` (two circles, one bite, the sign of a late bar, 18 s). Kit: `studio/src/v4/kits/guide-lines/`; every constructed letter and every region and construction on two sheets: `gallery.ts` (Commands).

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
| Constructed key letter | 500 to 800 px high, `weight` 0.22 to 0.28 of its `height` |
| Constructed word | `height` (small letter) 150 to 260; 9 letters fill 900 px at about 150 |
| Spoken line | 96 to 200 px; label 52 to 68, never under 44 |
| Reading zone | x 70 to 1010, y 270 to 1300 for words; circles and lines run off the frame |
| Optical middle | y 820. Large circles may reach down to y 1700 |
| Ground and hairline | contrast 2.2 to 3.5; ground and solid 4.5 and more |

## Motion

- A line 8 to 12 frames, a circle 14 to 24, a compass move 20 to 30. Next guide 2 to 5 frames later, in the order a hand would draw them: axis, circle, tangent.
- One breath of 8 to 12 frames when all stand. Then the solid in 8 to 14, then the guides go in 5 to 8.
- Solid by `sweep` for rings and arcs (it follows the compass), `wipe` for bars, `flood` for a region between guides, `grow` for dots.
- Words 8 to 12 frames, rest 10 plus 6 per word. `beats` lets each word come with the voice.
- A handle pulled: 20 to 30 frames, `hand`. The guides and the solid follow in the same frame: put the number into `vars`.
- Something heavy that sits: `click` (4 percent over). A ball on a floor: `roll`. Nothing else overshoots.
- First frame: a guide is already half drawn (`at: -8`). Last second: one small act (the last circle closes, a dot arrives, a line trims).

## Commands

```bash
cd A1/motion-guide-lines        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# all letters with guides (28), solid (50), all regions and constructions with names (100)
(cd studio && SCALE=0.8 node stills.mjs src/v4/kits/guide-lines/gallery.ts GuideLinesGallery /tmp/g 28,50,100)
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
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
```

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
Pixels, y down. Angles in degrees: 0 right, 90 down, 180 left, -90 up. The order of the list is the order from back to front.

**Every item**: `id`, `at` (may be negative), `len`, `curve`, `out: { at, len, how }`, `tone` ("line" "ink" "solid" "accent" "ground" or a colour), `with: "<id>"` (goes along with that item), `pivot: [x, y]`, `set: true` (not checked). Geometry in any item may be a function of `vars`: `(v) => ...`.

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
- `how`: `rise` out of the base line, `wipe`, `trace` (outline, then full), `cut`. `rule: true` draws the base line first. x is the left edge of the ink, so lines align optically.
- **move**: `[{ at, len, x, y, rot, s, curve }]`: `x, y` shift from the drawn place (not added up: each key says where it stands then), `rot`, `s` about `pivot` or the middle. **along**: `{ at, len, curve, arc: [x, y, r, from, to] }` or `path: [[x, y], ...]` sends it on that way from where it is; a list of them goes from one to the next.
- **vars**: `name: [{ at: 0, v: 62 }, { at: 172, v: 150, len: 26, curve: "hand" }]`.
- **Curves**: `even glide soft hand fall roll click cut`.
- **Faces** (`look.font` or `font`): `jost spartan urbanist kumbh`. Another one: `tools/make_face.py <font file> --name <name> --wght 600 --license <file>` and a line in `faces/index.ts`. `fit("Small parts.", 900, "jost")` is the size at which it is 900 wide.

**Regions**: `disc(x, y, r)`, `ring(x, y, r, w)` (r is the middle of the stroke), `arcband(x, y, r, w, from, to)`, `sector(x, y, r, from, to)`, `bar([x, y], [x, y], w)`, `box(x, y, w, h)`, `poly([[x, y], ...])`; `join(a, b)`, `cut(a, b)`, `common(a, b)`, `shift(a, dx, dy)`, `turn(a, rot, scale, about)`.
**Constructions**: a line is `[[x, y], [x, y]]`, a circle `[x, y, r]`. `meet(a, b)` crossings, left to right; `tangents([x, y], circle)`; `bridges(c1, c2, "inner")` common tangents; `fillet(p, corner, q, r)` gives `{ circle, from, to }`; `beside(line, d)`; `polar(x, y, r, angle)`. Balls: `contact(from, angle, r, target)` where it stands when it touches, `after(from, angle, r, target)` gives `{ ball, at, hit, self, share }`, the two ways after the hit.
**Letters**: `word(text, { x, y, height, weight, align })` has `parts` ("2.bowl", "2.stem": letter, part), `guides`, `left`, `right`, `base`, `top`, `pos`. `solids`, `scaffold` and `rails` write the items; `only: [1, 2, 4]` letters, `only: ["3.bowl"]` or `["dot"]` parts; `step` frames from letter to letter. `at(x, y, r, w)` is the at sign of four equal measures: `parts` bowl, stem, hook, outer.
