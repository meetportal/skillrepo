# Engine plan: motion-long-page

One tall page in one coordinate system. Every letter is a glyph outline laid out in code (no DOM text), so a crop may be 0.4 or 14 times: always sharp, always measurable. A film is data in `film.ts`: a page of blocks on a baseline grid, a camera that is aimed at **words**, and events that happen to words.

Look: one paper tone, one ink, one paler tone of that ink (text not yet read), one accent. Flat. No paper texture, no page edge, no curl, no browser, no caret.

## Film file (names are fixed)

```ts
export const film: Film = {
  id: "275-hinglish-long-page", frames: 780,
  look: { paper: "#..", ink: "#..", pale: "#..", accent: "#..", font: "garamond" },   // playfair | sourceserif | garamond
  page: { w: 1400, margin: 120, cols: 12, gutter: 24, row: 12 },                       // row = baseline unit; every baseline sits on a multiple
  blocks: [ /* in reading order; each flows under the one before in its column unless `row` is given */ ],
  shots: [ /* camera */ ],
  acts: [ /* what happens to words */ ],
  rest_from: 690, bed: [], sounds: [{ f: 57, s: "tick", note: "D4", db: -24 }],
};
```

**Blocks** all have `id, col, span, row | gap, tone ("ink" | "pale" | "accent" | "paper"), layer`:

| kind | what | own props |
|---|---|---|
| `head` | display lines, own breaks with `\n` | `text size lead align wght italic fit` (`fit: true` sizes it to its span) |
| `para` | body, one or more paragraphs | `text size lead set ("just" / "left") indent hyphens drop` (drop cap over n lines) |
| `quote` | pull quote with hanging marks, rules above and below | `text size rules by` |
| `note` | footnote: short rule, mark, text | `mark text size` |
| `margin` | small note beside a word | `beside: "body/word" side text size` |
| `entry` | dictionary entry | `word parts sound cls senses[] example` |
| `list` | big numerals or words with one line each | `items: [{ n, text }] size` |
| `letter` | greeting, paragraphs, closing, drawn signature | `dear text close sign` |
| `rule` `band` `folio` `shape` | line, tinted field, running head and foot, one flat form (svg path) | `h / rows / text / d` |

Inline marks in any text: `*italic*`, `_small caps_`, `**bold**`, `^*^` raised footnote mark, `\u00AD` soft hyphen, `~` no-break space.

**Addressing words**: `"head"` a whole block, `"body/only matter"` the first place where these words stand in the block, `"body/words#2"` the second one, a list for several.

**Shots**: `{ at, len, on: "note/sent from", w: 860 | h | z, x: 540, y: 760, curve: "glide" | "hand" | "run" | "drop" | "cut", dip, creep, read: ["note/sent from"] }`. `w` is the width the words shall have on the screen, `x y` where their centre lands. `run` is an even reading speed, `dip` pulls back on the way so that a long trip shows the page, `read` names what a viewer has to read there (the check measures size, safe area, time).

**Acts**: `{ at, on, do, len, ... }`

- `set` words come in: `how: "lines" | "words" | "letters" | "rise"`, `frames: [...]` one per word for the voice
- `ink` pale words become ink as they are read (`frames`), `tone` to another colour
- `rule` a line under, `strike` through, `box`; `off` takes any of them away again
- `reset` the block gets a new text (`text`): words that stay glide to their new place, others close and open. For the corrected definition.
- `move` a block goes to another place and size of the page (`to: { col, row, k }`): headline and footnote can change places
- `follow` a sign (footnote mark) leaves its place, stays on the screen while the page runs, and lands on another (`to`)

**Layers**: `layer: { speed: 1.4, meet: 120 }`: the block travels faster than the page and stands exactly on its grid place at frame 120.

## Checks

`tools/page_check.ts`: line length, widows, orphans, hyphens in a row, word spaces of justified lines, rivers, grid, overlap; for each shot what is in the frame, its size, safe area, cut words, reading time. Writes `reels/<id>/film.json` for sound and `flow_check.py`.

## Already taken by film 274

Face: Playfair. Paper pale manila yellow, ink ultramarine, accent vermilion. Ideas: a headline of one repeated word, a footnote mark that is followed all the way down the page, a footnote to the footnote, headline and footnote changing places. For film 275 stay away from all four; the `entry`, `quote`, `list`, `margin`, `reset`, column `run`, drop cap and tinted `band` are free, also for signature use. Suggested face: `sourceserif` or `garamond`.
