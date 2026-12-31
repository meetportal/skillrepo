---
name: motion-long-page
description: Make a calm, exact brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one tall, beautifully set page is the whole film and the camera reads it. Headline, column, drop cap, pull quote, footnote, margin note, dictionary entry, list, letter; the camera moves down, across and close, words are inked as they are read, a sentence is set anew, a footnote mark falls down the page and the small print takes over the frame. True glyph outlines on a baseline grid, one paper tone, one ink, one accent, book and magazine typography. Use for a long scroll, reading camera, open letter, essay, manifesto, dictionary definition, footnote or small print joke, magazine page, big numeral list, typographic page film, with a voice or with sound only.
---

# motion-long-page

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, word times, notes, sheets and code are.

Examples: `reels/274-english-long-page` (an essay on words whose point stands in a footnote; one mark goes through the whole film), `reels/275-hinglish-long-page` (a contents page whose dots lead to spam; the unwanted words leave a solid block and become columns of their own). Starter: `studio/src/v4/starter-long-page/` (a page about tea, 20 s, uses every part once). Kit: `studio/src/v4/kits/long-page/`.

## When to use, and when not

- Yes: an argument with a beginning and an end; a hidden condition, a small print, a definition that is wrong; question and answer; a letter; anything where **where it stands on the page** is part of the meaning.
- No: a sheet that is folded or sent (`motion-one-sheet`), a text that somebody edits with a caret (`motion-live-edit`), a newspaper (`motion-newsprint`), a story book with pictures (`motion-fable-book`), letters that change form (`motion-living-type`), a red pen on a script (`motion-red-pen`).
- Test: print the page and pin it to the wall. Is it a good page without the film? Then the camera may read it.

## The look, as rules

1. **One page**, one coordinate system, from the first frame to the last. No cut to another page: what changes is set anew on this one.
2. **The page is really set.** Everything stands on the grid and is laid out at the start, also what the camera only passes. Body text is real text, worth reading on a paused frame.
3. **Flat.** Paper, ink, a paler tone for what is not read yet, one accent. No paper texture, page edge, curl, shadow, browser, caret.
4. **Few sizes, far apart.** Headline to body 6 to 12 times, body to footnote 1.5 to 2 times. Middle sizes only for the pull quote. The camera makes the rest.
5. **A crop is a composition.** At every stop one thing is large (100 px or more), one edge is a clean margin (left ink at x 90), and something of the page is cut off at the top or bottom, so that we feel it goes on.
6. **The place means something.** What nobody says stands in the footnote; doubt stands in the margin; what is certain is centred and alone.
7. **The page is seen whole once**, for 8 to 15 frames, before the turn.

| Thing | Value |
|---|---|
| Page | 1400 wide, margin 120, 12 columns, gutter 24 to 28, row 12; 4000 to 7000 high |
| Headline | fills the measure (`fit`), 300 to 420 page pixels, tracking -0.022 em, line distance 0.95 to 1.05 |
| Pull quote | 120 to 200; hanging quotation marks; own line breaks |
| Body | 30 to 48, line distance 1.35 to 1.45, 28 to 66 signs to a line |
| Footnote | 18 to 40, a rule of a third of the column above it |
| Zoom | 0.3 whole page, 0.75 headline, 2 to 3 body, 4 to 14 footnote |
| On the screen | key words 130 to 350, second line 50 to 100, nothing to be read under 44 |
| Word spaces of justified lines | 76 to 175 percent; the check complains above |
| Safe area | text to be read x 70 to 1010, y 270 to 1300; centre near y 780 |

## Motion

