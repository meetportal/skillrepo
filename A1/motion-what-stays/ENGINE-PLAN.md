# Engine plan: motion-what-stays

One text, really set, fills the frame. Flat bars cover it; the words nobody covered are the sentence. A film is one data file, every frame is computed from it. Names below are fixed; film B can design against them now.

## Look
- One ground, one ink, **one bar colour**. Bars are exact flat rectangles, square ends, a little higher than the letters, a hair of ground between two lines. Neighbouring covered words share one bar.
- An open word never moves until it is *gathered*. Nothing is typed, deleted, struck, highlighted, blurred or faded.
- Text comes and goes only by a bar: it passes and leaves words behind, or takes them with it.
- Working text 72 to 110 px, 40 to 70 words, 11 to 15 lines. Gathered sentence 130 to 330 px.

## `film.ts`
```ts
import { Film } from "../kits/what-stays";
export const film: Film = {
  id: "307-hinglish-what-stays", frames: 780,
  look: { paper: "#FAF7F0", ink: "#111111", bar: "#1F45E0", on: "#FAF7F0", face: "<face>" },   // on: letters that stand on the bar colour
  texts: {
    page:  { text: "One long text ...", x: 80, y: 300, width: 920, size: 92, leading: 1.16 },   // x, y = left edge, first base line
    offer: { text: "Start free", x: 80, y: 1100, width: 920, size: 90, from: 700 },             // from: does not exist before
  },
  reads: {                                   // hidden sentences, in reading order; the kit finds the words
    truth: "sent from your main domain(s)",  // (letters) in brackets stay covered inside an open word
    brand: "(e)mail in fra(nk).",
    second: "the#2 dog",                     // #2: the second "the" counted from the word before
  },
  acts: [ ... ], view: [ ... ], rest_from: 690, bed: [...], sounds: [...],
};
```
## Acts (`do`)
| do | props | what |
|---|---|---|
| `cover` | `at, but: "truth"` or `words: "main"` or `lines: [0, 3]`; `order: "read" "lines" "edges" "middle" "back" "mixed"`, `step` frames between bars, `len` frames a bar, `by: "word" "run" "line"`, `hand: "hand" "machine"`, `from: "l" "r"`, `except` words that come later | bars slide over |
| `open` | `at, words` or `read` or `all: true`, same timing props | bars slide off |
| `swap` | `at, to: "second"`, timing props | what must be shut is shut, what must be open is opened, nothing else moves |
| `shift` | `at, len, from: "separate", to: "main"` | one bar leaves a word and lands on another, changing its length on the way |
| `peek` | `at, words, hold` | a bar goes half off and shuts again |
| `join` | `at, len, how: "up" "out" "lines"` | all bars grow into one field: the next ground; open words change to `on` exactly at the edge |
| `split` | `at, len` | the field falls back into its bars |
| `gather` | `at, len, step, read, lines: ["sent from", "your main domain"], x, y, size, align, leading, track` | open words leave their place and close up into lines |
| `home` | `at, len, step` | gathered words go back to where they stood |
| `pass` | `at, len, text: "offer"`, `words` | a bar runs through and leaves the words behind |
| `take` | `at, len, text or words` | a bar runs through and takes them with it |

Every act has `in: "page"` (default: the first text).
`view: [{ at, len, v: [x, y, zoom], curve }]`, or `on: "words"` with `zoom`: the page comes closer about these words.

## Tools
- `tools/find_hidden.ts`: is a sentence in a text, in order? which word is missing and between which words it must be written; letter mode for a name hidden across words.
- `tools/stays_check.ts`: names, contrast, safe area, reading time of every state ("when what can be read"), order of the eye, number of bars a second, letters cut by a bar. Writes `reels/<id>/film.json`.
- The usual `new_reel.py`, `flow_check.py`, `flow_sound.py`, `flow_render.sh`, `voice_lines.py`, `voice_onsets.py`, `flashes.py`, `dropouts.py`, `qa.py`, and `make_face.py` for one more typeface.

## What film A takes, film B please not
The cure is in the same text as the warning, one bar moves from one word to its neighbour; the brand name is hidden in letters of the text; a narrow serif; bars that grow into the whole ground. B: a sans, other layout (not flush left at the same size), another signature.
