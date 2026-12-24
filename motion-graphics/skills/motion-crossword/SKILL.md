---
name: motion-crossword
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a newspaper crossword being solved on a café table in morning window light, drawn in code with no footage. The camera travels between the clue column and a black and white grid while a green fountain pen underlines each clue as it is read and inks the answer letter by letter into the squares, red for the problem words, blue for the fix, green for the final answer it circles; a phone on the paper lights up with the reply, a coffee cup slides off a printed sponsor panel, and the call to action is handwritten in the top margin. Use for "the answer is" stories, step-by-step explanations where each step is one word, myth or quiz framings and problem then fix arcs, in English or Hinglish.
---

# motion-crossword

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

Everyone has seen someone fill in the morning crossword, so the grammar is clear in a second: a clue is read, the pen finds the squares, the answer goes in. The voice reads the clues and says the answers; the paper shows both, so the reel works with the sound off and needs no captions. Answers that cross share a letter, which is how the story links its ideas: INVOICES runs down into the S of SPAM, the fix words cross each other, and the last answer completes the grid.

The device is the argument `device` of this skill: any story that can be told as a handful of one-word answers. What varies per story is the title, the entries and their placement, the clue text, the ink colour of each answer, the margin note and the sponsor panel. The table, the newsprint, the grid furniture, the clue column, the pen, the cup and the phone stay.

## Start a new reel

1. Copy `studio/src/v4/reel145/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Lay out the answers first. Every entry is `{ word, r, c, dir }` in the `E` table; entries must cross on matching letters, no two answers may touch side by side unless they cross, and the grid should stay near nine columns so a square reads at about 120 px on screen. A small backtracking search over the words (place the first, try every crossing for the rest, keep the smallest box) finds a layout in a second. Numbers are computed from the grid by `solve` exactly as a real crossword numbers its squares.
3. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap the beat objects (`HOOK`, `CLUE1`, `SPAM`, `CLUE2`, `INV`, `FIX`, `MAIN`, `LAST`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number.
4. Edit `SPEC` (clue lines, broken by hand so each line fits the 630 px column), the marks in `build()`, the camera `shots`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
5. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/145-english-crossword/` (composition `InboxSolved`, code in `studio/src/v4/reel145`).

## Design system

| Token | Value | Use |
|---|---|---|
| Table | warm oak `XW.wood` `#8C5B35` with grain stripes | everything outside the paper |
| Newsprint | `XW.paper` `#EFE9DC` with fibre dots, a soft drop shadow and one fold crease between grid and clues | the page |
| Print | `XW.print` `#1A1917` Inter, title 190 px weight 850 tracked tight, clues 44 px weight 500, numbers bold | header, clues, panel |
| Grid | `#F5F0E4` squares, `XW.block` charcoal blocks with a halftone dot, 3 px rules, 8 px border, Inter 26 px numbers | `Grid` |
| Problem ink | `XW.red` `#C21F26` | answers that are the problem, rings, the strike |
| Fix ink | `XW.blue` `#1B2B66` blue-black | fix answers, underlines, ticks, the margin note |
| Payoff ink | `XW.green` `#13774A` | the last answer, its circle, the note's underline |
| Brand | `XW.brand` `#2870BC` border on `XW.brandSoft` | the printed sponsor panel only |
| Light | warm radial from the top left, soft window bar shadows that sway, a cool falloff to the bottom right | `MorningLight` over the whole world |

- Type: two families per frame, Inter for print and Kalam Bold for ink. Ink letters are 78 percent of a square; the margin note is 210, 160 and 116 px.
- Motion: one letter every 5 to 6 frames, clipped left to right while the nib zigzags across the square; underlines 12 to 24 frames timed to the words they sit under; rings 16 to 18 frames; camera moves 26 to 44 frames between the clue column and the grid, then a slow push.

## Layout

World coordinates, one unit is one pixel at camera scale 1. The paper runs `x` -440 to 2040, `y` -1060 to 2420. Top margin `y` -1060 to 0 holds the handwritten call to action. `PuzzleHeader` at `y` 10: kicker, title, and on the right "Crossword" and a difficulty row of dots. The grid starts at (40, 320) with 124 px squares. The clue column sits at `x` 1210, 630 wide, from `y` 330; the sponsor panel below it at `y` 1420, hidden under the cup until the brand beat. A weather column fills the left edge, "Answers tomorrow" and the phone sit under the grid, "Word of the day" under the panel, so every camera position is full of paper.

Camera scales: about 1.15 for the hook (title fully inside the frame), 1.55 on the clue column (the whole column inside, 68 px clue text), 1.2 on a short row being inked, 0.96 to 1.0 for the whole grid (used for most answers: close shots of a sparse grid fill with black blocks), 1.85 on the phone. Keep the title either fully inside the frame or fully out; a title cut by the edge reads as a mistake.

