---
name: motion-isometric-city
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a miniature isometric Indian city at evening, drawn in code with no footage. Streets with lane marks, auto rickshaws, colourful houses with water tanks and shop awnings, neem trees, street lamps, a big old red brick post office with a clock tower, mail vans with labels on their sides, rooftop signs, a rooftop billboard and a tilt-shift blur at the top and bottom of the frame. The problem is vans jamming the streets until the post office shutter crashes down, the fix is several small new offices each sending a few vans a day, and the call to action is pasted on the billboard. Use for traffic, queue, capacity and "spread the load" stories, in Hinglish or English.
---

# motion-isometric-city

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The city is the argument. Everyone has seen a toy-like isometric town and everyone knows a traffic jam. One post office sends everything: invoices, client mail, hiring. Cold email goes out of the same gate, the whole list in one day, the vans pour out and fill every road, everything stops, and the spam filter brings the post office shutter down with a red SPAM barrier while the invoice van waits stuck in the queue. Then three small post offices pop up elsewhere in the city, each with its own sending domain on a rooftop sign, each letting out one van at a time with a pip on its sign per van, the lamps come on, the old post office goes back to only the important mail, and a green reply van arrives at dusk. The call to action is pasted onto the city's rooftop billboard. The viewer follows it with the sound off because every van, sign and shutter says what it is.

The device is the argument `device` of this skill: any story about load, traffic, queues or spreading work across several places. What varies per story is the building names, the van labels and colours, the signs, the reply and the billboard posters. The projection, ground, roads, houses, light and camera stay.

## Start a new reel

