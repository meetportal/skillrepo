---
name: motion-marked-word
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one word stands still in the middle of the frame, marked with a flat highlighter, while the texts around it are cut, page after page, each in another typeface and setting (law, recipe, letter, notice, poem, invoice, small print). Exact register by the real outlines, hard match cuts that do not flicker, a marker drawn with a hand's speed, a small word that changes its neighbour (not), marked words that stay when all other text goes. Use for match cut on a word, text match cut, highlighted word, highlighter, marked word in running text, marker in a paragraph, page flicker, type montage, "the same word everywhere", small print, a word that changes its meaning, with a voice or with the sound of cuts only.
---

# motion-marked-word

> This folder is complete: `studio/` and `tools/` beside this file hold everything the skill calls, and every path below starts here. The spoken takes of the example films are not in it (see Voice); their cut lists, notes, sheets and code are.

Examples: `reels/294-english-marked-word` (every page finds something guilty; the marker grows a little every day until "not" fits in), `reels/295-hinglish-marked-word` (every letter ends with the same word; who stands behind it decides everything). Starter: `studio/src/v4/starter-marked-word/` (late, not late, 18 s, every part once). Kit: `studio/src/v4/kits/marked-word/`. All faces on two sheets: `gallery.tsx` (Commands).

## When to use, and when not

- Yes: one word that everybody uses and that means something else each time; an accusation, a promise, a name, a price word, a label; a thought that turns on one small word; an offer hidden in honest small print.
- No: one page and a travelling camera (`motion-long-page`), typing and correcting on a screen (`motion-live-edit`), marks and comments of a reader (`motion-red-pen`), a newspaper (`motion-newsprint`), faces that talk to each other (`motion-type-cast`).
- Test: take the word out of all pages. If the film still works, it belongs to another skill.

## The look, as rules

1. **The word does not move at a cut.** Middle, base line and x height are the same on every page to a fraction of a pixel; the kit does it, the check measures it. If it must move, the camera carries it while a page stands, never at the cut.
2. **One flat marker colour**, behind the type, the same hand on every page. It means *look here* and nothing else. At most three marks in one picture.
3. **Real running text.** Every page is a true little text of our own, set as its kind is set, worth reading when the film is paused. Never lorem ipsum, never a quotation.
4. **Each page another face, never another idea of layout for its own sake.** A poem is centred or flush and short, a notice has a bold head, a letter is written by hand, an invoice has lines.
5. Sharp round the word, softer to the edges. Named phrases stay sharp wherever they stand.
6. Two to four stocks of nearly the same brightness: white, mist, pale grey, or cream and blush. No torn paper, grain, shadow, desk.
7. The word may be one of many, a headline over small text, or alone. Use all three sizes. A page in a run has at least seven lines; one line reads as a flash.

| Thing | Value |
|---|---|
| Slot | x 540, y 830, x height 56 to 66: a word of six letters is 320 px wide, 9 to 11 lines in the frame. **Letters in a line of 900 px** at x height 62: garamond, franklin, alegreya 16, newsreader, jost, zilla, baskerville, spectral, aurore 15, bodoni, worksans 14, courier, plexmono 11, barlow, archivonarrow 20 |
| Word alone | x height 130 to 150 for six letters; 95 for "not guilty" |
| Small print | x height 36 to 44, phrases to be read there at least 36 |
| Second text in the page | `size` 1.3 to 2 above or below the word, 0.65 to 0.75 for the rest |
| Line step | `leading` 1.25 narrow sans, 1.35 to 1.45 serif, 1.5 typewriter, 1 to 1.1 for heads |
| Reading zone | x 70 to 1010, y 270 to 1300 for every phrase that must be read. Running text may leave the frame below; at the sides only in the quick runs |
| Lines above the word | two at `leading` 1.4, three at 1.25 are inside the reading zone; a head counts as one and a half |
| Left edge | the slot fixes it: what stands before the word in its line decides how far left the column begins. You have 470 px less half the word: about 5 letters and a space before a six letter word ("looks ", "It is "), 6 before one of four. `widthOf("looks ", "zilla", 62)` measures |
| Marker | 1.8 x heights up, 0.6 down, 0.3 to the sides (kit) |

## Motion