## Components (`studio/src/v4/kits/crossword-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `camAt` | `cam` from `camAt(f, shots)`; shots `{at, dur, x, y, z, cut, push}` | the moving camera; `cut` for hard cuts, `push` for the slow drift after a move |
| `Table`, `Newsprint`, `MorningLight` | rectangles, `crease` x list, `f` | the café table, the page, the window light |
| `PuzzleHeader` | `x`, `y`, `w`, `kicker`, `title`, `size`, `side`, `level` | the puzzle masthead with the difficulty dots |
| `Grid` | `geo` `{x, y, cell, rows, cols}`, `entries` | squares, blocks and computed numbers |
| `solve`, `cellsOf`, `cellBox` | `geo`, entries | letters, numbering and square positions |
| `ClueColumn`, `clueLayout` | `spec` `{x, y, w, size, sections}` | the ACROSS and DOWN lists; `clueLayout` returns each line's start, end and baseline for underlines |
| `inkEntry` | `geo`, entry, `at`, `step`, `color`, `done` | one cell mark per new letter; letters already written by a crossing answer are skipped |
| `stroke`, `linePts`, `loopPts`, `tickPts` | id, `at`, `dur`, points, width, colour | underlines, rings, strikes, ticks |
| `script` | id, `at`, `dur`, text, `x`, `y`, `size`, colour, `rot` | handwriting placed by single letter widths |
| `InkLayer` | `f`, `marks` | draws every mark in time |
| `FountainPen`, `penAt` | pose from `penAt(f, marks, rests)` | the green lacquer pen with a gold nib that rides the current mark, lifts between marks and rests where told |
| `SponsorPanel`, `panelBoxes` | `x`, `y`, `w`, `h`, `headline`, `rows` | the printed Mailinfra box with check boxes for the pen to tick |
| `PhoneFlat` | `x`, `y`, `w`, `rot`, `lit`, `card`, `notice`, `buzz` | a phone lying on the paper whose notification is the reply |
| `CoffeeCup`, `CoffeeRing` | position, `r`, `f`; seed | the cup with steam seen from above, and stains |
| `ColumnText` | `x`, `y`, `w`, `head`, `body`, `lines` | filler newspaper columns at the edges |

## Scene grammar

| Scene | Job | Paper | Timing |
|---|---|---|---|
| Hook | the setup | title and empty grid filling the frame, the pen underlines the title | first word |
| Clue | the question | camera on the clue column, the pen underlines each clue line as it is read | from the clue's first word |
| Problem answer | the failure | camera on the squares, the answer inked in red | on the answer word |
| Crossing problem | decisive event | the second red answer runs into the first on the whole grid, the shared square is ringed, the pen steps aside so the red corner holds | on the second answer |
| Fix | the turn | "The fix" clue, then each fix word inked in blue, crossing each other, on the wide grid | one answer per fix word |
| Never | the boundary | the answer that must stay out is inked and struck through in red | on the word |
| Last answer | the payoff | inked in green, circled, the whole grid visible | on the answer word |
| Reply | proof | hard cut to the phone on the paper; the notification lands | a beat after the answer |
| Brand | the maker | the cup slides away from the sponsor panel, the pen ticks its rows | on the brand words |
| Offer | CTA | a fast camera sweep up across the grid to the top margin (a cut would open on blank paper); the pen writes the offer, the camera settles on note, title and circled answer | from "start free", hold to the end |

## Writing a script for this style

- 40 to 50 words. Each beat is "clue label: clue text." then the answer alone: "First across: where emails go when they're all sent from one domain. Spam."
- Five to seven answers, each one word or a phrase written without spaces. Short answers (four to eight letters) ink fastest and read largest.
- Clue lines in the column match the voice word for word, minus "first across" and the like. No enumerations in brackets: they are digits.
- Numbers appear only as the small printed numbers in squares and next to clues.

## Variations

- A cryptic grid with denser fill: more crossing answers pre-filled in pencil, the story answers in ink.
- A word search: the pen circles hidden words instead of inking squares.
- A quiz page: multiple choice boxes ticked and crossed in the same ink.
- Evening version: a lamp instead of window light, a glass instead of the cup.
- Topics that fit: definitions, "three things that fix it", jargon explained, myth versus fact.

## Sound

`07-scribble` and `06-pen-short` alternating on letters with small pitch changes, `06-pen` on rings and underlines of titles, `r6-spam-1` after the first red answer, `r6-thud-1` on the red ring, `r6-check-1` and `r6-check-2` after each fix answer and tick, `06-ruler` on the strike, `10-chime` on the last circle, `r6-notify-1` on the phone, `06-slide` for the cup, `r6-whoosh-1` to `-3` on camera moves, `r6-whoosh-3` on the sweep to the margin.

## Checks

- Every answer crosses where the letters match, and the numbers are what a real crossword would print.
- The pen nib is on the line or letter being drawn on every frame of writing.
- Clue text, the title and the margin note are never cut by the frame edge; squares may be.
- The sponsor panel is not visible before the brand words (the cup covers it).
- No digits other than square and clue numbers.

## Pitfalls

- `measure` needs the fonts loaded: build marks in `useMemo` after `fontsReady`, never at module level, or underlines and the margin note get the fallback width.
- A long pen across the column hides the lines below the one being underlined; keep clue blocks short and underline in time with the voice so the viewer reads above the pen.
- The sparse grid has many blocks; frame the camera on the answers so letters, not black squares, fill the shot.
- `inkEntry` shares a `done` set across answers in order; reorder the calls and crossing letters move to the other answer's colour.
