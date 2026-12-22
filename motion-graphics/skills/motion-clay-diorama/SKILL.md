---
name: motion-clay-diorama
description: Make voiced claymation diorama reels (1080x1920, 30 fps) in Remotion with no footage. One plasticine island sits on a tabletop and fills the frame; matte clay houses, envelope characters, a gate with padlocks, a gauge and an INBOX crate act out the story on twos with a surface boil, fingerprints, soft contact shadows and a warm key light. The camera only moves between framings of the same island in stepped moves, and every headline is lettered on a clay billboard planted at the back of the set. Use for "one thing breaks, the fix builds a better little world" explainers, before and after stories and step lists, in Hinglish or English.
---

# motion-clay-diorama

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The island is the argument: the left-over problem stands in the middle of it (one crowded house), breaks on the decisive word, and the fix is built on the same patch of grass piece by piece until the payoff prop at the front fills up. The billboard at the back is the caption: it is part of the set, it changes board on each idea, and it cracks and tilts when the story breaks. New ideas need new props on the island and new boards; the island, the billboard, the clay material, the stepped camera and the envelope characters stay.

Starter: none. Start a reel from the example reel with `python3 tools/new_reel.py --from 62 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/62-hinglish-clay-house/` (code in `studio/src/v4/reel62`, composition `ClayHouse`), voiced with the voice-over of reel 11.

## What makes it read as clay (do not drop any of these)

The material, timing and light come from the round 5 clay kit `studio/src/v4/kits/clay-stopmotion.tsx` (see `skills/motion-clay-stopmotion/SKILL.md`). Import from it; never edit it, other reels use it. Everything new for the diorama lives in `studio/src/v4/kits/clay-diorama.tsx`.

1. **Stepped time.** Every animated value comes from `pose(f)` (on twos). The camera is `ClayStage` with `CamKey`s, which steps and eases between keys; there are no cuts.
2. **Boil and lumps.** Every mesh uses `clayMat` (per-pose noise displacement, fixed lumps) on densely tessellated geometry (`blobBox`, `ball`, `rod`, `sausage`, `turned`). The island itself is a lumpy cylinder with a flattened ball for the grass, so its rim wobbles.
3. **Fingerprints.** `clayMat` adds the procedural print and tool mark normal map; the billboard text and plates carry it too.
4. **Hand placement.** Wrap every prop in `Placed`; raise its `amount` for a jostling crowd or a straining house.
5. **Light and shadow.** `ClayStage` (warm key, cool fill, warm bounce, exposure flicker; pass `warm` 0 to 1 to warm the key on the fix), a `ContactShadow` under everything that touches the grass, and `Miniature` with a small top band so the billboard stays sharp.
6. **Squash and stretch.** `hop`, `pop`, `land`, `Squash` from the clay kit; walls fall with `fallEase` (gravity, then a small bounce) and the rubble squashes flat into the grass before the new houses pop.

## Design system

| Token | Value | Use |
|---|---|---|
| Island | `DIO.grass` `#86A64F`, `DIO.soil` `#9A5B3C`, `DIO.soilDark` | the set; its rim runs close to both frame edges in the wide shot |
| Table | `DIO.table` `#A88B6E` (kit `Floor`) | the tabletop under the island, visible only at the bottom corners |
| Backdrop | `CLAY.sky` card with clay hills, sun and clouds | behind the billboard; never empty |
| Billboard | cream board `CLAY.cream`, terracotta frame, `DIO.wood` posts | every headline |
| Problem | `CLAY.cream` walls, `CLAY.terracotta` roof, `DIO.cold` `#9FB4C8` envelopes, `CLAY.red` text | the crowded house and the cold emails |
| Fix | house walls sky, mustard, teal; roofs plum, terracotta, mustard; `DIO.glow` windows; `DIO.lock` turning `DIO.ok` | domains, warm-up, authentication |
| Payoff | `CLAY.teal` INBOX crate, flags, `CLAY.red` hearts | the result |

