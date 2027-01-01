# Engine plan, motion-marked-word

One word stands still, marked; everything around it is cut. Film B designs against this file. Names below will not change.

## Look
- Text as true outlines, set by our own composer (kerning, ligatures, justify, hanging lists): the same numbers in the browser and in the check. No font loading, no dropouts.
- **The slot**: one place on the screen, `slot: { x: 540, y: 830, xh: 62 }` = middle of the word, its base line, its x height in px. Each page is scaled and moved by the real outline of its marked word until it sits there. x height 56 to 66: a word of six letters is about 320 px wide, a line of text about 20 letters across the frame.
- Running text sharp around the slot, softer to the edges. One flat marker behind the word. Stock: two to four tints of nearly the same brightness.
- A page need not be all one size: the word can sit in a headline over small text, or in a footnote under a huge title.

## Film file
```ts
export const film: Film = {
  id: "295-hinglish-marked-word", frames: 780,
  look: { paper: "#F6DFE0", ink: "#14204A", mark: "#FF8A1F", face: "newsreader" },
  slot: { x: 540, y: 830, xh: 62 },
  pages: {
    letter: { face: "newsreader", width: 1240, text: "Dear sir, ... [word] ...", paper: "#FBF3E2" },
    notice: { blocks: [{ text: "NOTICE", face: "franklin", size: 1.6 }, { text: "... [word] ... {second:other words} ...", size: 1 }] },
  },
  shots: [
    { at: 0, page: "letter", push: 0.02, marks: [{ on: "@", at: 2, len: 12 }] },
    ...run(40, ["notice", "letter"], [6, 5, 4, 4, 3]),          // hard cuts
    { at: 90, page: "notice", clear: { at: 110, len: 12, keep: ["@", "second"] } },
    { at: 150, page: "end", carry: 20 },                        // marked words that both pages have glide to their new place
  ],
  stage: [{ at: 120, len: 22, v: [540, 830, 130] }],            // the slot itself moves or grows, the page with it
  rest_from: 700, bed: [], sounds: [],
};
```
- **Page**: `text` or `blocks`; a block has `text, face, size` (1 = size of the block with the marked word), `width` px, `align` "l" "c" "r" "j", `leading` (times size), `x` px, `gap` above in sizes, `indent`, `track`, `rule`, `list`, `ink`. In the text `[word]` is the slot, called `@`; `{name:words}` is another phrase that can be marked, kept or carried. `\n` breaks a line.
- **Shot**: `at, page, push, soft, marks, clear, carry, edit`. `edit: { at, len, page }` sets the page anew in place: words slide to where the other text puts them, new words open their own gap (`not`).
- **marks**: `{ on, at, len, from, lead }`; without `marks` the slot is marked from the first frame. `lead: [[frame, px], ...]` stretches the mark to the left before a word is there.
- **Faces** by name, about twenty, each a small file in `kits/marked-word/faces/`, with a tool to add one from any open TTF. Lead film uses: garamond, courier, franklin, bodoni, zilla, barlow, aurore, oldstandard, jost. Film B may use: baskerville, newsreader, plexmono, worksans, alegreya, caveat, spectral, rokkitt, archivonarrow, formal.
- Check `tools/marked_check.ts`: registration to a fraction of a pixel, length of each cut, brightness steps between pages, every rest long enough to read, safe area, spelling list, digits, text that is never whole.
- Sounds: those of motion-ink-line plus `marker` (felt tip, `len`), `page` (a sheet cut in), `slip`.

## Lead film 294, so that B stays clear of it
White and grey, yellow green marker. Each page calls something else guilty. In the middle the mark grows to the left a little on every page, until "not" fits into it. End: small print whose marked words are the offer.
