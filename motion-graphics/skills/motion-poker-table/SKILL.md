---
name: motion-poker-table
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a high-stakes hand at a green felt poker table under one low lamp, drawn in code with no footage. Big chip stacks with brass name plaques, playing cards with letters and suit pips, a dealer button, an ALL IN button, the padded rail and the dealer's gloved hands are played close to camera; a river card turns to SPAM, the stack is swept away, then small stacks place small bets and the pot slides over with a reply card; the call to action is printed on the felt. Use for stories about betting one precious asset on a single risky move versus spreading small, patient bets, in English or Hinglish.
---

# motion-poker-table

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The hand is the argument. The big black and gold stack is the precious thing (the main domain, with the Invoice chip on top), and the brass plaque in front says so. Pushing it all in is the mistake, the dealer (the filter, in white gloves and red cuffs) calls, the river turns to a red SPAM card and the gloves sweep the stack away with the invoice. Then a pro plays: three small stacks come out of the rack, each with its own plaque (the sending domains), each slides a chip or three into a printed Today box with a locked fourth slot (a few a day), the big stack stays by the rail, and the dealer slides over one card that turns into a Reply, then the whole pot. A viewer follows it with the sound off because every stack is named and every state is a picture: the push, the SPAM card, the sweep, the plaques, the slots, the reply.

The device is the argument `device` of this skill: any story where one big bet loses everything and many small bets win. What varies per story is the plaque names, the chip colours, the card faces, the reply text and the felt print. The felt, lamp, rail, chips, cards, gloves, pucks and captions stay.

## Start a new reel

