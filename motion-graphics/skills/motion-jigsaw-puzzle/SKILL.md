---
name: motion-jigsaw-puzzle
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a jigsaw puzzle on a wooden table, seen from above and drawn in code with no footage. The box lid shows the finished picture, the half-built puzzle and its loose pieces fill the frame, every piece has real thickness, knobs and a cast shadow, and a hand carries pieces in. The problem is a wrong piece forced into a hole until it buckles and the whole puzzle bursts apart, the fix is the right pieces clicking in one by one, and the call to action is a sticker on the box lid. Use for "the right parts, in the right order" stories, setups with several steps, or anything that only works when every piece fits, in Hinglish or English.
---

# motion-jigsaw-puzzle

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The puzzle is the argument. Everyone has sat over a jigsaw with the lid propped up as the target: you know what the finished picture should be, and you know the feeling of forcing a piece that does not belong. Here the picture on the lid is an Inbox full of replies. A hand pushes an oversized red piece printed `willowrig.co` into the hole, a stack of envelopes for the whole list lands on it, it is pressed down, it buckles, and the whole puzzle bursts apart; the invoice piece flips through the air into a red SPAM tray. Then a hard cut to a clean table: the right pieces, each printed with one fix (sending domains, warm-up, daily limit), hover over their holes long enough to read and click in; the red main domain piece is lifted into the box and gets a green Safe tag; the last piece is the Reply, and a reply card rises out of the finished picture. The call to action is a sticker on the box lid, over the same picture the reel opened on. The story reads with the sound off because the picture, the holes and the pieces carry it.

The device is the argument `device` of this skill: any story where something works only when the right parts go in, in the right way. What varies per story is the picture on the lid, the words on the fix pieces, the wrong piece, the tray and the reply. The table, the lid, the puzzle, the hand and the piece physics stay.

## Start a new reel

