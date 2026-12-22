---
name: motion-tower-stack
description: Make voiced toy block tower reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. Chunky matte toy blocks with an envelope pressed into each one drop onto one tower in a soft pastel nursery with blurred toys behind it; the tower sways more with every block, a giant red BLAST block slams on top and the whole tower topples in a precomputed physics collapse, SPAM is stamped on the rubble, then brand blue blocks build three short steady towers on DOMAIN plates under a MAIL INFRA bunting, warm up with a glow, stop under a dashed SAFE LINE and get INBOX signs. Use for "too much at once breaks it" stories, pacing, load and capacity explainers, in Hinglish or English.
---

# motion-tower-stack

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The tower is the argument: every block is one send, height is volume on one domain, sway is risk, and the blast is the one big send that brings it all down. Small steady towers show the fix. New ideas need new block labels and new card words; the nursery, blocks, physics, plates, safe line and signs stay.

Starter: `studio/src/v4/starter-tower-stack/` (composition `TowerStack`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-tower-stack/words.json`). Start a reel with `python3 tools/new_reel.py --from tower-stack --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/43-english-tower-stack/` (code in `studio/src/v4/reel43`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Wall and floor | `WALL` `#F5E6D6`, `FLOOR` `#E9CDB4`, grain, a soft light pool | the nursery, one continuous set |
| Toy blocks | `TOY`: yellow, coral, sky, mint, orange, lilac | the overloaded tower |
| Brand blocks | `BRAND`: `#2870BC`, `#4A8EDB`, `#1F57A8` | the Mail Infra towers and plates |
| Danger | `RED` `#E8434B` | the BLAST block, SPAM stamp, red card words |
| Good | `GREEN` `#2EB884` | SAFE LINE, INBOX signs, green card words |
| Ink | `INK` `#2A2230` | card text |

- Type: Poppins Black everywhere: the caption card 56 to 70 px (auto sized), BLAST on the block about 120 px, the stamp 170 px, plate labels 48 px, bunting letters 53 px, signs 50 px (all at least 56 px on screen at the act two zoom).
- Blocks: front face with a lighter top band, bevel insets, a contact shadow and a grain texture so they read as matte toys, not glossy UI.
- Motion: a block falls with gravity (quadratic) in 10 frames, squashes for 8 frames and kicks a damped sway into the tower; sway amplitude grows with the block count; the topple is a precomputed simulation (`simulateTopple`) of every block with gravity, floor bounce, friction and a snap to the nearest flat side, so every frame is a pure lookup.

## Layout

World coordinates equal screen coordinates at camera scale 1; the floor is at `FLOOR_Y` 1450. Act one: one tower at `x` 540 of 380 by 120 px blocks with up to 26 px of hand-stacked jitter; nine blocks reach `y` 370; the BLAST block is 560 by 270. Act two: plates 240 by 64 at `x` 270, 540, 810, blocks 210 by 120, five per tower with the fifth a green INBOX block, dashed `GhostSlot` outlines marking the empty slots until each block lands, the safe line 22 px above the fifth block, bunting at `y` 545 (sag 24). The SPAM beat fills the top of the frame with a `DustCloud` rising from the wreck. The caption card is fixed on screen at `y` 1530. Camera: hook close up at scale 1.65 on the floor, whole tower at 0.98, blast and topple at 0.84 to 0.86, SPAM at 1.4 centred at `y` 1250, act two starting at 1.35 near `y` 1170 and easing out to 1.22 near `y` 1056 as the towers grow, so the towers and safe line fill the frame.

## Components (`studio/src/v4/kits/tower.tsx`)

| Component | Props | For |
|---|---|---|
| `Nursery`, `BackToys`, `Vignette` | `floorY`, `tint` | the set: wall, floor, light, blurred toys at the sides |
| `toyCam` | `f`, `shots` (`{at, x, y, s, r}`) | transform for the world layer (origin `0 0`) |
| `towerPose` | `f`, `{x, floorY, w, h, drops, fall, height, sway, jitter, kicks}` | pose of every block in a tower on any frame: falling, landed, swaying |
| `Block` | `x`, `y`, `w`, `h`, `rot`, `color`, `label`, `icon`, `glow`, `squash`, `seed` | one toy block, centre anchored |
| `simulateTopple` | `start` bodies (`{x, y, w, h, rot, vx, vy, va, snap}`), `frames` | cached collapse; index it with `frame - topple` |
| `Dust` | `f`, `at`, `x`, `y`, `spread` | puffs on landings and the crash |
| `DustCloud` | `f`, `at`, `x`, `y`, `width`, `count`, `life`, `rise` | a big lingering cloud rising after a crash |
| `GhostSlot` | `f`, `at`, `until`, `x`, `y`, `w`, `h`, `color` | dashed outline of a block still to come |
| `ContactShadow` | `x`, `w`, `opacity` | the tower's shadow on the floor |
| `Plate` | `f`, `at`, `x`, `w`, `label`, `h` | DOMAIN base plates |
| `SafeLine` | `f`, `at`, `y`, `x0`, `x1`, `labelOut` | the dashed limit with its tag |
| `Flag` | `f`, `at`, `x`, `y`, `text` | INBOX sign on top of a tower |
| `Bunting` | `f`, `at`, `y`, `text`, `size` | letter pennants that drop in |
| `Stamp`, `ToyCard`, `Shake` | | SPAM, the caption card, hits |

## Scene grammar

| Scene | Job | Set | Timing |
|---|---|---|---|
| Hook | the rule of the world | close on the floor, the first block lands with dust | block on "send" |
| Stack | growth | blocks drop one by one, camera pulls back, sway grows, card says it holds | one block per beat |
| Blast | the threat | camera pulls back, the giant red block descends and slams on top, violent sway | slam on "blast" |
| Topple | the decisive event | the tower collapses, rubble bounces, a big dust cloud and shake | on "and it all comes down" |
| Spam | consequence | SPAM stamped over the rubble | on "spam" |
| Rebuild | the fix | rubble slides away, bunting drops, plates pop, blue blocks build three short towers | blocks on the fix words |
| Details | method | glow for warm-up, the safe line draws, one more block per tower stays under it | on each fix word |
| Payoff | steady | INBOX signs pop on each tower | on "every single day" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words. Building words carry it: block, stack, tower, drop, holds, comes down, builds.
- The big failure is one physical word you can print on a block (BLAST, BULK, RUSH), at most 6 characters.
- Card texts at most 22 characters.
- Leave about a second between the slam word and "comes down" so the tower can wobble before it falls.
- No numbers on blocks, plates or cards.

## Variations

- Pull-out tower: blocks are pulled out instead of added; the last pull topples it.
- Sand castles on a beach, a wave instead of the blast.
- Stacking cups or plates on a waiter's tray.
- Topics that fit: sending volume, team workload, tech debt, scaling too fast.

## Sound

`12-thump` for each early block, `11-click` for quick stacked blocks, `14-suck` as the blast appears, `11-thud` on the slam, `11-crack` plus `09-thud` plus `12-thump` for the topple, `07-stamp` for SPAM, `06-ruler` for the bunting, `11-click` for each brand block, `10-swell` for warm-up, `13-marker` for the safe line, `11-pop` plus `10-chime` for the INBOX signs, `05-sting` on the end card.

## Checks

- The tower top and the BLAST block stay inside the frame at the blast zoom.
- Rubble that matters (the BLAST block) rests flat with its label upright (`snap: 180`).
- Plate labels, bunting letters and signs are at least 56 px after the act two zoom.
- The safe line tag fades before the signs rise past it.
- No frame between the rubble sweep and the first brand block is empty: the bunting and plates arrive first.

## Pitfalls

- `simulateTopple` caches by its inputs; start bodies built from `random()` keyed by index stay identical between frames, which keeps the cache hit and the result deterministic. Never seed them with the frame.
- `towerPose` anchors the tower at its floor point; give act two towers the plate top (`FLOOR_Y` minus the plate height) as `floorY`.
- Block glow uses `screen` blending; above about 0.4 it washes out blue blocks.
- Debris flies outside the frame; the sweep moves pieces away from the centre, so pieces at exactly `x` 540 need a fallback direction (already handled with `|| 1`).