- **Cuts**: 3 to 5 frames in an opening burst, 9 to 13 when a head of two words should be caught, 28 and more when a phrase is read, 45 to 65 for a page with two thoughts. Never under 3.
- `brake(6, 4, 9)` slows a run down until it stops on the page that matters; `brake(12, 12, 5)` gathers speed. A run without a change of tempo is a slide show.
- One run in the first two seconds, one in the middle, and a long still page between them. Not more than three runs.
- Marker stroke: 9 to 12 frames for a word, 14 to 18 for a phrase, 22 for two lines. Set the pen down 2 frames before the word is spoken.
- A mark that makes room: 7 to 8 frames a step, one step a page.
- New word: 3 frames a letter, each with its own small sound, then 12 frames of nothing.
- Text goes inward (`how: "in"`) in 12 to 20 frames: the eye ends on the word. It comes outward (`"out"`) in 9 to 12.
- Stage (the slot moves or grows): 18 to 24 frames, `glide`. A slow creep for a page of 60 frames and more: `curve: "even"`, x height 36 to 41.
- First frame: a page stands, the marker touches it within 4 frames. Last second: one more mark is made.
- **Ten seconds** (one scene): a run of five pages, one turn, one offer. The last information stands for a third of it (100 of 300 frames), in a full film for 75 frames.

**Ten seconds in frames**, as a pattern: 0 a page, its word is marked; 32 run of five pages, `brake(5, 4, 9)`; 64 the page of the turn; 100 to 136 the mark makes room; 140 the word; 160 `clear`; 176 the word alone, large; 196 the offer comes by `carry`; 268 one last mark on a phrase that has been standing since 196 (and is named in `read`, so that its time counts from there).

## From a line of copy to a picture

1. Find the word. It must be an ordinary one (late, guilty, fresh, free, mine, ready), have 4 to 7 letters, and a descender or two if possible: it is the picture.
2. Write eight pages in which it means something else. A page is one small story with one dry turn in 25 to 45 words, and the word is the place of the turn.
3. Ask for each line of the voice, and stop at the first that works: **(a)** the page says it round the word; **(b)** the mark does it (grows, makes room, jumps to another phrase, is taken off); **(c)** the text does it (goes, comes, is set anew); **(d)** the number of pages does it (again, all, every day); **(e)** only the word, very large.
4. The turn is **a change beside the word, not of the word**. Plant the gap before you fill it.
5. What appears in the first page comes back in the last line.

| Line | Bad | Good |
|---|---|---|
| "It hits every email you send." | a list of icons | twelve friendly letters, each with the same marked word under its head, faster and faster |
| "A little every day." | a calendar | Monday to Friday, one page each, and the mark is a little longer every day |
| "Not guilty." | a big tick | three letters fall into a place that has been free for five pages |
| "No hidden costs." | a shield | a page of small print; the only marked words in it are the offer |
| "Everybody says fresh." | the word in many colours | a fish market, a paint pot, a baby, a cold morning: same place, same mark |

## Devices

Use each once. The signature needs one of the first five.

| Device | Says | Frames | Kit |
|---|---|---|---|
| Mark makes room, then a word fits in | earned, it turns round | 5 x 12, then 9 | `before` on the pages, `lead: [[frame, px]]`, `edit: { at, page, step: 3 }` |
| Everything else goes | that is all that matters | 12 to 20 | `clear: { at, len, how: "in" }` |
| Honest small print | nothing hidden | 60 to 100 | a page at x height 36, `marks` on the phrases of the offer, then `clear` with `keep` |
| Marked words make the sentence | read only these | 3 x 15 | `{a:...} ... {b:...}`, one mark each, then `clear: { keep: ["a", "b"] }` |
| Marked phrases walk to a new page | so, in short | 16 to 20 | next shot with `carry: 16` and the same names |
| Run of pages | everywhere, always | 3 to 9 each | `run(at, ["a", "b", "c"], brake(6, 4, 9))` |
| Run that gathers speed | and that one, and that one | 12 to 5 each | `brake(12, 12, 5)`, short heads `{s:...}` right above the word |
| Same word through many faces | everybody says it | 3 each | pages with only `[word]`, `run` |
| The sentence moves on | one thought, word by word | 8 to 12 each | each page has the next word of the sentence in the slot |
| The neighbour changes | still, rather, perhaps, hardly | 10 to 12 each | the word before the slot differs from page to page |
| Headline to footnote | how big is it really | cut | `size` 2 for the block round the word on one page, 0.7 blocks round it on the next |
| Word grows | verdict | 20 | `stage: [{ at, len, v: [540, 860, 134] }]` |
| The word shrinks into a page | it was only one of many | 14 | `stage` to x height 36, then a shot with `build` |
| Page set round the word | fresh start | 9 to 12 | `build: { at, len: 10 }` |
| Page slides away under it | that is over | 10 | `clear: { how: "up" }`, next shot `build: { how: "up" }` |
| Strokes along the voice | listen | 14 to 18 | several `marks` with their own `at` |
| Mark is taken off | acquitted, done | 10 | `out: { at, len }` |
| Focus comes | now I see | 20 | `soft: [[0, 2.5], [20, 1]]` |
| Dark page | the night before | cut, once | `paper`, `ink` on the page, `look.onMark` |
| Ending writes itself | and one more thing | 0.4 to 1 a letter | a list of `edit`, each to the same page with one more block: `blocks: [...].slice(0, n)` |
| A signature stays, the name behind it changes | who sends it | 6 to 13 each | slot at x 246, x height 50, `[Aapka] {n:padosi}`, `mark on: "@+n"` |
| The verdict under the word gets larger | worse and worse | 7 each | a second block under the slot, `size` 2.1, 2.9, 4.3 |
| He reads it | attention | 8 to 10 a line | one stroke a line; each line's `out` begins one frame before its stroke is done, so that no bars stay behind |
| Last line of the page comes up | by the way | 16 | name it `{ps:...}`, `keep` it, `carry` it |

