---
name: motion-chain-reaction
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a tabletop chain reaction machine in a sunny wood workshop, drawn in code with no footage. One push tips a row of dominoes through big paper cards, a seesaw, a funnel, a chute, a parcel scale with a dial and a pulley until the last piece drops the precious thing into a bin; then a new, calm machine is built with separate marble tracks, a bell rings at the end of the line and the call to action hangs on the finish banner. Use for cause and effect stories where one careless action sets off a chain of consequences, and the fix is a slower, separated system, in English or Hinglish.
---

# motion-chain-reaction

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The machine is the argument. Every link of the chain is a labelled object, so a viewer follows the cause and effect with the sound off: the red Send all domino starts it, envelope dominoes are the whole list, a paper card on a walnut foot says who sent it, the Spam filter card opens its eye and raises a red Flagged flag, envelopes slide down a red chute into a SPAM crate, the crate sits on a parcel scale whose dial reads Reputation, and the sinking scale pulls a rope that knocks the Invoice off a shelf into the same crate. Act two builds a different machine on a clean part of the bench: one painted marble track per sending domain with its name on a paper label, hoppers that release three marbles a day, the main domain card under a glass dome, a bell at the end of the line and an Inbox card reading Nothing yet that flips into the reply when the bell rings.

The device is the argument `device` of this skill: any story told as one push and its consequences. What varies per story is the labels on the dominoes and cards, the art on the cards, the dial words, the track labels, the waiting card, the reply and the banner text. The workshop, the light, the wood and paper materials, the domino physics, the bin, the scale, the tracks, the bell and the banner stay.

## Start a new reel

