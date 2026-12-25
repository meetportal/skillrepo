---
name: motion-shell-game
description: Make voiced shell game reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A green felt table under a hanging lamp with a visible light cone, red banded paper cups and a glossy golden ball. The ball goes under one labelled cup, the cups shuffle fast, the cup lifts on a burnt smoking ball and a SPAM stamp lands; then more cups each cover their own ball, one lifts on a burnt ball while the others lift on green balls that send envelopes, safe boxes are painted around them and INBOX is painted on the felt. A brass plaque names each beat. Use for "don't put everything in one place" stories, risk spreading, redundancy and diversification explainers, in Hinglish or English.
---

# motion-shell-game

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The table is the argument: the ball is what you cannot afford to lose, one cup is a single point of failure, the shuffle is the volume, and more cups with their own balls show that losing one is no longer fatal. New ideas need new cup labels, plaque words and ball states; the felt, lamp, cups, balls, plaque and stamps stay.

Starter: `studio/src/v4/starter-shell-game/` (composition `ShellGame`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-shell-game/words.json`). Start a reel with `python3 tools/new_reel.py --from shell-game --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/42-english-shell-game/` (code in `studio/src/v4/reel42`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Felt | `FELT` `#1E6A45` with a nap texture and a warm lamp pool | the table, reaching past every edge |
| Rail | `WOOD` `#6B3A1E` | the far edge of the table near the top |
| Lamp | `LampShade`: green shade, warm light cone, drifting dust | fixed on screen at the top, fills the upper frame |
| Cup | cream paper with a red band (`band` prop) and a rolled lip | the shells |
| Ball | `gold` (the asset), `burnt` (charred with ember cracks), `green` (check), `cold`, `warm` | the thing at risk and its states |
| Plaque | `BRASS` gradient, engraved `ENGRAVE` `#3A2608` text | the caption, fixed on screen at `y` 1490 |
| Paint | `PAINT` cream | safe boxes and painted words on the felt |

- Type: Poppins ExtraBold for the plaque (56 to 72 px, auto sized), the cup sticker 56 px, stamps Poppins Black 120 px, painted words Poppins Black 150 px as an outline.
- Motion: cups swap along arcs (one passes in front, one behind) in 10 to 12 frames with a two copy smear; a lift rises 260 to 300 px in 12 frames (expo out) with a tilt; reveal cups then fly off the top and fade so they never cover the next row; balls drop in with a short bounce; ball states crossfade in 10 frames; smoke puffs loop on a 46 frame cycle; stamps slam from 190 percent in 6 frames with a shake.

## Layout

World coordinates equal screen coordinates at camera scale 1. Act one uses three slots at `y` 1230 (`x` 270, 540, 810) with 270 px cups and a 200 px ball, filmed at scale 1.3 to 1.33 centred near `y` 876 (hook at 1.6) so the game spans screen `y` 560 to 1430. Act two uses five slots: back row `y` 900 (`x` 380, 700, 260 px cups), front row `y` 1280 (`x` 230, 540, 850, 280 px cups), balls at 75 percent of the cup width, filmed at scale 1.06 to 1.14 centred near `y` 860. Leave no band of empty felt between the game and the plaque. Slot `y` is where the cup lip and the ball touch the felt. The plaque is fixed on screen at `y` 1490 to 1630, so keep every cup and ball above screen `y` 1460 in every shot. INBOX is painted at world `y` 600 above the back row.

## Components (`studio/src/v4/kits/shell.tsx`)

| Component | Props | For |
|---|---|---|
| `Table` | `lampY` | felt, rail and warm pool (world layer) |
| `LampShade` | `f`, `x`, `y` | hanging lamp, light cone and dust (screen layer) |
| `tableCam` | `f`, `shots` (`{at, x, y, s, r}`) | transform for the world layer (origin `0 0`) |
| `Cup` | `f`, `x`, `y`, `w`, `lift`, `tilt`, `label`, `labelAt`, `band`, `opacity`, `smear` | one shell; `y` is the lip on the felt |
| `Ball` | `f`, `x`, `y`, `d`, `states` (`{at, kind}`), `hop` | the ball, with contact shadow |
| `itemPos`, `slotOf` | `f`, `item`, `swaps` (`{a, b, at, dur}`), `slots`, `arc` | pure shuffle: where a cup and its ball are on any frame |
| `liftOf` | `f`, `lifts` (`{at, h, down}`) | lift height for a cup |
| `Smoke`, `Flash` | `f`, `at`, `x`, `y` | burnt reveal |
| `Stamp` | `f`, `at`, `x`, `y`, `text`, `color`, `size`, `outAt` | SPAM on the felt |
| `WarmRing` | `f`, `at`, `x`, `y`, `d` | an orange pulse for warm-up |
| `PaintBox`, `PaintText` | `f`, `at`, position and size, `text` | safe boxes and painted words that draw on |
| `FlyEnvelope` | `f`, `at`, `x`, `y`, `dx`, `rise`, `dur` | envelopes leaving a good ball |
| `Plaque` | `f`, `items` (`{at, text, color}`), `outAt` | the engraved caption |
| `Shake`, `Vignette` | | hits and the dark edges |

## Scene grammar

| Scene | Job | Table | Timing |
|---|---|---|---|
| Hook | name the asset | close on the golden ball between cups, the middle cup raised | ball on the first word |
| One cup | the setup | pull back, the cup comes down over the ball, a sticker names it | cup on "under", sticker on the label word |
| Shuffle | the pressure | four fast swaps, camera closer | swaps on the shuffle words |
| Burn | the decisive event | the cup lifts on a burnt smoking ball, flash, shake, SPAM stamp | lift on "burned", stamp on "spam" |
| More cups | the turn | act one slides off, five balls drop, five cups drop over them, a quick swap | balls on "more", cups on "cups" |
| Lose one | resilience | one cup lifts on a burnt ball, the others lift on green balls that send envelopes | each lift on its word |
| Fix details | the method | the burnt ball rolls away, a fresh ball warms from cold to green, warm rings, safe boxes paint on | on the fix words |
| Payoff | the brand | INBOX paints on the felt, envelopes fly into it, balls hop | on the brand name |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words. Game words carry it: keep your eye on, under one cup, shuffle, lift, play.
- One label on the first cup, at most two short lines of 6 characters (ONE / DOMAIN).
- Plaque texts at most 20 characters, 3 to 4 words.
- Give the shuffle at least two seconds of voice; give "lose one" and "the others" separate words so the lifts can be staggered.
- No numbers on the felt, the plaque or the cups.

## Variations

- Three cups only, all labelled, and the camera follows the wrong one.
- A street table on a cardboard box under a streetlight instead of the felt and lamp.
- Nut shells or bowls instead of cups, the same mechanics.
- Topics that fit: backups, one big client, one channel, one inbox, one domain.

## Sound

`11-plop` for the ball, `15-thunk` when a cup lands, `13-slap` for the sticker, `06-slide` for each swap, `07-fire` plus `09-thud` for the burnt reveal, `07-stamp` for SPAM, `14-whoosh` when act one leaves, `11-pop` for each green reveal, `10-swell` for warm-up, `13-marker` for the safe boxes, `10-chime` for INBOX, `05-sting` on the end card.

## Checks

- The ball is fully hidden by its cup when the cup is down (ball diameter at most 75 percent of the cup width).
- Lifted cups fly away before the next lift; a lifted front row cup must never sit over a back row ball for more than a few frames.
- Plaque text matches what the voice says and never wraps.
- Every cup stays inside `x` 60 to 1020 in the wide shots; only the hook close up may crop the side cups.
- No empty table between acts: the new balls start dropping while the old cups slide out.

## Pitfalls

- `itemPos` follows the item, not the slot: after swaps, work out which item ends where before choosing which one burns.
- `Cup` takes the lip position as `y`, and so does `Ball`; both are bottom anchored.
- `PaintText` uses a clip reveal from left to right; long words need a wider `size` budget (about 0.8 of the font size per letter with the letter spacing).
- `LampShade` is screen fixed; putting it inside the camera layer makes it swing out of frame on close ups.

## Premium kit

`studio/src/v4/kits/street-shell-pro.tsx` is a street magician's table at night under one warm spotlight, filmed close enough that three polished brass cups fill the frame width. Green felt with a real nap texture and a printed gold border, a padded leather rail with brass studs at both edges, a velvet skirt with a gold fringe below the near rail, a brick wall with warm string lights and bokeh behind the far rail, and a pair of stylised hands in dark suit sleeves with white cuffs and gold cufflinks that reach in from the top and actually move the cups. Everything is drawn in 2D: depth comes from the cup's own perspective drawing (elliptical bands, a top ellipse, a cast shadow down and to the right), from scale and draw order during the arcs, and from the camera. There is no CSS 3D anywhere. Use it instead of `kits/shell.tsx` for new reels; build to `motion-build`.

Example reel: `reels/93-english-shell-game/` (composition `FollowTheCup`, code in `studio/src/v4/reel93`). Hook: a hand tips up the willowrig.co cup and the glowing ball spills light under its rim. The cup lifts on the ball with "reputation" lettered in gold under it, then the cups shuffle in arcs, slowly and then faster with motion smears, felt folds and a shaking camera. The willowrig.co cup lifts on an empty felt circle; a hard cut finds the ball in a red SPAM tin at the table edge. The two plain cups lift on nothing and flip round to cardboard PROP backs. A hand carries the willowrig.co cup to a velvet cushion where a glass dome drops over it. New cups engraved trywillowrig.com, getwillowrig.io and willowrig.email slide in, warm up and trade places slowly, and each lift reveals a green reply card. A brass Mailinfra plate rises, then the hands fan out while the call to action is lettered on the felt in gold.

| Component | Props | For |
|---|---|---|
| `Preload`, `TEXTURES` | `srcs` | hidden `Img` mounts for the felt texture and grain tiles, so the renderer waits for every CSS texture |
| `rig(f, keys)`, `World`, `shakeAt` | `{ at, s, x, y, dur, ease }`, `cam`, `shake`, `hits` | camera in world coordinates (world equals screen at scale one); `dur: 0` is a hard cut |
| `Table`, `NEAR` | `f`, `pool`, `decor`, children | felt, spotlight pool, gold border, wand, coins and a deck (`decor`), both rails and the skirt; the near rail starts at `NEAR` (world `y` 1560) and children sit on the felt under it |
| `Backdrop`, `Shelf`, `Cushion`, `Dome` | `f`, `y`, `plaque`, `drop`, `glint` | the night wall above the table, the plinth with a "kept safe" plaque, the velvet cushion and the glass dome that drops on |
| `Cup` | `x`, `y` (lip on the felt), `s`, `lift`, `tilt`, `text`, `enamel`, `warm`, `flip`, `glint`, `vx`, `drop` | one brass cup; `text` is engraved along the band's curve, `enamel` colours the band lines, `warm` glows the band, `flip` past one half turns it to a cardboard PROP back, `vx` draws motion smears |
| `CUP`, `textSize` | | cup size (340 by 400, mouth to top) and the engraving size, which fits a sixteen letter domain at about thirty eight pixels at scale one |
| `itemPos`, `shuffleState` | `f`, `item`, `swaps` (`{ a, b, at, dur }`), `slots`, `arc` | pure shuffle: where each cup is on any frame, with one cup passing in front (lower, larger) and one behind |
| `FeltFolds`, `TableRipple` | `items` (`{ x, y, vx }`), `amp` | felt bunching ahead of fast cups and wrinkles across the table |
| `FeltSpot`, `Ball`, `BallLabel`, `Spill` | position, `glow`, `dim`, `text`, `at`, `a` | the worn felt circle under a cup, the glowing ball, its gold label, and the warm light leaking from under a tipped cup (draw it after the cup) |
| `Hand` | `x`, `y` (grip point on the cup top), `side`, `pose` (`grip`, `open`), `open`, `shoulder` | an arm from off frame to a hand that grips a cup top or shows an open palm |
| `SpamTin` | `x`, `y`, `open`, `ball`, `dim` | the red tin at the table edge whose hinged lid flips open in 2D |
| `ReplyCard`, `MailinfraPlate` | `name`, `initials`, `text`, `tone`, `glow`; `f`, `at`, `rows`, `outAt` | a green glowing reply and the brass product plate |
| `GoldLetters`, `GoldRule` | `f`, `at`, `text`, `x`, `y`, `size`, `serif` | the call to action lettered on the felt in solid gold with a travelling glint |
| `FeltCaptions`, `SpotHaze` | `lines`, `y`; `strength` | captions on a dark felt pill at screen `y` 1206, and the light haze with dust in the beam |

Grip points: a hand holding a cup takes `{ x, y: lip - lift - 300 * s }`. In the example the hands follow a list of keys whose targets are functions of the frame, so a hand can follow a moving cup, and during the shuffle each hand takes the left or right cup of the current swap. Cups that pass in front are drawn last (sort by the item's `y`).

Rules that keep it working: slots sit at `x` 188, 540 and 892 with lips at `y` 1080. Film every table shot at scale 1.06 to 1.14 centred near `y` 950 to 975 so the cups fill the width, the hands fill the top and the engraving reads at forty pixels or more; only the hook close up goes tighter. Film the shelf at about scale 1.7 so the dome fills the frame height. A reply card rises out of its lifted cup to the centre at 1.1 times its 680 px width with the body at fifty pixels, holds, then slides off the side; never park cards in a small row. Hand keys must stay in time order: a key timed before a hard cut takes over the shot before it. Keep the caption band under screen `y` 1300 clear of cups. Engrave at most sixteen letters on one cup. Mount every CSS texture once as a hidden `Img`. Never use `perspective`, `preserve-3d` or `rotateX/Y`: flips are `scaleX` with a face swap at the midpoint, the tin lid is a `scaleY` about its hinge, and the dome falls straight down. Keep the compositor light: world layers span only `X0` to `X0 + XW` (what the camera can ever see), the felt texture is baked green (`street-shell/felt-green.jpg`) instead of blended, no `mixBlendMode` on any world layer, and the wall, shelf and offstage hands are only mounted while the camera can see them. A first version with full-width layers and overlay and screen blends rendered whole frames as corrupted tiles in a real video render while every still looked right. Check one real video render of the fast shuffle, not only stills.
