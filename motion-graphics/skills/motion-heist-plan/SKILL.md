---
name: motion-heist-plan
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a heist being planned on a table under one hanging lamp, drawn in code with no footage. A blueprint of the target building on a dark wood table, index cards for Plan A and Plan B written in marker, crew polaroids, game chips that move across the plan, marker arrows and dashed routes, a red laser grid for the guard, alarm lamps that all turn red, a getaway car, a vault door that swings open on the result and a final plan card as the call to action. Use for "the obvious plan fails, the careful plan works" stories in English or Hinglish.
---

# motion-heist-plan

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The plan is the argument. Plan A is the problem: everyone goes through the front door at once, the lasers flare and every alarm lamp on the blueprint turns red, the guard learns the crew's face and even the harmless item (the invoice) is turned away. Plan B is the fix: a few new crew members, one at a time, a little each day, the guard gets used to them, the one who must not be seen waits in the car, and the vault door opens on the prize. A viewer follows it with the sound off because the cards, labels, lamps and lasers say what is happening.

The device is the argument `device` of this skill: any story that can be told as planning a job against a guard. What varies per story is the target (the vault label and the prize card), the guard (his polaroid and caption), the crew (chips, polaroids and their names), the plan cards' lines and the final card. The table, lamp, blueprint, lasers, alarm lamps, chips, polaroids and cards stay.

## Start a new reel

