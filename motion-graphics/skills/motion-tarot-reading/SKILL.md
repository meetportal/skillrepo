---
name: motion-tarot-reading
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a tarot reading on a velvet table by candlelight, drawn in code with no footage. Three oversized gold-foil cards are dealt face down and turned over one by one by a reader whose hands appear only in silhouette: the past card shows the problem happening, the present card shows where it left you, and the future card shows the fix and the result. Brass lanterns, a carved case lid with a wax seal, a parchment reply and a banner on the last card carry the fix, the product and the call to action. Use for "past, present, future" stories, warnings and predictions in English or Hinglish.
---

# motion-tarot-reading

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The reading is the argument. The past card is the problem as an event (the tower struck by lightning, the letters falling into the SPAM pit, even the invoice). The present card is the state it left you in (the hermit alone in the spam folder). The future card stays face down while the reader "sees" the fix on the cloth (three lanterns with the sending domains, lit slowly, a few letters a day) and puts the main domain away under a sealed lid. Then the future card turns over: the star, the lit lanterns and a letter coming back, which becomes the reply. A viewer follows it with the sound off because every card has its name on its banner and every prop is labelled.

The device is the argument `device` of this skill: any story that can be read as past, present and future. What varies per story is the three cards (title, art, place word), the props that show the fix, the lid label, the reply and the banner text. The velvet, candles, smoke, silhouette hands, card frames and card backs stay.

## Start a new reel

