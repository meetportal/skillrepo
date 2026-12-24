---
name: motion-snakes-ladders
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion set on a worn wooden snakes and ladders board on a table in warm window light. A brass token carries the story square by square, a painted snake swallows it and slides it back to the start, then painted ladders light up gold one by one with the fix words on their rungs and new tokens climb to the finish row, where the call to action is painted. Use for "shortcut that backfires, then the slow steady way that wins" stories, three step fixes, and any setback and recovery arc, in Hinglish or English.
---

# motion-snakes-ladders

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, ending or sound, those skills win: no Poppins or Lora, no `EndCard`, no library music, no digits on screen.

The board is the argument. Everyone knows the game in the first second: land on a snake and you go back to the start, find a ladder and you climb. The shortcut is the snake, every fix is a ladder, and the finish row is where the offer is painted. The device argument is the board's story: which snake bites, what the three ladders say, who climbs.

## Device as an argument

Pass the device in your brief as `snakes-ladders` with:

- `token`: the hero token's engraving (a domain, a product, a person's name).
- `snake`: the word painted on the big snake's mouth square (the failure).
- `ladders`: three short fix phrases, one per ladder, at most three words each, split into planks of one or two words.
- `climbers`: one to three new tokens and their tags.
- `finish`: the finish row label (for example Inbox) and the three lines of the call to action.

## Start a new reel

Copy the example reel folder `studio/src/v4/reel126/` to `studio/src/v4/reel<NN>/`, rename the composition in `entry.ts` and `index.tsx`, point `timing.ts` at the new `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, then rewrite the beat objects (`HOOK`, `BOARD`, `RACE`, `SNAP`, `SLIDE`, `ONE`, `TWO`, `THREE`, `MAIN`, `CLIMB`, `REPLY`, `BRAND`, `OFFER`) from the new words. Change `LADDERS[].words`, `TOKEN_NAMES` and the reply and rules card text in the kit only through props or a copy of the kit if the new reel needs different text. Write `reels/<id>/cues.json` and `reels/<id>/shots.json` from `sound.ts` (`buildCues`, `buildShots`).

Example reel: `reels/126-hinglish-snakes-ladders/` (composition `SaanpSeedhi`, code in `studio/src/v4/reel126`, kit `studio/src/v4/kits/snakes-ladders-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room and table | `C.room` `#1C120B`, walnut table `C.table` with grain, warm window glow from the top left | everything outside the board |
| Cloth | striped dhurrie in madder red, indigo, ochre and cream with fringes | under the board, fills the bottom of every low shot |
| Board squares | cream `#F1E2C0`, vermilion `#C4553A`, ochre `#D69E3C`, leaf `#5F8F4C` in a diagonal cycle, each with a painted rosette, star, three dots or leaf; dark grid lines, wood grain and paint chips over the paint | the play area |
| Finish row | indigo `#223660` night sky with gold stars, double gold border, a gold envelope emblem with rays and the label painted in gold | the goal and the call to action |
| Danger | Spam square `C.red` `#B93A26`, flares `#FF5A3C` with a three ring glow when the snake bites | the snake's mouth square |
| Snakes | `C.snake` `#4F8C3B` body, dark diamonds, cream bands with red dots, a soft top left highlight; big head with two jaws, slit eyes and a forked tongue | the failure |
| Ladders | plain painted wood `C.rail`, lit state gold `C.gold` with a glow and paper planks carrying the words | the fix |
| Tokens | brass coin pawn for the hero (engraved name), enamel coins in teal, saffron and plum for climbers | the tracked objects |

- Type: Geist 700 to 800 for painted words and the call to action (planks 108 to 124 board units, call to action 250 units), Inter 650 to 700 for cards, tags and captions. Kalam and Instrument Serif are not used.
- Sizes are in board units; the camera zoom and perspective scale them. Check every word on screen against `motion-build` sizes after the zoom.
- Light: one warm key from the top left, soft mullion shadows across the board, every sprite drops its shadow down and to the right. `Grain` 0.14 and `Vignette` 0.36 on top.

## Layout

The board is `BW` 2400 by `BH` 4800 units: the finish row is the top 1440 units, then seven rows of five squares of `S` 480 units. `cell(c, r)` gives a square centre (row 0 at the bottom), `pathCell(i)` walks the snaking path from the start square. The Spam square is `cell(2, 4)`, the start square `cell(0, 0)` reads Shuru. Ladders stand at `cell(2, 0..2)`, `cell(4, 2..4)` and `cell(3, 4..6)` so they form one chain to the finish row. The safe tray sits on the table left of the start square at `TRAY`.

`World` draws the table, cloth, board and anything you pass as `plane` on one CSS 3D plane: `translate(540, sy) rotateX(tilt) scale(zoom) rotateZ(yaw) translate(-x, -y)` under `perspective` 1750. Sprites (tokens, dice, tags, cards) are 2D elements placed with `project(cam, x, y, z)` and sorted by depth, so they stay crisp and stand upright. Low camera: tilt 50 to 64. Reading the board: tilt 14 to 36.

Screen: captions sit at y 1196 in a dark pill with a gold border. Keep the token, planks and cards above y 1150 when a caption is up. The finish row fills y 250 to 1100 in the call to action shot.