1. Copy `studio/src/v4/reel138/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `RUN`, `MAIN`, `FILTER`, `POUR`, `SCALE`, `SHELF`, `BUILD`, `TRACKS`, `ROLL`, `SIDE`, `END`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. The domino spacing in time is derived from `RUN.first` and `MAIN.hit`, so the row always reaches the first card on its word. Rebuild `GROUPS` (caption word ranges, at most about 24 characters each).
3. Edit the card text and art in `index.tsx` (`MainArt`, `EyeArt`, the `SignCard` props), the reply, the plan rows and `OfferText`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle `sound.ts` with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/138-english-chain-reaction/` (composition `OnePush`, code in `studio/src/v4/reel138`, kit `studio/src/v4/kits/chain-reaction-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `T.room` `#2B1B0F` | beyond the world, never seen in a framed shot |
| Wall | tan pegboard painted on a canvas (`Workshop`), holes lit from the top left | the back of every shot |
| Table | oak planks with grain, lit front edge, darker apron with brass drawer pulls | the floor of the machine and the foreground |
| Light | `SunWindow` patches of window light on wall and table, `Daylight` warm wash from the top left, `Shade` drop shadows down and right | one sun from the top left |
| Wood | birch for planks and tracks, walnut for posts, feet and pedestals, red painted wood for the bin | every machine part |
| Paper | warm off-white with fibre (`paper()`) for cards, tags, the invoice, the reply, the plan and the banner | everything with words |
| Main | `TONE.main` navy `#26406F` | envelope dominoes and the main domain card |
| Tracks | teal, amber, steel blue (`TONE.try`, `TONE.get`, `TONE.email`) | one per sending domain, tag stripe and marble colour |
| Problem | `T.red` `#D6372A` Send all domino, Flagged flag, chute, SPAM crate, Poor arc | act one |
| Fix | `T.green` `#249A54` Kept safe, Healthy pills, the reply, the ramp and the underline | act two |
| Metal | brass `#D9A63F` for the bell, pulley and dial rim; steel for clamps and brackets | detail |
| Brand | `T.brand` `#2870BC` | only the URL on the banner |

- Type: Geist 600 to 820 for card titles (86 units), labels, tags, the dial words, the bin stencil, the plan and "Start free"; Instrument Serif italic only for the offer line. Captions in Geist 640 on a strip of masking tape. Two families per frame.
- Motion: dominoes fall with gravity (`fall`, ease in over 10 frames, about seven frames apart) and rest at 64 degrees; heavy cards rock on the hit, then tip with `EASE.in`; levers and flags `snap`; marbles fly on a parabola and roll at a slow constant speed; build pieces drop in with `settle`; the camera moves 30 to 45 frames, then drifts.

## Layout

World units match screen pixels at zoom 1. The table surface line is y 0 where every machine part stands; the wall meets the table at y -140 (`BACK`); the front edge is at y 760 (`FRONT`), so the foreground props between y 300 and 700 fill the bottom third and are cropped by the frame edge. Act one runs left to right from x 0 (Send all) through the dominoes (x 260, every 200 units), the main card (4480), the seesaw (5880), the Spam filter card and funnel (6700) and the corner at 7200 to 8300: scale and crate at 7700, wall shelf with three small dominoes and the invoice at y -1500, pulley at (8230, -2050). Act two starts at x 9000: pedestal and dome at 10600, the track stand from 11320 to 12780 with tracks at y -1480, -1080 and -680, the collector at 12780, the green ramp and bell at 13400 to 13900, the bell at (13520, -1580) over the waiting and reply card at (13300, -785), the plan at (13300, -2300) and the finish banner at 14800.

`focus(x, y, zoom, screenY)` puts world point (`x`, `y`) at screen height `screenY`. `focus(210, 0, 1.02, 1180)` is the hook close-up with the table line at screen 1180; `focus(7660, -1020, 0.7, 900)` frames shelf, crate and scale together; `focus(12040, -760, 1.0)` fills the frame with the three tracks, labels 70 px and marbles over 90 px, with the day block and a marble jar on the table below; `focus(13300, -900, 1.0)` frames bell, ramp and card; `focus(14800, -1440, 0.9, 900)` fills the frame with the banner. Captions sit at screen y 1206, over the table, under every machine part.

## Components (`studio/src/v4/kits/chain-reaction-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `focus`, `Place`, `At`, `Shade` | `cam`, `shake` / start and keys / point, zoom, screen y / centre / bottom anchor, `rot`, `origin` / drop shadow | the 2D world, eased camera, placing and tipping parts, one shadow per group |
| `Workshop`, `SunWindow`, `Daylight` | `x0`, `x1`, `drawers` / `x`, `y`, `w`, `h` / `f` | pegboard wall, oak table, apron, window light, warm wash |
| `Domino` | `w`, `h`, `paint`, `deep`, `mark`, `label` | envelope dominoes or a labelled domino such as Send all |
| `SignCard` | `w`, `h`, `kicker`, `title`, `tone`, `art`, `sub` | the big paper cards on walnut feet |
| `Lever`, `Funnel`, `Chute`, `RedFlag` | angle / `full` / end points / `up` | seesaw, funnel full of envelopes, slide, the Flagged flag |
| `ScaleBody`, `BinBack`, `BinFront` | `needle`, `red` / `glow`, `label` | parcel scale with a Good to Poor dial, the crate in two layers so things fall into it |
| `Invoice`, `PaperEnvelope`, `Shelf`, `Pulley`, `Rope` | `spam` / `w` / `rot` / `points` | the precious thing, mail, wall shelf, pulley wheel, rope through any points |
| `Track`, `Tag`, `Hopper`, `Marble`, `DayBlock` | end points, `tone`, `h`, `label`, `labelP` / `text` / `n` / `tone` / `day`, `next`, `flip` | painted marble runs with a paper label that slaps on, luggage tags, gates with marbles, glass marbles with an envelope, a tear-off day block |
| `GlassDome`, `SafeTag`, `Bell`, `ReplyCard` | `swing`, `ring` / `name`, `subject`, `body` | protection, the bell and its rings, the reply |
| `PlanCard` | `rows`, `warm` | the Mailinfra plan clipped to the pegboard |
| `FinishBanner`, `Post`, `Plank` | `children` | the checkered finish banner that carries the call to action |
| `DominoBox`, `MarbleJar`, `TapeRoll`, `Spool`, `PaintCan`, `Clamp`, `Offcut`, `PlanSheet`, `Pencil`, `WallTool` | sizes | workshop props, placed large and cropped at the edges |
| `TapeCaptions` | `f`, `lines` | captions on a torn strip of masking tape |

## Scene grammar

| Scene | Job | Machine | Timing |
|---|---|---|---|
| One push | hook, frame 0 tension | close on the red Send all domino at the head of the row, a pencil about to push | first words |
| The whole list | the habit | the row falls, the camera tracks the wave | across the send line |
| Main domain | who sent it | the last domino hits the main domain card; it rocks, holds, then tips | on "main domain" |
| Filter | the cause | the card lands on the seesaw, a marble flies into the funnel, the eye opens, Flagged springs up | on "notices" |
| Into spam | the cost | envelopes slide down the red chute into the SPAM crate | on "spam" |
| Reputation | the damage | push into the dial, the needle swings to Poor as the crate sinks | on "drops" |
| Invoice | decisive event | the rope pulls the shelf dominoes, the invoice tips and falls into the crate | on "invoices" and "spam" |
| New machine | the turn | hard cut to an empty stand, three painted tracks drop in | on "build", "different", "machine" |
| Separate tracks | the fix | hoppers pop on, labels with the sending domains slap onto the track fronts, Cold email only drops from the beam | one per word |
| Slow roll | warm-up and limit | marbles leave the hoppers one by one and roll slowly; Mon turns to Tue and the hoppers refill with three | on "slow" and "each day" |
| Kept safe | protect the main asset | pan to the main card on its pedestal, the dome lowers, Kept safe | on "safely" |
| Reply | proof | the Inbox card says Nothing yet; a marble rolls down the green ramp, rings the bell and the card flips into the reply | on "reply" |
| Brand | the product | tilt up: the Mailinfra plan drops onto the pegboard, rows tick, the reply stays in view below | on the brand words |
| Offer | call to action | the finish banner fills the frame, marbles roll along the track below | on "start free" |

## Writing a script for this style

- 80 to 100 words, calm and dry: "One push. That's all it takes."
- Every consequence is its own short line starting with "Then", so each link of the chain gets a word to land on.
- Name the precious thing that falls last (the invoice) and keep it for the decisive beat.
- The fix lines describe the machine: tracks, a slow roll, a few each day, something set off to the side.
- End the machine with "at the end of the line... a reply." so the bell has its own beat.
- No digits on screen: days are words, levels are colours and needle positions.

## Variations

- A marble run down a pegboard wall for a vertical story: each drop is a consequence.
- A cooking chain: a spoon tips a cup that tips the sugar into the soup.
- A dominoes only version for a list of steps, each card a step.
- Topics that fit: one bad deploy taking down every service, a single shared password, overloading one account.

## Sound

`r6-room-1` under the whole reel, `r6-tap-*` for every second domino with the pitch rising along the row, `r6-click-1` as the row hits the card, `r6-thud-1` when it lands, a whoosh for the marble flick and `r6-pop-1` as it drops into the funnel, `r6-spam-2` on the Flagged flag, `r6-send-*` for each envelope down the chute, `r6-thud-2` into the crate, `r6-riser-1` into the needle swing and `r6-thud-1` on it, taps for the shelf dominoes, `r6-spam-1` plus `r6-thud-2` as the invoice lands (the biggest accent), thuds and pops for the build, clicks for the tags, quiet taps for the marbles, `r6-cap-1` on the day turn, `r6-check-2` on Kept safe, `r6-notify-1` for the bell, checks and `r6-toggle-1` on the plan, pops and marker sounds on the banner.

## Checks

- Frame 0 shows the Send all domino large with its words readable and the pencil about to push, never an empty bench.
- Every card title and track label is 40 px or more on screen after the camera zoom.
- The crate with the invoice holds at least 36 frames before the cut.
- Every shot has props cropped at the bottom and the sides; nothing floats on bare pegboard.
- The light never flashes: the crate glow and the red edge rise over 15 frames or more, at most one soft pulse.
- Captions hide during the call to action.
- No digits anywhere: words on the dial and the day block, marbles for counts.

## Pitfalls

- `Shade` puts one `drop-shadow` on a group; put it on a wrapper that does not rotate, or the shadow turns with the part.
- Dominoes are drawn from the last to the first so a fallen domino lies over the next one.
- Things that fall into the crate are drawn between `BinBack` and `BinFront`.
- `At` with `origin="br"` tips a part about its bottom right corner; a card wider than it is tall lands on its side, so stop it on the next part.
- The camera follows the domino wave with `waveX`; if the voice changes, the row still arrives on time because the domino interval is derived from the words.
- The wood, pegboard and paper textures are painted once on a canvas and cached; keep them as background images, not SVG filters, or render time climbs.