1. Copy `studio/src/v4/reel139/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `CITY`, `SAB`, `COLD`, `FLOOD`, `JAM`, `SPAM`, `INV`, `NEW`, `SIGN`, `ROZ`, `OLD`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges short enough for one line at 60 px).
3. Edit the world in `city.tsx`: roads, blocks (`fillBlock` with floors and tree share), the post office spot, the three offices, the billboard house, and the van streams (`PO_STREAM`, `WEST_STREAM`, `NORTH_STREAM`, `OFFICE_STREAMS`, the after streams). Edit texts in `index.tsx` (the sign, the reply) and the kit faces (`PanelFace`, `OfferFace`). Then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short `bun` script.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/139-hinglish-isometric-city/` (composition `CityJam`, code in `studio/src/v4/reel139`, kit `studio/src/v4/kits/isometric-city-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Ground | `K.ground` `#D6BD97` paving, `K.asphalt` `#4C4B59` roads with cream curbs and dashed lane marks, grass parks `#8DAE52` | the city floor, edge to edge |
| Houses | a pastel palette (pink, sand, mint, sky, white, terracotta, lavender), cream trims, black water tanks, stair rooms, striped shop awnings, laundry lines | the context that fills every frame |
| Post office | `K.brick` `#B9472F` with `K.cream` cornices, arched windows, a clock tower with ticks only, copper cap, corner chhatris | the old main domain |
| Problem | red shutter `#B92E25` with a white SPAM stencil, red and white barrier with a SPAM plate, red beacon, cold email vans in off-white with a red band | jam and spam |
| Domains | `DOM_C.try` orange, `DOM_C.get` violet, `DOM_C.email` teal | the new offices, their vans and signs |
| Fix | `K.green` `#22B865` reply van, tick, green lamp over the old gate, Healthy pills | the fix and the result |
| Brand | `K.brand` `#2870BC` | only the URL pill on the billboard |
| Light | `tone(colour, face, dusk)`: lit left faces, cool dark right faces, warm tops; `dusk` 0 (golden hour) to about 0.75 (blue hour) | every surface |

- Type: Geist 700 to 840 for signs, van labels, the shutter and the billboard; Inter for the reply card and the Mailinfra panel; Instrument Serif italic only for the offer line. Two families per frame.
- Light: one key from the top left, so left faces are lit, right faces are in shade and every shadow falls down and to the right (`SUN`). `Light` adds a warm screen wash at the top left that fades with dusk and a cool multiply at the top as dusk grows. Windows light one by one as `lights` rises, lamps fade on with a small random delay each from `lampFrom`.
- Motion: vans follow paths with car following (`runStream`), stop bumper to bumper behind a wall and freeze on the jam word; the shutter falls with `EASE.in` and bounces; the barrier swings down with `snap`; offices pop up with `snap` from their centre; the camera glides 36 to 55 frames between the facade, the gate, the high view and the offices, then holds with a slow push.

## Layout

World units: `iso(gx, gy, z)` turns grid units into world pixels with `U` 100 (half a tile width) and `ZS` 108 (one unit of height). `+gx` runs down and to the right on screen, `+gy` down and to the left. The left face of a box (`LeftFace`, facing `+gy`) is lit; the right face (`RightFace`, facing `+gx`) is in shade; `Flat` draws on the ground. Inside a face, local `u` runs along the face in world pixels and `v` runs down from the top, so windows, signs and labels are drawn as ordinary rectangles and text.

The example world: the post office at grid (6, 4), seven by five, gate at `gx` 9.6, facade at `gy` 9, forecourt to `gy` 12.5 with fence, pillars, a post box and the barrier; road A along `gx` at `gy` 12.6 to 14.8, road B along `gy` at `gx` 15.4 to 17.6; a park with stalls and trees in front. The new district sits east of `gx` 25 on a 5.4 grid with roads two units wide: offices at blocks (1,1), (2,2) and (3,3) so they stack straight down the screen 540 pixels apart, low parks and a market in front of each, the billboard house at block (0,0) right above the first office.

Cameras that work: the city `(320, 760, 0.74)`; the sign `(60, 770, 1.2)`; the gate and roads `(-110, 990, 1.08)`; the flood `(230, 1060, 0.76)`; the jam `(-110, 1190, 1.18)`; the facade `(20, 860, 1.24)`; a van close up at zoom 1.85 with the van at screen `y` 820; the new offices close at zoom 1.85 to 1.9, starting on the first office `(office x, office y minus 20)` and gliding one block down the diagonal to the second once the first sign has read, so two offices and their rooftop signs fill the frame at a time; the first office close `(gate x minus 40, gate y plus 180, 1.26)` with the reply card under the van and its tail pointing up; the billboard with its face at screen `y` 300 to 900 at zoom 1. Captions sit at screen `y` 1222.

## Components (`studio/src/v4/kits/isometric-city-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `iso`, `pts`, `LeftFace`, `RightFace`, `Flat`, `Box`, `Shade`, `tone`, `mix` | grid point / box and colours / face, dusk | the projection, faces, shading and shadows |
| `EnvProvider`, `Env`, `lampOn` | `f`, `dusk`, `lights`, `lampFrom` | the time of day every component reads |
| `World`, `rig`, `shakeAt`, `toScreen`, `viewOf` | camera and keys / time / point | the camera, shakes, anchoring screen cards on world points, culling |
| `item`, `sortItems` | footprint, height, node | depth sorting by footprint (topological, not by centre), only for what is in view |
| `Roads`, `Zebra`, `Patch` | road list / crossing / ground patch | asphalt with curbs, lane marks, crossings, parks and forecourts |
| `House`, `houseH` | footprint, floors, colour, seed, tank, stair, shop, laundry | the city's houses |
| `Tree`, `Lamp`, `PostBox`, `Bench`, `Stall`, `Fence`, `Pillar` | position, size | street furniture |
| `PostOffice` | `sign`, `shutter`, `spam`, `signGlow`, `beacon`, `safe`, `dust` | the big old post office in every state |
| `Barrier` | `x0`, `x1`, `y`, `down`, `plate` | the boom barrier across the exit |
| `SmallOffice`, `Board` | `dom`, `rise`, `sign`, `pips` / flat rooftop sign | the new offices with their rooftop sign and daily pips |
| `Van`, `Auto`, `Honk` | position, `dir`, `kind`, `brake`, `hazard`, `head`, `cut` / `p` | mail vans with labels, autos, horn pops; `cut` hides the part of a van still inside a gate |
| `StreamDef`, `runStream`, `pathAt`, `pathLen` | path, spawns, speed, gap, wall, freeze | traffic with car following, a wall to start a jam and a freeze frame |
| `Billboard`, `PosterFace`, `PanelFace`, `OfferFace` | `light`, children / rows, warm, limit / free, start, url, pay | the rooftop billboard and its three posters |
| `CityCaptions`, `ReplyPop`, `TickPop`, `TiltShift`, `Light` | lines / reply texts, `up` and `tailX` / world point / blur / dusk | captions on a dark pill with a pin, the reply card, a green tick over a van, the miniature blur, the time of day wash |

## Scene grammar

| Scene | Job | City | Timing |
|---|---|---|---|
| Jammed | hook, frame 0 tension | close on the facade: shutter down with SPAM, barrier down, queue, invoice van stuck | first words, cut on the city word |
| The city | the promise | the post office large in a living city; push to its sign, which glows once | on "shehar" and "post office" |
| Sab yahin se | what it carries | invoice, client and hiring vans roll out on their words | one van per word |
| Cold email | the cause | cold email vans start rolling out of the same gate; the sign glows once more | on "cold email" |
| Poori list | the cause | high view, vans pour out and fill the roads, other traffic piles up | on "poori list" |
| Jam | decisive event, part one | hard cut, everything stops, brake glows, horn pops, a small bump | on "jam" |
| Band | decisive event | the beacon glows, the shutter crashes down, the barrier drops, dust, shake | on "band" |
| Invoice | the cost | push in to the invoice van stuck behind the barrier, soft hazards | on "invoices" |
| New offices | the turn | hard cut to empty plots at dusk; three offices pop up one by one | one per word |
| Sending domains | the fix | rooftop signs light one per name; lamps and windows come on; one van per office at a time, a pip per van | on the domain words and "roz thodi" |
| Old post office | protect the main asset | back at the old office, shutter up, green lamp, calm roads, only the invoice van rolls out | on "sirf zaroori" |
| Reply | proof | a green reply van stops at the first office; the reply card pops with a tick | on "reply" |
| Brand | the product | tilt up to the billboard, its lamps come on, the Mailinfra panel is pasted on | on the brand word |
| Offer | call to action | the offer poster is pasted over it, the largest thing on screen, vans moving below | on "free" |

## Writing a script for this style

- 70 to 95 words, short lines, a narrator showing you your own city ("Yeh hai aapka shehar").
- Name what the post office carries in one line with three nouns, so three labelled vans can roll out on the words.
- Give the jam its own one-word line with a pause, then the shutter its own line with a strong verb ("band kar diya").
- One line per fix idea: new small offices, one domain each, a few vans a day, the old office for important work only.
- Put the time of day in the reply line ("Shaam tak") so the light can deepen with it.
- No digits on screen: days are pips, the clock has ticks only, counts are vans.

## Variations

- A railway yard: one platform jams with trains, the fix is several small stations.
- A harbour: one dock overloaded with ships, the fix is three small jetties.
- A food court: one kitchen jammed with orders, the fix is three counters.
- Topics that fit: sending volume, server load, support queues, delivery capacity, any "spread the load" story.

## Sound

`r6-room-1` under the whole reel; `r6-send-*` as each van rolls out, `r6-pop-*` as its label reads; `r6-riser-1` into the flood; `r6-thud-1` on the jam with `r6-tap-*` for the horn pops; `r6-spam-2` as the beacon wakes; `r6-whoosh-3` then `r6-spam-1` with `r6-thud-2` on the shutter (the biggest accent of the reel); `r6-pop-*` for the offices popping up and `r6-check-*` for each rooftop sign; `r6-click-2` as the lamps come on; `r6-notify-1` on the reply card and `r6-check-2` on its tick; `r6-marker-*` for each poster pasted on the billboard; `r6-pop-*` for the offer lines.

## Checks

- Frame 0 shows the shutter down with SPAM, the barrier and the stuck invoice van large, never a calm city.
- Every frame is full of city to all four edges: houses, trees and parks cropped at the sides and the bottom, no bare ground.
- Hero objects are large: the post office fills the width in its shots, vans are at least 250 pixels long in close shots, the rooftop signs are at least 450 pixels wide.
- Labels and signs are at least 40 px on screen after the camera zoom; van labels only count in close shots.
- No strobe: no flash, the light changes slowly, at most two soft pulses at a time (the beacon and the invoice hazards).
- The billboard is the largest thing in the last two to three seconds and holds with vans moving slowly below it.
- No digits anywhere: clock ticks only, pips for days.

## Pitfalls

- Sorting by box centre breaks with long buildings; keep `sortItems`, which orders by footprint separation, and give every item an honest footprint and height.
- A van leaving a gate must be cut at the facade with `cut`, or its back pokes out through the wall.
- Buildings in front of a hero (larger `gy`) hide it; keep the blocks in front of the post office and the offices low (parks, stalls).
- Traffic spawned faster than its gap moves bumper to bumper and freezes at once when the wall closes; space the spawns so the jam visibly compresses, and freeze the stream on the jam word.
- `backdrop-filter` in `TiltShift` blurs whatever is under it; keep captions and the reply card out of the top and bottom 300 pixels.
- Truncate the post office stream at the stuck van once the jam freezes, or a half emerged van sits in front of the closed shutter and hides SPAM.
- In zsh, pass the stills frame list as one comma-separated argument.
