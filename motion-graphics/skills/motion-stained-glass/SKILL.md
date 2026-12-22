---
name: motion-stained-glass
description: Make voiced stained-glass reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A dark stone interior with one tall three-lancet window and coloured light pooling on the floor; grey stone blocks stamped with the problems drop into the lancets and darken the room, red stamps (SPAM, BOUNCED, BLOCKED) hit them, then the blocks fall away one by one and the first beam of coloured light floods the room, each pane flaring as the fix is named. Use for "something is blocking your results" stories, obstacles cleared, before/after reveals and any light-returns metaphor, in Hinglish or English.
---

# motion-stained-glass

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The window is the product: when it is clear, light reaches the floor; every problem is a physical block that shuts out a piece of it. The viewer feels the room go dark, then feels the light come back. One fixed camera position with slow push and pull, no cuts: the window never leaves the frame.

Starter: `studio/src/v4/starter-stained-glass/` (composition `StainedGlass`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-stained-glass/words.json`). Start a reel with `python3 tools/new_reel.py --from stained-glass --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/57-english-stained-glass/` (code in `studio/src/v4/reel57`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Stone | `STONE` `#2A2630`, `STONE_DARK` `#141218` | the wall (staggered blocks, noise texture) and floor |
| Lead | `LEAD` `#100E14` | lead lines between panes, window recess |
| Glass | `GLASS` eight hues: blue, teal, gold, magenta, green, violet, orange, sky | panes; each lancet has its own dominant `tint` (blue, gold, teal) |
| Warm | `WARM` `#FFE7B0`, `CREAM` `#FFF3DC` | bloom, motes, caption text and accent glow |
| Red | `RED` `#E0475C` | stamps and the "block" accent |

- Light is the meter: glass colour is mixed from near black to its hue by `lit` (0.3 dim before, near 0.1 when blocked, 1 when restored), and beams and floor pools use the same amount, so the room, the window and the floor always agree.
- Beams and pools use `mix-blend-mode: screen` with a blur; pools are a skewed harlequin pattern in the lancet tint, so the floor reads as coloured glass light, not a flat gradient.
- Type: Poppins ExtraBold 72 px cream captions on a dark pill, one starred accent word glowing in its colour; block labels Poppins Black 52 px engraved (sized down to fit the lancet); stamps Poppins Black 48 px in a rotated red border.
- Camera: one transform with a slow push to 1.1 for the stamps, a pull to 0.98 when the light returns, and a short quake on each block landing and each stamp.

## Layout

`WINDOW` spans `x` 100 to 980, arch peak at `y` 250, springing line 560, sill 1290. The rose window sits at (540, 420) radius 130 with an inbox glyph at its centre. Three lancets 250 wide at `x` 145, 415, 685 from `y` 640 to 1250; the middle one carries the envelope medallion. Captions sit at `y` 1390 just under the sill; the floor below (1320 to 1920) is where beams and pools land, to the lower right. The logo replaces the caption at `y` 1400 for the brand beat.

## Components (`studio/src/v4/kits/stained-glass.tsx`)

| Component | Props | For |
|---|---|---|
| `Wall`, `Floor` | `glow`, `tint` | the stone room, warmed by the light |
| `WindowFrame` | children | the stone arch, recess and sill |
| `Rose` | `lit` | the round window with the inbox glyph |
| `LancetGlass` | `l`, `lit`, `seed`, `flare`, `motif` (`envelope`, `check`) | one tall pane of diamond glass |
| `Beams` | `lancets`, `amount[]`, `grow`, `f` | light shafts from each lancet |
| `Pools` | `lancets`, `amount[]`, `grow` | coloured light on the floor |
| `Motes`, `Bloom` | `amount` | dust in the beams, the flash of the first beam |
| `Block` | `f`, `l`, `at`, `fallAt`, `lines`, `stamp` (`{text, at}`), `seed` | a stone slab that drops into a lancet, gets stamped and falls away |
| `Dust` | `f`, `at`, `x`, `y`, `w` | the puff when a block lands |
| `Caption` | `f`, `items` (`{at, text, color}`), `y`, `outAt`; an empty `text` hides it | the narration line |
| `quake` | `f`, hit frames | camera shake for landings and stamps |

## Scene grammar

| Beat | Job | Scene | Timing |
|---|---|---|---|
| Window | the promise | dim coloured light on the floor, motes | from frame 0 |
| Blocks | the problem | one stone block per cause drops into a lancet, dust and a quake; the room darkens with each | each on its word |
| Stamps | the verdict | camera pushes in, red stamps slam on each block | each on its word |
| Clear | the turn | blocks tip and fall away one by one | on "clear" and "blocks" |
| First beam (decisive) | the payoff | the middle lancet flares first, bloom, then the side lancets; beams reach the floor, pools spread | on "light" |
| Fix | the setup | one lancet flares per named fix | each on its word |
| Brand | sign-off | logo under the sill, glowing warm | on the brand name |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 40 words. Open with the promise in light terms ("let the light in").
- Three causes, each two words that fit on a block (about 8 characters per line).
- Three one-word verdicts ("Spam. Bounced. Blocked.") so the stamps each get a beat.
- A turn line with "clear" and "light" in it; the first beam lands on "light".
- Three fixes to match the three lancets. No numbers.

## Variations

- Rose only: a single round window and one block, for a one-cause story.
- Wall of windows: a corridor of windows lighting one after another as features land.
- Day cycle: the beams sweep across the floor as time passes, for a "results over time" story.
- Cracked glass: panes crack instead of being blocked, then are releaded.
- Topics that fit: anything blocked then cleared, reputation, visibility, reach.

## Sound

`10-swell` low under the opening, `15-clunk` on each block landing, `10-error` on each stamp, `11-whoosh` as blocks fall, `14-hit` plus `10-swell` on the first beam (the biggest accent), `05-chip` for each pane flare, `10-green` on the logo, `05-sting` on the end card.

## Checks

- Every block label fits inside its block at the pushed-in camera; long words shrink automatically, but keep them short.
- The last block is off screen before the first beam, so nothing covers the reveal.
- Captions never overlap the sill or a falling block on the frames they enter.
- Beams and pools show from frame 0 (dim), so the darkening has something to take away.

## Pitfalls

- Glass is many small polygons: keep `seed` per lancet fixed or the pattern changes between renders.
- Screen-blended layers add up: beams plus pools plus bloom over a lit window can clip to white; keep beam opacity under 0.8.
- The camera transform scales the whole room; at the 1.1 push the window frame nearly touches the edges, so do not push further.