1. Copy `studio/src/v4/reel151/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `PUSH`, `LIST`, `CALL`, `LOSE`, `SWEEP`, `INVOICE`, `PROS`, `STACKS`, `BETS`, `RAIL`, `DEAL`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges) and leave out the words the screen shows large ("A reply").
3. Edit the plaque text, the card faces (`boardFace`, the `ReplyFace` text), the felt print in `OfferPrint`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/151-english-poker-table/` (composition `AllIn`, code in `studio/src/v4/reel151`, kit `studio/src/v4/kits/poker-table-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `T.room` `#030604` beyond the lamp | outside the light pool |
| Felt | green baize painted once on a canvas (`Felt`), `T.felt` `#0F5C3B` | the table |
| Print | `T.print` gold at about 40 percent, `T.printSolid` `#E8C879` | betting line, pot ring, Today boxes, the call to action |
| Light | `LampPool` warm, follows the camera from the top left, plus `LampLight` on screen | one key light, shadows down and right |
| Rail | padded leather on a wooden racetrack with cup holders (`Rail`) | the player's edge, the bottom of most frames |
| Main stack | `CHIP.main` black with gold spots and inlays, `CHIP.invoice` cream on top | the precious asset |
| Small stacks | `CHIP.try` teal, `CHIP.get` amber, `CHIP.email` blue, with an envelope on the top inlay | sending domains; values are colours, never numbers |
| Problem | `CHIP.filter` red towers with a lens inlay, `SpamFace` red card, red plaque, `T.red` `#E1322A` | act one |
| Fix | `T.green` `#1DB463` reply card rim, Healthy pills, Stays on the rail tab | act two |
| Brand | Mailinfra logo on the `TableCard` and the `Wordmark` | the brand beat |

- Type: Geist 700 to 820 for plaques, card letters, puck text, the SPAM card and "Start free"; Instrument Serif italic for the reply message and the offer line; captions Geist 620. Two families per frame.
- Card faces use letters (A, K, Q, J, S for spam, R for reply) and suit pips, including an envelope suit. No digits on cards, chips, plaques or pucks.
- Motion: stacks are pushed with a small per-tower lag and a knock (`shake`); pucks and plaques `snap`; cards are dealt with `EASE.out` and turned by squeezing their width (`flip` 0 back, 1 face) with a lift; the sweep is `EASE.in` with towers leaning out and flat chips spraying; the camera moves 40 to 56 frames, then drifts; the SPAM reveal is a hard cut close-up.

## Layout

The table is one CSS 3D plane. `World` tilts it by `cam.tilt` degrees (48 for the low hook, about 40 for the table, 20 or less where a card or the felt print must be read) with perspective 2600. `focus(x, y, zoom, tilt, screenY)` puts world point (`x`, `y`) at screen height `screenY`. Flat things (felt, print, cards, flat chips, hands, the table card) use `Place` with a small `z` for stacking order. Upright things (chip stacks, pucks, plaques, the tab) use `Stand`, a billboard counter-rotated by the tilt and anchored at its bottom centre, so they stand on the felt and sort by depth. Pass the current `tilt` to `ChipStack` and `Puck` so their ellipses match the camera.

Act one plays around (0, 0): main stack at (0, 420) with its plaque 360 units in front, the player's hands resting on the rail at y 900, pot ring at (0, -480), board row at y -1500 with cards at x -660 to 660 (far enough that the pot towers never cover it), the filter's red towers and gloves beyond y -2050. Act two is at x 6000: three rows at y -860, -440 and -20 (stack at x 5550, plaque at 6010, Today box at 6465), the rack below at y 780, the rail at 1320 and the main stack by the rail at (7500, 640). The deal and the pot are at x 12000, the Mailinfra table card at (13300, -40), and the felt print at x 18000. Captions sit at screen y 1208, so frame every shot with its plaque or card text above y 1180.

Frame rule: the felt fills every pixel, the rail or a large object fills the bottom third, and props (hole cards, pucks, flat chips, other stacks) are cropped at the sides. Never pull back far enough to see a small table.

## Components (`studio/src/v4/kits/poker-table-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `focus`, `Place`, `Stand` | `cam`, `shake` / start and keys / point, zoom, tilt, screen y / `x`, `y`, `z` / `x`, `y`, `tilt`, `lean` | the tilted felt, eased camera, flat and upright placement |
| `Felt`, `LampPool`, `LampLight`, `Rail` | `x`, `y`, `r` / `red` / `w`, `cups` | baize, light pool, on-screen lamp and red wash, padded rail |
| `PrintRing`, `BetLine` | `rx`, `ry`, `label`, `glow`, `dashed` / `w`, `bow` | printed pot ring with a label under it, the betting line |
| `ChipStack` | `n`, `look`, `d`, `tilt`, `seed` (unique per stack), `top` (`label`, `icon`, `glow`), `topLook` | an upright stack with edge spots, shading and an inlay |
| `FlatChip` | `look`, `d`, `label`, `rot`, `red` | a chip lying flat; `red` marks it lost |
| `Puck` | `text`, `tilt`, `color`, `ink`, `glow` | DEALER and ALL IN buttons |
| `Plaque` | `text`, `textOn`, `sub`, `subOn`, `look`, `metal` (`gold`, `red`), `glow` | brass name plates for stacks (stand blank, then the name appears on its word), the red Spam filter plate |
| `PlayingCard`, `CardBack`, `RankFace`, `SpamFace`, `ReplyFace`, `Pip` | `flip`, `lift`, `face` / `rank`, `suit` / `heat` / `from`, `text` | cards and faces; suits are heart, spade, diamond, club, mail, spam, reply |
| `Hand` | `glove`, `sleeve`, `cuff`, `mirror`, `len` | the dealer's gloves (red cuffs) or the player's bare hands, fingertips at the top |
| `Rack`, `DaySlots`, `SafeTab` | `looks`, `take` / `look`, `fill` / `p`, `text` | chip rack, the printed Today box with three slots and a lock, the green tab |
| `TableCard` | `rows`, `warm`, `safe` | the Mailinfra panel lying on the felt |
| `TableCaptions` | `f`, `lines` | captions on a dark pill with a gold rim and a chip |

## Scene grammar

| Scene | Job | Table | Timing |
|---|---|---|---|
| One stack | hook, frame 0 tension | low and close on the big stack, Invoice chip on top, plaque, ALL IN button and hole cards at the edges | first words; the plaque glows on the domain words |
| All in | the habit | the player's hands shove the stack into the pot ring, ALL IN lands with a knock, the ring label lights | on "push" and "all in" |
| One hand | the stakes | stray chips slide in, the dealer deals the flop | on "whole" and "one hand" |
| The call | the opponent | gloves push red towers behind a red Spam filter plaque, turn and river dealt | on "calls" |
| You lose | decisive event | hard cut close: the river turns to SPAM, a knock, red light | on "lose" |
| Everything | the cost | gloves sweep the stack and plaque away, chips spray | on "everything" |
| The invoices | what else was lost | close on the Invoice chip, a glove drags it off, it turns red | on "invoices" |
| The pros | the turn | hard cut to a chip rack | on "pros" |
| Small stacks | the fix | three stacks drop into rows, plaques pop with the sending domains, then "cold email only" | one per word |
| Small bets | warm-up and limit | chips slide into the Today slots, the lock glows | on "bets" and "a day" |
| The rail | protect the main asset | the big stack by the rail, gold glint, Stays on the rail | on "rail" |
| And then | suspense | a glove slides one face-down card over | on "and then" |
| Reply | proof | the card turns to a green Reply | on "reply" |
| The pot | the win | gloves push the whole pot to the player | on "pot" |
| Brand | the product | the Mailinfra table card slides onto the felt | on the brand words |
| Offer | call to action | the felt print: Start free, mailinfra.co, the offer line, the reply card and stacks around | on "start free" |

## Writing a script for this style

- 70 to 90 words in a calm player's voice: short lines, table words ("stack", "all in", "calls", "river", "rail", "pot", "deals you in").
- Name the big stack and what rides on it, so the plaque and the Invoice chip can show it.
- Give the loss one short line and the cost its own line ("Everything. Even the invoices.").
- The fix lines describe stacks and bets: small, separate, a few a day.
- Save the reply for a pause line ("And then...") and say it alone.
- No digits on screen: chip values are colours, counts are slots, days are words.

## Variations

- Blackjack: one big bet on a single hand versus flat small bets; the felt print carries the call to action the same way.
- Roulette: everything on one number versus spread outside bets, the wheel as the filter.
- Tournament: the main stack sits out while satellite stacks play the early levels.
- Topics that fit: one channel carrying all outreach, one big launch day, putting a whole budget on one ad.

## Sound

`r6-room-1` under the whole reel, `r6-whoosh-*` for camera moves, pushes, deals and the sweep, `r6-thud-*` when a stack lands or the filter slams its chips, `r6-click-*` on every card turn and puck, soft `r6-tap-*` for dealt cards and sliding chips, `r6-riser-1` into the river, `r6-spam-1` plus `r6-thud-1` on the SPAM card (the biggest accent), `r6-spam-2` under the sweep and the invoice, `r6-pop-*` on plaques, `r6-check-*` for the cold email line and the rail tab, `r6-notify-1` on the reply, `r6-check-*` and `r6-toggle-1` on the table card, pops and marker sounds on the felt print.

## Checks

- Frame 0 shows the big stack large with its plaque readable and the ALL IN button in frame, never an empty felt.
- Every plaque, card letter and pill is 40 px or more on screen after the camera zoom.
- The SPAM card holds at least 36 frames before the sweep.
- Every shot has props cropped at the edges and the rail or a large object in the bottom third.
- Captions never cover a plaque, the SPAM card or the reply, and hide during the call to action.
- No digits anywhere: letters, pips, colours and slots only.

## Pitfalls

- `World` is a `preserve-3d` plane; a `filter`, `opacity` below 1 or `overflow: hidden` between the world and a `Stand` flattens the billboard into the felt. Put shadows and fades inside the billboard's content.
- `Stand` anchors at its bottom centre, and anything below the anchor sinks under the felt. Place a stack's `Stand` at its footprint centre plus half the diameter.
- `ChipStack` uses SVG ids built from `seed`; two stacks in one frame with the same seed share a clip path and draw wrong.
- At tilt above about 30 degrees card text foreshortens; lower the tilt for any card or print that must be read.
- Flat items at the same height can flicker in depth order; give each a different `z` in `Place`.
