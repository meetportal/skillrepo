---
name: motion-kite-fight
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a Sankranti kite fight on Indian rooftops at golden hour, drawn in code with no footage. Big paper patang kites with bamboo spines fill the sky, glass-coated manjha strings cross, a wooden charkhi spool spins in someone's hands, and lime-washed terraces with water tanks, antennas and marigold garlands fill the bottom of every frame. The problem is one overextended kite cut by a rival's manjha and tumbling onto a neighbour's roof, the fix is a calm ustaad flying three kites slowly under a rising limit line, and the call to action is painted on the terrace wall. Use for "too much, too fast" versus "slow and steady" stories, festive Indian settings, competition, or anything about pacing and limits, in Hinglish or English.
---

# motion-kite-fight

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The kite fight is the argument. Everyone who has stood on a roof on Sankranti knows the rule: let out too much string too fast and someone's manjha will cut you, and a kati patang drifts away to land on a stranger's roof. Here the bhai's big indigo kite is printed `willowrig.co`. He lets all the string go at once, a tail of envelopes (the whole list) clips on, an Invoice kite hangs from the end, and a black SPAM filter kite crosses his string with its glass manjha. Kat gayi: the string snaps, the kite tumbles and lands snagged on the antenna above a red SPAM water tank, the invoice with it. Then a hard cut to the ustaad's terrace: three kites in the sending domain colours lift one by one with paper flags naming their domains, a dashed "Roz ki hadd" line steps up one weekday at a time with the kites just under it, the indigo main domain kite rests safely at home against the stair room wall, one kite is reeled in with a reply letter tied on, and the offer is painted on the terrace wall under the three kites. The story reads with the sound off because the kites, the strings and the roofs carry it.

The device is the argument `device` of this skill: any story about pacing, limits, rivals or a festival day. What varies per story is the kites (their looks and labels), what hangs from the tail, the rival kite, the roof it lands on, the flags and the wall text. The sky, the rooftops, the spools, the kite physics and the camera grammar stay.

## Start a new reel

