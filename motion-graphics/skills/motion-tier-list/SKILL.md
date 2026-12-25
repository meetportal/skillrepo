---
name: motion-tier-list
description: Make voiced tier list reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A dark tier board with S, A, B, C, D and F rows in rainbow colours fills the frame; each option is held up as a big wobbling card while the board dims, then thrown into its tier on the tier letter with a squash, a row flash and a camera kick; the winning option slams into S with a gold glow and confetti, and its tile turns into the Mail Infra name. Use for ranking setups, tools, habits or mistakes, "worst to best" comparisons and hot takes, in English or Hinglish.
---

# motion-tier-list

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The format is the internet's ranking board: the viewer already knows S is best and F is worst, so a tile landing in a row is the verdict with no words needed. New ideas need new cards and a new board title; the board, the held card, the drop, the tiles and the payoff stay.

Starter: `studio/src/v4/starter-tier-list/` (composition `TierList`, sample script in its `script.json`, placeholder word timings in `studio/public/vo/starter-tier-list/words.json`). Start a reel with `python3 tools/new_reel.py --from tier-list --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/40-english-tier-list/` (code in `studio/src/v4/reel40`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Backdrop | radial `#343846` to `#0F1015` with a faint dot grid | behind the board |
| Board | `BOARD_BG` `#16171C`, rows `ROW_BG` `#23252D` | the tier board |
| Tier colours | S `#FF7A7A`, A `#FFB772`, B `#FFDC6E`, C `#F2F27A`, D `#B6EE7C`, F `#7CC4FF` (`TIERS`) | the label blocks, row flashes |
| Tile | `TILE` `#FFFDF6`, ink `TILE_INK` `#1B1D24` | held cards and row tiles |
| Losing tiles | F `#D9DCE3` with a grey icon, D `#E9E4D8` | they read as dull next to S |
| Winner | S tile `#FFF4CC`, glow `GOLD` `#FFD24A` | the payoff |

- Type: Poppins Black, uppercase. Board title 74 px, tier letters 132 px, held card titles 92 px (lines of the winner card 72 px), row tile text 56 px in two lines, the brand name on the S tile 62 px.
- Motion: rows build in on the first frames (label pops with back out, the track wipes in from the left, 5 frames apart); a held card rises from below in 14 frames, wobbles with two slow sines and dims the board to 62 percent; the drop takes 12 frames along an arc, shrinks toward the slot and crossfades into the row tile, which lands with a vertical squash; the landing flashes the row border in its tier colour, pops the label and kicks the camera; S also gets a pulsing gold glow and 30 confetti pieces.

## Layout

The board is `BOARD` (x 60, y 250, w 960, title 130 px, rows 212 px), so it fills the safe area exactly from `y` 250 to 1652. Labels are 180 px wide; `slotRect(row, w)` gives a tile slot 176 px tall starting 22 px right of the label (the starter uses 740 px tiles). Held cards are 900 by 700 centred at 540, 960, over the dimmed board. Do not zoom the camera in: the board already spans the full safe width, so any scale above 1 pushes the labels or tiles past `x` 60 or 1020; use the kick and a small tilt for emphasis.

## Components (`studio/src/v4/kits/tier.tsx`)

| Component | Props | For |
|---|---|---|
| `Backdrop` | | background |
| `tierCam`, `kick` | `f`, `shots` / `ats` | camera transform for the world layer (origin `0 0`), landing hits |
| `Board` | `f`, `title`, `titleAt`, `introAt`, `flashes`, `glowRow` | the board, build in, row flashes, the gold row |
| `Dim` | `f`, `from`, `to` | darkens the board while a card is held |
| `HeldCard` | `f`, `at`, `dropAt`, `row`, `slotW`, children | the card held up, wobbling, then thrown into `row` |
| `RowTile` | `f`, `at`, `row`, `w`, `color`, children | the tile that lands in a row |
| `CardLine` | `f`, `at`, `icon`, `text`, `size` | a line that types onto a held card on its word |
| `Sparkles` | `f`, `at`, `x`, `y`, `n`, `spread` | confetti burst |
| `IconGlobe`, `IconFlame`, `IconGauge`, `IconPile`, `IconBlast`, `MailMark` | `size`, `color` | card and tile art |
| `rowTop`, `slotRect`, `TIERS`, `BOARD` | | geometry |

## Scene grammar

| Scene | Job | Board | Timing |
|---|---|---|---|
| Hook | the promise | board built in with its title, all rows empty | already moving on frame 0 |
| Card per option | name the option | board dims, the card rises and wobbles | card at the option's first word minus 6 |
| Verdict per option | rank it | the card is thrown, the tile lands, row flash and kick | drop starts on the tier letter, lands 12 frames later |
| Winner | the fix | card lines appear one per fix phrase, then the slam into S with glow and confetti | lines on their words, slam on "S" |
| Brand | who builds it | the S tile's "THE SETUP" swaps to the Mail Infra mark and name | on "Mail" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 25 to 45 words: "Let's rank ...", then each option followed by its tier letter as its own beat ("... : F tier."), worst first, winner last.
- Two or three losing options and one winner; say the tier letter alone so the drop can land on it.
- Card titles at most 15 characters a line and two lines; tile text the same words in two lines at most 15 characters each.
- The winner card lists its parts on their own words, at most three.
- Never put scores, counts or percentages on the tiles: the row is the score.

## Variations

- Fill every row: six options, one per tier, faster drops (8 frames) for a list reel.
- A re-rank: a tile in S gets pulled out and dropped to F when a hidden flaw is revealed.
- Viewer vote: tiles hover between two rows and wobble before the narrator decides.
- Two boards side by side ("what people do" against "what works").
- Topics that fit: email setups, tools, sending habits, subject line styles, follow-up timing.

## Sound

`11-pop` for each row building in, `11-whoosh` as a card rises, `08-whip` on the throw, `13-slap` when the tile lands, `08-fail` under F, `05-chip` for each line on the winner card, `10-swell` before the S throw, `15-hit` with `05-sub` and `10-chime` on the S slam, `05-bloom` for the brand swap, `14-whoosh` and `05-sting` into the end card.

## Checks

- The board stays within `x` 60 to 1020 and `y` 250 to 1650 on every frame (camera scale 1).
- Each tile lands on its tier letter (12 frames after the drop starts).
- Tile text fits its tile at 56 px with no wrapping beyond two lines.
- The S slam is the biggest hit in the reel: glow, confetti, kick and the loudest cue.
- The brand swap happens on the brand word and holds at least 30 frames before the end card.

## Pitfalls

- The held cards sit in a second world layer after the `Dim` layers, so they are not dimmed; anything placed in the board layer will be dimmed while a card is up.
- The drop shrinks the card to about 40 percent before the tile appears; if the card art is busy, the crossfade looks muddy, so keep cards to one big icon and one title.
- `new_reel.py` replaces the composition id everywhere, so no kit name may contain `TierList`.
- Squash on landing is mostly vertical; a wide horizontal squash pushes the tile past the board edge.

## Premium kit

`studio/src/v4/kits/tier-board-pro.tsx` turns the flat board into a physical object: a big glossy printed tier board lying on a dark table under one studio light from the top left, seen through a slightly tilted camera that travels across it. The board is taller than the frame (header, six rows, a footer), so every beat is a close shot. Items are chunky cards with a visible edge, a lifted shadow and a slight bend; a hand cursor carries them and slams them into their row. It overrides the flat design system above for new reels; the script rules, scene order and variations still apply.

Example reel: `86-english-tier-list` (composition `HonestRankings`, code in `studio/src/v4/reel86`). Start a new reel by copying that folder, renaming the composition in `entry.ts` and `index.tsx`, pointing `timing.ts` at the new `words.json`, and rewriting the `CARDS` list, the `faces` switch and the camera keys in `camAt`.

| Piece | Look |
|---|---|
| World | table `TB.table` with a warm light pool, board `TB.board` charcoal with a dot print, a softbox reflection and a streak that slide as the camera moves, a dark edge and a long shadow down and right |
| Tier blocks | thick lit acrylic blocks with an edge below; S gold and F red are always lit, A to D glow softly; a landing flares the block and the tray rim |
| Cards | 660 by 780, cream stock, a coloured art panel with one big drawn icon, a two-line Geist title, a navy back with a gold "?" |
| Gold card | foil face "The setup" with three medallions, used for the winner once the S cards merge |
| Footer | the call to action printed in the board's footer, unlit until the end, then each line lights on its word |

| Export | Props | For |
|---|---|---|
| `Stage`, `Table`, `StudioLight`, `TextureWait` | `cam`, `shake`, `tilt`, `files` | the tilted world, the table, the screen light, hidden `Img` mounts of the grain tiles so the renderer waits for them (mount it once in the root) |
| `rig`, `heroCam`, `rowCam`, `heroSpot` | `f`, keys | the camera, the framing for a held card and for a row, where a held card sits |
| `Board` | `f`, `cam`, `title`, `flares`, `glows`, `wobbles`, `rows`, `header`, `footer` | the board; `rows[i]` renders inside row `i`, so tiles shake with it |
| `TierBlock`, `TIERS`, `GEO`, `rowY`, `rowCenter`, `tileAt`, `TILE_S` | | blocks and geometry |
| `Chunky` | `pose`, `faces`, `squash`, `bend`, `sway`, `edge`, `thick`, `extra` | any card; `pose.flip` turns it through `faces` in order |
| `poseAt`, `squashAt` | `f`, start pose, keys | card paths with per-segment easing (`EASE.in` for the fall), landing squash |
| `CardFront`, `CardBack`, `GoldFace`, `ReplyFace`, `PanelFace` | | card faces; `PanelFace` is the compact Mailinfra panel |
| `IconSubject`, `IconMonday`, `IconDomain`, `InvoiceSheet`, `IconSplit`, `IconWarm`, `IconLimit`, `Flame`, `MiniSplit`, `MiniFlame`, `MiniLimit` | | card art |
| `Hand`, `handState`, `gripPoint` | segments with `from`, `grab`, `release`, `to` | the hand cursor that carries a card and lets go |
| `shakeAt`, `rowWobble` | hits | camera shake and row shake on a slam |
| `Dust`, `Sparks`, `Cracks`, `InkStamp`, `MarkerNote`, `MarkerRing`, `Sticker`, `LitPrint` | | landing dust, gold sparks, cracks and a SPAM stamp for a heavy F, marker notes in Kalam, a ring, a slapped sticker, lit footer print |

Scene grammar with this kit: open wide on the whole board with its title and a card already in the hand; for each item the camera moves to `heroCam` while the hand flips the card up, then follows the throw to `rowCam` as the card lands on the tier letter; a marker note answers the voice in the empty part of the row (captions hide while it is written). The worst item lands heavier: an object sticks onto it, it lifts, falls on `EASE.in`, and the slam cracks the tray, flares F and shakes the row and the camera. The winners stack up in the hand, square up, flip into the gold card and slam into S. The reply card flies up on its own and lands beside it. The gold card lifts and flips to `PanelFace` on the brand line, drops back, and the camera travels down the board to the footer, which lights the call to action while more reply cards land on the table.

Every shot fills the frame: a face-down deck waits in the footer recess (cards for the lower rows are picked from it), the F shot frames the row low with the stamp and red spill below it, and the footer shot ends on reply cards piled on the table. Checks for the kit: card titles at most 12 characters a line at 100 px, tiles readable at `rowCam` (title at least 40 px on screen), marker notes end before world x 815 so they stay in frame at `rowCam` (scale 1.4), the footer ghost print stays invisible until the camera heads there, and Kalam notes fade out before the footer so a frame never shows three families.
