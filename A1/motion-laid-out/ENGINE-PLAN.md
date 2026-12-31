# motion-laid-out: engine plan

Read this to design against; exact commands come in `ENGINE-READY.md`.

## Look
- Straight from above, plain ground. Things are flat drawings with one rule: solid body, at most two inner tones, one dark detail colour, corner radius 10, no outline. Every thing has one hard, flat shadow that falls to the lower right; it grows longer and paler when the thing is lifted. No blur, no texture, no gradient.
- Three or four colours for the whole family plus the ground. One of them is kept back for the thing that matters.
- Everything lies on a grid of square cells with one gap. A thing covers whole cells, so **every gap in a resting picture is the same number of pixels**. Drawings fill their footprint to the edge.
- **Words are pieces too.** A word gets cells like a thing; width and height are met exactly with the width axis of the face.
- Order is the default, one thing crooked is an event, a heap is a disaster.

## Film format: `film.ts`
```ts
export const film: Film = {
  id, frames, rest_from,
  look: { ground, shade, ink, paper, a, b, c, font: "mona" | "archivo" | "encode", wght: 700 },
  grid: { cell: 120, gap: 20 },                       // default for lays; a lay may have its own
  things: {
    env1: { kind: "envelope", body: "paper", mark: "a" },   // body, mark, dark: a name of look or hex
    key: { kind: "key", body: "b" },
    title: { word: "Order", color: "ink" },                 // a word is a thing
  },
  lays: {
    full: map(["TTTT", "eekk", "eepp"], { T: "title", e: "env1", k: "key", p: "pen" }),   // a picture of the layout in letters; "." is empty
    auto: pack(["env1", "key", ...], { cols: 6 }),          // solved for you, no holes if it can
    more: insert("full", "cup", { col: 2, row: 1 }),        // others make room, moving as little as they can
    less: without("full", ["key"]),
    line: row(["key", "pen", "cup"]),                       // one line, own sizes, equal gaps
    mess: heap(["env1", ...], { seed: 3, w: 900, h: 1200 }),// rotated, over each other, on purpose
    hello: spell("OK", [...ids]),                           // things gather into letters
  },
  acts: [ { at: 0, lay: "auto", how: "cut" }, { at: 40, lay: "more", how: "slide", step: 2, len: 14, order: "near", from: "right" } ],
  moves: [ { at: 90, id: "cup", x: 20, rot: 4, lift: 0, len: 10, curve: "stop" } ],  // one thing, added to its place in the lay
  sweeps: [ { at: 200, len: 24, dir: "right" } ],           // a straight edge pushes everything off; things push each other
  lens: [ { at: 0, v: [540, 960, 1], len: 20 } ],            // or follow: "cup"
  grounds: [["#...", 0], ["#...", 300]], rooms, bed: [], sounds: [],   // landings make their own sound unless quiet
};
```
`how`: `slide` (friction, stops dead), `drop` (from above, shadow closes), `push` (starts when the newcomer touches), `fall` (stands on edge, falls flat, domino), `turn` (flips over), `cut`.
Things that are not in the next lay leave by `out: "left" | "right" | "up" | "down" | "lift"`.

## Components
- `<Table film={film} f={f} />` draws ground, shadows, things, words. `under`, `over`: own drawings between or on top.
- `<Thing kind="cup" w={240} h={240} look={film.look} />` one thing alone.
- `<Sticker film f at x y w h ...>` label that lies on something, curls at a corner, is pulled off.
- `<Pocket>` a folder or box that things slide into: they vanish behind its front.
- `<Pane>` clear glass over one piece.
- `poseOf(film, id, f)` place, angle, height of a thing on a frame, for own drawings.

## Things (36 planned)
envelope openletter letter card stamp ticket tag label folder invoice book notebook pencil pen ruler eraser scissors clip pin tape key lock coin button cup plate spoon biscuit match matchbox comb spool leaf battery bell glasses disc cable magnet plate-sign (a name plate that carries text)

Recipe for a new one: one function `(w, h) => shapes`, silhouette first.

## Tool chain
Same as `motion-one-sheet`: `new_reel.py`, `lay_check.ts` (gaps, overlaps, reading time, edges, writes `film.json`), `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `voice_lines.py`.

## For film B
Take the face `archivo`; film one uses `mona`, periwinkle, cream, navy, and one chartreuse piece. Stay away from those, from museum labels, from a folder that swallows a heap and from "Please touch".