Taken by the example films, do not repeat as a signature: a mark that grows over five days until "not" fits before "guilty", "about the cherries: guilty" (294); letters signed "Aapka ...", "spam" in three sizes, a reader's strokes down a letter, a reply by hand at the end (295); "not late" (starter). Taken colours: white and grey stock, black, yellow green (294); pink, blush and cream, dark blue, orange (295); cream, slate blue, amber (starter). From the references, never rebuild: three posters side by side with product words marked in lime, orange and magenta; a news page with yellow lines and a zoom.

## Seven structures

1. **Accused and acquitted.** The word is a reproach on every page, grows alone, hits the harmless ones, gets room, is turned round (294).
2. **The definition.** A dictionary page, then life: each page shows another meaning, the last one is yours.
3. **One sentence, ten pages.** The slot carries a sentence, a word a page; it is read once quickly and once slowly.
4. **Two words.** Two marked words far apart in a text; every page brings them closer; in the last they are neighbours.
5. **The small print.** Begins with the big promise in large type, goes down into the small print and finds the better one there.
6. **The signature.** The slot stands at the left (x 246), a name behind it changes from letter to letter; the last name is yours (295).
7. **The diary.** The same page each day, one neighbour word changes.

## Colour, type, sound

- Stock first, all within 12 percent of brightness of each other. Ink near black with a little of the hue of the stock. Marker: the lightest strong colour that still has 4.5 to 1 under the ink: yellow green, amber, orange, sky, coral. A dark marker needs `look.onMark`.
- Faces by kind (each name below is a value of `face`; 37 in the kit, see the sheet): **book** garamond, baskerville, newsreader, spectral, alegreya; **printed, formal** bodoni, oldstandard; **machine** courier, plexmono; **notice, form** franklin, worksans, barlow, archivonarrow, jost; **catalogue, manual** zilla, rokkitt; **hand** aurore, caveat; **card, invitation** formal. Italics: garamond, bodoni, oldstandard, baskerville, newsreader, spectral, alegreya. Bold: bodoni, oldstandard, newsreader, courier, franklin, worksans, barlow, archivonarrow, jost, zilla, rokkitt. Write `*word*` for the italic and `**word**` for the bold of the same family, or name it: `face: "bodoni-bold"`.
- Six to nine faces a film. Neighbours in a run differ in kind, not in weight. Widths of the word differ by less than a third, else the mark jumps: typewriter faces are the widest.
- Sound: every cut has a small paper sound by itself (`cuts`, -27, `false` for none), every stroke the felt tip (`felt`, -26). Add only the big events: `deep` and `stamp` for the verdict, `tap` a letter in three notes of one chord, `pluck` when a mark closes. Others: `marker page slip click tick key thud glass pop air drag draw stretch rim tom hat sheet crease land pat tear ink dot lift swish`. Bed -36 to -40, silent before the signature. Without a voice: put the cuts on a pulse (15 frames, in runs 5 or 3), one bar of silence before the turn, `cuts: -20`.

## Voice

