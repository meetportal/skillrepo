---
name: motion-trading-cards
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a collectible card game on a navy play mat under one warm lamp, drawn in code with no footage. Big foil cards with art, a name plate, rarity gems, star levels and a holographic shine are played, burned, dealt, sleeved in a binder and drawn from the deck; the deck box carries the call to action. Use for stories about one precious asset that gets overused and a set of cheap, replaceable ones that do the work instead, or any "build a deck, not one card" argument, in English or Hinglish.
---

# motion-trading-cards

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The game is the argument. The rare card is the precious thing (the main domain, with the invoices and contracts printed in its art). Playing it over and over wears it down until it burns from the edges, turns grey and takes a SPAM stamp, and every envelope it threw on the mat turns red. Then a smarter player deals common cards (the sending domains), each with its own stars and a cold email meter that fills a few pips a day, puts the rare card away in a binder sleeve, and draws a full holo Reply card. A viewer follows it with the sound off because every card has its name on its plate and every state is a picture: stars, pips, char, stamp, sleeve, holo.

The device is the argument `device` of this skill: any story with one overused precious asset and a set of replaceable ones. What varies per story is the card names, type lines, art, body text, the reply and the box text. The mat, lamp, card frame, gems, stars, holo, burn, binder, deck pile and deck box stay.

## Start a new reel

