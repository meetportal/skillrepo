---
name: motion-gps-reroute
description: Make voiced turn-by-turn navigation reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A generic night-mode navigation screen: a tilted 3D street map that turns under a blue location puck, a green maneuver banner on top, a speed chip and a trip sheet at the bottom. The car speeds down the wrong road, a red SPAM zone appears ahead and the banner turns red, then RECALCULATING spins the whole map in an overview, a new route draws around the hazard through named streets (it splits into three lanes for separate domains), the road clears and the car arrives at a standing INBOX pin. Use for "you are on the wrong path" stories, fixes told as directions, step by step setups and before and after journeys, in English or Hinglish.
---

# motion-gps-reroute

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The navigation screen turns advice into directions: the destination is the goal, the road the viewer is on is the mistake, the hazard is the consequence, RECALCULATING is the turn from problem to fix, and every street of the new route is one step the voice names. New ideas need new street names, a new hazard and new banners; the map, puck, banner, chip, sheet, overview spin and pin stay.

Starter: `studio/src/v4/starter-gps-reroute/` (composition `GpsReroute`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-gps-reroute/words.json`). Start a reel with `python3 tools/new_reel.py --from gps-reroute --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/49-english-gps-reroute/` (code in `studio/src/v4/reel49`), voiced from the starter's sample script. The decisive event: the RECALCULATING spin runs from frame 224 to 264 and the new route draws from 264 to 288; the arrival lands at 504.

## Design system

| Token | Value | Use |
|---|---|---|
| Night | `NIGHT` `#0D1323`, `BLOCK` `#141C30`, `BUILDING` `#1A2440`, `STREET` `#222B44`, `ARTERY` `#2D3854` | the city map |
| Label | `LABEL` `#8C99BC` Poppins Bold 64 px on the map | street names (decoration; the banner carries the meaning) |
| Route | `ROUTE` `#3D8BFF` with a `ROUTE_GLOW` blur and a dark casing | the active route, the puck |
| Jam | `JAM` `#F0414E` | the bad stretch of road, the hazard zone, the "Full speed" chip |
| Banner tones | `GO` `#1C7C57`, `WARN` `#C92F3D`, `CALC` `#3A4259`, brand blue | maneuver banner states, blended with `color-mix` as they change |
| Pin | red `#E9425A`, turning green `#21B07A` on arrival | the destination |

- Type: Poppins. Banner title ExtraBold 68 px, banner sub SemiBold 46 px, trip sheet title ExtraBold 64 px with a status pill 38 px and sub 44 px, speed chip ExtraBold 50 px, hazard label Black 190 px on the map, pin label ExtraBold 124 px.
- No distances, times, ETAs or speeds as numbers: the banner says "Full speed", the sheet says "Delayed", "On time", "Arrived", the speed gauge is a needle only.
- Motion: the map sits on a plane tilted 56 degrees in a 1500 px perspective and rotates so the travel direction points up (`headingAt` looks 130 px ahead and behind, so turns are smooth); the car follows `drive` keyframes (linear with an ease-out into the last key); banners blend colour and slide their text up in 12 frames; the overview eases in over 22 frames to tilt 20 and zoom 0.25 while the map spins one full turn in 40 frames; the new route draws with an in-out over about 24 frames; lanes split in 14 frames; the pin bobs and grows on arrival with expanding ground rings; the camera orbits about 28 degrees during the arrival hold.

## Layout

World coordinates for the map (`W` 5000, `H` 8200, a 500 px grid, roads on grid lines). Screen layout is fixed: the banner from `y` 230 (about 210 px tall, plus a 130 px lane strip when lanes show), the puck anchored at screen `y` 1180, the speed chip at `y` 1366 on the left, the trip sheet from `y` 1490 to the bottom. In the overview the anchor moves to `y` 990 and the centre is a world point between the hazard and the destination; keep the puck above the sheet and the destination below the banner.

## Components (`studio/src/v4/kits/gps-reroute.tsx`)

| Component | Props | For |
|---|---|---|
| `CityMap` | `w`, `h`, `roads` (`{pts, name, w}`), `grid`, `seed`, `parks`, `river` | the static night city: blocks, buildings, streets, named arteries |
| `NavCamera` | `cx`, `cy`, `heading`, `tilt`, `zoom`, `anchorY`, children | the 3D plane; children use world coordinates |
| `atDist`, `headingAt`, `drive`, `ease` | route and distance; `f` and keys | car position, heading, motion keyframes |
| `RouteLine` | `pts`, `draw`, `passed`, `from`, `to`, `color`, `glow`, `lanes`, `laneGap`, `opacity` | a route that draws, hides what is behind the car, recolours a stretch, splits into three lanes |
| `Hazard` | `f`, `at`, `x`, `y`, `rx`, `ry`, `label`, `outAt` | the striped red zone with a big label |
| `Puck` | `x`, `y`, `heading`, `f`, `size`, `pulse` | the location arrow with pulse rings |
| `Upright` | `x`, `y`, `face`, `w`, `h`, children | stands a child up off the tilted map, facing the camera |
| `DestPin`, `GroundRing` | `f`, `label`, `arrivedAt`; `f`, `x`, `y`, `at`, `color`, `r` | the destination flag and its rings |
| `ManeuverBanner` | `f`, `items` (`{at, tone, icon, title, sub}`), `lanes` (`{at, lit, total}`) | the top banner; icons `straight`, `right`, `left`, `flag`, `alert`, `spin`, `brand` |
| `TripSheet` | `f`, `items` (`{at, title, sub, status, tone, brand}`) | the bottom sheet |
| `SpeedChip` | `f`, `items` (`{at, text, tone, level}`), `y`, `hide` | gauge and speed word |
| `SpeedLines`, `Horizon` | `f`, `amount`; `amount` | speed streaks; the dark fade over the far map |

## Scene grammar

| Scene | Job | Screen | Timing |
|---|---|---|---|
| Hook | the goal and the wrong road | already driving, banner "Head to the inbox" via the bad road, sheet "Fastest" | first word, items at negative `at` so frame 0 is complete |
| Speed | the mistake | zoom out and tilt up, speed lines, chip "Full speed" in red | on "speed" or "fast" |
| Warning | the consequence | the road ahead turns red, the hazard zone grows, banner red, sheet "Delayed", car brakes to a stop short of the zone | on "warning" and the hazard word |
| Recalculating | the turn | grey banner with spinner, overview pull back, the map spins once, the old route greys out | on "recalculating" |
| New route | the fix | the blue route draws around the hazard, the camera dives back to the puck; one banner per street | each street on its word; lanes split on "separate" |
| Clear | the result | banner "The road is clear", sheet "On time", cruising | on "clear" |
| Arrival | payoff | the pin turns green and grows, rings, banner "You have arrived", slow orbit | on "arrived", hold to the end card |
| Brand | sign-off | banner and sheet turn to Mail Infra | on "Mail Infra" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` inside `<Sequence style={{ zIndex: 500 }}>`, so it covers the banner, chip and sheet (they carry their own z-index) | at the URL word |

## Writing a script for this style

- 35 to 45 words in driving words: route, ahead, recalculating, turn, road, arrived.
- One wrong road and one hazard; then at most three streets on the new route, each named for a fix ("Separate Domains", "Warm-up Way", "Safe Limits Rd").
- Banner titles at most 18 characters, subs at most 26.
- No numbers anywhere: no distances, minutes, speeds or exit numbers.

## Variations

- Day mode: swap the night tokens for a pale map and keep the same banners.
- Two destinations: the pin first reads SPAM (where the road really leads), then the reroute targets INBOX.
- A convoy: several pucks on the three lanes for separate domains, each arriving in turn.
- A toll road: a gate on the bad road that closes (blocked) instead of a hazard zone.
- Topics that fit: deliverability, onboarding paths, "you are doing it the hard way", migration guides.

## Sound

`11-click` as the screen wakes, `15-whir` and `14-whoosh` for full speed, `14-buzz` for the warning and `10-error` for the hazard, `15-whir-short` and `10-swell` for the recalculating spin, `15-sweep` as the new route draws and `10-green` when it lands, `15-click` and `15-tick` for each maneuver, `11-whoosh` for the clear road, `10-chime` and `11-bell` on arrival, `05-pop` for the brand banner, `14-whoosh` and `05-sting` on the end card.

## Checks

- The banner always names what the voice says; the map can lag a little, the banner cannot.
- Nothing important under the banner (above `y` 440) or under the sheet (below `y` 1490): check the puck and the destination in the overview.
- Frame 0 is complete: the first banner and sheet items need a negative `at`.
- No real navigation app look: no brand colours of real apps, no real map tiles, no street names from real cities.
- The car never moves backward: `drive` keys must increase in both frame and distance.

## Pitfalls

- The heading jumps if a route doubles back on itself within 130 px; keep corners at least 260 px apart or lower `look` in `headingAt`.
- `Upright` children are seen edge-on in the overview (tilt 20), so the destination also needs a flat `GroundRing` to be visible there.
- `RouteLine` uses `pathLength` equal to the real length, so `passed`, `from` and `to` are world distances, not fractions.
- The overview spin must end on a multiple of 360 (the starter takes it modulo 360) or the camera will spin back when it mixes into follow mode.
- A large plane is one big layer: keep `W` and `H` under about 8000 px or Chrome rasterises it blurry.
