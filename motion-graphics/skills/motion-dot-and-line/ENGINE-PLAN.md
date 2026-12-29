# motion-dot-and-line: engine plan

For the machines of films B (244) and C (245): design against this. Names and props below will not change; parts may be added.

## Look
A small sentence in a wide empty field. A few dots, circles and thin lines act it out. The shapes are the big thing, the sentence is 60 to 84 px (never under 52), one weight, one size per film, two lines at most.
- Two grounds, one light and one dark, both tinted, never pure white or black. Shapes in the ink of their ground. **One accent, for one dot.**
- Line weights: 5 px hairline, 8 px normal, 14 px strong. The same at every camera zoom. Smallest dot radius 9, the lead dot 20 to 30, a word-sized disc 90 to 260, a ground dot covers the frame.
- At most seven dots unless the number itself is the thought. Never more than two lines at rest. No arrows, boxes, labels, icons, dashed connectors: that is where a picture becomes a diagram. No lines from many dots to many dots.
- Shape and sentence never touch: 40 px of air (the check tests it), unless the sentence stands on the line.
- No hard cut. The last shape of a scene is the first shape of the next; the ground changes because a dot grows over it, a ring opens, or a line sweeps across.

Taken by the references, stay away: polygons turning round a sentence, a dust burst out of a large word, a hill of dots tipping over, a world map, a grid of dots parting, a row of swinging balls, a line that closes a filled circle and then a filled square, a dot that hops out the letters of a name, letters joined from numbered points, a disc with a satellite and a pulse.

## Film format: one pure file, `score.ts`
No React in it. Everything is a function of the frame, so a tool can walk through the whole film and test it.

```ts
import { film, dot, wire, line, circle, spline, say } from "../kits/dot-and-line/core";
export const score = film({
  frames: 720, rest_from: 620,
  light: { ground: "#…", ink: "#…" }, dark: { ground: "#…", ink: "#…" }, accent: "#…",
  start: "light",
  floods: [{ at: 200, to: "dark", len: 18, from: "you" }],            // the dot called you grows over the frame
  type: { font: "figtree", size: 72, wght: 500, track: -0.02 },
  says: [say("Between you and them,", { at: [10, 16, 20, 24], out: 80, x: 540, y: 620 })],
  dots: { you: dot({ x: 200, y: 900, r: 24 }, [{ at: 40, x: 500, len: 22 }, { at: 40, r: 60, len: 10, ease: "land" }]) },
  wires: { road: wire(line([200, 900], [880, 900]), [{ at: 90, to: circle(540, 900, 260), how: "curl", len: 26 }], { draw: [[0, 30, 0, 1]], w: 8 }) },
  camera: (f) => ({ x: 540, y: 960, s: 1 }),
  sounds: [{ f: 40, s: "tap", note: "D4", db: -22 }], bed: [],
});
```
`<Play score={score} />` draws it. `<Play score={score} under={…} over={…}>` takes own drawing for what only one film needs; both get `(f, { ink, ground, accent })` and are inverted by the floods like everything else.

## Parts (folder `studio/src/v4/kits/dot-and-line/`)
`core.ts` (pure), `index.tsx` (drawing), curves re-exported from gradient-flow (`soft glide leave hand land mix lin clamp`).

| Name | What |
|---|---|
| `dot(start, keys)` | a named dot for the whole film. State `{x, y, r, ring, o, accent, sx, sy, rot}`; `ring` 0 is a disc, above 0 a ring of that weight. A key names only what changes: `{at, len, ease, arc, ...}`; moves on different properties may overlap, a new key starts from where the dot is, so it can never jump |
| `wire(path, keys, {draw, w, o})` | a named line. Keys `{at, len, to: path, how: "morph" \| "curl"}`; curl bends a line into a circle at even length instead of collapsing it. `draw` is a list of `[from frame, to frame, tail, head]` at even pen speed |
| `line circle arc spline wave loop polyline join fromD` | point sets, all evenly spaced, so any one morphs into any other |
| `onPath(path, t)` `ride(path, t, r)` | point, normal and angle on a line; centre of a dot that lies on it |
| `between(a, b, ga, gb)` | a line that holds two dots together and stops at their edges, each frame |
| `orbit({...})` `hop(...)` `drop(...)` `swing(...)` `spring(...)` | constant orbit with start and stop, one jump, gravity with contacts and rebounds (returns the contact frames for the sound), pendulum, damped spring |
| `pluck(path, f, at, amp, where)` | the line answers a touch and is still again within a second |
| `sag(a, b, slack)` | a hanging line between two points |
| `along(path, f, keys)` | a dot travels on a line, position by keys |
| `neck(a, b)` | the skin between two dots that part or meet |
| `split(...)` `gather(...)` `ringOf(...)` | one dot becomes many, many become one, places on a circle |
| `follow(target, {lag, lead, s})` | a camera that trails a dot softly; line weights stay the same at every zoom |
| `floods` | ground change out of a dot, ring or along a line; everything drawn is inverted exactly at the edge |
| `say(text, {...})` | one sentence, words at the voice's frames; `\n` for two lines |
| `<Lockup>` | name, address and offer for the last scene |

## Tools
- `tools/dot_film.ts <score.ts> <film.json>`: measures the texts, writes the file `flow_check.py` and `flow_sound.py` read, and tests the score: text size, safe area, digits, reading time, jumps, shape against text, dots too small, number of dots and lines, empty frames, more than one accent, sounds without anything moving.
- `flow_sound.py`, `flow_render.sh`, `stills.mjs`, `flashes.py` stay as they are.

## Three films, three hands
| | A 243 | B 244 | C 245 |
|---|---|---|---|
| Lead shape | the line between two dots, horizontal and vertical journeys | one dot and its silence; circles, echo, waiting | one straight line that speaks; dots come to it |
| Type (in the kit) | Figtree | Outfit | Onest |
| Grounds, accent | warm chalk and deep ink blue, coral dot | your choice, not blue, not coral | your choice, not blue, not coral, not B's |
Film A is finished, see `reels/243-english-dot-and-line/STORYBOARD.md` and `sheet.jpg`. It keeps: a ring that springs open into a wall, a wall that falls and is the road, a fine line that reaches over to the sender, a ring filled by the email, a coral full stop that jumps onto the i. Do not use these.