- Camera: 13 to 16 frames to a neighbour, 18 to 24 over a screen, 26 to 32 over the page. `glide` for all, `run` for even reading, `drop` for a fall, `hand` for one slow, meant move.
- Rest at each stop: 10 frames plus 6 per word. The camera stands still while something on the page moves, and the page stands still while the camera moves. Both at once only for one meant moment (the falling mark).
- Two quick stops, then a long one. Next to each other the zooms differ by at least 1.5 times, or the side of the frame changes.
- A trip over more than two screens needs `dip` 0.4 to 1.1, else the page is a flash. The kit blurs quick travels a little (`blur` of `<Page>`).
- Words come in the order of reading. With a voice: `frames` from `tools/voice_onsets.py`. Without: `each` 3 for words, 4 or 5 for lines, 1 for letters.
- What is already on the page is *inked*, not faded in: tone `pale`, then act `ink`. Use `set` for words that surprise.
- First 12 frames: a second line rises or the first words are inked. The end: the last thing (a mark lands, a word is inked) happens in the last second, then a rest of 15 to 28 frames; `flow_check` calls more than that a fault. No zoom that goes on for ever; `creep` (per cent of size a second) 1 to 2.5 for one stop at most; it takes from the margin, so aim 30 px further in.
- Ten seconds hold 4 stops, one `reset` or one fall, about 20 words; the last information stands for a third of it.

## From a line of copy to a picture

1. Write the page first, in full, as a page. Mark the 8 to 12 places the film needs. The rest is body text around them.
2. For each line ask, and stop at the first that works: **(a)** where on a page would this stand, and is that already the joke; **(b)** does the typesetting do what the word says (shorter gets shorter, late comes late, quiet is small); **(c)** does the same sentence set anew say the opposite; **(d)** does the size turn round, smallest print seen largest; **(e)** only the next paragraph, with a new side and size.
3. Plant early, pay late: a mark in the headline in frame 1 is the camera's way out at second 12.
4. Read aloud what the check prints under "what can be read when". That is the film.

| Line | Bad | Good |
|---|---|---|
| "Shorter." | the word fades in | "Shorter, shorter, shorter, shorter." is set anew as "Shorter." and the page moves up |
| "The part nobody talks about." | a new screen in another colour | the mark behind the headline falls down the whole page to the footnote |
| "It means something else." | two definitions side by side | sense a is struck out and set anew; the words that stay glide to their new place |
| "A quiet one." | small text on an empty card | the whole dark footnote stands there, one line is lit |
| "They never arrive." | a cross | the last word of the quote comes late, from the edge, along its line |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Mark falls down the page | here is the condition | 26 to 34 | act `follow` with a shot `curve: "drop", dip: 1` on the same frames |
| Footnote takes over | the small thing is the big one | 26 | `note` on a `band` with `bleed`, shot `w: 800` |
| Footnote to the footnote | dry, and never again | 14 | `margin` or `note` with `mark: "†"`, half the size; the mark leads the camera with `follow` |
| Headline and footnote change places | the order was wrong | 20 to 26 | act `move` with `how: "lines"`: each old line rolls up, the new one follows; what both texts share (the mark) stays |
| Letters let into a word | almost the same, but right | 16 | joints in the word (see marks inside a text) and `reset`: you@brand.co becomes you@**get**brand.co |
| Heat, dusk, tide | it fills | 40 to 60 | `band` with `grow: "up"` and `turns`, act `draw` with `curve: "run"` |
| Definition is corrected | not that, but this | 10 and 20 | `entry`, `strike`, then `reset` |
| Text gets shorter, page moves up | less | 15 | `reset` of a flowing block |
| The whole page | all of it, one thing | 20, rest 10 | shot on `["label", "foot"]` with `h: 1560` |
| Column runs evenly | on and on | 40 to 90 | shot `curve: "run"` |
| Words are inked as they are read | now, this | 5 each | `tone: "pale"`, act `ink` with `frames` |
| One line lit in a dark field | quiet, alone | 6 | band `ink`, tone of the rest near the band, `ink` to `paper` |
| Word comes late | not here yet | 14 | `set` `how: "slide", from: 900` |
| Paragraph of one word | full stop | 14 | `head` in the body column, `w: 520` |
| Printed upside down | the answer | 14 | `upside: true` |
| Headline line by line | insisting | 13 a line | `fit: "each"`, `set` `how: "lines"` |
| Margin note | by the way | 18 | `margin` with `beside: "body/word"` |
| Mark becomes a full stop | no condition left | 17 | `follow` from `"n/*"` to `"n/."`, the text ends `"works\|."` |
| Leader dots run | where it leads, how long it takes | 14 to 50 | `index`, act `draw` on `id.dots1`; `wait` full rows of dots |
| Words leave a block and stand in another | sorted, set apart | 40 to 60 | `move` with `carry`, holes by `without: ["cold"]` |
| Drop cap | it begins | - | `drop: 3` |
| Struck out | no | 10 | `strike` |
| Line under one word | this one | 11 | `rule`; `off` with `what: "rule"` takes it away |
| Coloured field behind words | marked | 12 | `field`, `box` |
| Big words with one line each | first, then | 40 | `list`, `rules: true` |
| Signature | a person stands behind it | 28 | `letter` with `sign`, act `draw` |
| Slow words, quick sheet | depth without shadow | - | `layer: { speed: 1.4, meet: 120 }` |