1. Copy `studio/src/v4/reel152/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `FORCE`, `BURST`, `INV`, `FIX`, `SAFE`, `LAST`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges short enough for one line at 62 px) and `HIDDEN`.
3. Edit the picture (`ROWS`, `TILES`, the title and owner line), the grid overrides in `makeGrid` (which holes are the fix holes and which way their knobs point), the act one layout (`PLACED_A`, `LOOSE_A`, `BURST_TO`), the domain and invoice faces, the reply card and the card rows in `index.tsx`. Then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short `bun` script.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/152-hinglish-jigsaw-puzzle/` (composition `LastPiece`, code in `studio/src/v4/reel152`, kit `studio/src/v4/kits/jigsaw-puzzle-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Table | `J.wood` `#94603A` planks with grain lines, a seam per plank and a warm pool of light from the top left | everything sits on it, edge to edge |
| Pieces | the picture clipped to a real jigsaw outline, a two-step side in `J.side` and `J.sideDark` for thickness, a soft two-layer shadow that grows with `lift`, a sheen and a light top edge | the hero object, always larger than the frame |
| Piece backs | `J.back` `#BFA984` grey cardboard with fine diagonal lines | spare pieces at the sides, the SPAM pile, the box |
| Picture | Inbox in Geist 720 on a blue header `J.header`, four reply rows with coloured initials, Inter names and subjects, a green reply row, a column of solid tiles | the target, printed on the lid and cut into the puzzle |
| Fix tiles | `J.green` Reply, `J.teal` Sending domains with three domain dots, `J.amber` Roz thoda warm-up, `J.blue` Daily limit with a gauge | one tile per fix piece, solid fills |
| Problem | `J.red` `#CF2A1F` for the wrong piece and the SPAM tray, white invoice face with an ink bar | the cost |
| Box | `J.headerDeep` blue lid with the picture, a gloss, the title in Geist and a Kalam tag; kraft inner tray | start and end of the story |
| Brand | `J.brand` `#2870BC` | only the url, the card rule and the warm-up toggle |

- Type: Geist for the picture title, tiles, the wrong piece, tags, the sticker and captions; Inter for names, subjects, the invoice, the reply card and the Mailinfra card; Kalam only for the small tag on the lid. Two families per frame.
- Light: one warm key from the top left. Every piece, card, lid, tray and the hand cast an offset shadow down and to the right; lifted things cast a longer, paler shadow and scale up a few percent. `Vignette` and `Grain` on every frame.
- Motion: carried pieces travel with `EASE.inOut`, hover with a small drift, drop with `EASE.in` and click with a tiny scale bump and a short shake. The wrong piece buckles with `snap` (squash, crease, a pop of lift). The burst sends every piece out with `EASE.out`, spin and a lift arc, staggered by distance from the hole. Cards land with `settle`, tags and the sticker with `snap` or `settle`. The camera glides 40 to 45 frames and then holds with a slow push.

## Layout

World units: one piece is `S` 300, the puzzle is four columns by five rows from (0, 0) to (1200, 1500), the header row is row 0 and the fix column is column 3. The lid lies above the puzzle at (500, -760), 1000 by 1400, rotated -4; the SPAM tray lies below it at (720, 1850) in act one and the open box at (700, 2150) in act two. Spare face-down pieces lie at both sides so the table is never bare.

Cameras that work: the hook `(560, 330, 0.92)` with the lid title in the top band and the half-built puzzle filling the rest; the hole `(900, 770, 1.32)`; the burst pull back `(700, 880, 0.9)`; the tray `(720, 1660, 1.2)`; each fix hole `(950, row centre, 1.55)` so a piece is about 470 px and its tile text about 70 px; the box `(720, 1960, 1.2)`; the reply `(630, 560, 1.2)`; the whole puzzle `(600, 830, 1.0)`; the lid `(500, -740, 1.14 to 1.2)` so the url is the largest thing on screen.

Fill rule: the puzzle, the lid, the tray or the box is always cropped by the frame, and loose or spare pieces fill whatever table shows. Never a small puzzle on an empty table.

## Components (`studio/src/v4/kits/jigsaw-puzzle-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `rig`, `World`, `shakeAt` | camera keys / camera, shake | the camera and the hits |
| `makeGrid`, `piecePath`, `tabPath`, `edgePts` | columns, rows, size, seed, override / cell | matching jigsaw outlines; the override fixes which way each knob points, `tabPath` is a piece with four knobs out |
| `Piece`, `PieceState` | id, path, state (`x`, `y`, `rot`, `lift`, `s`, `flip`, `squash`), face, back, overlay | a piece with thickness, shadow, sheen, flip to its back |
| `PicFace`, `BackFace`, `DomainFace`, `InvoiceFace`, `Crease` | cell / size, text / progress | what a piece shows |
| `InboxPicture`, `PIC`, `PuzzleDefs` | title, owner, rows, tiles / picture | the picture, defined once and used by every piece and the lid |
| `Table`, `BoxLid`, `BoxTray`, `SpamTray` | spans / position, title, tag, children / label | the world |
| `Hand` | pinch point, angle, lift | the hand that carries pieces, arm entering from the frame edge |
| `Envelope` | position, lift | the whole list landing on the wrong piece |
| `SafeTag`, `ReplyCard`, `MailinfraCard`, `CtaLabel` | text, p / name, text / rows, warm / lines with reveal | the outcome, the product and the call to action |
| `PuzzleCaptions` | lines, hidden ranges | captions on a dark pill with an amber edge |

## Scene grammar

| Scene | Job | Puzzle | Timing |
|---|---|---|---|
| Table | hook, frame 0 tension | lid title at the top, the half-built puzzle with its right column missing, loose pieces and the invoice piece, the hand already carrying the red piece | the picture line |
| Force | the mistake | glide to the hole, the red piece hovers over it, envelopes drop onto it, it is pressed down | on "zabardasti", "poori list" |
| Fit nahi | decisive event | it buckles with a crease, neighbours lift, shake | on "fit nahi" |
| Bikhar | the crash | the puzzle bursts apart, camera pulls back over the mess | on "bikhar" |
| Spam | the cost | the invoice piece flips into the SPAM tray | on "invoice", "spam" |
| Sahi tareeka | the turn | hard cut to a clean puzzle with only the fix holes open | on the question |
| Pieces | the fix | each fix piece hovers readable, then clicks in | one per fix line |
| Box | keep it safe | the red piece goes into the box, a green Safe tag lands | on "box", "safe" |
| Reply | proof | the last piece clicks in and a reply card rises | on "reply" |
| Mailinfra | the product | the whole finished picture, a Mailinfra card slides in | on the brand word |
| Offer | call to action | hard cut to the lid, a sticker lands and prints the offer | on "free" |

## Writing a script for this style

- 60 to 90 words, short lines. The first line names the picture ("Inbox ki picture"), so the lid makes sense at once.
- Say the mistake as a habit ("Log pehla piece zabardasti lagate hain"), then the result in two short lines (does not fit, falls apart), then the invoice in its own line.
- One line per fix piece with an ordinal ("Pehla piece", "Doosra", "Teesra"), so each gets its own click.
- A line for where the wrong piece goes (back in the box), then "aakhri piece" and the reply.
- End with the brand as the one who puts the puzzle together, and the offer.
- No digits on screen: no piece counts, no numbered pieces. Words, the picture and the holes.

## Variations

- A floor puzzle for kids with huge chunky pieces, a toy box instead of a lid.
- A sliding tile puzzle: the tiles jam, the fix is moving them in the right order.
- A building block set with the instruction booklet as the target picture.
- Topics that fit: multi-step setup, deliverability checklists, onboarding, "do it in order".

## Sound

`r6-room-1` under the whole reel; `r6-whoosh-*` when a piece is carried in or the camera glides; `r6-tap-*` for the envelopes landing and for pieces landing on the table after the burst; `r6-riser-1` into the press, `r6-thud-2` with `r6-click-2` on the buckle; `r6-spam-1` with `r6-thud-1` on the burst (the biggest accent); `r6-spam-2` with `r6-thud-2` when the invoice lands in the tray; `r6-click-*` and `r6-check-*` on each piece clicking in; `r6-thud-1` softly when the red piece goes into the box and `r6-pop-2` with `r6-check-2` on the Safe tag; `r6-notify-1` on the reply card; `r6-send-2`, `r6-check-*` and `r6-toggle-1` for the Mailinfra card; `r6-pop-*` and `r6-click-1` for the sticker lines.

## Checks

- Frame 0 shows the lid title, the half-built puzzle with an obvious hole and the hand with the red piece, never an empty table.
- Every frame is filled to all four edges with the puzzle, the lid, the tray, the box or pieces, and the hero is cropped by the frame.
- Tile text on a hovering piece is at least 60 px on screen; the url is the largest thing in the last two to three seconds.
- No digits anywhere: no piece counts, page numbers or prices.
- No strobe: the buckle and the burst are shakes and motion, nothing flashes the frame.
- Captions hide while the sticker prints the offer.

## Pitfalls

- Neighbouring pieces must share one edge curve: `piecePath` builds each edge in one direction and reverses it for the other piece; keep the seed per edge, not per piece.
- A tile printed on a piece is clipped by the holes its neighbours' knobs make. Point the knobs of the fix pieces outward (the `makeGrid` override) and keep tiles inside the band from about 0.3 to 0.82 of the piece height.
- The picture is a single `<use>` target in `PuzzleDefs`; a piece shows it shifted by its home cell, so moving or rotating a piece never shifts its picture.
- Clip ids must be unique per piece: the same cell drawn twice (placed and carried) needs two ids.
- Draw lifted pieces after resting ones, and the hand last, or a flying piece slides under the puzzle.
- Shadows are offset in world space outside the piece rotation, or they swing around while a piece spins.
- Fonts must be loaded before measuring the tiles and the sticker; keep the `fontsReady` gate in the composition.
- In zsh, pass the stills frame list as one comma-separated argument.
