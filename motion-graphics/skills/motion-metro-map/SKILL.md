---
name: motion-metro-map
description: Make voiced transit map reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A cream metro map where coloured lines draw on at 45 degree angles, stations pop in as the voice names them, an envelope train rides the line, the old line jams and terminates at a closed SPAM station, then new parallel lines open through interchange stations into INBOX while a status board under the map says what is happening. Use for journeys, routes, "where your email goes", step by step processes and before and after stories, in Hinglish or English.
---

# motion-metro-map

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The map is the story: every step the voice names is a station, every path is a line, and the status board is the caption. New ideas need new station names and line shapes; the paper, lines, stations, trains and board stay.

Starter: `studio/src/v4/starter-metro-map/` (composition `MetroMap`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-metro-map/words.json`). Start a reel with `python3 tools/new_reel.py --from metro-map --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. To preview a script before voicing it, run `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/24-english-metro-map/` (code in `studio/src/v4/reel24`, final `mailinfra_reel24_metro-map_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Paper | `PAPER` `#F3EFE6` with a 60 px grid, `WATER` river, `PARK` patches | the map; it extends 600 px past every edge so the camera can roam |
| Ink | `INK` `#1B1F2A` | station rings, labels, interchange capsules, the status board |
| Lines | `RED` `#E2413B` the old way, `BLUE` `#2870BC`, `GREEN` `#2FA36B`, `ORANGE` `#E88838` the fix | one colour per line; a dead line fades to `GREY` with `dim` |
| Status | `GREEN` good, `AMBER` `#F2B230` delays (dot blinks), `RED` ended, `BLUE` new | the dot on the status board |

- Type: Poppins ExtraBold, labels 46 px (56 to 64 for terminals), upper case, with a paper halo so lines can pass behind.
- Geometry: only horizontal, vertical and 45 degree segments, corners rounded at 70 px (`roundedPath`). Lines are 30 px with a 16 px paper casing so crossings read cleanly.
- Motion: lines draw with an in-out ease (`Route` `at`, `dur`); stations pop with a back-out on their word, labels slide 14 px; trains ease along the polyline; the camera (`mapCam`) eases between framings over 20 frames.

## Layout

Title strip at `y` 250 (`MapTitle`), map between `y` 400 and 1450 at camera scale 1, status board at `y` 1500 to 1636. Stations at least 120 px apart along a line; labels go on the side away from other lines (`side`). Parallel lines sit 44 px apart (`offsetLine(pts, 44)`), and an interchange capsule (`span` 170) crosses all of them, rotated perpendicular to the segment (`rot` 0 on vertical, 90 on horizontal, -45 on a down-right diagonal).

## Components (`studio/src/v4/kits/metro.tsx`)

| Component | Props | For |
|---|---|---|
| `MapPaper` | `river` (svg path), `parks` | the map background |
| `Route` | `pts`, `color`, `at`, `dur`, `width`, `radius`, `jam`, `dim` | a line drawn on; `jam` adds crawling amber dashes, `dim` fades it to grey |
| `Station` | `at`, `x`, `y`, `label` (`\n` for two lines), `side`, `kind` (`stop`, `interchange`, `terminal`, `closed`), `color`, `span`, `rot`, `size`, `strikeAt`, `fadeAt`, `labelColor` | stops, interchanges, end stations and a closed station with a red X |
| `Train` | `pts`, `p` (0 to 1), `color`, `size`, `hide` | the envelope train at a point along a line |
| `StatusBoard` | `items` (`{at, text, color}`), `at`, `outAt`, `label` | the board that captions every beat; texts crossfade |
| `MapTitle` | `text`, `colors` | the network name with line colour bars |
| `Legend` | `items` (`{color, label}`), `at`, `outAt` | a key card, when line colours need names |
| `mapCam` | `f`, `shots` (`{at, x, y, s}`) | returns the transform for the map layer (origin `0 0`) |
| `offsetLine`, `pointAt`, `lengthOf`, `roundedPath` | | geometry helpers |

Keep every line's points in constants at the top of `index.tsx` (`OLD`, `TRUNK`), and drive the train from the line's own draw progress so it never runs ahead of the track.

## Scene grammar

| Scene | Job | Map | Timing |
|---|---|---|---|
| Hook | the metaphor | title, a terminal station for the viewer (YOU), the train appears | title at frame 2, station on the first word |
| Route | how it works today | one line draws, stops pop on each named step, train follows | stops on their words |
| Problem | it breaks | `jam` on, status to MAJOR DELAYS, train crawls, camera pushes in | on the problem word |
| Failure | the cost | the line extends to a `closed` station (SPAM), train arrives there, 12 px shake | on the failure word |
| Fix | the solution | old line `dim`s and its labels `fadeAt`, new parallel lines draw staggered by 4 frames, interchanges pop per fix item | each item on its word |
| Payoff | the result | trains ride every new line into the destination, a pulse ring on arrival | arrival on the destination word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words, built on a route metaphor: lines, stops, delays, terminates, transfer, arrives.
- Name the stops the old way passes through (send, bulk, follow-up) and give each fix item its own station.
- Status texts are at most 18 characters (GOOD SERVICE, MAJOR DELAYS, ENDS AT SPAM, NEW LINES OPEN).
- No numbers on the map: no line numbers, platform numbers or times. Lines are named by colour or by their fix.

## Variations

- One line per domain: three lines leave YOU in parallel from the start, one burns out (dims) while the rest carry on.
- A map that zooms out: start on a single station at scale 1.6 and pull back to reveal the whole network for the payoff.
- Branches: a single line that forks at an interchange into INBOX and SPAM, with a switch flipping on the fix word.
- A night map: swap `PAPER` for a navy ground and the labels to cream; keep the line colours.
- Topics that fit: onboarding journeys, the life of an email, migration paths, "how a lead becomes a reply".

## Sound

`12-click` on each station pop (-24 dB), `08-launch` softly under a line draw, `10-error` on the delays status, `08-fail` with the closed station and shake, `09-ding` on each new line, `08-land` on arrival, `05-sting` on the end card. One click per station, not per frame of drawing.

## Checks

- No label crosses a line or another label; move it with `side` or split it with `\n`.
- Labels at least 46 px on screen; when the camera is below scale 1, raise `size`.
- The paper reaches every edge in every camera shot (stay within 500 px of the map content).
- Trains never sit ahead of an undrawn line, and they vanish or arrive before the scene that replaces their line.
- The status board text matches what the voice says at that moment.

## Pitfalls

- `offsetLine` mitres corners, so very sharp turns or tight corners with large offsets kink; keep turns at 45 or 90 degrees.
- A station label set with `whiteSpace: pre` keeps line breaks; long single-line labels can run into the next line.
- `Route` with `pathLength` draws by fraction, not by pixels, so two lines with the same `dur` but different lengths draw at different speeds.