1. Copy `studio/src/v4/reel134/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `PAST`, `TOWER`, `INVOICE`, `PRESENT`, `FUTURE`, `LANTERNS`, `SAFE`, `STAR`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges) and leave out the words a card banner shows large ("The Tower", "The Hermit", "The Star").
3. Edit the texts in `index.tsx` (card titles and place words, letter, tags, lid, reply, slip, banner) and the art components if the story needs other cards, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/134-english-tarot-reading/` (composition `ThreeCards`, code in `studio/src/v4/reel134`, kit `studio/src/v4/kits/tarot-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `T.room` `#09040A` beyond the light | everything outside the candle pool |
| Velvet | aubergine pile painted once on a canvas (`Velvet`), a thin gold embroidered border around the spread | the table |
| Light | `LightPool` warm, follows the camera from the top left; every `Candle` adds its own halo | one key light, shadows down and right |
| Gold foil | `GoldDefs` gradient `#FFF2C2` to `#B8862C`, brass gradient for metal | card frames, art line work, lanterns, lid corners |
| Card | `T.parch` `#F1E2C0` parchment face, `T.night` `#101A40` banner and back, art window 800 by 760 | every card |
| Problem | `T.red` `#FF4433` pit, SPAM labels, the invoice glow, the lightning flash | past and present |
| Fix | `T.green` `#23B866` wax seals, Healthy pills, warm lantern light `#FFC560` | future, lid, reply, slip |
| Brand | `T.brand` `#2870BC` | only the URL on the banner |

- Type: Instrument Serif for card titles (upper case, 96 to 104 units, tracked) and place words, tag subtitles and the offer line (italic); Geist 600 to 740 for every label, the letter, the reply, the slip and "Start free"; captions in Geist 620. Two families per frame.
- Motion: cards are dealt from the deck in the hand with `settle` and a turn; a card turns over by squeezing its width (`flip` 0 to 1 over 16 frames) while the hand carries its edge across; props land with `settle` or slide in under the hand; seals and stamps `snap`; the camera glides between cards over 42 to 44 frames and pushes into the art for the event.

## Layout

World units: cards are `CARD` 900 by 1500 with their top at `y` 0, centred at `x` -1050 (past), 0 (present) and 1050 (future). The art window inside a card is `x` 50 to 850, `y` 200 to 960; the banner is `y` 40 to 170, the place word sits at `y` 1200. The letter lies under the present card at (80, 1900); the lantern rows sit under the future card at `y` 1800, 2100 and 2400 (lantern `x` 760, tag `x` 1200); the Mailinfra slip lies right of the spread at (2250, 760). Candles stand in the gaps between cards at `x` plus or minus 528 and 1585 so every card shot has a lit candle cropped at both edges.

`World` tilts the plane by 8 degrees with perspective 2400. `focus(x, y, zoom, screenY)` returns the camera that puts world point (`x`, `y`) at screen height `screenY`: `focus(cardX, 0, 1, 270)` frames a whole card with its banner at the top of the safe band, `focus(cardX, 580, 1.22, 735)` fills the safe band with the art, `focus(0, 0, 0.34, 360)` is the wide of the spread. Captions sit at screen `y` 1232, under the art window.

## Components (`studio/src/v4/kits/tarot-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `focus` | `cam`, `shake` / start and keys / point, zoom, screen y | the tilted table and eased camera moves |
| `Velvet`, `LightPool`, `AmbientSmoke` | `x`, `y`, `r` / `f` | cloth, light falloff, slow smoke in screen space |
| `TarotCard` | `f`, `flip`, `face`, `lift`, `glow` | a card that turns over; `glow` lights the eye on the back |
| `CardFace`, `CardBack` | `title`, `place`, `titleSize`, children / `glow` | parchment face with banner, art window and place word; midnight back |
| `TowerArt` | `f`, `stream`, `plaque`, `strike`, `fall`, `spam`, `invoice`, `invoiceLand` | letters stream into the tower, lightning, crown falls, letters and invoice drop into the SPAM pit |
| `HermitArt` | `f`, `sign` | a lone envelope in a hooded robe with a lantern inside a folder labelled SPAM |
| `StarArt` | `f`, `lit`, `letter`, `shine` | the star over water, three named lanterns, a letter rising |
| `Lantern`, `NameTag` | `warm` / `name`, `sub`, `subP`, `pips`, `warm` | brass lantern that lights slowly; parchment tag with a domain, a subtitle and envelope pips |
| `Letter`, `CaseLid`, `ReplyCard`, `ReadingSlip`, `Banner` | progress values | the email with its stamp, the sealed lid for the main domain, the reply, the Mailinfra panel, the call to action |
| `Hand` | `curl`, `w` | the reader's silhouette hand, fingertip at its anchor, sleeve reaching from the top of the frame |
| `Candle`, `IncenseBowl`, `Smoke`, `CrystalBall`, `Crystal`, `Petals` | sizes, `f` | table props, large and cropped at the edges so no side of a frame is bare cloth |
| `Envelope` | `x`, `y`, `w`, `rot`, `seal` | a letter glyph inside any SVG |
| `ReadingCaptions` | `f`, `lines` | captions on a dark pill with a gold rim and a twinkling star |
| `Place` | `x`, `y`, `rot`, `s`, `o` | centre any child on a world point |

## Scene grammar

| Scene | Job | Table | Timing |
|---|---|---|---|
| The letter | hook, frame 0 tension | close on the printed email stamped NO REPLIES, the hand holding the deck | first words |
| Three cards | the promise | pull back to the spread while three cards are dealt face down | on "three cards" |
| The past | the event | glide to the left card, the hand turns it: the title on the banner | on the card's name |
| The event | the cause and failure, decisive event | push into the art: letters stream in, lightning, flash, shake, everything falls into SPAM | on "came down" |
| Collateral | the cost | the invoice falls into the pit last | on "invoices" |
| The present | where it leaves you | glide to the middle card, turn it, push into the lonely figure | on "alone" |
| The future, unseen | the turn | hard cut to the face-down card, the hand taps and hovers, the back glows | on "future" |
| The vision | the fix | pan down the cloth: lanterns set down with domain tags, lit slowly, letters drift up a few at a time | one beat per fix line |
| Kept safe | protect the main asset | the lid comes down over the past card, lock, green seal | on "safe" and "entirely" |
| The future card | the payoff | cut back, turn it: the star with the lit lanterns and a letter coming back | on the card's name |
| The reply | proof | the letter flies out of the card and lands as a reply | on "writes back" |
| Brand | the product | the Mailinfra slip slides onto the velvet | on the brand words |
| Offer | call to action | the card's banner unfurls at hero size: Start free, the URL, the offer line | on "start free" |

## Writing a script for this style

- 40 to 60 words in a calm, slightly theatrical reader's voice: "Let's see...", "The past.", "Hm. I see...", "Oh."
- Name each card on its own line ("The past. The Tower.") and leave a pause after it for the turn.
- The vision lines describe what is set on the cloth; one prop per line.
- The future card's name comes late, after the fix, so its turn is the payoff.
- No digits on screen: card numbers are left out, counts are pips and lanterns, days are words.

## Variations

- A palm reading: the hand opens and its lines are the three acts.
- Tea leaves: three cups instead of three cards, the leaves form the pictures.
- A fortune booth at a fair: the same cards inside a lit cabinet with a coin slot.
- Topics that fit: "what your launch is heading for", audits told as predictions, before and after stories, any warning with a hopeful ending.

## Sound

`r6-room-1` under the whole reel, `r6-whoosh-*` and `r6-tap-*` for each card dealt, `r6-whoosh-2` plus `r6-thud-1` for each turn, small `r6-tap-*` as letters enter the tower, `r6-riser-1` into the strike, `r6-spam-1` plus `r6-thud-2` on the lightning (the biggest accent), `r6-spam-2` as SPAM appears, `r6-thud-1` for the invoice, `r6-tap` and `r6-pop` for lanterns and pips, `r6-toggle-1` as each lantern lights, a low `r6-thud-2` for the lid, `r6-click-1` for the lock, `r6-check-*` for seals and Healthy rows, `r6-notify-1` on the reply.

## Checks

- Frame 0 shows the stamped letter large with the hand and a candle, never an empty table.
- Each card title is readable on its banner for at least 36 frames before the camera pushes past it.
- The art's labels (`willowrig.co`, SPAM, lantern names) are at least 40 px on screen after the camera zoom.
- Every card shot has a candle cropped at both side edges and a prop at the bottom.
- Captions hide while a banner shows the card's name and during the call to action.
- No digits anywhere: card banners carry names only.

## Pitfalls

- `World` is one CSS 3D plane; never put `filter` or `opacity` on a wrapper around the whole plane, put them on the item.
- The card turn is a width squeeze, not a 3D rotation, so it works inside the flat plane; swap the face at `flip` 0.5.
- Canvas textures are painted once per tab and cached; keep them at 640 px or less.
- The art pushes must keep the art window above the caption line (art bottom at screen `y` 1200 or higher).
- The hand comes from the top of the frame (the reader's side of the table); a hand from the bottom reads as the viewer's.
