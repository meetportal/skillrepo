---
name: motion-railway-platform
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as an Indian railway platform at dusk, drawn in code with no footage. A yellow LED departure board hanging from the platform canopy, long trains seen side on with labelled coaches, a loudspeaker, signals, mail trolleys on the platform, a top-down junction where the points throw and a train is shunted into a siding, a yellow station name board and a printed time table. The problem is one overloaded train sent down the wrong line, the fix is several short trains leaving on time, and the call to action is written on the LED board. Use for routing, scheduling, capacity and "split the load" stories, in Hinglish or English.
---

# motion-railway-platform

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The platform is the argument. Everyone has stood under a departure board and heard "yatri kripya dhyan dein". One long train, the Cold Email Express, leaves from one domain with the whole list on board and the invoice coaches coupled to its tail. It is so heavy the coaches sag onto their bogies. At the junction the points throw and the whole train is shunted into a siding under a red SPAM YARD gantry, invoice coaches included. Then the board writes a new timetable: three short trains, each with its own sending domain on the engine plate, a few coaches each, leaving exactly when the platform clock says. The main domain train waits safe on its own platform with the invoices. A short train arrives at INBOX JUNCTION with a reply, the time table on the pillar is by Mailinfra, and the call to action lights up on the LED board. The viewer follows it with the sound off because every board, plate and coach says what it is.

The device is the argument `device` of this skill: any story about routing, schedules, load or sending things down separate lines. What varies per story is the train names, the coach labels, the board rows, the siding sign, the station name and the reply. The platform, canopy, LED board, side-on trains, top-down junction and dusk light stay.

## Start a new reel