1. Copy `studio/src/v4/reel155/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `RUSH`, `CROSS`, `FILTER`, `FALL`, `TEEN`, `DHEERE`, `SAFE`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges short enough for one line at 62 px) and `HIDDEN`.
3. Edit the kite looks (`MAIN`, `SPAM_KITE`, `INVOICE`, `TRY`, `GET`, `EMAIL`), the background kite lists (`W1_BG`, `W2_BG`, `W3_BG`), the flyers (`FLYERS`: rest pose, flying spot, flag text and side), the day names, the reply and the wall lines in `index.tsx`. Then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short `bun` script.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/155-hinglish-kite-fight/` (composition `KatiPatang`, code in `studio/src/v4/reel155`, kit `studio/src/v4/kits/kite-fight-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Sky | `K.skyTop` `#E27E52` to `K.skyLow` `#FAD39A`, a low sun glow at the top left, thin drifting cloud streaks | screen-space backdrop, never seen alone |
| Kites | paper diamond with a bamboo spine and bow, a small tail triangle, a sheen from the top left, a soft offset shadow; patterns `split`, `chaand`, `half`, `stripe`, `border`; an optional band carrying a label | the hero objects, 300 to 700 px |
| Main domain | `K.main` `#2F44B4` indigo kite with a white band (never red, so it never reads as the SPAM kite), `willowrig.co` in Geist 780 and "main domain" in Inter | the tracked object, cut in act one, safe at home in act two |
| Rival | `K.filter` `#17131C` kite with a red border and band, "SPAM" and "filter", red glass manjha with moving white glints | the cause |
| Invoice | white kite with an ink band and "Invoice" | the cost |
| Sending domains | `K.try` orange, `K.get` purple, `K.email` teal kites, each with a paper flag in its colour | the fix |
| Roofs | pastel lime-washed walls (`WALLS`) fading into haze row by row, black ridged water tanks, antennas, stair rooms; the near parapet in `K.lime` with a marigold garland | fill the bottom third of every frame |
| Problem | `K.red` SPAM water tank on the neighbour's roof | where the cut kite lands |
| Fix | `K.green` limit line label and Safe tag | outcomes |
| Hands | bhai in yellow sleeves, ustaad in a maroon kurta (`#7E2B3A`); a white kurta reads as light beams | the two characters |
| Wall | lime wall with a painted orange border and marigold diamond corners, no drips (they read as stray marks) | the CTA surface |
| Brand | `K.brand` `#2870BC` | only the url, the card rule and the warm-up toggle |

- Type: Geist for kite labels, flags, the limit label, day chips, the tank, the Safe tag, the wall text and captions; Inter for the reply and the Mailinfra card. Two families per frame.
- Light: one warm low sun from the top left. Kites cast a pale offset shadow down and right, every tank, card, tag and spool casts a darker one. `Vignette` (warm) and `Grain` on every frame.
- Motion: kites always flutter (`flutter`: small rotation, bob and paper flex), stronger when straining. Lifts and descents use `EASE.inOut`, steps `EASE.out`, the cut uses a shake and a short spark, landings a small shake. Tags and chips land with `snap`, cards with `settle`. The camera glides 45 to 56 frames and then holds with a slow push.

## Layout

World units are pixels at zoom 1 with the home camera `(540, 960, 1)`. Each act has its own world, joined by hard cuts on beats:

- Act one, the bhai's roof: hero kite at `(520, 560)` size 640, rival `(880, 200)` size 480 already in the hook frame, roofscape horizon 1110 plus a far skyline at depth 0.2 (horizon 1150) that stays in the bottom third during the climb, neighbour's SPAM tank at x 880, spool at `(380, 1680)` scale 1.18 in bhai hands. The climb moves the kite up 1180 units and the camera follows it to `(580, -250, 1.06 to 1.09)`; six envelopes (gap 66, scale 1.4) and an Invoice kite size 420 fill the lower half.
- The fight: the strings cross at `X0` `(470, 960)` with a glow ring and rotating spark lines while they saw; hero `(800, 360)` size 580, rival `(230, 260)` size 580, our string end off frame at `(-150, 1950)`. The cut kite tumbles on a curve through `(420, 900)` to land at `(990, 1210)`; the SPAM house roof at 1480, tank at x 1420, antenna at x 990, grey junk kites on the roof; the Invoice kite slides left as it lands so the tank label stays clear. Cameras: the cross `(560, 900, 1.02 to 1.1)`, the rival `(520, 760, 1.14 to 1.18)` so the tumble crosses the lower half, the landing `(1180, 1400, 1.24 to 1.3)`.
- The ustaad's terrace: parapet top 1700, three spools at x 190, 560, 910, the stair room at x 1300 to 1980. Roofscape horizon 1000. The limit line label sits below the line on the right with the day chip under it, both in the band between the kites and the line. Cameras: the resting kites `(560, 1400, 1.3)`, the sky `(540, 980, 1.0)`, the stair room `(1600, 1470, 1.16)`, the reply and Mailinfra card `(540, 1090, 1.14)` with both at y 1090 to 1170 so they sit over the roofs, not the empty sky.
- The wall: coping at 560, wall to 1600, floor below, three kites cropped in the top band.

Depth: `BgLayer` draws background kites at depth 0.55 (small, hazy), 1 (mid) and 1.25 (big, cropped by the frame, in front). Fill rule: the hero kite, the strings, a cropped foreground kite or the roofs touch every edge. Never leave the lower half, the bottom third or a side as empty sky; frame tight on kites and roofs instead.

## Components (`studio/src/v4/kits/kite-fight-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `rig`, `World`, `depthCam`, `shakeAt` | camera keys / camera, shake / depth | camera, parallax and hits |
| `Patang`, `KiteState`, `KiteLook`, `flutter` | id, state (`x`, `y`, `size`, `rot`, `flip`, `flex`), look | a kite with spine, bow, tail, pattern, band, label |
| `bridle`, `kiteTail`, `kiteCorner`, `kitePoint` | state | where strings, tails and flags attach |
| `Manjha`, `qPt`, `sagCtrl` | ends, sag or via point, colour, glass, glint | strings with sag, glass glints and a travelling glint |
| `Spool`, `spoolExit` | position, spin, blur, string colour, hands (`bhai` or `ustaad`), stand | the charkhi, with motion blur when it spins fast |
| `tailChain`, `EnvelopeTail`, `Envelope` | anchor, count, gap / points, shown | the whole list hanging off a kite |
| `Sky`, `KiteDefs` | frame | backdrop and gradients |
| `RoofScape`, `Parapet`, `Floor`, `Mumty`, `WaterTank`, `Antenna` | spans, horizon / label | the city and the terraces |
| `KiteFlag` | anchor, text, colour, side | a paper flag naming a kite |
| `LimitLine`, `DayChip` | y, label / day name | the daily limit and the days passing, in words |
| `CutSpark`, `Bird` | progress / frame | the snap and small life in the sky |
| `SafeTag`, `ReplyNote`, `MailinfraCard` | text / name, text / rows, warm | outcomes and the product |
| `PaintedWall`, `PaintTin` | lines with reveal | the call to action painted in brush strokes |
| `KiteCaptions` | lines, hidden ranges | captions on a dark pill with a marigold edge |

## Scene grammar

| Scene | Job | Picture | Timing |
|---|---|---|---|
| Chhat | hook, frame 0 tension | a sky full of kites, the red main kite, the rival already lurking with its string to the SPAM roof, the spool in hand | the place line |
| Jaldi | the impatience | glide to the hands tugging the spool | "jaldi" |
| Chhod di | the mistake | the spool blurs, the camera climbs the string with the kite | "saari dor" |
| Poori list | the load | envelopes clip onto the tail, the Invoice kite hangs from it | "poori list" |
| Pech | tension | hard cut to the crossed strings sawing | "aur..." |
| Kat gayi | decisive event | the string snaps with a spark and a shake, the kite tumbles | "kat" |
| Maanjha | the cause | close on the rival, a glint runs down its glass string | the cause line |
| Spam roof | the cost | the kite lands on the antenna over the SPAM tank, the invoice dangling, envelopes on the roof | "invoice", "gayi" |
| Ustaad | the turn | hard cut to three kites resting behind three spools | the turn line |
| Teen patang | the fix | the kites lift one by one, their domain flags pop | one per name |
| Dheere | warm-up and limit | the limit line and the kites step up with each weekday | "dheere", "roz" |
| Ghar pe | keep it safe | the red kite at home against the stair room wall, Safe tag | "safe" |
| Reply | proof | a kite reeled in with a letter that opens into a reply | "reply" |
| Mailinfra | the product | the reply flies off, the Mailinfra card rises | the brand word |
| Offer | call to action | hard cut to the wall, the offer painted on under the kites | "free" |

## Writing a script for this style

- 70 to 90 words, short lines. The first line names the place ("Sankranti ki chhat"), so the roof and the kites make sense at once.
- Tell act one as one person's hurry ("Ek bhai ko jaldi thi"), say the list and the single domain in one line, then the cut in its own short line with a pause before it ("Aur... kat gayi!").
- Name the cause and the invoice in separate lines, so the rival and the landing each get a beat.
- Introduce the expert ("ustaad") for the turn, one line for the three kites and their domains, one line for slow and daily, one for the main kite at home.
- End with the reply, the brand as the teacher, and the offer.
- No digits on screen: days are names, the limit is a line, the list is envelopes.

## Variations

- A night kite festival with lantern kites (tukkal) and a fire-orange sky.
- A beach kite competition with big stunt kites and a judge's flag.
- A kite repair shop where the ustaad patches torn kites.
- Topics that fit: sending limits, warm-up, pacing, competition, "slow and steady wins".

## Sound

`r6-room-1` under the whole reel; `r6-tap-*` for the tugs and the spool rattle; `r6-whoosh-*` for the release, the climb, camera glides and each lift; `r6-pop-*` for envelopes clipping on and the flags; `r6-marker-short-*` for the strings sawing; `r6-riser-1` into the cut, `r6-click-2` with `r6-thud-2` on the snap (the biggest accent); `r6-spam-1` with `r6-thud-1` on the landing; `r6-click-*` and `r6-tap-*` on each day step; `r6-pop-2` with `r6-check-2` on the Safe tag; `r6-notify-1` on the reply; `r6-send-2`, `r6-check-*` and `r6-toggle-1` for the Mailinfra card; `r6-marker-*` for the wall painting.

## Checks

- Frame 0 shows the sky full of kites, the red main kite, the rival and the spool in hand, never an empty sky.
- Every frame is filled to all four edges with kites, strings, roofs or walls; the lower half and the bottom third always hold roofs, a spool, a tail, a big kite or a wall.
- Kite labels and flags are at least 40 px on screen; the url is the largest text in the last two to three seconds.
- No digits anywhere: weekdays as names, no counters.
- No strobe: glints travel smoothly, the cut is a short spark and a shake, the fast spool is a blur, not flicker.
- Captions hide while the wall shows the offer.

## Pitfalls

- A fast spinning spool aliases into flicker; fade the rods and winding lines with `blur` and lay a translucent wood band over the drum.
- Strings attach at `bridle(st)` and tails at `kiteTail(st)`, which follow rotation, flip and flex; never hard-code attachment points.
- Clip ids must be unique per kite: give every `Patang` its own `id`, including background kites (`pre` plus index).
- Text on a kite sits on the band, where the diamond is widest; keep labels under about 70 percent of the kite width (`fitSize` does it) and put long names on flags instead.
- Strings crossing in the fix act read as another fight; route each flyer's string to a spool that does not cross the others.
- Draw strings before kites and flags after kites, or a string runs over a label.
- Fonts must be loaded before measuring labels and wall lines; keep the `fontsReady` gate in the composition.
- In zsh, pass the stills frame list as one comma-separated argument.