- Type: billboard lettering is Poppins Black drawn on a canvas (`Billboard`), ink `CLAY.ink` with one accent per board (terracotta for the problem words, red for the break, `CLAY.blue` for Mail Infra, `CLAY.green` for safe and authentication). At most 10 characters per line and 2 or 3 lines per board, so the letters land at about 100 px or more on screen. Plates on props (`Plate`, `Letters`) are labels only; never put the only copy of an idea on a plate.
- Motion: boards pop on twos (10 frames, overshoot); houses pop with a puff ring; envelopes hop in 12 to 16 frames; camera moves take 14 to 30 frames; nothing holds still because the boil, smoke and blinks never stop.

## Layout

World units, grass top at `y` 0, camera looking from the front. The island is `rx` 1.3 by `rz` 1.55 centred at `z` -0.2; the table sits at `y` -0.62. Stack the story in depth, which suits a vertical frame:

- Back (`z` -1.4): the billboard, `w` 1.9, `h` 1.0, posts 1.25. It fills the top quarter in every framing.
- Middle (`z` -0.45 to -0.5): the hero props (the old house, then three domain houses at `x` -0.76, 0, 0.76), with the characters standing just in front.
- Front (`z` 0.6 to 1.1): the process and payoff props (gate with padlocks, gauge, INBOX crate).

Framings used by the example (all `fov` 36 to 38): hook `pos [0, 2.9, 4.5]`, `look [0, 0.78, -0.55]` (one house plus billboard); wide `pos [0, 3.7, 5.3]`, `look [0, 0.58, -0.35]` (whole island); payoff `pos [0, 4.1, 5.7]`, `look [0, 0.55, -0.22]`. Keep the camera at least about 5.5 units from the billboard so it is never cropped, and keep three houses inside `x` -1.1 to 1.1. Characters are kit `Envelope`s at scale 0.44.

## Components (`studio/src/v4/kits/clay-diorama.tsx`)

| Component or helper | Props | For |
|---|---|---|
| `Island` | `rx`, `rz`, `depth`, `grass`, `soil`, `seed` | the one set |
| `Billboard` | `f`, `items` (`SignItem[]`: `at`, `lines` of `SignSeg` `{text, color, at}`, `tilt`, `crack`), `w`, `h`, `post`, `lean` | every headline; a segment with its own `at` appears without a new board, so a list can build word by word |
| `Plate` | `text`, `w`, `ink` | small clay label plates on houses and locks |
| `RoomHouse` | `fall` (number or `{front, back, sides, roof}`), `w`, `h`, `d`, `wall`, `roof`, `sign`, `signInk` | the problem house; walls hinge outward and the roof halves drop when `fall` goes 0 to 1 |
| `DomainHouse` | `f`, `w`, `h`, `d`, `wall`, `roof`, `sign`, `warm` 0 to 1, `grow` 0 to 1, children ride on the roof | a separate domain: `warm` lights the windows and starts chimney smoke, `grow` adds a second storey |
| `Gate`, `Fence`, `Padlock` | `open`, `w`, children render on each leaf; `from`, `to`, `z`; `closed`, `color`, `label` | checks that must pass before sending |
| `Tree`, `Bush`, `Flower`, `Chimney`, `Puffs` | `s`, `leaf`, `color`; `f`, `on`; `f`, `at`, `points`, `size`, `life` | dressing, smoke, dust on collapses and pops |
| `Shake` | `f`, `at`, `amount`, `len` | a stepped jolt of the whole world on the impact |
| `fallEase`, `toneStep`, `DIO` | `fallEase(f, at, dur)`; `toneStep(a, b, u, steps)` | gravity fall on twos; colour changes in a few steps so material caches stay small |
| from `clay-stopmotion` | `ClayStage`, `CamKey`, `Envelope`, `Crate`, `Gauge`, `Flag`, `Heart`, `Placed`, `Squash`, `ContactShadow`, `Floor`, `Backdrop`, `Hill`, `Sun`, `Cloud`, `Stone`, `Tuft`, `Miniature`, `pose`, `hop`, `pop`, `land`, `keyframes`, `nudge` | material, timing, characters and payoff props |

## Scene grammar