Taken by the example film, do not repeat as a signature: a headline of one repeated word whose mark falls to a blue foot, and comes back as a poster, and ends as a full stop (274); a contents page with leader dots, and "cold email" that leaves a solid block for paragraphs of its own (275). Taken palettes: manila, ultramarine, vermilion (274); lilac, bottle green, rani pink (275); celadon, aubergine, rust (starter). From the references, never rebuild: white condensed capitals running on black, a black-on-white entry whose word becomes a pictogram, black capitals under a white sheet on grey, a mail window.

## Six structures

1. **The footnote.** Headline, body, the mark, the fall, the real thing, back up (274).
2. **Question, no.** Three short questions with the same answer, each in another corner and size (a large question with a tiny answer, then a small one with a huge answer, 275); then one paragraph that explains, read line by line; then the answer changes.
3. **The entry.** One word, its sound, its class; meaning a is what everybody thinks; it is struck out; meaning b; the example sentence is the brand.
4. **The letter.** To a kind of reader. One line, one line, a paragraph of one word, the closing, the name.
5. **The list.** "First" huge and cropped, "Second" on the other side; the last one small, alone, and held twice as long.
6. **The contents page.** Every entry leads to the same place; one entry leads elsewhere (275). Or **the column**: it runs evenly; a gap in it is the turn; it slows down at one line and stops on the name.

## Colour, type, sound

