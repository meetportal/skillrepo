# motion-live-edit: engine plan

A text is being worked on; the edits tell the story. **A film is one data file, `film.ts`: the first text, the people, the list of edits, the camera.** The kit computes every frame from it (pure function of the frame, exact outlines, no DOM text). You draw nothing yourself unless your film needs something of its own.

## Look
Plain ground, no window, no toolbar, no paper edge, no list of files. One text face, 96 to 150 px for the working text. Ink, a paler ink for what is not yet or no longer meant, one or two editor colours. Caret, selection with two small handles, pointer, name flag and note are drawn by us. An editor colour belongs to a person, never to decoration.

## Film file (`studio/src/v4/reel<NN>/film.ts`)
```ts
export const film: Film = {
  id: "257-hinglish-live-edit", frames: 800, rest_from: 720,
  look: { ground: "#F3D5CB", ink: "#33202B", pale: "#C9A9A2", font: "newsreader", size: 118, wght: 480, lead: 1.24, x: 90, width: 900, align: "l" },
  cast: { a: { name: "left", color: "#D9411E", hand: "quick", flag: "active" } },
  text: [{ id: "one", say: "We send cold email" }],              // paragraphs; may have size, wght, gap, align, tone: "pale", font, italic
  edits: [ ... ], view: [ ... ], sounds: [ ... ], bed: [ ... ],
};
```
### Edits, `{ at, by, <verb> }`, `at` is the first frame of contact
| Verb | Meaning |
|---|---|
| `type: "text"` with `after:`/`before:` some words, or `line: id` (its end), or nothing (own caret, or over the own selection) | typed with human rhythm. In the string `<` is one backspace, `\|` is a thinking pause. `pace` frames a key, `end` frame of the last key, or `words: [frames]` one start per word, from the voice |
| `erase: 6` or `erase: "words"` | backspaces from the caret, or takes these words back from their end |
| `cut: "words"` | gone at once |
| `select: "words"`, `len` | pointer goes there, drags over them, over line breaks too. `select: null` lets go |
| `put: "words"` with a place | appears at once (paste) |
| `open: "id"` with `after: "id"`/`before: "id"` and `type` | new paragraph between the others, they glide apart |
| `split: "id"` with `after: "words"`; `join: "id"` | return key; and back |
| `drag: "words"`, `after`/`before`, `len` | lifted, carried, dropped; the text closes and opens |
| `strike`, `mark`, `blot`, `pale`, `light`, `tint`: `"words"`, `len` | struck through, highlighter, covered, dimmed, lit in reading order, editor colour. `clear: "words"` takes them off |
| `keep: "words"` | everything else is blotted out (`how: "blot"`) or dimmed (`how: "pale"`) |
| `note: "text"`, `on: "words"`, `out` | comment with its own typing; the text makes room. `add: "more", to: noteId` |
| `undo: n` | the last n edits go back, letters return to their old places |
| `click: "words"` / `goto: [x, y]` / `enter` / `leave` | caret placed; pointer rests; person comes and goes |

Words are found as they stand at that frame; `line: "id"` and `nth: 2` narrow the search. Not found is an error with the text as it stands.

### Camera, `view`
`{ at, to: "all" | "words" | "#id" | [x, y], zoom, len, y }` or `{ at, follow: "a", zoom }`. Default: the whole text, centred near y 800.

## Components
`<LiveEdit film={film} under over />` the whole film; `<Page film f>` only the text world; `<Caret>`, `<Pointer>`, `<Flag>`, `<Note>`, `<Mark>`, `<Letters>` single parts. Helpers: `stateAt(film, f)` (text, letters with place, carets, selections), `boxOf(film, f, "words")`, `keysOf(film)`, `typing(text, opts)`, eases.

Faces: `newsreader` (serif), `literata` (serif, sturdier), `rethink` (sans). **Film A takes newsreader.** More with `tools/type_outlines.py`.

## Tools
`tools/edit_check.ts <film.ts>`: runs in a second; missing words, reading time, size and safe area after the camera, jumps in the reflow, flags and notes that cover text, contrast, digits; prints the text as it stands after every edit; writes `film.json` for the sound, with key, click and note sounds made from the edits (`sounds` only adds to them). The rest as in motion-one-control.

## Film A takes
Two carets that write one sentence from both ends; words typed into the wrong window and a note about it; two lines that become one. Shell pink, maroon ink, vermilion and bottle green. Please choose others.