| Scene | Job | Set and camera | Timing |
|---|---|---|---|
| Hook | the question | slow stepped push on the crowded house, billboard asks the question | first word, board in place on frame 0 |
| Problem | the cause | push in; more characters hop onto the roof and the door, the crowd jostles, the house strains | one board per phrase ("EK HI / KAMRA.", "EK HI / DOMAIN.") |
| Decisive event | the break | stepped pull back; walls fall outward one after another, roof halves drop, dust puffs, characters fly out with shock faces, world jolts, billboard turns red, tilts and cracks | walls start 2 frames before the break word |
| Fix | the solution | wide shot; rubble squashes into the grass, new houses pop one per word, characters hop home in groups | house pops on "Mail Infra", "alag", "domains" |
| Fix details | each step | same island, moderate push or tilt: windows glow and chimneys smoke and headbands pop (warm-up), padlocks snap shut and turn green on the gate (one per word), the gauge swings to green | one prop event per word |
| Payoff | the result | widest shot; gate open, characters hop through in a calm line into the INBOX crate, which fills up and raises its flag; flags on roofs, hearts, houses grow a storey on "scalable" | from the "safe limit" word to the URL |
| End card | CTA | `EndCard reveal="dissolve" top={420}` with a Hinglish headline in the reel's words | at the URL word |

The payoff rhymes with the problem: the same characters that crammed one house now leave several houses one at a time and land somewhere safe.

## Writing a script for this style

- 35 to 50 words: a question, the cramped cause, one short break sentence ("Woh toot jaata hai."), then the fix as a list of three or four steps and a two-phrase close.
- Every step must be a thing that can appear on the island on its word (a house, a glow, a lock, a gauge, a crate).
- Billboard boards: 2 or 3 lines, at most 10 characters per line, one accent colour.
- No numbers anywhere: no counters, dates or volumes on props or boards. Domain plates use made-up placeholder domains only.

## Variations

- Night island: deep blue backdrop, clay moon, every window glowing on the warm-up.
- A different problem prop: a leaking water tower, a single overloaded bridge, a crowded bus stop; keep the break as a physical collapse on twos.
- Seasons for "over time": the sun arc and clay clouds repeat across the backdrop.
- Topics that fit: deliverability, onboarding steps, scaling stories, "what your setup looks like versus ours".

## Sound

Clay sounds only: `11-pop` on each new board and headband, `11-squish` on hops and rubble, `11-plop` for landings and each new house, `11-crack` as the house strains and breaks, `11-thud` when the walls hit the grass (the biggest accent, keep it alone), `11-lock1`, `11-lock2`, `11-lock3` on the padlock words, `11-click` for the gate, `15-click` and `15-tick` for the gauge, `12-snap` for flags, `11-bell` plus `10-chime` on the payoff, `14-whoosh` and `05-sting` on the end card.

## Checks

- The four clay tells on every hero: fingerprints, lumpy silhouettes, soft contact shadows, nothing glossy.
- The billboard is whole and its letters at least about 80 px in every framing, including frames in the middle of camera moves.
- The island rim reaches close to both frame edges in the wide shots; only the bottom corners show the table.
- No prop sits inside another one: falling walls, scatter spots and the gate must not overlap (the gate is built after the rubble is gone).
- Characters stay visible in front of their houses; nothing in the front row (crate, gate) covers their faces in the payoff framing.
- Text on screen at least 56 px; prop plates are extras, never the only copy.

## Pitfalls

- Long board lines shrink the type to fit the width; split into short lines or into two boards instead.
- A camera closer than about 5 units crops the billboard; push in on the subject by lowering the look target, not by moving the camera onto the house.
- A wall that falls outward lands face down, so put the door and plate on the wall you expect to see before the fall, not after.
- `Gate` leaves that swing toward the camera read as sticks; they swing back toward the houses.
- `toneStep` with many steps creates a new material per step and character; keep 4 steps.
- The billboard pop scales the text from its centre with a capped width; scaling only in height makes letters crawl in from the bottom edge.
- `ThreeCanvas` stills need `gl: "angle"` (set in `stills.mjs`); render one batch at a time.