Put a track with word times into `studio/public/vo/<id>/` (`vo.wav`, `words.json`: a list of `{ "text", "start", "end", "line" }` in seconds). To cut one from recorded tracks write `reels/<id>/voice-cut.json` and run `.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>`; `"tempo": 1.05` gains a second in 24. `tools/voice_onsets.py studio/public/vo/<id>` gives the word starts in frames from the waveform. To voice the examples again: put the tracks named in their `voice-cut.json` into `studio/public/vo/` and run the same line. Without a voice leave `--voice` out.

## Steps

1. The word first (it names the film), the turn, eight page texts. Read them aloud. Voice cut, word starts; all frames into `T` in `film.ts`.
2. `new_reel.py`, pages, shots, `marked_check`. Twenty stills, half size: one of every page.
3. Left edges, crops, line breaks: shorten or break with `\n` until each page is a page. This is most of the work.
4. Draft, sheet of 6 frames a second, every edit and carry frame by frame; proof read `reels/<id>/PAGES.md`; a fresh critic with stills and the rules above. Expect three rounds.
5. Final, checks on the finished file, both copies.

Honest times on 4 cores without a graphics card: check under 1 s, 12 stills 12 s, a draft of 28 s film 90 s, final with both copies 3 to 4 minutes. A film one to two hours, most of it texts.

## Commands

```bash
cd A1/motion-marked-word        # from the root of the repository; if you have the folder alone, go into it
(cd studio && bun install)
python3 -m venv .venv && .venv/bin/pip install -q numpy scipy pillow opencv-python-headless
export REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1)   # again in every new shell; empty: Remotion fetches its own

# every face at one x height, two sheets
(cd studio && SCALE=0.6 node stills.mjs src/v4/kits/marked-word/gallery.tsx MarkedWordFaces /tmp/g 0,1)
# new film: a copy of the starter; <NN> is a number of two or three digits, the same everywhere
.venv/bin/python tools/new_reel.py --from marked-word --id <NN>-english-<slug> --comp <Comp>
cd studio
bun ../tools/marked_check.ts src/v4/reel<NN>/film.ts          # names, values, register, flicker, reading time; writes reels/<id>/film.json and PAGES.md
SCALE=0.5 node stills.mjs src/v4/reel<NN>/entry.ts <Comp> /tmp/s 0,30,60,90
cd ..
.venv/bin/python tools/flow_check.py reels/<id>/film.json [film.mp4] [--scene]      # reading time, digits, safe area, ending; --scene for ten seconds or less
.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<NN>_mix.wav [--voice studio/public/vo/<id>/vo.wav]
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name> draft        # out/v4/<NN>_draft.mp4, half size, no sound
tools/flow_render.sh src/v4/reel<NN>/entry.ts <Comp> <frames> <NN> <file name>              # out/v4/final/, with sound, two copies
# after a change of sound only: the same line with `encode` at the end
.venv/bin/python tools/flashes.py out/v4/<NN>_draft.mp4
.venv/bin/python tools/dropouts.py out/v4/<NN>_draft.mp4 out/v4/<NN>_final.mp4
ffmpeg -i out/v4/<NN>_draft.mp4 -ss 0 -t 10 -vf "fps=6,scale=150:-1,tile=15x4" -frames:v 1 /tmp/sheet.jpg     # the first ten seconds; then -ss 10, -ss 20
# one more face from any open TTF (needs: .venv/bin/pip install fonttools uharfbuzz brotli)
.venv/bin/python tools/make_face.py <name> <font.ttf> --axes wght=450 --licence OFL.txt
```
Run `marked_check` after every change of `film.ts`: the sound and `flow_check` read its `film.json`. Exit code 1 means a line that starts with FAULT. Stills are `f0030.jpg`; with `FORMAT=png` png. Of the two finals the plain one is for keeping, `-drive` the smaller one for sending.

## How the kit thinks: `film.ts`

