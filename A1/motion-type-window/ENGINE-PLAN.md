# motion-type-window: engine plan (lead, for film B)

Words are HOLES in flat sheets. Behind the sheets lies one world, fixed to the screen. When a word moves, the world does not; two words that share a world show parts of the same picture.

## Look
One very heavy face (three to choose from in the kit: a grotesque with a width axis, a round wide one, a soft heavy one; the lead's film takes the grotesque, B must take another). Words fill about 940 px. Flat sheets. A drawn world in 2 to 4 flat colours that all stand clearly off the sheet.

## A film is data: `studio/src/v4/reel<NN>/film.ts`
```ts
export const film: Film = {
  id, frames, look: { font, wght, ground, ink },
  worlds: {                               // drawn behind everything, screen fixed
    sea: { kind: "water", colors: [...], speed: 3, tilt: 0, rate: [{ at: 8, to: 0, len: 5 }] },   // rate = time of the world: 1 runs, 0 paused, -4 rewinds
    sky: { kind: "sky", ... },            // bands, sun disc, flat clouds
    text: { kind: "rows", text: "...", ...}, tone: { kind: "blend" | "stripes" | "flat", ... },
    mine: { kind: "own", colors: [...], draw: (f, t) => <g/> },         // B: your sky goes here, colours are declared for the check
  },
  scenes: [{
    id: "a", from: 0, to: 300, ground: "#hex" /* or { world: "sea" } */,
    sheets: [{ id: "front", color, box: [0, 900, 1080, 1100], keys: [{ at, y, len }] }],         // back to front, optional
    cuts: [{ id: "email", say: "EMAIL", x: 540, y: 900, w: 940, h: 420, world: "sea", on: "front", in: 0, out: 200,
             how: "blind" | "cut", keys: [{ at, x, y, s, rot, len, curve }],
             open: [{ at, after: 2, by: 300, len, world: "sky" }],       // letters part, the gap is a window; by: 0 closes
             letters: [{ at, n: [0], dx, dy, len }] },
           { id: "sun", shape: "disc" | "box" | "arch" | "play" | "pause" | {path}, x, y, w, h, world }],
    says: [{ say, x, y, size, color, in, out, words: [frames], keys }], // small solid type on the sheets
    lens: [{ at, x, y, z, len, curve }],
  }],
  passes: [{ at, len, from: "a", cut: "email", letter: 2, into: "stroke" | "counter", to: "b" }],  // the view goes through the letter; the next scene is already seen in it
  rewind: [{ at, len, from, to }],                                       // the film itself runs back
  thread: optional line in a world that runs behind several words: { d, from, to, width, color }
  rest_from, bed: [], sounds: [{ f, s, note, db }],
};
```
`x` is the ink centre, `y` the baseline, `w` ink width, `h` cap height: the kit finds size and letter width.

## Components
`<Windows film={film} f={f} />` draws all. Single parts: `<World>`, `<Cut>`, `<Say>`. Pure functions for own code: `cutAt(film, "id", f)` gives box and letters on screen, `holeIn(line, letter, "stroke" | "counter")` the widest free place in a letter, `rate`, all curves `(f, at, len)`.

## Check
`bun ../tools/window_check.ts src/v4/reel<NN>/film.ts`: word against world contrast (each world colour against the sheet), the word whole at rest, pass ends exactly on the new ground, safe area, reading time, writes `film.json` for flow_check and flow_sound.

## Lead's film (260), stay clear of it
Lilac sheet, one green water behind EMAIL, INVOICES, OFFER LETTERS, SUPPORT REPLIES = one domain; black rises from SPAM through all words at once; the film runs back; EMAIL gets a water of its own that is warmed to orange; IN / BOX parts and takes it in; through the O into nothing. Pause and play are the time of the world. B: sky, kite string, no water, no rising level, no rewind, light and different ground, another face.
