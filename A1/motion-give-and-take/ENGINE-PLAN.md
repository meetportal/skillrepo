# Engine plan: motion-give-and-take

**Idea.** A row of circles shares ONE length. By default that length is the width of the frame itself (1080, edge to edge), so the fixed sum is seen without a drawn frame: who grows pushes the others against the edges. Everything is data, exact in every frame, drawn as outlines on one canvas.

**Look.** One flat ground, two or three flat colours, a colour stands for one thing in the whole film. Circles touch in one point, never overlap, never a gap. The word is in the one that has room.

## film.ts

```ts
export const film: Film = {
  id: "329-hinglish-give-and-take", frames: 780,
  look: { ground: "#...", ink: "#...", tones: { big: "#...", small: "#..." }, on: { big: "#...", small: "#..." }, font: "...", wght: 800 },   // on: ink of words in a circle of that tone
  rows: [{
    id: "row", x: 540, y: 800, length: 1080, angle: 0,         // middle of the row; 90 stands upright; bend: 1 closes it to a ring
    circles: [{ id: "a", tone: "big", share: 3 }, { id: "b", tone: "small" }, { id: "c", tone: "ground" }],   // share: any numbers, the kit makes them add up. tone "ground": an empty place that pushes like the others
    keys: [
      { at: 20, len: 22, give: { a: 0.8 } },                   // a gets 0.8 of the line, the others share the rest as they did before
      { at: 60, len: 22, give: { a: 0.5 }, from: ["b"] },      // only b pays (or receives)
      { at: 90, len: 24, even: true },                         // all the same
      { at: 120, len: 24, shares: { a: 1, b: 2, c: 2 } },      // all anew
      { at: 150, len: 24, wave: 4, even: true },               // wave: each starts 4 frames after the one before, always adding up
      { at: 200, len: 26, off: { a: -420 } },                  // a steps out of the line (px across it, minus is up); the rest close up under it in exact contact and grow
      { at: 240, len: 24, angle: 90, length: 1920, x: 300 },   // the row itself: x y angle length bend
    ],
  }],
  words: [{ in: "row.a", say: "All in.", at: 30, out: 90 }],   // fitted to its circle, grows and shrinks with it
  texts: [{ say: "…", x: 70, y: 420, size: 120, align: "l", at: 10, out: 80 }],   // free; where circles cross it, it changes its ink
  flood: [{ at: 600, len: 20, of: "row.a" }],                  // that circle grows to be the ground; back: true shrinks the ground into it
  view: [{ at: 300, len: 30, to: "row.a" }],                   // camera: x y zoom, or a circle
  sing: [{ of: "row.a", at: 20, len: 22 }],                    // tone whose pitch is the size
  rest_from: 690, bed: [], sounds: [],
};
```
Also: `by: "area"`; a row in a row (`in: "row.a"`, its length is the diameter of that circle); `letters: "ALLIN"` one letter a circle; curves with `try` (an attempt that comes back), `greedy` (slow, then all at once), `glide`, `hand`, `soft`, `snap`, `even`, `cut`.

**Component**: `<Row film={film} f={f} />`. **Check**: `bun ../tools/row_check.ts src/v4/reel<NN>/film.ts` from `studio/` (sum, contact, word size when it can be read, names, safe area, sound on trades). Other tools as in motion-ink-line.

## Who takes what

Film 328: row over the full width; "All in." in one circle, an EMPTY circle (tone ground) takes everything; the big one steps out of the line upwards; five small ones, one word each in a wave; "All in" comes back as one letter a circle. Film B please stays clear of these five moments; free for you: something oversized forced INTO the line (`off` to 0: the others are squeezed aside in exact contact), one that will not give (`try`), upright row, ring, row in a row, sharing by area, circle as ground.