1. Copy `studio/src/v4/reel136/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `PLAY`, `ART`, `SPAMMING`, `BURN`, `SPAM`, `DECK`, `COMMON`, `LEVEL`, `BINDER`, `DRAW`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges) and leave out the words the screen shows large ("Spam", "A reply").
3. Edit the card builders in `index.tsx` (`rareFace`, `commonFace`, `replyFace`), the box text in `OfferPlate`, and the art components in the kit if the story needs other pictures, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/136-english-trading-cards/` (composition `RareCard`, code in `studio/src/v4/reel136`, kit `studio/src/v4/kits/trading-cards-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `T.room` `#04070D` beyond the lamp | outside the light pool |
| Mat | navy neoprene painted once on a canvas (`Mat`), printed gold rings and dashed card slots at 30 percent | the table |
| Light | `LightPool` warm, follows the camera from the top left | one key light, shadows down and right |
| Foil | gold for rare, silver for common, rainbow for the reply (`FOIL` in the kit) | card frames |
| Card | cream name plate, type plate and text box on a coloured panel (`TONE`), art window 732 by 464 | every card |
| Rare | `T.rare` `#2A1450` panel, violet diamond gem | the precious card |
| Commons | teal, amber and steel blue panels, round silver gem | sending domains |
| Problem | `T.red` `#E5352B` SPAM stamp and envelope marks, `T.ember` `#FF8A2A` burn rim | act one |
| Fix | `T.green` `#1DB463` Kept safe tab, Healthy pills, the reply's tick | act two |
| Brand | `T.brand` `#2870BC` | only the URL on the box |

- Type: Geist 600 to 800 for card names (64 to 84 units), type lines, labels, the stamp, the deck list and "Start free"; Instrument Serif italic for flavor text, the card footer and the offer line; captions in Geist 620. Two families per frame.
- Motion: cards are played with a lift (`lift` scales and grows the shadow) and a slam with a small shake; dealt from the deck box with `EASE.out` and a turn; flipped by squeezing their width (`flip` 0 is the back, 1 the face); stamps and tabs `snap`; stars pop with sparks as they fill; the camera moves 40 to 60 frames, then drifts.

## Layout

World units: a card is `CARD` 820 by 1150 and `Place` centres it on a world point. Act one plays around (0, 0): the rare card in a printed ring, the deck box top left, dice and tokens around, envelopes thrown to the `SCATTER` points on every side so no edge is bare mat. Act two is a column at x 4200: three cards with tops 260 units apart, so each name plate and its star and meter strip stay readable while the last card shows whole. The binder sits at x 9000 with the empty sleeve (right page, top left pocket) on (9000, 0). The draw, the deck list and the deck box share x 13000: pile at (13000, 300), the drawn card rises to (13000, -40), the list lies at (14020, -20), the box front's top edge at y about 1390.

`World` tilts the plane by 7 degrees with perspective 2400. `focus(x, y, zoom, screenY)` puts world point (`x`, `y`) at screen height `screenY`: `focus(0, 0, 1.12, 900)` is the hook close-up, `focus(4200, -820, 0.92, 300)` frames the column with the first name plate at the top of the safe band, `focus(13040, top, 0.97, 300)` fills the frame with the box. Captions sit at screen `y` 1208, over the decorative card footer.

## Components (`studio/src/v4/kits/trading-cards-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `focus`, `Place` | `cam`, `shake` / start and keys / point, zoom, screen y | the tilted mat and eased camera moves |
| `Mat`, `MatRing`, `MatSlot`, `LightPool` | `x`, `y`, `r` | neoprene, printed play zones, light falloff |
| `CardFace` | `name`, `type`, `rarity`, `rarityWord`, `tone`, `stars`, `meter`, `art`, `body`, `holo`, `fullHolo`, `gemGlow`, `typeGlow`, `meterGlow` | any card face |
| `TradingCard` | `flip`, `lift`, `wear`, `smoulder`, `burn`, `hot`, `grey`, `face` | a physical card: turns over, lifts, scratches, smoulders at a corner, burns from the edges, greys out |
| `CardBack`, `Body`, `Stars`, `Gem`, `Holo` | progress values | parts of a card |
| `RareArt`, `CommonArt`, `ReplyArt`, `FillerCard` | `invoice`, `contract`, `char` / `kind`, `warm` / `rise` / `seed` | card art; filler cards carry no words so they can be cropped |
| `SpamStamp`, `MailToken`, `Embers`, `Smoke` | `p` / `spam` / `amount` | the stamp, envelopes that turn red, burn particles |
| `SpareStack`, `DeckPile`, `DeckBox`, `Binder`, `SafeTab` | `p` / `n` / children / `pockets` | spare copies, the draw pile, the box (children print on its front), sleeved pages, the Kept safe tab |
| `DeckList` | `rows`, `warm`, `safe` | the Mailinfra panel |
| `Dice`, `Token`, `SleeveBox` | sizes | table props, placed large and cropped at the edges |
| `CardCaptions` | `f`, `lines` | captions on a navy pill with a gold rim and a gem |

## Scene grammar

| Scene | Job | Mat | Timing |
|---|---|---|---|
| The rare card | hook, frame 0 tension | close on the holo rare card, its corner already smouldering | first words |
| One card | the habit | pull back: the deck box stays shut, the rare card is slammed into the ring | on "one card" |
| What is on it | the stakes | push into the art: the gem flashes, the Invoice and Contract sheets light up | on the nouns |
| Over and over | the cause | the card is played again and again, envelopes fly, scratches pile up, holo fades | one slam per stressed word |
| Burned | decisive event | burn from the edges, grey, char holes in the art | on "burned" |
| Spam | the cost | the stamp, a shake, every envelope turns red | on "spam" and "every" |
| Build a deck | the turn | hard cut, the box opens, three backs are dealt into a column | on "build" |
| Commons | the fix | the cards turn over with the sending domains; meters glow on "cold email", gems on "common", spares slide out on "replace" | one card per beat |
| Level up | warm-up and limit | stars fill slowly, three of four meter pips fill | on "slowly" and "a few a day" |
| Binder | protect the main asset | the pristine rare card slides into a sleeve, Kept safe | on "binder" |
| Draw | proof | the top card of the pile is drawn and turns into a full holo Reply | on "draw" and "reply" |
| Brand | the product | the Mailinfra deck list slides onto the mat | on the brand words |
| Offer | call to action | the deck box front at hero size, the reply fanned in front | on "start free" |

## Writing a script for this style

- 70 to 100 words in a confident player's voice: short lines, game words ("deck", "rare", "common", "level up", "draw").
- Name the precious card and say what is printed on it, so the art can show it.
- One verb per slam in the overuse line ("over and over"), then a short line for the burn.
- The fix lines describe cards: what they are for, that they are cheap, how they level.
- Save the draw for the end: "Then you draw this one." and the reply on its own line.
- No digits on screen: levels are stars, counts are pips, days are words.

## Variations

- A sports card binder: the star player card overused in every match, a bench of rookies instead.
- A recipe card box: the one heirloom recipe served every night until the card is stained.
- A booster pack opening for the payoff: the reply is the chase card.
- Topics that fit: one hero channel or account doing everything, a single API key, a founder doing every sales call.

## Sound

`r6-room-1` under the whole reel, `r6-whoosh-*` for camera moves, deals and the draw, `r6-thud-*` for every slam with a `r6-send-*` as the envelopes fly, `r6-riser-1` into the burn, `r6-spam-2` at its peak, `r6-spam-1` plus `r6-thud-2` on the stamp (the biggest accent), soft `r6-tap-*` as envelopes turn red, `r6-click-*` on each card turn, `r6-check-1` for every star, `r6-pop-*` for meter pips, `r6-thud-1` as the card lands in the sleeve and `r6-check-2` on Kept safe, `r6-notify-1` on the reply, `r6-check-*` and `r6-toggle-1` on the deck list, pops and marker sounds on the box text.

## Checks

- Frame 0 shows the rare card large with its name readable and the corner smouldering, never an empty mat.
- Every card name is 40 px or more on screen after the camera zoom; in the column each name plate and its stars are fully visible.
- The SPAM stamp holds at least 36 frames before the cut.
- Every shot has props cropped at the edges and something large in the bottom third.
- Captions hide while the stamp says SPAM, while the Reply card turns, and during the call to action.
- No digits anywhere: stars, pips and gems only.

## Pitfalls

- `World` is one CSS 3D plane; put `filter` and `opacity` on items, never on a wrapper around the plane.
- The card turn is a width squeeze, so swap the face at `flip` 0.5; the shadow squeezes with it.
- The burn edge is a `clip-path` polygon recomputed per frame; keep the point count near 130 or render time climbs.
- `color-dodge` holo needs a coloured panel under it; on cream it washes out, so keep `holo` under 0.6 on commons.
- Filler cards in the binder have bars instead of words so a cropped pocket never cuts a word.
- Envelopes thrown by the slams stay on the mat until the cut; the touch order runs from the card outwards.