## Components (`studio/src/v4/kits/snakes-ladders-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World` | `cam`, `plane`, `sprites`, `light` (`dusk`, `shift`), `shake` | the room, table, cloth, board, window light and all sprites |
| `rig` | `f`, `start` cam, keys (`at`, `dur`, `ease`, `cam`) | eased camera between keys; `dur: 0` is a cut |
| `project` | `cam`, `x`, `y`, `z` | screen point and scale of a board point |
| `cell`, `pathCell`, `curve`, `along` | squares, path squares, a smooth curve through points, a point and angle along it | positions and slides |
| `BIG_SNAKE`, `SMALL_SNAKE`, `BIG_BODY` | curves and the big snake's body layer | slides follow the same curve that is painted |
| `SnakeHead` | `c`, `size`, `open`, `eye`, `tongue` | jaws open and snap, eye opens, tongue flicks |
| `SpamSquare` | `hot`, `pulse` | the mouth square and its red flare |
| `LadderGlow` | `l`, `lit`, `words` (one progress per plank), `shimmer` | a ladder turning gold and its planks writing in |
| `Token` | `kind` (main, try, get, email), `squash`, `glint`, `mark` | brass or enamel coin pawn; `mark` underlines the engraving in red |
| `DomainTag` | `kind`, `p` | a paper tag naming a climber |
| `Die` | `front`, `top`, `side` | an ivory die with pips |
| `InvoiceCard` | `x`, `y`, `rot`, `stamp`, `mark`, `scale` | a paper card lying on the board, SPAM stamp, red underline |
| `Tray` | `safe`, `glow` | felt lined tray with a brass Safe plate |
| `ReplyCard` | `tick` | the reply that pops out of the finish row |
| `RulesCard` | `rows`, `toggle`, `limit` | the compact Mailinfra card: three domains Healthy, warm-up toggle, daily limit bars |
| `CtaPaint` | `free`, `start`, `url`, `pay`, `kare`, `f` | the call to action painted into the finish row, a gold brush glint at each line's edge |
| `BoardCaptions`, `Blob`, `Svg` | caption lines, a soft contact shadow, a plane svg wrapper | captions and shadows |

## Scene grammar

| Scene | Job | Board | Timing |
|---|---|---|---|
| Hook | tension | low and close: the hero token one square from the open jaws on the red Spam square | frame 0 |
| Board | the game | hard cut to the whole board, then the camera drops to the token on Shuru | first beat of line two |
| Shortcut | the cause | a fistful of dice thrown at once, every one a six, the token taps square after square | on "poori list" and "bhej" |
| Bite | the failure, decisive | the token lands, the eye opens, the jaws open wide, then snap; red flare, flash and shake | on "saanp" |
| Slide | the cost | the token rides the painted body back to Shuru; the invoice follows and gets stamped | on "wapas" and "invoice" |
| Cause | why | close on the start square: the engraving and the invoice sender underlined in red | on "domain" |
| Ladders | the fix | each ladder lights on its ordinal word, planks write in on their words, climbers drop in with tags and move a little each day as the window light passes | one ladder per line |
| Safe | protect | the hero token is lifted off the board into the Safe tray | on "board se bahar" |
| Climb and reply | the outcome | climbers take the last ladder into the finish row, the reply card pops out of it | on "upar" and "reply" |
| Product | brand | the Mailinfra rules card stands on the board, rows tick Healthy | on the brand line |
| Offer | call to action | the finish row is painted with the offer lines, stars twinkle | last three seconds |

## Writing a script for this style

- 90 to 110 words in a friendly storyteller voice that starts from the game: "yaad hai?", "wahi game hai", "aur seedha... saanp".
- One snake, one slide, exactly three ladders introduced with ordinals (pehli, doosri, teesri or first, second, third), one protect line, one climb, one reply.
- Fix phrases short enough for planks: one or two words per plank, at most three planks per ladder.
- No digits anywhere: dice pips, dots on the ladder feet and bars on the rules card carry counts.

## Variations

- Ludo board: four coloured home bases, the token is captured and sent home instead of a snake.
- Gyan Chaupar style board with virtues and vices painted on squares for a values story.
- Night board under a single lamp for a darker setback story.
- Two hero tokens racing: the one that waits wins.
- Topics that fit: shortcuts that backfire, onboarding steps, three habit fixes, migration plans.

## Sound

`r6-room-1` under the hook, `r6-tap` on each die bounce, `r6-key` every second square of the race, `r6-riser-1` while the jaws open, `r6-thud-2` plus `r6-spam-1` on the bite (the biggest hit), `r6-whoosh-2` for the slide, `r6-spam-2` on the invoice stamp, `r6-check` when a ladder lights, `r6-marker` for each plank, `r6-pop` when climbers drop, `r6-notify-2` on the reply, `r6-marker` again for each painted call to action line.

## Checks

- Frame 0 shows the token beside open jaws on the Spam square, readable without sound.
- The slide follows the painted body exactly (`along(BIG_SNAKE, u)`), and the camera never loses the token.
- Planks are readable and never cropped by the frame edge; show a ladder's planks only while its beat or the climb is on screen.
- Captions never cover a plank, a tag or a card.
- The board fills the frame in every shot: table and cloth at the edges, never a dark empty band.
- No digits on the board, cards, tags or captions.

## Pitfalls

- Sprites are billboards: anything painted just behind a standing token on the board is hidden by it. Put labels in front of or beside tokens, not behind them.
- A fast slide outruns a lagging camera. Follow the token with at most two frames of lag, or slow the slide to the voice.
- Text on the plane is foreshortened by the tilt; for reading moments lower the tilt instead of enlarging the text.
- Keep `zoom` at about 1.2 or below: the plane is rasterised once per frame and very high zoom softens the paint.
- Static art (`BOARD`, `TABLE`, `CLOTH`, `BIG_BODY`) is built once as constant elements so React skips it every frame; keep heavy SVG there, not in per-frame components.
