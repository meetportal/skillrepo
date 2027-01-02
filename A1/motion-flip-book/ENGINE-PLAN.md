# motion-flip-book: engine plan

**Look.** One small thick book, seen from straight above or a little from the front, on one flat ground. Cover in one strong colour, warm thick pages, one soft light from top left. Everything printed is an outline and every point of it goes through the bend of its leaf, so type stays sharp on a turning page. Canvas, no textures, no 3D library.

**Two bindings.** `bound: "left"` (pages turn right to left) and `bound: "top"` (pages turn upwards: two wide pages one over the other fill a tall frame). **Film 320 is bound at the top, so film 321 should be bound at the left**, with close shots of one page.

Kit in `studio/src/v4/kits/flip-book/`, used as `<BookFilm film={film} f={f} />`. Everything is data in `film.ts`:

```ts
export const film: Film = {
  id: "321-hinglish-flip-book", frames: 800,
  look: { ground: "#D5D0C8", cover: "#16264A", paper: "#FFFDF8", ink: "#1B1B1B", second: "#F0532B", font: "name" },
  book: { bound: "left", w: 480, h: 640, blank: 10 },           // size of ONE page in px at zoom 1; blank: empty leaves at the end
  cover: { front: [text("...", ...)], inside: [...], back: [...], backInside: [...] },
  leaves: [
    { front: [text("Word", { x: 240, y: 330, size: 120 })], back: [...] },       // front is read before the turn, back after it, beside the next front
    ...run(24, (u, i) => ({ front: [draw(envelope(160, 110), { x: 100 + 300 * u, y: 300 })] })),   // drawings that move from page to page
  ],
  turns: [
    { at: 4, how: "open" },                                // the cover
    { at: 40, how: "turn", len: 14 },                      // one leaf
    { at: 70, how: "flick", n: 24, len: 80 },              // the thumb lets them go: speeds up, brakes
    { at: 160, how: "peek", to: 0.3, hold: 20, then: "back" },   // half turned, hides and shows; then "over" or "back"
    { at: 200, how: "stick", len: 40 },                    // does not want to, then goes
    { at: 250, how: "pair" },                              // two at once, the second falls back
    { at: 300, how: "back", n: 3 },                        // leafs back
    { at: 700, how: "close" },                             // rest of the book and back cover
  ],
  camera: [{ at: 0, v: [0, 0, 1], tilt: 12, rot: 0 }, { at: 60, v: shot("right"), len: 24 }],   // world point in the middle of the frame, zoom; 0,0 = middle of the spine
  rest_from: 700, texts checked by the tool, bed: [...], sounds: [...],   // paper sounds are made from the turns by themselves
};
```
Items on a page: `text(say, { x, y, size, align, font, ink, track, rot })`, `draw(form, { x, y, s, rot, ink, weight })`, `fill(colour)` (the whole page in a colour; zoom in and it is the next ground). Forms: envelope, letter, house, line, arrow, circle, box, bars, tick, cross, path. Page px, 0,0 top left as the reader sees the page, front and back alike.

Tools: `book_check` (names, order of leaves, what can be read when and how large, safe area), `flow_check`, `flow_sound`, `flow_render.sh`, `new_reel.py`, `font_outline.py` (any open font to the kit's outlines).