1. Copy `studio/src/v4/reel143/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `EXP`, `INV`, `HEAVY`, `POINTS`, `YARD`, `NEW`, `TRACKS`, `MAIN`, `JN`, `TT`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges short enough for one line at 60 px); leave out the words the LED board shows large.
3. Edit the trains (`COLD_CARS`, `TOP_CARS`, `DOMS`, `TRY_CARS`, `MAIN_CARS`), the board rows (`HOOK_RUNS`, `NEW_RUNS`, `MAIN_RUNS`, `CTA_RUNS`), the siding sign, the station name and the reply card in `index.tsx`. Then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short `bun` script.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/143-hinglish-railway-platform/` (composition `ColdExpress`, code in `studio/src/v4/reel143`, kit `studio/src/v4/kits/railway-platform-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Sky | `R.skyTop` `#221C46` to `R.skyMid` `#6B3A6B` to `R.skyLow` `#E9844C`, a low sun glow at the left, a far skyline with a few lit windows | dusk behind the trains, parallax at 0.12 |
| Canopy | `R.canopy` `#2E2A36` corrugated underside, black trusses, sodium lamps with warm pools on the floor | the top of every side frame |
| LED board | `R.board` `#0D0C10` with an unlit dot grid, `R.led` `#FFB21E` yellow, `R.ledRed` for warnings, `R.ledGreen` for ON TIME and SAFE, `#FFF1CF` for the URL | the hero device, first and last frame |
| Platform | `R.concrete` `#B9AC9A`, `R.edge` `#F2C230` yellow safety strip, tactile dots, slab joints | the floor that fills the bottom |
| Problem | maroon engine `R.maroon`, off-white coaches `R.cold` with a red band `R.coldBand`, roofs heaped with envelopes and sacks; invoice coaches `R.invoice` `#F0B52B`; the yard in rust browns with a red `SPAM YARD` gantry | overload and spam |
| Domains | `R.try` orange, `R.get` violet, `R.email` teal, each with a light coach colour | the short trains and the time table rows |
| Main domain | `R.navy` `#1F3157` engine with a cream band | the safe train |
| Fix | `R.green` `#22B865` stamps, signals and Healthy pills | the fix and the result |
| Brand | `R.brand` `#2870BC` | only the time table rule line and the logo |

- Type: Geist 760 to 860 for LED text, coach labels, plates, the station board and the yard sign; Inter for the time table and the reply card. Two families per frame. LED text is real text masked by a dot pattern, so any word renders as LEDs.
- Light: one key from the top left. Coaches carry a light gradient from the top left and a shaded right end, shadows fall down and to the right, the far wall behind the track hides the sky under the coaches, and a warm screen wash sits in the top left corner. `Vignette` and `Grain` on every frame.
- Motion: trains accelerate and brake with eased distance, wheels turn with distance travelled, the camera glides 40 to 60 frames between the board, the engine, the coaches and the posters and then holds with a slow push. The points throw with `snap` and a small shake; the coupler latch drops with `snap`.

## Layout

Side world units: rail top at world `y` 1300, coach bodies from about 780 to 1222, the far platform wall at 1110, the near platform edge at 1440 with trolleys and benches around 1700, the canopy edge at 230, and the LED board hanging from about 260 to 900. At camera `(x, 960, 1)` the board fills the top, the train the middle and the platform the bottom; captions sit at screen `y` 1236 over the bogies. Cars are laid out left to right from a train `x` with `carX`; trains leave to the left.

Cameras that work: the board with a coach under it `(560, 960, 1)`; the engine and its plate `(engine centre, 1010, 1.1)` with the board out of frame; the pulled back pan along the coaches at zoom 0.8 with the board fully out of view; the coupler tracking the moving train at zoom 1.05 to 1.12 with the next coach label fully inside the frame; one coach whole at zoom 1.25 with `y` 1150 so the bogies sit above the caption; the station board, the time table and the CTA board each at zoom 1 with the train under them.

Top-down junction: the main line runs straight up at `x` 700, the toe at `(700, 1000)`, the siding curves left with `arcPts` (34 degrees, radius 1500) then runs straight up and left into the yard. Top-down cars are 0.62 of their side length and 230 wide, placed along the path by their bogie points. Start at zoom 0.95 with the engine in the bottom third and the sign out of frame, pull back to zoom 0.8 on the swing so the gantry sits at screen `y` about 450 and the toe at about 1260.

Three track view: three side tracks at scale 0.56 with rails at screen `y` 700, 1000 and 1300, so each short train fits the width and every label is inside the safe band, the clock above, the platform with a bench and a trolley of three coloured parcels below.

## Components (`studio/src/v4/kits/railway-platform-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `rig`, `World`, `toScreen`, `shakeAt` | camera keys / camera, shake / point | the camera and anchoring HTML cards on world points |
| `textW`, `fitSize`, `FitText` | text, size, max width | measured text that always fits its plate or board |
| `SkyBand`, `Catenary`, `Canopy`, `LampGlow`, `SideTrack`, `PlatformFloor`, `Pillar` | camera x / span / lamps | the side world, all patterns anchored to world grid so nothing shimmers while panning |
| `LedBoard`, `LedRun` | id, box, header, runs (text, position, size, colour, anchor, max, reveal, opacity), row lines, rods | the hanging departure board with dot LEDs, glow and a left to right reveal per row |
| `Speaker`, `Clock`, `Signal`, `StationBoard` | talk / minute / aspect / lines | the announcement horn, the ticks-only platform clock, colour light signals, the yellow station name board |
| `Car`, `CarSide`, `TrainSide`, `Coupler`, `carLen`, `carX`, `trainLen` | kind (engine, coach, shunter), body, band, label, sub, plate, plateGlow, load, sag / cars, x, dist, spark, latches, couplerGlow | side-on trains with bogies, sprung wheels, barred windows stuffed with envelopes, roof heaps, vestibules and couplers |
| `makePath`, `arcPts`, `linePts`, `pathAt`, `TopBallast`, `TopRails`, `SwitchBlades`, `PointMachine`, `TopCar`, `TopTrain` | points / path, from, to / toe, throw / car | the top-down junction: track beds, sleepers, rails, moving switch blades, the point lever and lamp, cars following a path |
| `Gravel`, `Weeds`, `EnvelopeHeap`, `YardSign` | box / position / text, lamp | the spam yard ground, heaps of dead envelopes, the gantry sign |
| `MailTrolley`, `Bench` | load (heap, neat, few), colours | platform props that fill the bottom third and carry the state: heaped sacks in the problem, neat coloured parcels in the fix |
| `Timetable` | rows (domain, colour, p), warm, safe, brand | the printed Mailinfra time table with Healthy pills, warm-up dots and the safe main domain row |
| `RailCaptions`, `ReplyCard`, `Stamp` | lines / reply texts, tick / text, p | announcement captions with a speaker icon, the reply card, the SAFE stamp |

## Scene grammar

| Scene | Job | Platform | Timing |
|---|---|---|---|
| Board | hook, frame 0 tension | the LED board says the train is OVERLOADED, a coach stuffed with envelopes under it, the speaker talks, heaped trolleys | the announcement line |
| Express | the cause | glide to the engine, its domain plate glows, pull back along the endless coaches, the train starts to move | on the train name, the domain, "poori list" |
| Invoice | the cost is attached | track along the moving train to the yellow invoice coaches, the coupler snaps shut | on "jode" |
| Heavy | the cause | one coach sags on its bogies, sparks, envelopes fall | on "bhaari" |
| Points | decisive event | top-down: the blades throw, the lamp turns red, the train swings into the siding under SPAM YARD | on the pause, then the verb |
| Invoice bhi | the cost | the yellow coaches follow into the yard | on "invoice" |
| New timetable | the turn | the board writes the new arrangement and three rows ON TIME | one row per word |
| Three trains | the fix | three short trains, plates glow, a few coaches each, the clock hits the top, signals green, they leave | on the domains, "roz thode", "time pe" |
| Main domain | protect the main asset | the navy train waits on its own platform with the invoices, SAFE on the board and a stamp | on "safe" |
| Arrival | proof | INBOX JUNCTION board, a short train rolls in, the reply card pops with a tick | on "reply" |
| Time table | the product | glide to the Mailinfra time table on the pillar | on the brand word |
| Offer | call to action | glide to the big LED board, three rows written on their words, the REPLY coach under it | on "free" |

## Writing a script for this style

- 80 to 100 words, short lines, the voice is the station announcer ("Yatri kripya dhyan dein").
- Name the train and its domain in one line, and attach the invoices in their own line, so the camera can find the coupling.
- Give the diversion a pause before the place ("Aur yeh... spam yard ki taraf"), so the points can throw in the silence.
- One line per fix idea: new arrangement, short trains with their own domains, a few coaches a day on time, the main train safe.
- End with the arrival and a reply, then the brand as the maker of the time table.
- No digits on screen: platforms are names, the clock has ticks only, ON TIME is a word.

## Variations

- A metro map: one line overloaded at rush hour, the fix is three lines with their own colours.
- A goods yard at night: one freight train with every container, the fix is short rakes.
- An airport departures board: one overbooked flight diverted, the fix is three small planes on time.
- Topics that fit: sending volume, routing, queues and delivery schedules.

## Sound

`r6-room-1` under the whole reel; `r6-notify-2` low as the announcement chime; `r6-whoosh-*` on every cut and glide; `r6-pop-*` when a plate glows; `r6-thud-1` with `r6-tap-*` as the train starts; `r6-click-1` with `r6-thud-2` on the coupler; `r6-thud-1` low on "bhaari"; `r6-toggle-1` with `r6-click-2` on the points; `r6-riser-1` into the swing and `r6-spam-1` with `r6-thud-2` as it turns into the yard (the biggest accent); `r6-key-*` for LED rows and `r6-check-*` as each row turns ON TIME; `r6-check-*` on each green signal; `r6-notify-1` on the reply card and `r6-check-2` on its tick; `r6-key-*` and `r6-pop-1` for the offer rows.

## Checks

- Frame 0 shows the LED board with OVERLOADED in red and a coach stuffed with envelopes, never a calm empty platform.
- Every side frame is full to all four edges: canopy at the top, board or sky, the train, the platform with trolleys and benches at the bottom. The top-down frames are tracks, yard heaps and wagons to every edge.
- Hero objects are large: the board 1000 px wide, a coach the full frame width, top-down cars at least 360 px long on screen.
- LED text is words and train or domain names; no digits. Blinking is at most two soft pulses on one word.
- No strobe: no whole frame jump from dark to bright; glows fade in over at least 10 frames.
- No word sits cropped at the frame edge on a held frame: board and coach labels are fully inside or fully out when the camera stops.
- The LED board with the call to action is the largest thing in the last two to three seconds and holds with a slow push.

## Pitfalls

- Repeating patterns (ballast, sleepers, tiles, canopy ribs) must be seeded by absolute world index, not by the visible range, or they shimmer while the camera pans.
- The board sits directly above the train in the world, so a zoom on the engine crops the board; glide sideways to an engine that is not under the board instead of zooming in.
- Pillars in front of the train cover coach labels as the train moves; keep them out of shots where labels must read.
- The sky shows through the gaps between coaches and under the train unless the vestibules and the far platform wall are drawn.
- Top-down trains need a long path behind the toe; place the head with a smooth curve through key positions so each coach crosses the points on the beat of its word.
- Measured text uses a canvas, so it needs the fonts loaded first; keep the `fontsReady` gate in the composition.
- In zsh, pass the stills frame list as one comma-separated argument.
