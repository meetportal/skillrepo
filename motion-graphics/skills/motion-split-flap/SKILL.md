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

## Premium kit

`studio/src/v4/kits/departure-board-pro.tsx` builds the board as a real mechanism in a real place, and replaces `kits/flap.tsx` for new reels. It is built on `kits/premium.tsx` and follows `motion-build`.

Example reel: `reels/90-english-split-flap/` (composition `NowBoarding`, code in `studio/src/v4/reel90`). Start a new reel by copying that folder, renaming the composition and rewriting `TITLE`, `ROW_DATA`, the gate signs and the camera keys against the new `words.json`.

What makes it premium:

- **Physical flaps.** Each module has a static top half, a static bottom half and a falling leaf that folds on its hinge (a 2D projection of the rotation: the leaf scales to the cosine of its angle from the hinge line and swells slightly as it nears the viewer), accelerates as it falls, lands with a small rebound, darkens as it turns away from the light and casts a shadow on the half below. Fast flips draw two sub-frame ghost leaves, which reads as motion blur.
- **Drum order.** Character modules flip through the letters between the old and the new character (capped at a few), so a big change clatters longer and an unchanged cell stays still. The drum holds letters and punctuation only, so no digit ever flashes past.
- **Word modules.** Status cards are wide single flaps with printed cards and solid fills (DELAYED amber, DIVERTED red, NOW BOARDING green). A step with `land` spins the drum until that frame, for a suspense beat on a pause in the voice.
- **A world, not a panel.** A terminal at dawn: parallax sky with the sun on the horizon, window mullions, ceiling light strips and a polished floor that mirrors the board and the colour of its cards. The camera travels along the concourse to a second device, a cluster of hanging gate signs, and comes back to the board for the call to action.

| Component | Props | For |
|---|---|---|
| `Layer` | `cam` (`{x, y, s}`, the world point at the screen centre), `k` | a world layer under the camera; `k` below 1 gives parallax |
| `FlapModule` | `x`, `y`, `w`, `h`, `flips`, `initial`, `face`, `r` | one flap module with any face |
| `FlapLine` | `steps` (`{text, at, color}`, `color` may be a function of the column), `cols`, `cw`, `ch`, `gap`, `seed`, `stagger` | a line of character modules |
| `WordFlap` | `steps` (`{key, at, land?, cap?}`), `drum`, `cards`, `fontScale` | a status card module |
| `drumFlips`, `flapAt` | | the timing model: `FLIP_P` 2.5 frames per flip, `FLIP_LAST` 4.5 frames for the last flip, `FLIP_BOUNCE` 9 frames of rebound |
| `Board` | `title`, `rows` (`{chars, card, seed}`), `cards`, `drum`, `lamp`, `glow`, `jolt` | the departures board: amber plane plate, title line, DESTINATION and GATE labels, three rows of twelve modules with a status card under each |
| `GateHeader`, `GateSign` | header `steps`; sign `letter`, `label`, `card`, `lit`, `door`, `progress`, `barColor` | hanging gate signs: letter module, domain label, status card, a lane with a door and a boarding bar; `lit` below 1 is a dark sign, a quick flicker lights it |
| `Agents`, `Envelope` | `{x, y, rot, kind, o, size, stand}` | passengers as envelope icons: cold email amber, invoice cream, support teal; `stand` grounds one on the floor with a shadow |
| `QueuePost` | `x`, `x0`, `y`, `size`, `letter`, `lit` | a belt barrier queue lane on the floor ending at a post with a lit gate letter |
| `Sky`, `SkyReflection`, `Wall`, `Floor` | `Floor` takes `glows` | the terminal and its floor reflections |
| `ArrivalsCard` | `name`, `subject`, `body`, `tag` | the reply payoff |
| `Preload` | `srcs` | hidden `Img` mounts for textures used as CSS backgrounds, such as the grain tiles |

Layout: board x 40 to 1040, y 280 to 1190, modules 72 x 112 with 6 px gaps (twelve to a line, so `MAILINFRA.CO` fits exactly), cards 930 x 86; gate cluster x 1440 to 2440, y 260 to 1192 (signs 1000 wide, domain labels 46 px, status cards 44 px); floor line y 1290; captions at y 1205 on a dark pill. The floor below is never empty: queue lanes in depth rows (smaller and higher at the back) carry the passengers, jammed at one post in the problem, measured groups of three with clear gaps at each new gate in the fix.

Scene grammar of the example: the board already full on frame 0 with every row at GATE A and the cards clattering to BOARDING; the title flips to ONE GATE; COLD EMAIL climbs the board by re-flipping row after row while the board jolts; DELAYED, DELAYED, then DIVERTED: SPAM in red with a red spill on the floor; a pan to the gate signs, one lit red and OVERBOOKED with a crowd of envelopes jammed under it, the others dark; three new gates flicker on with the sending domains and the cold envelopes hop over; doors open slowly and groups of three walk the lanes; the main gate flips to INVOICES and drains; NOW BOARDING, NOW LANDED, a drum spin to NOW REPLYING; the arrivals card rises with the reply; the header flips to the logo; the camera returns to the board for START FREE, the address and the offer line.

Rules for this kit:

- Keep the flaps 2D. A first version with `rotateX`, per-module perspective and hidden backfaces looked right in stills, but a real video render of a busy flip section came out with whole frames of corrupted, tiled board on about one frame in twenty-five; sixty-odd modules each promoting their own 3D layer is too much for the compositor. The 2D fold renders clean. If you add any 3D face, give it `backfaceVisibility: hidden`, keep it off shared planes, and always check a real video render of the busiest section frame by frame, never only stills.
- Mount every CSS background texture once through `Preload`.
- Gates are letters. Lines hold at most twelve characters; a card holds one short phrase.
- A card flips through every card in its drum between the old and the new one. Give the fixed gates a drum of neutral and positive words only, so a spin never flashes OVERBOOKED or SPAM in the fix.
- The offer line on its card is at least 60 px (card size multiplier 1.32 on an 86 px card).
- Reflections and glows use radial gradients, not blur filters on large layers.
