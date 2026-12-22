---
name: motion-split-flap
description: Make voiced airport departures board reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A split-flap board in a dark terminal hall where every line clatters letter by letter into the next message, status lines and lamps go from BOARDING to DELAYED to CANCELLED, the fix flips everything to ON TIME in green, and a boarding pass slides up before the end card. Use for "your emails are flights" stories, status and before and after explainers, checklists and countdown-free reveals, in Hinglish or English.
---

# motion-split-flap

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The board is the whole frame: every word on screen is a flap line, so the board doubles as the caption. New ideas only need new rows; the board, flaps, lamps and boarding pass stay.

Starter: `studio/src/v4/starter-split-flap/` (composition `SplitFlap`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-split-flap/words.json`). Start a reel with `python3 tools/new_reel.py --from split-flap --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. To preview a script before voicing it, run `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`, then voice it for real before the render.

Example reel: `reels/22-english-split-flap/` (code in `studio/src/v4/reel22`, final `mailinfra_reel22_split-flap_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Hall | `Hall`, `#121821` to `#0A0E14` | the room behind the board; its glow turns red on failure, green on the fix |
| Housing | `HOUSING` `#0B0C0E` | board body with a bevel, hung from two rods |
| Tiles | `TILE_TOP` `#2A2B2E`, `TILE_BOTTOM` `#1F2022` | each flap, with the dark split line across the middle |
| Text | `CHALK` `#F2EEE4` | default flap letters |
| Status | `GREEN` `#36C77A` on time, `AMBER` `#F6B92B` delayed or accent, `RED` `#EF4B3F` cancelled or spam | colour a whole line through its step's `color` |
| Pass | cream `#F6F2E8`, brand blue `#4A8EDB` header with the Mail Infra logo | the payoff |

- Flap type: JetBrains Mono ExtraBold (`FLAP_MONO`), letter size is 0.72 of the cell height. The starter uses 10 columns of 82 x 132 cells (95 px letters); the title uses 58 px cells.
- Motion: each cell flips every `RATE` (2) frames through two to six random letters before it settles; cells start one frame apart from left to right, so lines read as a clattering wave. A cell that keeps its letter does not flip.
- Camera: a slow push of 3 percent during the problem, a pull back on the fix, a shake of 14 px on the failure word.

## Layout

Board `x` 40 to 1040, `y` 280 to 1400; header strip with a plane icon and the title line at the top, rows below it every 152 px (six rows). Lamps sit right of the rows. The boarding pass enters at `y` 1060 over the bottom rows, so clear those rows before it lands. Keep text inside `y` 250 to 1650.

## Components (`studio/src/v4/kits/flap.tsx`)

| Component | Props | For |
|---|---|---|
| `Hall` | `glow` | dark terminal hall with ceiling lights |
| `Board` | `title` (steps), `titleCols`, `h`, `x`, `y`, `inAt`, children | the board; children are placed in row coordinates |
| `FlapLine` | `steps` (`{text, at, color}`), `cols`, `cw`, `ch`, `gap`, `align`, `seed`, `x`, `y` | one line that flips from step to step; `""` clears it |
| `FlapCell` | `ch`, `w`, `h`, `color`, `flipping` | a single tile, for custom layouts |
| `Lamp` | `color`, `blink`, `size` | status light beside a row |
| `RowRule` | `y` | thin divider between rows |
| `Stamp` | `at`, `text`, `color`, `x`, `y`, `rot` | a rubber stamp slammed onto the board (SPAM, FIXED) |
| `BoardingPass` | `at`, `from`, `to`, `fields`, `outAt` | ticket that slides up with the logo, FROM and TO, label fields and a barcode |
| `Plane` | `size`, `color`, `rot` | icon |

Each row is a list of steps keyed to word frames, for example `[{ text: "TO: INBOX", at: t(9) }, { text: "TO: SPAM", at: t(20), color: RED }, { text: "", at: S_FIX }]`. Write every row of the reel in one `ROWS` table like the starter, so the whole story reads top to bottom in one place.

## Scene grammar

| Scene | Job | Board | Timing |
|---|---|---|---|
| Hook | a question on the board | title DEPARTURES, two or three centred lines | one line per spoken word group |
| Setup | the metaphor | rows clear, then the route: what, to where, via what | each row on its word |
| Problem | things go wrong | the status row goes BOARDING, then DELAYED (amber, lamp blinks), then CANCELLED (red) | on each status word |
| Failure | the cost | the destination flips to SPAM in red, stamp, shake, red hall glow | on the failure word |
| Fix | the solution | title flips to MAIL INFRA, rows clear and refill as item and ON TIME pairs with green lamps | item on its word, ON TIME on the next |
| Payoff | the calm after | rows flip to the closing line, the boarding pass slides up | pass on the verb |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words. A travel metaphor carries it: flights, gates, boarding, delays, on time, runway.
- Every on-screen line is at most 10 characters (the board's width), so pick short words: "TO: INBOX", "DELAYED", "WARM-UP", "SAFE LIMIT".
- One status ladder for the problem (on time, delayed, cancelled) and three fix items, each followed by ON TIME.
- No numbers on the board: no flight numbers, gates with digits, times or seat numbers. Gates and fields use words (GATE PRIMARY).

## Variations

- Arrivals instead of departures: emails landing in inboxes, one row per landed reply.
- A train station board (rename the title, swap the plane icon) or a stadium scoreboard look with amber tiles.
- A wall of small boards, one per domain, each with its own status, for a "spread the load" story.
- Colour per brand: amber title and green status are the defaults; a light board (cream tiles, ink letters) works for a daytime feel.
- Topics that fit: delivery status, onboarding steps, release notes, "what happens to your email after Send".

## Sound

`10-rack` or a burst of `05-tick` on every line flip (-26 dB), `06-flip` for single cells, `09-ding` on the title change, `10-error` on DELAYED, `14-fail` on CANCELLED, `07-stamp` with the stamp, `10-green` on each ON TIME, `06-slide` for the boarding pass, `05-sting` on the end card. Keep the clatter under the voice; one flip sound per line, not per cell.

## Checks

- Every line fits its columns; text longer than `cols` is cut, so count characters.
- Flap letters at least 60 px (cell height at least 84) and the title at least 44 px.
- Clear the rows that the next scene does not use; stale rows read as part of the new message.
- The board is never blank for more than 6 frames, and the boarding pass never covers a row that is still being read.

## Pitfalls

- A step with the same text as the step before does not flip; to restart the wave, clear the line with `""` for a few frames first.
- Using the same `seed` for two lines makes them flip identically; give every line its own seed.
- Overlays such as stamps placed over a filled row hide the status word; put them on an empty row.