1. Copy `studio/src/v4/reel132/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `PLAN_A`, `ALARM`, `KNOWN`, `INVOICE`, `PLAN_B`, `ROUTE`, `USED`, `CAR`, `IN`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges) and leave out the words a plan card shows large ("Plan A", "Plan B").
3. Edit the texts in `index.tsx` (card lines, polaroid captions, tape labels, sticky note, reply, final card), then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/132-english-heist-plan/` (composition `HeistPlan`, code in `studio/src/v4/reel132`, kit `studio/src/v4/kits/heist-plan-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `H.room` `#0B0705`, `Table` walnut planks painted once on a canvas | everything outside the lamp's pool |
| Light | `LightPool` warm centre falling to near black, `Lamp` green enamel shade top left, swaying | the one key light; shadows fall down and right |
| Blueprint | `H.print` `#1C4F8E`, grid every 40 and 200 units, fold creases, tape at the corners, white double walls `H.line` | the plan of the target |
| Problem | `H.red` `#FF3B30` marker, lasers `#FF2A22`, alarm lamps | Plan A, arrows, stamps |
| Fix | `H.green` `#2EE07A` on the blueprint, `H.greenInk` `#13A458` on paper | Plan B, the route, ticks, the reply |
| Paper | `H.card` `#F6F0E2` index cards with a red header line, `H.tape`, `H.note` sticky yellow, polaroid white | anything written by hand |
| Crew | `CREW` gold (main domain), teal, saffron, plum chips with a notched rim | the movers |

- Type: Kalam 700 for everything handwritten (card titles 140 to 150 units, lines 70, labels 62 to 66), Inter 700 caps with wide tracking for the printed blueprint labels, Inter for captions, Geist 720 only on the final card ("Start free", the URL). Two families per frame.
- Motion: cards and polaroids land with `snap` or `settle` from a little above and rotated; handwriting reveals left to right over 12 to 16 frames; marker strokes draw over 12 to 30 frames; chips travel along polylines with `EASE.inOut` and stagger; shakes on the alarm, the zap and the final card.

## Layout

World units: the blueprint is `SHEET` 1600 by 2500 at the origin; the table extends far around it. `PLAN` holds the rooms: vault `x` 440 to 1160, `y` 140 to 720 with the round door at (800, 720); corridor `x` 600 to 1000 down to the lobby at `y` 1440; the guard room right of the corridor; the front door at `x` 700 to 900 on `y` 1800; the street `y` 1900 to 2380. The lasers cross the corridor at `PLAN.lasers`; `PLAN.alarms` lists the lamps.

`World` tilts the plane by `tilt` (12 degrees) with perspective 2200 and puts the camera point (`cam.x`, `cam.y`) at screen (540, `cam.sy`) with `sy` 800, so the focus sits in the middle of the safe band. Zoom 1.4 to 1.6 for a card close-up, about 1.0 to 1.2 for one polaroid pair or the car, 0.72 to 0.8 for the whole route, 0.6 for the alarm wide. Things that are not part of the plan (cards, polaroids, the reply) lie on the table in world space too, so they move with the camera.

## Components (`studio/src/v4/kits/heist-plan-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World` | `cam`, `shake`, children | the tilted table plane |
| `rig` | `f`, start `Cam`, keys (`at`, `dur`, `ease`, `cam`) | eased camera moves; one `rig` per hard cut |
| `Table`, `LightPool`, `Lamp` | `x`, `y`, `r` / `f`, `dx` | wood, light falloff, the hanging lamp |
| `Blueprint`, `FloorPlan` | children | the sheet, grid, tape and the building plan with labels |
| `Lasers` | `f`, `flare`, `calm` | the guard's grid; `flare` 0 to 1 for the alarm, `calm` turns it green |
| `AlarmLamp` | `x`, `y`, `on`, `f`, `phase` | a dome lamp that blinks red when on |
| `VaultDoor` | `open`, `glow` | the steel door that swings open on its hinge with gold light behind |
| `Chip` | `kind`, `d`, `glow`, `glowColor`, `text` | a crew token seen from above |
| `Polaroid` | `who` (a kind or `guard`), `caption`, `write`, `visor`, `circle`, `stamp`, `tick` | mugshots of the crew (masked envelopes) and the guard (a robot with a visor) |
| `IndexCard` | `w`, `h`, `title`, `titleColor`, `titleP`, `lines`, `size` | Plan A and Plan B cards written as the voice speaks |
| `Ink` | `d`, `p`, `color`, `width`, `dash`, `arrow`, `id` | marker strokes and dashed routes with an arrowhead |
| `Written`, `Stamp`, `Sticky`, `Tally` | text and progress | handwriting, rubber stamps, the sticky note, a day tally with pips |
| `CoffeeMug`, `Walkie`, `PickRoll` | `d` or `w`, `f` | table props, large and cropped at the bottom edge so a scene's lower third is never bare wood |
| `InvoiceSlip`, `GetawayCar` | `stamp`, `cross` / `passenger`, `tick` | the item turned away, the car the main domain waits in |
| `ReplyCard`, `Dossier`, `PlanCard` | progress values | the prize, the Mailinfra job sheet, the final call to action card |
| `HeistCaptions` | `f`, `lines` | captions on a dark pill with a red recording dot |
| `Place` | `x`, `y`, `rot`, `s` | centre any child on a world point |

## Scene grammar

| Scene | Job | Table | Timing |
|---|---|---|---|
| The job | hook, frame 0 tension | close on the vault label circled in red, lasers live below, "the job" written; widen, the guard polaroid slaps down | first words |
| Plan A card | the bad idea | hard cut close on the card, title in red | on "Plan A" |
| The rush | the cause | wide: chips on the street, red arrows, all chips rush through one door at once, a tag names the main domain | on "at once" |
| Alarms | the failure, decisive event | lasers flare, every alarm lamp red, red flash, shake, chips knocked back | on "alarms" |
| Known face | the lasting damage | the main polaroid circled and stamped beside the guard | on "face" |
| The invoice | collateral | the harmless slip is zapped back, stamped SPAM, crossed out | on "invoices" |
| Plan B card | the turn | hard cut, everything reset, green title | on "Plan B" |
| New faces | the fix, part one | crew polaroids dealt, names on tape, chips land | one per name |
| One at a time | the fix, part two | dashed green route, chips go in one by one, a tally fills a few pips a day | on "one at a time" and the days |
| Guard used | the result of patience | lasers and visor turn green, tick | on "used to them" |
| Car | protect the main asset | gold chip in the getaway car, sticky note | on "car" |
| In | the payoff | the vault door opens, the chips slip in, the reply slides out stamped SECURED | on "in" and "reply" |
| Brand | the product | the Mailinfra job sheet slides onto the table | on the brand words |
| Offer | call to action | the final plan card slaps down: Start free, the URL underlined, the offer line written | on "start" |

## Writing a script for this style

- 40 to 60 words, a calm crew leader explaining the plan: "Okay. Here's the job.", "Plan A:", "Alarms.", "Plan B.", "And we're in."
- Name the vault and the guard in the first two lines so the metaphor lands at once.
- One-word beats ("Alarms.") are the best hits; leave a pause after them.
- Plan card lines are at most two or three words and say what the voice says in fewer words.
- No digits on screen: days are names, counts are pips and chips.

## Variations

- A casino job: green felt instead of the blueprint, chips are poker chips, the guard is the pit boss camera.
- A museum job: the vault becomes a glass case, the lasers stay.
- A train job: the plan is a route map with stations; the car becomes the next train.
- Topics that fit: launches that go in all at once versus in waves, hiring rounds, migrations, any "slow and quiet wins" story.

## Sound

`r6-marker-*` for every stroke and handwriting line, `r6-thud-1` for each card or stamp landing, `r6-whoosh-*` before each card or polaroid, `r6-tap-*` for chips, `r6-spam-1` plus `r6-thud-2` on the alarm (the biggest accent), `r6-spam-2` on the zap, `r6-check-*` and `r6-toggle-1` for the green turns, `r6-riser-1` into the vault, a low `r6-thud-2` on the door and `r6-notify-1` on the reply.

## Checks

- Frame 0 shows the vault label circled with the lasers live, not an empty plan.
- Every alarm lamp is in view and red in the alarm wide.
- Polaroid captions and tape labels are at least 40 px on screen after the camera zoom.
- The main domain chip never moves in Plan B; it sits in the car.
- Captions hide while a plan card shows the same words large and during the final card.
- No digits anywhere: blueprint labels, tally and cards use words.

## Pitfalls

- `World` is one CSS 3D plane; do not put `filter` or `opacity` on a wrapper around the whole plane, put them on the item.
- The canvas textures are painted once per tab and cached; keep them at 768 px or less or the first frame of each tab is slow.
- Chips crossing the blueprint walls look careless; route them through the door with a polyline (`PATH`, `alongPath`).
- Red marker on the blue print vibrates at small sizes; put long red text on a paper tag instead.
