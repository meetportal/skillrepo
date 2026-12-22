---
name: motion-sorting-line
description: Make voiced flat factory conveyor reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A flat-illustration sorting line where envelopes drop from a hopper onto a moving belt with turning rollers, pile up when everything is pushed through one source, a filter gate turns red and a trapdoor chute drops them into a SPAM bin while the INBOX shutter rolls down, then the line splits into three colour-coded lanes with their own hoppers and passes through a WARM-UP oven and a LIMITS gate into an open INBOX door. Use for process, pipeline and "how it works inside" explainers, bottleneck and overload stories and before and after setups, in Hinglish or English.
---

# motion-sorting-line

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The factory is the system: sources are hoppers, the work is envelopes on belts, checks are gates and machines, outcomes are bins and doors. Labels on the machines carry the words, so there is no caption track. New ideas need new hoppers, machines and outcomes; the wall, belts, envelopes, gates, bins and doors stay.

Starter: `studio/src/v4/starter-sorting-line/` (composition `SortingLine`, sample Hinglish script with Devanagari pronunciations in its `script.json`, placeholder word timings in `studio/public/vo/starter-sorting-line/words.json`). Start a reel with `python3 tools/new_reel.py --from sorting-line --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/28-hinglish-sorting-line/` (code in `studio/src/v4/reel28`, final `mailinfra_reel28_sorting-line_hinglish.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Wall | `WALL` `#F1E9DA` with faint panel seams, a steel pipe and teal stripe at the top | the factory |
| Floor | `FLOOR` `#3A3F4B` from `y` 1660 under a yellow and ink hazard strip | the ground; belt legs reach it |
| Ink | `INK` `#22262E`, 6 to 8 px outlines on everything | flat illustration line |
| Belt | `BELT` `#2E333D` with moving cleats and turning `STEEL` rollers | |
| States | `RED` `#E2413B` spam and stop, `GREEN` `#2FB36B` pass and inbox, `YELLOW` `#F2B230` warning and gates, `ORANGE` `#E88838` warm-up, `BLUE` `#2870BC` Mail Infra | lamps, machines and lane seals |

- Type: Poppins ExtraBold labels on ink plates, 44 px minimum (bin labels 64 px, the title plate 50 px).
- Motion: the belt texture and every item move at the same speed in px per frame (7 for the main belt, 6 for lanes); items are placed with `beltItems` from their spawn frames, so the line is fully determined by frame. Machines drop in from above with a back-out, hoppers pop up from their base, shutters roll, a beacon sweeps during overload, a white flash marks the brand turn, and the camera pushes 4 percent towards the outcome at the end.

## Layout

Title plate at `y` 262. Single-line scene: belt top at `y` 1100 across the frame, hopper at `x` 40 to 340 above its left end, the filter gate at `x` 600, the chute and SPAM bin under it (`y` 1340 to 1590), the INBOX door at `x` 900 to 1080. Lanes scene: three belts at `y` 720, 1010 and 1300 from `x` 60, a hopper per lane at `x` 0, tall machines spanning all lanes from `y` 520 to 1460 (an oven at `x` 300, a gate at `x` 590), the INBOX door at `x` 880 spanning the lanes. Keep machine labels in the band above the first lane.

## Components (`studio/src/v4/kits/factory.tsx`)

| Component | Props | For |
|---|---|---|
| `FactoryWall` | | background, pipe and floor |
| `TitlePlate` | `at`, `text`, `color` | the line's name; swap text and colour on the brand turn |
| `Belt` | `x`, `y`, `w`, `speed`, `h`, `legs`, `offset` | a conveyor; pass `offset` (frame times speed, frozen) to stop it |
| `Envelope` | `x`, `y`, `w`, `seal`, `tint`, `rot`, `opacity` | the item; `seal` colours a lane, `tint` glows after a machine |
| `beltItems`, `spawnTimes` | spawn frames, start `x`, speed, end `x` | item positions on a belt at a frame |
| `Hopper` | `at`, `x`, `y`, `w`, `h`, `label`, `color`, `shake`, `labelSize` | a source; `shake` when overloaded |
| `Scanner` | `x`, `y` (belt top), `h`, `w`, `state` (`idle`, `red`, `green`), `label` | a check gate with a light beam |
| `Chute` | `x`, `y`, `h`, `open` | the trapdoor under a gate |
| `Bin` | `x`, `y`, `w`, `h`, `label`, `fill`, `flashAt` | where rejected items pile up |
| `Door` | `x`, `y`, `w`, `h`, `open`, `label`, `lamp`, `labelAt`, `popAt` | the destination with a rolling shutter |
| `Machine` | `at`, `x`, `y`, `w`, `h`, `label`, `color`, `kind` (`oven`, `gate`, `stamp`), `lanes` | a fix that spans lanes, with a tunnel per lane |
| `Beacon` | `x`, `y`, `on`, `color` | rotating warning light |

Draw items before machines, so they disappear into the tunnels and come out the other side.

## Scene grammar

| Scene | Job | Factory | Timing |
|---|---|---|---|
| Hook | the line | belt running, evenly spaced envelopes from one hopper into the INBOX door | items already on the belt at frame 0 (negative spawns) |
| Rush | the mistake | spawns every 9 frames instead of 24, items pile and tilt, hopper shakes, beacon on | on the mistake words |
| Filter | the failure | the gate turns red, the chute opens, items drop into the SPAM bin, the INBOX shutter rolls down | red on the failure word |
| Spam | the cost | bin label flashes, 12 px shake | on "spam" |
| Brand | the turn | belt stops, white flash, title plate turns blue (MAIL INFRA LINE) | on the brand words |
| Split | the fix | the single line slides down and out, three lanes slide in, a hopper per lane pops (separate domains) | one lane every 4 frames |
| Machines | each fix | the WARM-UP oven and the LIMITS gate drop in over the lanes; items glow after the oven | each on its word |
| Inbox | the result | the INBOX lamp turns green and its label pops, camera pushes in | on the destination word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words in factory words: line, belt, rush, jam, filter, sort, split, check, pass.
- Machine and hopper labels at most 10 characters (ONE DOMAIN, DOMAIN, WARM-UP, LIMITS, FILTER).
- Show volume with spacing and piles, never with counters, gauges or numbers.

## Variations

- A stamping line: each lane gets `Machine kind="stamp"` presses that slam SPF, DKIM and DMARC seals onto passing envelopes.
- A jam: the belt stops (`offset` frozen) with a red lamp until a fix machine drops in and restarts it.
- Quality control: a reject arm swings out at the gate and knocks bad items into the bin one at a time.
- A sorting hub top-down: belts as a grid seen from above, items routed by switches to colour-coded bins.
- Topics that fit: onboarding pipelines, warm-up schedules, sending limits, "what happens after you hit send".

## Sound

`15-whir` as a bed under the belt (-30 dB), `15-clunk` as each hopper drops an item in the hook, faster `15-tick` in the rush, `14-buzz` when the gate turns red, `11-plop` per item into the bin, `15-thunk` for each machine landing, `12-snap` for the shutter, `10-green` and `14-chime` on the INBOX lamp, `05-sting` on the end card.

## Checks

- Items never float: their bottom sits on the belt top (`y` belt minus item height) except while falling.
- No item is visible inside a machine tunnel, and none pass through a closed shutter (hide items past the door `x`).
- The bin pile grows only from items that actually fell.
- Labels at least 44 px and not covered by items or machines.
- The single-line scene is fully gone before the lanes finish sliding in.

## Pitfalls

- Changing belt speed mid-scene breaks `beltItems` positions; keep one speed per belt and change spacing instead.
- Negative spawn times fill the belt at frame 0; without them the hook starts on an empty belt.
- The bin's front panel hides anything drawn below its top third, so piles are drawn above the rim.
