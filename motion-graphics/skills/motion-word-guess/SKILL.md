---
name: motion-word-guess
description: Make voiced five letter guessing game reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A generic, unbranded daily word puzzle in a dark navy theme: a title bar, a clue card that asks the question, a grid of five column tiles and an on-screen keyboard. The wrong guess types itself letter by letter on the voice (SPAM), flips grey with a red X tile, shakes and shows "Wrong answer"; the clue card turns into lit hint cards for each fix while the matching keys glow; the right guess (INBOX) types, flips green tile by tile, jumps and bursts into confetti, and the card reads "Solved by Mail Infra". Use for play-along hooks, "guess the answer" myths, wrong word versus right word stories, in English or Hinglish.
---

# motion-word-guess

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The puzzle makes the viewer play along: the clue is the question they already have, the first guess is the answer they fear, the hints are the fix, and the all-green row is the payoff they can see coming a beat before it lands. New ideas need a new clue, a new wrong word, new hints and a new five letter answer; the bar, clue card, tiles, keyboard, toast and confetti stay.

Starter: `studio/src/v4/starter-word-guess/` (composition `WordGuess`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-word-guess/words.json`). Start a reel with `python3 tools/new_reel.py --from word-guess --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/45-english-word-guess/` (code in `studio/src/v4/reel45`), voiced from the starter's sample script. The decisive event, the INBOX row flipping green, runs from frame 563 to 599, then the row jumps and the confetti starts at 599.

## Design system

| Token | Value | Use |
|---|---|---|
| Board | `BG` `#0E1322` under a navy gradient, a slow blue glow and a faint dot grid | background; `glowAmt` adds a green bloom on the win |
| Empty tile | `EMPTY` `#2B3245` 5 px border, radius 14 | unplayed tiles; the next tile to type blinks amber |
| Typed tile | `TYPED` `#5B6680` border | a letter typed but not checked |
| Grey | `GREY` `#3A4050` | letters not in the answer |
| Yellow | `YELLOW` `#E2B33C` | hints: the hint card border, bulbs and glowing keys |
| Green | `GREEN` `#2FB36F` | letters in the right place, the Solved toast |
| Red | `RED` `#E5434F` | the X tile and the Wrong answer toast |
| Keys | `KEY` `#5A6378` | keyboard keys, recoloured after each flip |

- The palette is deliberately not the well known game's colours: navy instead of black and its own green and amber. No game name, logo or share grid.
- Type: Poppins. Title 58 px ExtraBold, clue 62 px ExtraBold on two lines (use `\n`), hint cards 60 px, tile letters 100 px (0.58 of the 172 px tile), keys 46 px, toasts 60 px ExtraBold.
- Motion: a typed tile pops 12 percent over 7 frames with a key press bubble; tiles flip on X over 12 frames, 5 to 6 frames apart, the colour switching at the halfway point; a wrong row shakes for 16 frames; a winning row jumps 46 px tile by tile 4 frames apart; the clue card flips on X in 12 frames when it changes; bulbs and hint keys pop with a back-out; confetti falls with gravity for about 80 frames; the camera (`gameCam`) pushes to 1.05 on each guess.

## Layout

Screen coordinates. Title bar `y` 236 to 326, clue card `y` 348 to 524 (`x` 60 to 1020), grid from `y` 548 with three rows of 172 px tiles and 14 px gaps (916 px wide, ending near 1092), toasts at `y` 1112 between the grid and the keyboard, keyboard from `y` 1236 (three rows of 120 px keys, ending near 1620). The camera pushes toward the active row (focus `y` 820 for the first, 900 for the second) and never past 1.05, so the keyboard stays inside the frame.

## Components (`studio/src/v4/kits/word-guess.tsx`)

| Component | Props | For |
|---|---|---|
| `Board` | `f`, `glow`, `glowAmt` | background |
| `TopBar` | `title`, `y` | the title with menu, help and stats glyphs (decoration) |
| `ClueCard` | `f`, `items` (`{at, text, hint, brand}`), `bulbs` (frames), `y`, `h` | the question, then hint cards with a bulb, then the brand line |
| `Grid` | `y`, `rows` (nodes), `total`, `size`, `gap` | the board; missing rows render empty |
| `GuessRow` | `f`, `letters` (`{at, ch}`), `colors`, `marks`, `flipAt`, `step`, `flipDur`, `shakeAt`, `winAt`, `cursorAt`, `cursorUntil`, `size` | one guess: types, flips, shakes or jumps; `marks` puts an X on a tile with no letter |
| `Tile` | `ch`, `fill`, `border`, `size`, `pop`, `rot`, `lift`, `mark` | a single tile for custom layouts |
| `Keyboard` | `f`, `y`, `presses` (`{at, ch}`), `marks` (`{at, ch, color}`), `glow` (`{at, ch}`) | key presses, recoloured keys, glowing hint keys |
| `Toast` | `f`, `items` (`{at, text, tone, outAt}`), `y` | Wrong answer, Solved |
| `Confetti` | `f`, `at`, `count`, `colors` | the win burst |
| `gameCam` | `f`, `shots` (`{at, s, x, y}`) | camera transform (origin `0 0`) |

## Scene grammar

| Scene | Job | Screen | Timing |
|---|---|---|---|
| Hook | the question | the empty board, clue card already showing the question, the first tile blinking | first word |
| Wrong guess | the fear | each letter typed on its spoken letter with a key press | one letter per word |
| Wrong | rejection | flips to grey, the spare tile flips red with an X, row shakes, Wrong answer toast, keys go grey | on "wrong" |
| Try again | the turn | clue card flips to "Try again" with three unlit bulbs, cursor moves to the next row | on "try again" |
| Hints | the fix | one hint card per fix word, a bulb lights, the answer's keys glow amber | each hint on its word |
| Right guess | the answer | letters typed on their spoken letters, using the glowing keys | one letter per word |
| Solved | decisive event | the row flips green tile by tile, jumps, confetti, Solved toast, green bloom | flips start on the answer word |
| Brand | sign-off | clue card flips to "Solved by Mail Infra" | on "Mail Infra" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 40 words in puzzle words: today's puzzle, guess, wrong answer, try again, hint, solved.
- Spell both words letter by letter in the voice ("S. P. A. M.") so each tile lands on its letter.
- The answer has exactly five letters; the wrong word can be four or five (a four letter word leaves the fifth tile for the red X).
- Clue text at most two lines of 16 characters; hint cards at most 18 characters.
- No numbers, no streaks, no "guess 2 of 6" counters.

## Variations

- Three guesses: SPAM, then BOUNCE trimmed to five letters, then INBOX, with one yellow letter on the middle guess.
- A light theme: cream board, white tiles, the same green and amber.
- A Hinglish clue card with the five letter answer kept in English.
- A versus board: two grids side by side for "one domain" and "Mail Infra" guesses.
- Topics that fit: deliverability, myths with a one word answer, product names, onboarding quizzes.

## Sound

`05-pop` as the board appears, `12-click` for each typed letter, `09-flip` for each tile flip, `09-buzzer` and `10-error` for the wrong row, `06-flip` for each clue card turn, `09-ding` for each hint, `10-chime` plus `11-pop` on the win, `05-pop` for the brand card, `14-whoosh` and `05-sting` on the end card.

## Checks

- Each tile appears on its spoken letter, never before; the keyboard press matches the tile.
- No game name, logo or share-result grid; the colours stay navy, `GREEN` and `YELLOW` from the kit.
- Every hint card text matches the voice at that moment.
- Text on the clue card never wraps to a third line.
- The win row has landed and jumped before the end card dissolves (at least 30 frames of hold).

## Pitfalls

- `GuessRow` flips tile `i` at `flipAt + i * step`; keyboard `marks` must use the same `step` or keys recolour before their tile turns.
- A tile without a letter needs both a colour and a `marks` entry, or it flips to an empty coloured square.
- `ClueCard` hides its face at the flip midpoint, so a still taken six frames after a change shows the card edge-on; pick stills a few frames later.
- Hint `glow` keys keep their amber ring after they turn green; that is intended, but remove it if a variation recolours keys yellow on a flip.

## Premium kit

`studio/src/v4/kits/tile-game-pro.tsx` rebuilds the puzzle as a physical board game on a walnut table under a warm brass lamp, drawn as a flat 2D scene with a faked tilt: the table plane is squashed vertically by the cosine of the camera tilt, height becomes an upward shift (`zUp`), standing objects use a hinge `scaleY`, and flips are a `scaleY` squash with the face swapped at the midpoint. There is no CSS 3D anywhere: `preserve-3d`, perspective and `backfaceVisibility` scenes dropped tiles and showed mirrored backs on random frames in real video renders with more than one render tab, while stills looked perfect. Chunky maple tiles have engraved letters and a painted edge; a guess hops off a wooden tile rack in an arc, lands with a bounce and a puff of dust, then flips over with weight (lift, half turn, rock, settle) to a painted grey, yellow or green face. A paper clue card clipped to the board flips to its back for the explanation, a brass bell rings on the solve, and the board's green lacquered lid slides in for the call to action. Wood textures are generated images in `studio/public/tile-game/`. Use it instead of `kits/word-guess.tsx` for new reels; build to `motion-build`.

Example reel: `reels/89-english-word-guess/` (composition `FiveLetters`, code in `studio/src/v4/reel89`). Hook: the clue card already asks what the spam filter checks first, stamped SPAM, with WORDS waiting on the rack. WORDS flips grey with a yellow R and S, LINKS flips with a yellow S, then TRUST flips green tile by tile in a cascade and the bell rings (the decisive event). The clue card turns over to "where it comes from" and "how fast it sends". The camera travels down the table to a tray with three tile stands, one per sending domain: each lights up, a sand timer flips for the slow warm-up and the stand tiles turn green on the beat, a human pace, spelling TRUST on every domain. A hard cut back to the board: a new row flips REPLY green and a reply card slides out from under the board. The lid lands with the logo, START FREE drops in tiles, then the address and the offer line.

| Component | Props | For |
|---|---|---|
| `Stage` | `cam` (`x`, `y`, `s`, `tilt`), `shake`, `lamp`, children | the tilted table plane, walnut texture, warm light falloff; children use table coordinates in px |
| `rig(f, keys)`, `mixCam`, `project`, `shakeAt(f, hits)`, `zUp(z)`, `hinge(lean)` | `{ at, dur, cam }` keys | camera moves (eased, `dur: 0` for a hard cut), screen position of a table point, decaying shake on hits, the shift for a height above the table, the squash for a standing plane |
| `Board`, `boardSize`, `slot(spec, col, row)` | `spec` (`x`, `y`, `cols`, `rows`, `tile`, `gap`, `pad`, `header`, `footer`), `glints` | the raised board with recessed slots; `glints` lights slot rims (index `row * cols + col`) |
| `Tile3D` | `x`, `y`, `size`, `ch` (painted face), `topCh` (maple face, empty string for blank), `face`, `angle`, `lift`, `base`, `spin`, `pitch`, `dim`, `glow`, `glowColor` | one chunky tile with a painted edge, shadow and engraving; `angle` flips it as a squash with a face swap at the edge-on midpoint; `base` is the surface height (`BOARD_Z` on the board) |
| `hopAt(f, at, from, to, dur, height)`, `flipAt(f, at, dur, height)` | | the arc from the rack with a landing bounce; the weighted flip (angle and lift) |
| `Rack`, `rackSlot` | `x`, `y`, `w`, `tile`, `tiles` (`{ ch, dx }` or null) | the leaning tile rack; `dx` slides tiles in, null leaves a gap after a hop |
| `PaperCard` | `x`, `y`, `w`, `h`, `flip`, `z`, `front`, `back` | the clipped clue card that turns over |
| `TileStand` | `x`, `y`, `tile`, `letters`, `flips`, `lit`, `label`, `lean` | a small stand per sending domain with a brass name plate; tiles flip from blank to green |
| `SandTimer` | `rot`, `a`, `b`, `stream`, `lift` | the warm-up timer; `a` and `b` are the sand in each bulb, gravity follows `rot` |
| `Bell` | `strikes` | the brass call bell: plunger, wobble and ring lines |
| `Upright` | `x`, `y`, `w`, `h`, `lean`, `z` | stands anything up off the table (rack, stands, bell, timer) |
| `ReplyCard`, `Lid`, `Logo`, `SpamTag`, `LitPool`, `Dust`, `Lamp` | | the reply, the lid for the call to action, the stamp, warm light pools, landing dust, the lamp shade |
| `TileCaptions` | `f`, `lines`, `y`, `hide` | dark caption pill; sits on the table above the board at `y` 292 |

Rules that keep it working: every colour is the honest result of the guess against the answer (players notice); tiles hold letters only, never digits or dots (domain names go on brass plates and the address on the lid); every hop, flip and strike frame comes from `words.json`; draw order is depth order, so list things behind first (the reply card before the board it slides out from under, the guess tiles after the rack they hop off); never add CSS 3D transforms, and verify with a real video render at the normal concurrency and every frame extracted, not stills; standing objects use `Upright`, whose `lean` sets how tall they read.
