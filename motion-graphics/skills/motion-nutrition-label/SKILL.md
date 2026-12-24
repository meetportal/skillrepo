---
name: motion-nutrition-label
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a cereal box on a supermarket shelf, drawn in code with no footage. A big glossy carton in real 3D under cool store light turns from its front (claims that look healthy) to its side panel, a white Nutrition Facts label with bars and dots instead of numbers, an ingredients list that gets marked up, a black WARNING box that takes a red rubber stamp, then a second box with the better recipe, its side effects, and the call to action printed on the back as a cut-out coupon. Use for "read the label", "what is really inside", hidden-ingredient and before-and-after recipe stories, in English or Hinglish.
---

# motion-nutrition-label

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

Everyone has turned a box over in a shop to read the small print, so the viewer knows the grammar in a second: the front sells, the side tells the truth. The front of the first box carries the claims ("Looks healthy", "Good subject", "Short copy"); the turn to the side is the reveal; the ingredients are marked up one line at a time; the WARNING box takes the stamp; the "Also affects" rows fill like bad nutrients. The second box is the same product with the better recipe, so the problem and the fix are the same object in two states. Its label lists the good ingredients, its side effects are replies, and its back is the offer.

The device is the argument `device` of this skill: any story where the outside looks fine and the truth is in the small print. What varies per story is the product name, the claims, the label rows, the warning, the better recipe and the back. The shelf, the carton, the label furniture (title, rules, fact rows, ingredients, notice box) and the coupon back stay.

## Start a new reel

1. Copy `studio/src/v4/reel141/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `TURN`, `INGR`, `WARN`, `SWAP`, `FIX`, `SERVE`, `EFFECT`, `MAKER`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. `CAPTIONS` holds only the lines the box does not print.
3. Edit the face functions in `index.tsx` (`frontA`, `sideA`, `frontB`, `sideB`, `backB`), the label rows and their `y` values, the camera keys in `camera()` and the turn angles in `angleA` and `angleB`, then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/141-english-nutrition-label/` (composition `ReadTheLabel`, code in `studio/src/v4/reel141`).

## Design system

| Token | Value | Use |
|---|---|---|
| Store | `NL.wall` `#E3E7E9` perforated shelf back, white shelf strips with blank shelf labels and barcodes, other cereals cropped on every side | the world, `Wall`, `ShelfStrip`, `ShelfBox` |
| Bad box | yellow `#F4BF2A`, red top band, white title with a navy outline | the box that looks healthy |
| Good box | green `#1F7A4D`, cream band, a yellow serif "Better recipe" ribbon | the better recipe |
| Label | pure white, `NL.ink` `#15171C` rules and type, 5 px border | every side panel |
| Danger | `NL.red` `#D2382A` | the stamp, the "your main domain" pill, filled list dots, Also affects bars |
| Fix | `NL.green` `#1E8C55` | ticks, warm-up bar end, side effects box, pills |
| Marker | `NL.marker` yellow, or a tinted wash | the ingredient being read |
| Back | `NL.greenDeep` with a dashed coupon border and scissors | the call to action |

- Type: product titles Geist 880 at about 212 px; label title Geist 860 at 64 px world (about 100 px on screen at the label zoom); label rows Inter 600 to 800 at 30 to 34 px world (48 to 58 px on screen); the stamp Geist 880 uppercase; the back in Geist at 116 to 228 px with one Instrument Serif italic line. Captions Geist 640 at 60 px on an ink pill.
- No digits: fact rows are bars with a word ("good", "short"), the list is a dot grid, servings are envelope dots, the warm-up is a bar with day names, the affected mail is segmented bars.
- Motion: carton turns 30 to 36 frames `EASE.inOut` while the camera zooms; camera moves 34 to 42 frames then a slow linear push; claims and pills land on `snap`; the stamp lands on `snap` from 1.9 times its size with a 16 frame shake; markers sweep in 14 to 16 frames; reply slips slide in on `snap` with a small rotation; the back prints left to right as it is read.

## Layout

World: the shelf top is `y` 1600, both cartons stand on it (820 wide, 600 deep, 1400 tall, so `y` 200 to 1600). Box A sits at `x` 540, box B at `x` 2040. The upper shelf strip is at `y` 20 to 160, the main strip at 1600 to 1730, lower shelf products below.

- Front view: zoom 1.2, camera `y` 900, the front fills the width and the shelf strips crop top and bottom.
- Label view: the carton at `-90` degrees, zoom 1.6 to 1.75. A label line at inner `y` lands on screen at `(231 + y - camY) * zoom + 960`; keep the line being read between screen `y` 300 and 1260. Because the label is taller than the frame, the camera reads down it in three or four stops.
- Back view: the carton at `-180`, zoom 1.22, the camera moves down the coupon as it prints.
- Captions sit at screen `y` 1236, only on lines the box does not print.