```ts
import { brake, Film, room, run, sum } from "../kits/marked-word";
export const film: Film = {
  id: "300-english-my-film", frames: 540,
  look: { paper: "#F3EFE6", ink: "#1D2B3A", mark: "#FFC21A", face: "baskerville" },   // soft: 1, clear: [680, 400] half width and height that stay sharp, onMark: "#FFFFFF"
  slot: { x: 540, y: 830, xh: 62 },
  pages: {
    note: { place: false, width: 1300, leading: 1.4, text: "Dear both,\nit is so [late] that\nthe dog has gone\nto bed, alone,\nand he took\nthe lamp." },
    shop: { paper: "#E9EBEA", place: false, blocks: [{ text: "{head:Notice}", face: "franklin-bold", size: 1.5 }, { rule: 5, width: 800 }, { text: "Open [late] today,\nfor everybody\nwho is late\nevery day.", face: "franklin", width: 1300 }] },
  },
  shots: [
    { at: 0, page: "note", marks: [{ on: "@", at: 2, len: 10 }] },
    ...run(30, ["shop", "note"], [5, 4, 4, 3]),
    { at: 46, page: "shop", read: ["head"], clear: { at: 90, len: 14, how: "in", keep: ["head"] } },
  ],
  stage: [{ at: 92, len: 20, v: [540, 860, 134] }],
  rest_from: 440,          // frame of the last information
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "D3"], db: -40, fade: 24 }], sounds: [{ f: 96, s: "deep", note: "D2", db: -14 }], cuts: -27, felt: -26,
};
```
All lengths are px on the screen while the slot has its first x height (`slot.xh`); the stage then scales everything: at x height 104 a width of 560 is 560 x 104 / 62 = 940 px. So an end page for a large word has `width` under 560 and second lines of `size` 0.3 to 0.55.

