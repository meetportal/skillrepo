# Plan of the kit `plain-chart`

**One honest chart is the whole film.** All of a film stands in one plain object, `film.ts`. Every mark is placed by the same scale, so nothing on the chart can lie while the view moves.

## Look
One flat ground, one ink, one accent. Thin axis (4 px), line 10 to 14 px, flat bars without radius, gaps equal. Only the newest stretch of a line is bright, the past is a quieter tone. The area under the line may run to the bottom of the frame: it uses the lower third. Axes carry words, never digits. A small line says that it is a drawing.
Faces in the kit: `newsreader` (serif, for film 266, taken), `schibsted` (newspaper grotesque, free for 267), `sofia` (condensed sans, free for 267).
Film 266 takes: pale lilac ground, bottle green, tangerine; light. 267: please go somewhere else (a dark or a strong ground is free).

## `film.ts`
```ts
export const film: Film = {
  id, frames, look: { ground, ink, quiet, accent, font, wght },
  plot: { x: 110, y: 420, w: 860, h: 760 },              // pixels of the picture area
  views: [{ at: 0, x: [0, 10], y: [0, 10] },             // which data the plot shows; everything glides with it
          { at: 120, x: [0, 40], y: [0, 10], len: 30 }, { at: 200, follow: "trust", hold: [0.7, 0.5] }],
  axis: { x: { words: [[0, "today"], [30, "later"]] }, y: { words: [[1, "spam"], [9, "inbox"]] } },
  lines: [{ name: "trust", data: [[0, 2], [3, 3]], curve: "smooth" /* straight, step */, draw: [{ at: 6, to: 3, len: 20 }], recent: 2, area: "green" }],
  bars:  [{ name: "mad", x: 4, v: 9, w: 0.7, in: 60, len: 40, color: "accent" }],
  turns: [{ at: 200, of: "mad", to: { box: [0, 0, 1080, 1920] }, len: 20 }],   // a bar or line becomes something else
  dots:  [], ranges: [], notes: [], says: [], marks: [], counters: [], lens: [], grounds: [], bed: [], sounds: [], rest_from,
};
```
- **bars** `{ name, x, v, base?, w, in, len, out?, color, say? }`: `x`, `v`, `w`, `base` in data units, `say` is a word printed in or on the bar. `row("over", [1, 1, 9, 2], { at, step, w })` makes a list. `turns` move a bar in data units (`{ x, v, base, w }`), or into pixels: `{ box: [x, y, w, h] }` (rule, column, full ground), `{ door: 0..1 }` opens it like a door. `cut(bar, n)` cuts one bar in n pieces with the same sum, each piece can then be sent to its own place.
- **lines** `turns` with `{ rule: [x0, y0, x1, y1] }` makes it a horizon or an underline, `{ data: true }` brings it back.
- **dots** `{ data: [[x, y]], r, in, step, color }`; **ranges** `{ data: [[x, lo, hi]], draw, color }`.
- **notes** `{ on: ["trust", 6], say, side: "up", reach: 120, in, out }`: a leader from a point of the data to a word.
- **says** `{ say, x, y, size, align, in, out, color, last? }` in pixels; with `at: [x, y]` in data units it travels with the chart; `along: "trust"` sets it on the line; `within: "mad"` on a bar.
- **counters** `{ values: ["one", "a few", "enough"], ... }` words that roll in a column; figures only with `source`.

## Parts (`studio/src/v4/kits/plain-chart/`)
`<Chart film f />` draws everything. Single: `<Scene>`, `<Axis>`, `<Lines>`, `<Bars>`, `<Dots>`, `<Ranges>`, `<Notes>`, `<Says>`, `<Counters>`. Values for own code: `scaleAt(film, f)`, `headOf(film, f, name)`, `barAt(film, f, name)`, `valueOf(line, x)`.

## Tools
`tools/chart_check.ts` (scales that wobble, bars without a true base, words on lines, digits, missing note, contrast, reading time; writes `film.json`), then the family's `flow_check.py`, `flow_sound.py` (new: `trace`, a tone whose pitch is the data of the line), `flow_render.sh`.
