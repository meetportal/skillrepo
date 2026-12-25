---
name: motion-bento-grid
description: Make voiced bento grid reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A clean product-page grid of rounded tiles on cream: a kinetic headline shrinks to the top as the tiles pop in, then the camera focuses each tile in turn while the others dim, and each tile plays its own small animation (domain chips where one burns and the rest stay safe, a warm-up curve rising to TRUSTED, a gauge needle that settles before the red zone, envelopes dropping into the inbox), ending on the whole grid under the brand line. Use for feature overviews, "everything in one place" pitches, product launches and comparisons, in Hinglish or English.
---

# motion-bento-grid

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The grid is the product: one tile per feature, always in the same place, so the viewer sees the whole offer first and then each part up close. Motion lives inside the tiles; the layout never rearranges. New ideas need new tiles and new tile animations; the cream ground, tile style, focus camera and dimming stay.

Starter: `studio/src/v4/starter-bento-grid/` (composition `BentoGrid`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-bento-grid/words.json`). Start a reel with `python3 tools/new_reel.py --from bento-grid --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/34-english-bento-grid/` (code in `studio/src/v4/reel34`, final `mailinfra_reel34_bento-grid_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Ground | `BG` `#F4F0E8` with a soft warm light top left | background |
| Tile | `TILE` white, 44 px corners, soft shadow; or `BLUE` `#2870BC`, `INK` `#141828`, a pale green gradient | one colour per tile, at most two dark tiles |
| Good, bad | `GOOD` `#30C898`, `BAD` `#F05468` | checks and burns inside tiles |

- Type: Poppins ExtraBold. Tile titles 60 px top left; pills 46 px; the hook headline 104 px (launch kit `Headline`, with the accent pill on the last word), shrinking to 57 px at the top; the brand line 84 px.
- Motion: tiles pop in with a back-out from 86 percent, 4 frames apart; the focus camera (`bentoCam`) eases to centre the focused tile over 16 frames (zoom 1.04 for wide tiles, 1.18 for half tiles); unfocused tiles drop to 38 percent opacity, lose saturation and shrink 2.5 percent; inner animations run only while their tile is in focus.

## Layout

Grid inside `x` 60 to 1020: a wide tile (960 x 360) at `y` 480, two half tiles (468 x 380) at 864, a wide tile (960 x 352) at 1268, with 24 px gaps. The headline zone above the grid, `y` 270 to 460, holds the shrunken hook and later the brand line. For a different feature count, keep the same column (two halves or one wide) and the same gaps; never use more than six tiles.

## Components (`studio/src/v4/kits/bento.tsx`)

| Component | Props | For |
|---|---|---|
| `Tile` | `f`, `box`, `at`, `lit` (0 to 1), `bg`, `title`, `titleColor`, `eyebrow`, children | a tile; children are positioned inside it |
| `bentoCam` | `f`, `focus` (`{at, key, zoom}`), `boxes` | the camera transform (set `transformOrigin: "540px 1050px"`) |
| `spot` | `f`, `focus`, `key` | how lit a tile is on a frame |
| `Pill` | `f`, `at`, `text`, `color`, `x`, `y`, `dark` | a checked label inside a tile |
| `DomainChips` | `f`, `at`, `burnAt`, `x`, `y`, `w` | three domain cards; the first burns, the others get checks |
| `RiseChart` | `f`, `from`, `to`, `x`, `y`, `w`, `h`, `color` | an S curve that draws with a head dot |
| `Gauge` | `f`, `from`, `settle`, `x`, `y`, `r` | a needle that sweeps and settles in the green |
| `InboxTray` | `f`, `drops`, `x`, `y`, `w` | envelopes dropping in and turning into checks |

## Scene grammar

| Scene | Job | Grid | Timing |
|---|---|---|---|
| Hook | the promise | a big kinetic headline, then it shrinks to the top as the tiles pop in | tiles on "place" |
| Tile focus | one feature each | the camera centres a tile, the others dim, its animation plays | focus 6 frames before the feature name; its moment on the proof word |
| Overview | the brand | every tile lit, zoom out to 0.9, the brand line above | on "That's" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words: a one-line promise, then one short sentence per tile in the order of the grid (top, left, right, bottom), then the brand.
- Each tile sentence names the feature first and its proof second ("Warm-up, so every inbox learns to trust you").
- Tile titles at most 18 characters on wide tiles and 12 on half tiles; pills at most 8 characters.
- No numbers inside tiles: no percentages, counts or prices, even on charts.

## Variations

- Dark mode: ink ground, tiles in charcoal with one blue tile, glows instead of shadows.
- Comparison grid: the same grid twice, a red "without" grid that falls apart, then the "with" grid.
- Device tile: one tile holds a phone with an inbox list that scrolls.
- Grid that builds: tiles appear one at a time as each is named, the overview comes last.
- Topics that fit: feature tours, onboarding steps, "what you get", plan comparisons.

## Sound

`11-pop` on each tile popping in, `12-wipe` on each focus move, `10-error` when the domain chip burns, `12-snap` for each safe check, `15-sweep` under the curve, `09-tick` as the needle settles, `11-plop` for each envelope landing, `10-chime` on the brand line, `05-sting` on the end card.

## Checks

- The focused tile is centred and fully inside `x` 60 to 1020 at its zoom.
- Inner animations start after their tile is in focus and finish before the next focus move.
- Dimmed tiles still read as a grid (opacity not below 0.35).
- All tile text at least 46 px on screen at zoom 1.
- The hook headline is gone before the first focus move.

## Pitfalls

- `bentoCam` assumes the layer's transform origin is (540, 1050); without it the focused tile drifts off centre.
- Inner elements use the tile's own coordinates; a component placed with screen coordinates ends up offset by the tile position.
- `Gauge` draws an SVG as wide as `x * 2`; keep `x` at the tile's centre.

## Premium kit

`studio/src/v4/kits/bento-glass-pro.tsx` is the premium version of this style, built on `kits/premium.tsx`. The cream product page becomes a physical keynote grid: thick, softly rounded tiles in frosted glass, silver and space grey anodised aluminium, lying on a dark graphite surface under one soft studio light from the top left. Every tile has a darker edge below its face for thickness, a bright rim along the top, a drop shadow down and to the right, and a reflection that sweeps across it when the camera arrives. The camera glides from tile to tile with a small pull back in the middle of each move; the visited tile lifts and fills most of the frame while the others dim. One slot in the grid starts as an empty recessed well with a breathing dashed outline, and fills itself at the payoff. The call to action is a hero tile that grows out of the headline tile and takes over the frame. Everything is 2D: no CSS 3D; flips are a `scaleY` with the face swapped at the midpoint, depth is draw order and shadow. Use it instead of `kits/bento.tsx` for new reels; build to `motion-build`.

Example reel: `reels/158-english-bento-grid/` (composition `EveryTile`, code in `studio/src/v4/reel158`: `index.tsx` holds the grid, tile contents, camera and hero tile, `sound.ts` the cues and shots). A headline tile, "Everything your cold email needs.", lights word by word over a full grid with one empty well in the middle. Tile one: the From line `sam@willowrig.co` is struck out in red while invoice envelopes slide out from behind an aluminium office building, tagged "carries your invoices". Tile two: a white domain card types `trywillowrig.com` and gets a soft "outreach only" badge. Tile three: warm envelopes stack in glass columns over Mon to Fri under a rising curve and a thermometer. Tile four: a machined dial whose needle surges toward the red daily limit marker and never crosses it. Tile five: SPF, DKIM and DMARC switches flip green. The headline tile flips to "Put them together...", the camera pulls out, the well rises into a glass inbox tile with a reply, and the camera pushes into it on "Replies". The headline tile flips to the Mailinfra logo while a blue check lands on every tile, then grows into the hero tile: Start free, a mailinfra.co button, the offer line, and six small icon tiles.

| Component | Props | For |
|---|---|---|
| `GlassTile` | `r` (`x`, `y`, `w`, `h`), `material` (`glass`, `silver`, `graphite`, `brand`), `lift`, `dim`, `glow`, `glowAmt`, `sheen`, `radius`, children | one thick tile; children use tile coordinates |
| `EmptySlot` | `f`, `r`, `dim` | the recessed empty well with a breathing outline |
| `Surface` | `cam` | the graphite surface and studio light, with slight parallax |
| `camAt`, `camCss`, `visitCam`, `fitScale`, `toScreen` | keys (`at`, `dur`, `s`, `x`, `y`, `dip`, `drift`) | camera in grid coordinates; `visitCam` frames a tile above the caption line, `dip` pulls back mid move, `toScreen` maps a tile to the frame (for the hero tile) |
| `LitWords` | `f`, `words` (`text`, `at`), `size`, `dim` | headline words that light as they are spoken |
| `Label`, `Badge`, `Check`, `Strike` | | text, solid pills, check dots, an animated strike line |
| `Building`, `Envelope`, `Globe` | | aluminium office block, paper envelope with a label, globe icon |
| `TypedLine` | `f`, `text`, `at`, `end` | a domain typed letter by letter with a caret |
| `WarmupColumns` | `f`, `days` (`day`, `count`, `at`), `curveFrom`, `curveTo` | envelope stacks over day names with a curve drawn across the tops |
| `LimitDial` | `needle`, `limit`, `flash` | dial with ticks, green and red zones, a limit marker and a machined needle |
| `Toggle` | `on` | an aluminium knob switch that turns green |
| `ReplyCard` | `name`, `subject`, `lines`, `p` | a reply in a glass card |
| `MiniGlyph` | `kind` | small line icons for the hero tile and the decor tiles |
| `Preload` | `extra` | hidden `Img` for the grain tiles and logos |

Making a reel: lay the grid out in its own coordinates about 1000 wide, with every tile that gets a visit near the frame's shape (a 488 x 440 tile fills 940 px wide at 1.92x), so a visit fills the frame and the caption fits below it at y 1190. Write every word in a tile at 40 px or more in grid units, so the whole-grid view still reads. Give each tile a quiet rest state for the opening and let its animation complete it during the visit; it keeps the finished state afterwards, so the pull back shows everything done. Put dimmed decor tiles above and below the grid so a visit to the top or bottom row never shows bare surface. Hide captions while the headline tile carries the line.

Rules that keep it working: no `backdrop-filter`, CSS filters on big layers or CSS 3D; dim with an overlay inside the tile, not with opacity on the tile. Any image used as a CSS background (the grain) must also be in `Preload`. Check one real video render across a glide and the hero tile growth, not only stills.