- **Text**: `[word]` is the slot, its name is `@`. `{name:some words}` is a phrase with a name. `*italic*`, `**bold**`, also round a mark: `**[word]**`. `~` a space that does not break, `\n` a new line, an empty line half a line of air, `\t` sends the rest to the right edge over a row of dots. Quotes, dashes and three dots are turned into printed ones.
- **Page**: `text` or `blocks`, and for all blocks `face, size, width, align, leading, track, ink, list, leader, indent`; only for the page `paper`, `mark` (its marker colour), `before` (px kept free before the word, for a mark with `lead`), `place`: 0 to 1, where in its line the word should fall, 0.5 if not said; the kit makes the column up to a sixth wider or narrower for it. `place: false` keeps the width: use it with your own line breaks (and then a generous `width`, 1100 to 1400, or your lines break once more). Pages in which the block with the word is centred and pages with tabs keep it always.
- **Block**: `text, face, size` (x height as a multiple of the word's), `width`, `x`, `align` "l" "c" "r" "j", `leading` in type sizes, `gap` above in line steps (may be negative), `indent` px, `track` thousandths, `list` "dash" "dot" "ring" "box" (a mark before each `\n`), `rule: 5` a line instead of text, `leader: ""` a tab without dots, `beside: true` starts at the height of the block before (a second column, with `x`).
- **Shot**: `at`, `page`, and if wanted `marks` (not said: the word is marked; `[]`: nothing is), `read` (names that are read without being marked: sharp, and checked), `push: 0.02` (the page comes nearer about the word, the word keeps its size), `soft` a number or `[[frame, value], ...]`, `set: true` (not checked for reading time).
  - `clear: { at, len, how, keep, to }` the other text goes; `build: { at, len, how, keep }` it comes. `how`: `in` `out` `lines` `up` `down` `left` `right` `cut`, and `pale` with `to: 0.25` (what is left of the ink). The word always stays, others if they are in `keep`.
  - `edit: { at, page, len, arrive, step, marks, read }` or a list of them: sets the other page's text in the lines of this one. New words push their neighbours away from the slot and come letter by letter from `arrive` on, `step` frames a letter; words that are gone let the line close up (a device of its own: less). Both pages must be the same text except for these words.
  - `carry: 16`: phrases that have the same name on the page before glide to their new places; the rest is cut. `carry: { len: 16, map: { "@": "name" } }`: the new `@` comes from the old `name`.
- **Mark**: `{ on, at, len, from, lead, trail, out, ink }`. `on` a name, or `"not+@"` for one stroke over both. Without `at` it is there from the cut. `from: "r"` from the right. `lead: [[frame, px, frames it takes], ...]` how far it reaches before the word; `trail` behind it. `room("not", "late", "newsreader", 62)` is the px a word needs: word, its neighbour, face, x height of the slot.
- **Gap over several pages**: page `before: 0.4 * need`, mark `lead: [[0, 0.2 * need, 0], [at + 1, 0.4 * need, 8]]`, with `need = room(...)` of that page's face; the last page `before: need`, then `edit` to the same text with `{not:not} [late]` (that page without `before`). At first the neighbour stands close to the word, moved in from the left edge by what is still free; the mark pushes it back to its place. (The starter does it on one page.) Where the line begins far enough to the right, `lead` alone is enough, without `before`. Before the gap there are 470 px less half the word less `room()`: for "as long" in newsreader 225 px, so "for ", not "Keep it ". Insert one short word; the rest of its phrase already stands on the next line.
- **Stage**: `{ at, len, v: [x, y, x height], curve }`. A page's name instead of x: `v: ["end", 720, 104]` puts the column of this page in the middle of the frame. `curve: "cut"` at once.
- **Helpers**: `run(at, pages, lengths, extra)`, `brake(n, a, b)`, `sum(lengths)`, `widthOf("late", "bodoni", 62)` px, `fit("mailinfra.co", 860, "franklin-bold")` the x height at which it is 860 wide. Curves: `even glide soft hand fall cut`.
- `<MarkedFilm film={film} f={f}>` draws all; its children lie above. `onScreen(film, "@", f)` gives `{ box, xh, text }` of a phrase on the screen.

- **An end page**, complete, with the slot at `{ x: 540, y: 830, xh: 62 }`:
```ts
end: { align: "c", blocks: [{ text: "{free:Start free at}", face: "franklin", size: 0.7, width: 1000, leading: 1.2 }, { text: "[mailinfra.co]", face: "franklin-bold", width: 1000, leading: 1.36 },
  { text: "{pay:Pay~only~when~it~works.}", face: "franklin", size: 0.54, width: 1000, leading: 1.5, gap: 0.4 }, { text: "{ps:one last dry line}", face: "garamond-italic", size: 0.44, width: 1000, leading: 1.2, gap: 2 }] },
// shots: { at: 780, page: "end", carry: 16, marks: [{ on: "@" }, { on: "ps", at: 804, len: 9 }], read: ["free", "pay", "ps"] }     stage: { at: 779, len: 20, v: [540, 740, 82] }, { at: 799, len: 34, v: [540, 740, 83.5], curve: "even" }
```

## Checks and traps

- `marked_check` prints every marked or named phrase and how long it stands: read this list aloud, it is the film with the sound off.
- **"leaves the reading zone" at the left**: too many letters before the word in its line. Break earlier (`\n`, `place: false`), use a shorter word before it, or a narrower face. At the top: fewer lines between head and word. At the bottom: a smaller `size`, or the phrase straight after the word.
- **A head of two lines where one was meant**: `~` between its words, then reduce `size` until it fits.
- **The mark covers its neighbour**: `lead` without `before` pushes the words out of the column; on a page that is cut in, give it `before`.
- **After an edit the line sticks out**, or the new word is printed over its neighbour: no room. Before the slot there are 470 px less half the word less `room()`: for "not late" in newsreader 470 - 102 - 231 = 137 px, a word of two letters ("is"); in barlow two words. Else break the line before its neighbour, move the slot to the right (`stage` x 640 to 750 with a smaller x height, while the page before stands), and use `before`.
- **"stands ... and is cut at the side"**: running text goes off the frame on a page that is read. `place: false` and your own `\n`, lines no longer than the table above says.
- **"breaks over two lines"**: `~` between the words of the phrase, or a smaller `size`.
- **Flicker**: pages with a very different amount of text or type size in one run. The check names the second. Same size, same number of lines, stock of equal tone. Big heads change place from page to page: keep them directly above the slot in a run.
- **A kept phrase grows over the edges** before it is carried to its smaller place: begin stage and `carry` on the same frame, not one after the other.
- **Phrases that wrap differently on two pages and are carried** cross each other: `~` in both, or the same breaks.
- **Nothing moves for two seconds**: cut once more (the same phrase on a second page, larger), or a slow `stage`.
- **"the last frames are frozen"**: put the last mark 20 to 30 frames before the end and let the stage creep with `even`.
- **Digits are a fault** in every text: write numbers as words. Signs a face lacks are named.

## Other subjects

- **A bakery, "Fresh."** Cream and rye stock, dark brown, marker butter. Fish market, paint pot, a teacher about a pupil, a cold morning: [fresh]. Then a page at five in the morning, `build` line by line. Last: "[fresh] until we are sold out", and the mark is taken off: sold out.
- **A cycle repair shop, "Ready."** Mist stock, petrol, marker coral. Each page ends with "almost [ready]", "nearly [ready]", "as good as [ready]"; the word before it is taken out, the line closes up: "Your bicycle is [ready]."
- **A choir that looks for voices, "Loud."** Pale blue stock, ink, marker orange. Neighbours complain in letters, notices, a poem: too [loud]. The run slows down on a hand written page: "Were you ever told that you are too {who:loud}? Tuesdays at seven."