## Components (`studio/src/v4/kits/nutrition-label-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `abs` | `cam` (`{x, y, zoom}`), `shake`; keys `{at, dur, ease, cam}` | the camera over the shelf |
| `Wall`, `ShelfStrip`, `ShelfBox` | `x0`, `x1`, `y0`, `y1`; `y`, `h`, `words`, `tag`; `x`, `bottom`, `w`, `h`, `look`, `side`, `dim` | the shelf back, shelf edge strips with labels and hanging tags, background cereals |
| `Carton` | `x`, `bottom`, `w`, `d`, `h`, `angle`, `color`, `front`, `side`, `back`, `persp` | the hero box in CSS 3D with per-face light, a moving gloss and a cast shadow |
| `CartonFront`, `Bowl`, `Ribbon`, `Burst` | `look`, `top`, `title`, `ribbon`, `foot`; `tone`; `text`, `bg`, `serif`, `p`; `lines`, `bg`, `p` | the front art and its claims |
| `LabelSheet`, `LabelTitle`, `Rule`, `LabelText`, `Marker` | `bg`; `text`, `size`; `y`, `t`; `y`, `size`, `weight`; `p`, `color` | the white label and its print, the marker sweep |
| `FactRow`, `DotGrid` | `name`, `level`, `word`; `cols`, `rows`, `filled`, `color`, `envelope` | nutrient bars and counts without numbers |
| `NoticeBox`, `Stamp`, `EffectRow`, `Icon` | `head`, `color`; `lines`, `p`, `rot`; `icon`, `name`, `p` | WARNING or SIDE EFFECTS boxes, the rubber stamp, affected mail rows |
| `DomainRow`, `WarmBar`, `Pill` | `domain`, `p`; `days`, `p`; `text`, `color`, `p` | the better recipe's ingredients |
| `ReplySlip`, `BrandLogo`, `Scissors` | `name`, `initials`, `subject`, `body`, `tint` | replies landing on the label, the brand, the coupon |
| `Talker`, `LabelCaptions` | `lines`, `swing`; `f`, `lines` | the hanging shelf sign of the hook, the caption pill |

## Scene grammar

| Scene | Job | Box | Timing |
|---|---|---|---|
| Shelf | the hook | box A at a three quarter angle fills the frame, a shelf talker hangs in front with the opening line | frame 0 |
| Claims | the promise | the talker lifts away, the box turns to its front, claims stick on one per phrase | on each claim |
| Turn | the reveal | a ninety degree turn to the side panel, Nutrition Facts at the top | on "look at the ingredients" |
| Ingredients | the cause | each line is marked as it is read; the list fills a dot grid; a red pill names the main domain | one per line |
| Warning | the decisive event | the camera drops to the WARNING box, the stamp slams | on "spam" |
| Also affects | the cost | each affected mail type fills a red bar | one per noun |
| Better recipe | the turn | a fast pan along the shelf to box B, front first, then its side | on "better recipe" |
| New ingredients | the fix | sending domains tick, the warm-up bar fills slowly, a few envelope dots, the main domain struck and "not included" | one per phrase |
| Side effects | the proof | the green box says Replies., reply slips land | on "replies" |
| Made by | the product | box B turns to its back: logo, the maker line, healthy pills | on the brand name |
| Coupon | the call to action | the back prints Start free, the url, the offer line word for word | on "start free" |

## Writing a script for this style

- 85 to 100 words in a dry, label-reading voice: "Always read the label.", "But look at the ingredients.", "Sent from:", "Warning: may cause...", "Also affects:", "Here's the better recipe.", "Side effects:".
- Each label line is spoken as written so the box can print it and the caption can hide.
- Keep claims short (two words) so they fit as ribbons; keep each ingredient line under five words.
- The reply on the slip is short and new each time; never reuse a reply from another reel.

## Variations

- A medicine box: dosage instructions and a patient leaflet that unfolds instead of a side panel.
- A drinks can: the camera spins the can and the label wraps around it.
- A side-by-side shelf test: both boxes turned at once, label against label.
- Hinglish: label rows in short Latin-script Hinglish ("Kahan se bheja", "Saath mein")
- Topics that fit: hidden costs, fine print in contracts, what a tool really does, audits.

## Sound

`r6-room-1` under everything; `r6-pop` rotated for claims; `06-sheet` for each turn with a soft `r6-whoosh`; `r6-marker-short` for each marker sweep; quick `r6-tap` runs for the list dots; `r6-riser` into `06-stamp` and `r6-spam` on the stamp; low `r6-thud` for each affected bar; `14-whoosh` for the shelf pan; `r6-check` for ticks and pills; `r6-toggle` for the warm-up; `10-chime` for Replies. and `r6-notify` for each slip; `06-flip` for the turn to the back.

## Checks

- Every frame is box, label or shelf edge to edge; the shelf strips and other cereals fill whatever the box does not.
- The line being read is the largest thing in the safe band and is marked; nothing else on the label moves.
- No digits anywhere: bars, dots and words only, including shelf labels (barcodes, product words).
- Captions only on lines the box does not print, and never on the back.
- Only one or two things move at a time; the stamp is a slam with a shake, never a flash.

## Pitfalls

- `Carton` pushes itself back by its own depth so the facing face renders at scale 1; a face with text must be fully facing (`0`, `-90`, `-180`) when it is read, or the type softens and shrinks.
- Faces use `backfaceVisibility: hidden`; anything that must turn with the box (slips, stamps) belongs inside the face content, not in the world.
- The label is taller than the frame at the reading zoom; plan camera stops before writing rows, and check each stop's top and bottom line in a still.
- Stamp and burst sizes overshoot on `snap`; keep them inside their box at the overshoot.
- Background cereals use `dim` so the hero box reads first; keep their titles generic words, never a real product.
