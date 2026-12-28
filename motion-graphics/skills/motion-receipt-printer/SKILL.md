---
name: motion-receipt-printer
description: Make voiced thermal receipt printer reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A chunky printer on a wooden counter under a ticket rail prints a receipt line by line as the voice reads it (each line item, a dotted leader, a value that develops on its word), a rubber stamp hits the total, the receipt is torn off and crumpled into a paper ball that is tossed away, then a second receipt prints the right order with green checks and a total that glows. Use for "what this really costs you" hooks, before and after comparisons, itemised mistakes and itemised fixes, in Hinglish or English.
---

# motion-receipt-printer

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The receipt is the argument: every line item is something the voice names, the total is the consequence, and tearing off the receipt is the turn. New ideas need new line items and a new total; the printer, counter, ticket rail, paper, stamp and crumple stay.

Starter: `studio/src/v4/starter-receipt-printer/` (composition `ReceiptPrinter`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-receipt-printer/words.json`). Start a reel with `python3 tools/new_reel.py --from receipt-printer --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/37-english-receipt-printer/` (code in `studio/src/v4/reel37`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Wall | `WALL` `#18213A` with a faint tile grid and warm bokeh | everything behind the printer |
| Counter | `WOOD` `#8A5A36` with grain | the surface the printer stands on |
| Printer | `BODY` `#2B2D33`, a lighter top face, steel tear bar, roll window, LED | the device; the LED is green, red while the bad total shows |
| Paper | `PAPER` `#F7F4EC` with grain, side shading and a zigzag torn top | every receipt |
| Ink | `INK` `#26252B` | thermal print |
| Red | `THERMAL_RED` `#D0313B` | bad values, the bad total, the stamp |
| Green | `OK_GREEN` `#1F9A66` | checks, the good total, the glow |

- Type: JetBrains Mono (`MONO`, loaded by the kit) for everything printed: title 128 px, item rows 56 px (`ROW_TEXT`), sub lines 54 to 70 px, the total value 66 to 110 px, the stamp 80 px. The Mail Infra logo prints in ink at the top of the good receipt (`logo` row).
- Motion: each row feeds out of the slot over 10 frames in small mechanical steps while the printer hums and the roll spins; a value "develops" on its word (faint and blurred to sharp black in 9 frames); stamps slam from 180 percent in 6 frames with a camera kick; the tear lifts the paper 26 px with a small rotation; the crumple squeezes the paper into a jagged polygon over 18 frames, then a paper ball pops in and flies off in an arc over 20 frames; the good total gets a green glow and a light sweep.

## Layout

World coordinates equal screen coordinates at camera scale 1. The slot is at `SLOT_Y` 1370; the printer body runs from there to about 1730 and is 940 px wide; the paper is 760 px wide (`PAPER_W`), centred on `x` 540, and grows upward out of the slot, so the newest line is always at the bottom and the header at the top. The ticket rail with blurred old receipts sits at `y` 520 to fill the wall while the receipt is short. `followCam` keeps the whole receipt and the printer in frame: it zooms in to scale 1.3 while the paper is short and backs off to about 1.15 when it is full, averaged over the last 18 frames so the steps never jerk.

## Components (`studio/src/v4/kits/receipt.tsx`)

| Component | Props | For |
|---|---|---|
| `Counter`, `TicketRail`, `Vignette` | `f` for the rail | background, depth and light |
| `Printer` | `f`, `part` (`back` or `front`), `busy`, `led` | draw `back` before the receipts and `front` after, so the paper comes out of the slot |
| `Receipt` | `f`, `rows`, `tearAt`, `crumpleAt`, `toss`, `glowAt`, `seed`, children | the paper; children (stamps) are placed in paper coordinates |
| `Row` | `title`, `text`, `item` (`label`, `value` or `check`, `valueAt`, `color`), `total` (`label`, `value`, `valueAt`), `rule` (`double`), `logo`, `barcode`, `gap` | one printed line; each has its own `at` |
| `rowHeight`, `paperLength`, `feeding` | | heights for placing stamps, the paper length for the camera, whether the printer is busy |
| `followCam` | `f`, `length(g)`, `minLen`, `lag`, `maxS` | the camera transform for the world layer (origin `0 0`) |
| `kick` | `f`, frames, amount | a short shake and push on impacts |
| `InkStamp` | `f`, `at`, `x`, `y`, `text`, `color`, `rot`, `size` | a textured rubber stamp |
| `PaperBall` | `size`, `seed`, `spin` | the crumpled ball (also usable alone) |

## Scene grammar

| Scene | Job | Receipt | Timing |
|---|---|---|---|
| Hook | the bill arrives | RECEIPT title already printing on frame 0, then a sub line naming the subject | title at `-12`, sub lines on their words |
| Items | the causes | one `item` row per cause, value develops on the verdict word, red for the bad ones | row on the cause word, value on the verdict word |
| Total | the consequence | double rule, TOTAL, the red value, a red stamp in a `gap` row below it, LED turns red | value on the consequence word, stamp on the punch word |
| Tear | the turn | the receipt tears off and crumples into a ball that is tossed | tear 4 frames before the turn word, crumple 6 frames later |
| Fix | the solution | a new receipt prints with the logo, one `item` with a green check per fix | rows on the fix words |
| Payoff | the result | TOTAL and the green value with glow and sweep | value on the result word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words in receipt words: receipt, total, paid, order, charge.
- Item labels at most 16 characters (SEPARATE DOMAINS is the longest that fits with a check), values at most 8 (DONE, SKIPPED, IGNORED); the total value at most 13 characters at 66 px or 6 at 110 px.
- Read items as "label: verdict" so the row prints on the label and the value develops on the verdict.
- No numbers anywhere: no prices, quantities, dates, order numbers or barcode digits. The barcode row has no digits.

## Variations

- A split bill: two printers side by side, the bad one jams while the good one prints.
- A long receipt gag: the bad receipt keeps printing and curls off the top of the frame before it is torn.
- A refund: the crumpled ball is uncrumpled and reprinted.
- A kitchen ticket rail: each fix prints as its own small ticket that clips onto the rail.
- Topics that fit: the hidden cost of a shortcut, audits, "what you actually ordered", before and after setups.

## Sound

`15-whir-short` for every row that feeds (-26 dB), `15-whir` for the totals, `05-tick` when a neutral value develops, `10-error` softly on red values, `09-thud` on the bad total, `07-stamp` for the stamp, `07-tear` for the tear, `07-rustle` and `07-sheet` for the crumple, `11-whoosh` for the toss, `10-green` for each check, `10-chime` for the good total, `14-whoosh` and `05-sting` into the end card.

## Shoot it on the desk

The finished receipts can be laid on a photo-scanned desk with real light, shadows and a handheld camera instead of the drawn background. See "Shoot paper on a real desk" in `motion-build`. Tested: the bad receipt lies top left, and the Mail Infra one lands bottom right on "receipt", clear of the stamp. Print them 820 wide with a `gap` row of 60 at the end, because the paper normally stops at the printer and cuts the stamp. Keep the drawn version for the printing itself.

## Checks

- Text on the receipt stays inside `x` 60 to 1020 and `y` 250 to 1650 in every frame (the follow camera leaves 230 px above the paper).
- Every row prints on the word it names; a value never shows before its word.
- The stamp sits in its own `gap` row and never covers a line item.
- The printer LED, the red values and the stamp agree: red only on the bad receipt.
- Frame 0 already shows the printer and the title coming out.

## Pitfalls

- `Printer` must be drawn twice (`back` then `front`); with only one layer the paper floats in front of the printer or vanishes behind it.
- `Receipt` children use paper coordinates measured from the paper top; compute stamp positions with `rowHeight` plus the 34 px lead, not screen coordinates.
- Stamp and crumple both clip to the paper shape, so a stamp wider than 680 px is cut off.
- Rows closer than 10 frames apart feed as one blur; keep at least 10 frames between `at` values.
- `followCam` needs `length` to switch from the first receipt to the second a few frames after the crumple, or the camera chases the paper ball.

## Premium kit

`studio/src/v4/kits/receipt-counter-pro.tsx` rebuilds the device as a lit 3D place in three.js: a charcoal thermal printer on a varnished wooden shop counter, a green enamel pendant hanging behind the paper, a blurred shop wall with shelves and string lights, and a receipt spike holding older receipts. The paper is a real strip that feeds out of the slot in stepper motor jumps, stands up past a serrated tear bar and curls back over its crest under the light, so only the newest lines face the camera. Print is drawn into a canvas with thermal texture (dot banding, uneven heat, faint low heat print with dropouts, solid red two colour tags, knocked out inverse blocks). Use it instead of `kits/receipt.tsx` for new reels; build to `motion-build`.

Example reel: `reels/87-english-receipt-printer/` (composition `ReturnThat`, code in `studio/src/v4/reel87`). Hook: close on the slot, the shop header and THE SHORTCUT already curling out under the pendant. Items print with red verdict tags, the best lead prints faint and a red marker strikes it out, the receipt is torn off, stamped RETURNED on the counter and spiked. A NEW ORDER receipt prints ticks per sending domain, a warm-up ramp and evenly spaced envelopes, then TOTAL and REPLIES at hero size, a reply slip, the printer's customer display lights up with the logo, and the call to action prints at hero size on the same receipt.

| Component | Props | For |
|---|---|---|
| `CounterStage` | `f`, `cam`, `light` (`from`, `aim`, `power`, `angle`, `fill`, `rim`, `front`), children | the canvas, shop wall, counter, key spot with soft shadows, reflections, dust motes |
| `buildDoc(key, lines, { tornTop, tornBottom })` | `Line`: `kind` (`title`, `text`, `tag`, `check`, `dash`, `double`, `cut`, `ramp`, `pace`, `logo`, `feed`), `text`, `size` in cm, `stretch` (double height), `align`, `tone` (`ink`, `faint`, `red`), `weight`, `mt`, `dur`, `at` | lays out one receipt and paints its thermal texture once; each line feeds out at its `at` frame |
| `fedLength(doc, f)` | | how much paper is out (`L`) and whether the motor is running (`moving`) |
| `curlPath(L, { lean, rise, radius, turn, sway, kink })` | | the standing, curling shape above the slot; `kink` bends it over the tear bar for a tear |
| `flatPath(len, { lift, droop })` | | a torn receipt lying on the counter with lifted ends, or drooping on the spike |
| `Strip` | `doc`, `path`, `top` (fed length), `from`, `to`, `id` | the paper itself, printed face and plain back |
| `StripMark` | `tex`, `path`, `top`, `u0`, `u1`, `x0`, `x1`, `id` | ink laid on the paper that follows its curl: strikes, stamps |
| `strikeArt(w, h, p, seed)`, `stampArt(text, w, h)` | | a marker strike drawn to progress `p`; a rough rubber stamp |
| `Printer` | `f`, `busy`, `error`, `display` | the device: lid, slot, tear bar, vents, power and error lights, a customer display that lights the logo |
| `Pendant`, `Spike`, `Stamper`, `Marker`, `Dust` | positions, `hit` frames, `tip` | the lamp, the receipt spike with old receipts, a wooden stamp, a red marker, stamp dust |
| `CounterCaptions` | `f`, `lines` | dark caption pill over the printer lip |

Coordinates are centimetres with the slot at the origin: paper is 8 wide and stands along +y, the printer front is at z 2.6, the counter top at `COUNTER_Y`. A hero camera about 34 away with a 30 degree lens shows about twelve centimetres of paper at roughly 100 px per centimetre, so 0.6 cm type reads at 60 px and a 1.45 cm tag at hero size.

Rules that keep it working: every line `at` comes from `words.json`, at least 10 frames apart; keep line text inside 7.1 cm (a monospace character is 0.6 of the size); things the voice says large get a `tag` or a `title`; marks on the paper go through `StripMark` so they bend with it; a tear is `kink` for a few frames, then the frozen strip flies out and a `flatPath` copy lands where the next shot looks; the call to action is printed, never overlaid. Open close on the slot with the shop header (logo, tagline, title) already printed so the paper fills the full width and about half the frame from frame one, keep captions on the printer body below the slot during that shot, and give every receipt the same header so a fresh one never starts as a thin strip. Any image used as a CSS background, such as the grain tiles, is also mounted once through `TexturePreload` so the renderer waits for it.