- Paper has a colour of its own (manila, celadon, pale rose, grey blue), not white. Ink is a real colour, dark enough for 7 to 1 on the paper. `pale` is 2 to 2.6 to 1: seen, not read. The accent marks one kind of thing only (marks and rules), and gets a lighter brother where it stands on ink.
- A second ground is a `band` across the page, not a cut. At most two in a film.
- One family: `playfair` (sharp, magazine), `sourceserif` (clear, editorial), `garamond` (old book, warm). Each has a text cut and a headline cut (`cut` 0 to 1; heads 1, body 0), italics, true small caps. Phonetic signs: all in `garamond`, most in `playfair` (no ː), few in `sourceserif`; the error names the missing one. Body seen very large looks wide: give it `cut: 0.3`.
- A sign or a part of a word in another colour: cut it off with `|` ("sentence|.") and address it: `{ at: 90, do: "ink", on: "h/.", to: "accent" }`. A `tone` is `ink`, `pale`, `accent`, `paper` or a hex colour.
- Kerning by eye: `pairs: { "Wo": -0.03 }`. Look at every headline at full size.
- Another face: `tools/type_cuts.py` makes one file from the two variable fonts; add it with `addFace("name", json)` at the top of `film.ts`, licence into `studio/public/fonts`.
- Sound is dry and small: `sheet` while the camera travels, `crease` when a line is set, `tick` for words, `drag` for rules and strikes, `pluck` for the mark (a note of its own that returns), `stretch` with `to` for a fall, `deep` or `thud` where it lands. Others: `tap click key pop glass air land pat stamp rim`. One key; the bed changes chord with the ground and is silent for the joke; about -36 dB under a voice, -46 to -50 without. The same `db` is not the same loudness: long sounds (`stretch`, `drag`, `air`) and `deep` need 6 to 10 less than `tick` or `pluck`. No voice: stops on a pulse of 32 to 40 frames, a motif of three notes, a rest before the turn.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the example again: put the tracks named in its `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The page as text, in order, with places marked. Voice cut, word starts.
2. `new_reel.py`, blocks into `film.ts`, `page_check --lines` until the setting is clean: hyphens, sizes, spans. Then shots, then acts, then sounds. `page_check --fit <block>` finds the size and span that set a justified text best; `--lines` also prints the rows of all blocks.
3. Four stills at full size: first frame, whole page, signature, end. Would you hang them up?
4. Draft, sheet of 6 frames a second, every trip frame by frame; a fresh critic with stills and the rules above. Expect two or three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check 1 s, 16 stills 15 s, a draft of 28 s film 30 s, final with both copies 2 minutes. A film one to two hours, most of it words and frames.

## Commands

```bash
cd A1/motion-long-page        # from the root of the repository
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless fonttools brotli uharfbuzz
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# new film; look at the starter first
.venv/bin/python tools/new_reel.py --from long-page --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/page_check.ts src/v4/reel<NN>/film.ts --lines        # or --fit <block>; setting, stops, what can be read when; writes reels/<id>/film.json
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90        # jpg; FORMAT=png SCALE=1 for full size
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
ffmpeg -i out/v4/<NN>_draft.mp4 -i out/v4/<NN>_mix.wav -c:v copy -shortest /tmp/listen.mp4            # a draft with sound
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 7 -vf "fps=6,scale=170:-1,tile=11x4" -frames:v 1 /tmp/sheet.jpg   # ten seconds: -t 10, tile=11x6
```
Exit code 1 of a check means a line that starts with FAULT. NOTE is a question to your eye.

## How the kit thinks: `film.ts`

```ts
export const film: Film = {
  id, frames: 540, look: { paper: "#E3E9DF", ink: "#3B1F2B", pale: "#B9BDB2", accent: "#A8481F", font: "garamond", wght: 600, tight: -0.022 },
  page: { w: 1400, margin: 120, cols: 12, gutter: 24, row: 12 },
  blocks: [ { id: "head", kind: "head", row: 12, fit: true, text: "Leave it^*^" }, { id: "body", kind: "para", span: 7, gap: 8, size: 40, text: "..." } ],
  shots: [ { at: 0, on: "head", w: 900, y: 760, read: "head" }, { at: 60, len: 24, on: "body/only matter", left: 90, w: 860, read: "body/only matter" } ],
  acts: [ { at: 70, do: "rule", on: "body/matter" } ],
  rest_from: 460, bed: [{ from: 0, to: 540, chord: ["D2", "A2"], db: -46 }], sounds: [{ f: 70, s: "drag", len: 10, db: -24 }],
};
```
- **Units**: `size`, `w`, `margin`, `from` are page pixels; `row`, `gap`, `lead`, `air`, `pad`, `rows` are rows of the grid; `track`, `indent`, `hang` are em. In shots everything (`w h x y left right top base`) is **screen** pixels. All times are frames. `rest_from` is the frame when the last information can be read: at least 75 before the end, a third of the film with `--scene`.
- **Place** of every block: `col` (from 1), `span`, and `gap` rows under the block before (from its last baseline to the next capitals), or a fixed `row`, or `under: "id"`. `tone`, `k` (scale), `layer`, `font`, `upside`, `gone: true` (not there until a `move` says `gone: false`).
- **Marks inside a text**: `*italic*`, `_small caps_`, `**bold**`, `^*^` raised mark, `~` no-break space, `|` a joint inside a word without a space (`"you@|yourbrand.co"`: two words for acts and resets), `\n` line, `\n\n` paragraph, `\\*` a plain star. A mark is a word of its own: `"head/*"`.
- **Words are addressed** by what they say: `"body/only matter"`, the second place `"body/words#2"`, a block `"body"`, a part `"word.a"`, several in a list. Case and punctuation do not count. A wrong address is an error that prints the text.
- **Shots**: the first is the opening. `on` what is looked at (missing: the same as before), one of `w`, `h`, `z` for the size, `x y` for the centre or `left right top base` for an edge; `len curve dip creep`; `read` what has to be read there; `crop: true` if words are cut on purpose.

| Block | Example |
|---|---|
| `head` | `{ id: "h", kind: "head", text: "Put the\nkettle on", fit: "each", lead: 4 }` (`fit: "each"`: `lead` is the space between lines in rows; else `size`, `lead`, `align`) |
| `para` | `{ id: "b", kind: "para", span: 7, size: 40, drop: 3, hyphens: ["wa-ter"], text: "..." }`; `set: "left"`, `columns: 2`, `air: 2` between paragraphs instead of an indent, `label: "a"`, `hang: 1.2`, `caps: true` |
| `quote` | `{ id: "q", kind: "quote", size: 160, text: "“Leave it\nalone.”", by: "Every cook", byGap: 5, rules: false }` |
| `note` | `{ id: "n", kind: "note", mark: "*", rule: 0.3, hang: 0.72, size: 26, text: "Then turn it off." }` |
| `margin` | `{ id: "m", kind: "margin", beside: "b/water", col: 9, span: 4, size: 28, text: "Cold." }` |
| `entry` | `{ id: "e", kind: "entry", word: "steep", fit: true, parts: "steep", sound: "/stiːp/", cls: "verb", senses: ["...", "..."], example: "...", text: 54, hang: 1.3 }`, parts `e.word e.parts e.sound e.cls e.a e.b e.example` |
| `list` | `{ id: "l", kind: "list", size: 230, text: 54, rules: true, items: [{ n: "One", text: "Boil it." }] }`, parts `l.n1 l.t1 l.rule1` |
| `letter` | `{ id: "p", kind: "letter", dear: "Dear kettle,", text: "...", close: "Yours,", sign: "M4 30 C...", signBox: [100, 40] }`, parts `p.dear p.text p.close p.sign` |
| `index` | `{ id: "i", kind: "index", size: 112, air: 5, items: [{ t: "Invoice", to: "spam.", wait: 1 }] }`, parts `i.t1 i.to1 i.dots1` (a shot over a whole line: `on: ["i.t1", "i.to1"]`); `toTone`, `dotTone`, `toSize` (a larger answer), `dot`, `step` |
| `folio` | `{ id: "f", kind: "folio", left: "Notes", right: "Tea", size: 26 }`, parts `f.l f.m f.r` |
| `rule` `band` `shape` | `{ id: "r", kind: "rule", weight: 3 }`, `{ id: "g", kind: "band", around: ["n"], pad: 30, bleed: true, tone: "ink" }` (or `row`, `rows`; `grow: "up"`, `turns: "paper"` = what stands on it changes tone exactly on its edge; a whole page: `row: -80, rows: 900, bleed: true`), `{ id: "s", kind: "shape", d: "M0 0H10V10Z", box: [10, 10], span: 2 }` |

| Act | Example |
|---|---|
| `set` | `{ at: 60, do: "set", on: "q", how: "words", each: 3 }`; `how`: `words letters lines rise slide cut`; `frames: [60, 66]` one for each word (for `lines` one for each line); a frame below 0: there from the start; `each: 0`: all at once |
| `ink` | `{ at: 60, do: "ink", on: "b/only matter", to: "ink", each: 5 }`; also rules, dots, bands: `on: "i.dots1"` |
| `rule` `strike` `field` `box` | `{ at: 80, do: "strike", on: "e.a", tone: "accent" }`; away with `{ at: 120, do: "off", on: "e.a", what: "strike" }` |
| `off` | `{ at: 90, do: "off", on: "q", how: "lines" }`; words go; `cut`, `fade` |
| `draw` | `{ at: 90, do: "draw", on: "p.sign", len: 28 }` |
| `reset` | `{ at: 100, do: "reset", on: "e.a", text: "to make tea with patience", len: 20 }`; blocks under it follow; new words take the tone the old ones had; `how: "lines"` for a headline |
| `move` | `{ at: 100, do: "move", to: { h: { text: "New" }, b: { gone: true }, n: { row: 40, k: 3 } }, len: 24, each: 1 }`; several blocks at once; `how: "fade"` or `"lines"`; also `row col span tone without`; `carry: true` or `["a", "b"]`: words that change blocks travel, `edge: { band, inside, outside }` turns their colour on the edge of a band |
| `follow` | `{ at: 200, do: "follow", on: "h/*", to: "n/*", len: 30, x: 540, y: 640, size: 600 }`; `x y size` on the screen while it travels, `lift` and `land` its first and last frames (16), `tone`, `toTone` (keeps it after landing), `keep: true` (also stays where it was) |

Component: `<Page film={film} f={f} blur={0.32} under={svgInPagePixels}>{svgInScreenPixels}</Page>`. For own drawings: `camera(film, f)` gives `{ cx, cy, z }`, `toScreen(cam, x, y)` gives `[x, y]`, `boxFor(stateAt(prepare(film), f), "body/word")` the box of words in page pixels as `{ x0, y0, x1, y1 }` (ink left and right, capitals to baseline), `poses(film, f)`, `ease("glide", f, at, len)`, `tint(a, b, t)`.

## Checks and traps

- **Loose line**: run `--fit`, allow a break near it (`hyphens`), or rewrite; with fewer than 34 signs to a line use `set: "left"`. A word in `hyphens` is written small, with all its breaks.
- **The page must not shift under the camera.** A `reset` or `gone` moves everything that flows below. If the camera stands there, give that block a `row` in the same `move`.
- **An address counts at the frame of its act.** After a `reset` or `move` the new text and its blocks are addressed, also on the same frame: a `strike` stands before it, an act on a `gone: true` block at or after its `move` (then use `frames` for later words). `at: 0` or less with `len: 1` sets a state before the film.
- **A text that gets longer** in a `reset`: the shot was framed on the old one. Aim with a second shot on the frame of the `reset`.
- **A swap nobody may see** goes into the middle of a trip: `move` 3 frames after the shot starts, `len: 2`.
- **All stops look alike**: the most common fault. Change size, side and the number of words; print the four stills side by side.
- "can never be read whole": the crop is too large, the words come too late, or the next shot starts too soon. The line says which.
- "runs ... px in one frame": more `dip`, more frames, or shorten the page between.
- Text in `read` that comes with the voice needs 8 frames after its last word; silent text 10 plus 6 per word.
- **One frame without type.** The browser now and then draws a frame of a quick travel without part of the letters (two of three finals of 275). Only `flashes` and `dropouts` on the finished file show it: run both after the last render, render again if one frame differs by thousands. A few hundred on the edge of a field is rounding.
- **Two renders at once** of one film ruin the file; the script refuses.
- **Empty lower third**: let the next block, the band or a column begin there, pale. It is a page; it goes on.
- `flow_check` with the video finds what the data cannot: no movement in the first 0.4 s (small words are not enough; a line has to rise or the camera move) and a frozen end (a recoloured full stop is too small to count). Run `page_check` first: `flow_check` reads what it wrote.
- Digits are refused by `flow_check`: write numbers as words. Small caps have no accents in some faces; the error names the sign.
- `boxFor` a mark (`*`) is only the mark. A shot on it alone needs `z` or a small `w`.

## Other subjects

- **A library, "Overdue."** An entry: *overdue*, adj. a: "late". Struck out. b: "loved". Example: "Your books are overdue. So are you." The last line is the opening hour. Pale rose, bottle green; Source Serif.
- **A small vineyard, open letter.** "Dear rain," Three lines of thanks, one of complaint, a paragraph of one word: "Enough." Signature drawn, and under it a footnote: "Not you, sun." Grey blue, claret, straw; Garamond.
- **A night school, "What you will need."** A list: "A pen." "A chair." "A reason", each larger than the one before; the margin note says "We have chairs." The column runs, and the last item stands alone and small: "Tuesday." Bone, ink violet, orange; Playfair.
