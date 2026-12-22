---
name: motion-evidence-board
description: Make voiced detective evidence board reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A corkboard under a desk lamp where a MISSING polaroid drops in, typewritten clue cards pin up one by one, red string connects them, a suspect photo is revealed and stamped GUILTY, then the clues are struck through, green sticky notes cover them with the fix, the strings turn green and the case stamp changes to CASE CLOSED. Use for mystery hooks, "why is this happening" diagnosis stories, root cause explainers and myth busting, in Hinglish or English.
---

# motion-evidence-board

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The board is the argument: the victim is the problem, every clue is a cause the voice names, the string is the reasoning, and the suspect is the root cause. New ideas need new clues and a new suspect; the cork, lamp, polaroids, cards, string, stamps and caption bar stay.

Starter: `studio/src/v4/starter-evidence-board/` (composition `EvidenceBoard`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-evidence-board/words.json`). Start a reel with `python3 tools/new_reel.py --from evidence-board --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/31-english-evidence-board/` (code in `studio/src/v4/reel31`, final `mailinfra_reel31_evidence-board_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Cork | `CORK` `#B98A58` with grain and dark blots | the board; it reaches 500 px past every edge so the camera can roam |
| Lamp | `Lamp`, a warm pool of light with dark corners | over everything except the caption and end card |
| Card | `CARD` `#F7F1E1`, ruled blue lines and a red header line | clue cards |
| Ink | `INK` `#22201C` | typed text, polaroid captions |
| String | `STRING` `#C8202C`, 7 px with a soft shadow, sagging | links between evidence; the same red for stamps |
| Fixed | `FIXED` `#2E9E6A`, `NOTE_GREEN` `#9BE3B8` | strings that turn green, CASE CLOSED, sticky notes with the fix |

- Type: JetBrains Mono ExtraBold (`MONO`, loaded by the kit) for anything typed: card lines 52 px, polaroid captions at least 46 px, stamps 54 to 96 px, the caption bar 50 px. Poppins ExtraBold 56 px on sticky notes, as if handwritten in marker.
- Motion: pinned things drop from 118 percent scale with a lifted shadow over 14 frames (expo out), then a pin pops on; string draws along a sagging curve in 16 frames (in-out); card text types at 1.6 characters a frame; stamps slam from 190 percent in 6 frames with a short shake; the camera (`boardCam`) eases between framings over 22 frames and may tilt a degree or two.

## Layout

The board uses world coordinates equal to screen coordinates at camera scale 1. The victim polaroid sits top left (centre 310, 520), the suspect top right (770, 560), clue cards zigzag below (tops at 820, 990, 1160), and the caption bar is fixed on screen at `y` 1500. The wide shot is about scale 1.06 centred near (555, 905), which keeps every card inside `x` 60 to 1020 and above the caption. Strings start and end at extra brass pins on the bottom corners of polaroids so they never cross a face or a caption.

## Components (`studio/src/v4/kits/board.tsx`)

| Component | Props | For |
|---|---|---|
| `Cork`, `Lamp` | | background and light |
| `boardCam` | `f`, `shots` (`{at, x, y, s, r}`) | transform for the board layer (origin `0 0`) |
| `Polaroid` | `f`, `at`, `x`, `y`, `w`, `rot`, `caption`, `tone`, children | a photo drawn with shapes inside; the caption can change on a word |
| `IndexCard` | `f`, `at`, `x`, `y` (top), `w`, `rot`, `title`, `lines`, `typeFrom`, `strikeAt` | a typed clue card, struck through in red on the fix |
| `Sticky` | `f`, `at`, `x`, `y` (centre), `text` (`\n` for lines), `color`, `w`, `h`, `rot` | the fix, stuck over a clue |
| `StringLine` | `f`, `at`, `from`, `to`, `dur`, `sag`, `recolorAt`, `recolor` | red string that can turn green |
| `Pin` | `f`, `at`, `x`, `y`, `color` | an extra pin where a string is tied |
| `Stamp` | `f`, `at`, `x`, `y`, `text`, `color`, `rot`, `size`, `outAt` | CASE OPEN, GUILTY, CASE CLOSED |
| `Shake` | `f`, `at`, `amount`, children | the hit when a stamp lands |
| `Caption` | `f`, `items` (`{at, text, color}`), `outAt` | the black label bar that names each beat |

## Scene grammar

| Scene | Job | Board | Timing |
|---|---|---|---|
| Hook | the mystery | close on the MISSING polaroid, caption names what went missing | photo on the first word |
| Case | the setup | pull back, CASE OPEN stamp | stamp on "case" |
| Clues | the causes | one card per cause, typed on its word, string from the last clue; the camera follows | card on "clue", text on the cause words |
| Suspect | the root cause | wide shot, suspect polaroid, strings from every clue, caption changes, GUILTY stamp and shake | stamp on the naming word |
| Fix | the solution | clues struck through, green stickies over each clue, strings turn green one by one, CASE OPEN becomes CASE CLOSED | each sticky on its word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words in detective words: case, clue, suspect, evidence, closed.
- Three clues at most, each at most 12 characters on the card (ONE DOMAIN, NO WARM-UP, NO LIMITS); sticky notes at most two lines of 9 characters.
- Caption bar texts at most 26 characters.
- No numbers: no case numbers, dates or exhibit numbers. Name clues FIRST, SECOND, THIRD in words if needed.

## Variations

- A suspect line-up: three polaroids of possible causes, the wrong ones crossed out, the real one stamped.
- A map board: a city map pinned under the photos, string tracing where the emails went.
- A cold case file: start inside a manila folder that opens onto the board.
- A night board: blue moonlight instead of the warm lamp, the fix turning the light warm.
- Topics that fit: deliverability diagnosis, "who killed your open rate", audits, post-mortems.

## Sound

`07-rustle` under the first photo, `06-flip` or `13-slap` when each card lands, `06-pen-short` for each pin, `10-keys` while a card types (-28 dB), `07-tear` softly with each string, `06-stamp` for CASE OPEN, `07-stamp` plus `09-thud` for GUILTY, `06-pen` for the strike-throughs, `13-slap` for each sticky, `10-chime` with CASE CLOSED, `05-sting` on the end card.

## Checks

- No string crosses a photo face, a caption or a card's text; move the pins with `VICTIM` and `SUSPECT`.
- Every card and sticky stays inside `x` 60 to 1020 in every camera shot, and above the caption bar at `y` 1500.
- Stamps sit on the photo area, never on a polaroid caption.
- The caption bar always matches what the voice says at that moment.
- Text on screen at least 44 px after the camera scale (a 46 px caption at scale 0.96 is the floor).

## Pitfalls

- `IndexCard` takes its top edge as `y`, while `Polaroid` and `Sticky` take a centre; mixing them up shifts strings by half a card.
- Strings draw over pins, so a pin that should sit on top needs its own `Pin` after the strings.
- `boardCam` holds the previous shot until the next `at`; two shots closer than 22 frames never finish their move.
