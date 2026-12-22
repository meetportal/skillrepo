---
name: motion-time-freeze
description: Make voiced time-freeze reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A stylised 3D scene mid-action: an email flies from a sender station toward a SPAM folder with a swarm behind it, then freezes with a white flash; the scene turns ice blue, viewfinder brackets appear, the camera orbits the frozen moment while labels point at each cause, a transport bar reads FROZEN, then REWIND scrubs the action back, the scene is rebuilt with the fix, and PLAY sends the email along a new route into the INBOX. Use for "what went wrong in that split second" diagnoses, replays, before/after fixes and incident breakdowns, in Hinglish or English.
---

# motion-time-freeze

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The frozen moment is the argument: the viewer sees the failure one frame before it happens, the camera walks around it like a sports replay, and every label is a cause hanging in the air. Rewinding the same scene and playing it again with the fix shows the difference in one continuous take. There are no cuts: the camera, the time scrubber and the scene state all move continuously.

Starter: `studio/src/v4/starter-time-freeze/` (composition `TimeFreeze`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-time-freeze/words.json`). Start a reel with `python3 tools/new_reel.py --from time-freeze --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/55-english-time-freeze/` (code in `studio/src/v4/reel55`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Night | `NIGHT` `#0F2236` to `DEEP` `#173A52` to teal | the studio backdrop; it warms toward green after the fix |
| Ice | `ICE` `#BFE3FF`, the `Tint` overlay (blue `color` blend at 55 percent) | the frozen state, viewfinder brackets, trails |
| Paper | `PAPER` `#FFFFFF` | envelopes, label cards |
| Red | `RED` `#F05468` | SPAM folder, cause icons, the hero's red glow on "why" |
| Green | `GREEN` `#30C898` | INBOX folder, the new route, PLAY, safe limit chips |
| Blue | `BLUE` `#2870BC` | Mail Infra sender stations; the old station is slate `#55607A` |
| Amber | `AMBER` `#F4C424` | REWIND |

- Type: Poppins Black 96 px white headlines with a soft shadow, one accent word coloured by meaning; label cards Poppins ExtraBold 56 px with a coloured icon disc; transport label 46 px tracked.
- 3D: `World` is a CSS 3D stage (perspective 1700) moved by `camAt` keys (`x`, `y`, `zoom`, `ry`, `rx`) over 34 frames each. Objects are flat cards at depths (`Layer` with `z`), turned toward the camera with `face`, so the orbit gives real parallax: folders at `z` -160, swarm between -200 and 60, the hero at 120, debris spread over 600.
- Time: one scene clock `s` drives the action. It runs before the freeze, stops at the freeze, runs backward over 26 frames on the rewind, and a second clock runs the replay. Trails show while the clock moves and stay as frozen streaks while it is stopped. Debris hangs in the air during the freeze.
- Flash: the freeze is a 12-frame white flash, a 6 percent camera punch, the ice tint and the brackets, all on the same frame.

## Layout

World coordinates equal screen coordinates at camera zoom 1. INBOX folder at (240, 700) and SPAM folder at (840, 700), both 360 wide; the old sender station at (300, 1330) 400 wide; the three new stations at `x` 210, 540, 870 at 290 wide. The first route arcs from the station top (300, 1170) to the SPAM folder; the hero freezes at 72 percent of it, overlapping the folder edge. The replay route arcs from (540, 1150) to the INBOX. The headline sits at `y` 290, the transport bar at `y` 1560, label cards stack on the right at `x` 800, `y` 900, 1030, 1160, where the swarm and stations never are.

## Components (`studio/src/v4/kits/time-freeze.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `Layer` | `cam`; `x`, `y`, `z`, `w`, `h`, `face`, `rot`, `scale`, `opacity` | the 3D stage and a card placed in it |
| `camAt` | `f`, keys (`{at, x, y, zoom, ry, rx}`) | continuous orbit camera |
| `proj` | `cam`, `x`, `y`, `z` | screen position of a world point, for label leader lines |
| `bez`, `bezAngle` | three points, `u` | a route and its heading |
| `Envelope`, `Trail` | `w`, `stamp`, `tag`, `glow`; `len` | the flying emails and their speed streaks |
| `Bin` | `w`, `kind` (`spam`, `inbox`), `lit`, `dim` | the destination folders |
| `Launcher` | `w`, `label`, `color`, `warm`, `safe` | a sender station with a warm-up bar and a Safe limit chip |
| `Callout` | `f`, `at`, `text`, `icon`, `to`, `from`, `outAt` | a label card with a dotted leader to its target |
| `Transport` | `f`, `mode` (`play`, `freeze`, `rewind`, `pause`), `progress` | the playback bar: icon, word, scrubber; no digits |
| `Tint`, `Flash`, `Viewfinder`, `RewindLines` | | the frozen look, the freeze hit, the brackets, rewind scan lines |
| `Backdrop`, `Floor`, `Debris`, `Route` | | studio, grid floor, frozen particles, the dotted new route |
| `Headline` | `f`, `items` (`{at, text, color}`); an empty `text` hides it | the narration line |

## Scene grammar

| Beat | Job | Scene | Timing |
|---|---|---|---|
| Action, freeze (decisive) | the hook | 10 frames of motion, then flash, punch, tint, brackets, FROZEN | flash 4 frames after the first word "Freeze" |
| Split second | the stakes | the hero hangs at the SPAM folder edge | on the sentence |
| Look closer | the orbit | camera swings toward the sender; the headline clears for the labels | on "look" |
| Causes | the diagnosis | one label per cause: the station sign, its empty warm-up bar, the swarm; the camera moves to each | each on its word |
| Why | the verdict | wide, SPAM glows, the hero glows red | on "why" |
| Rewind | the turn | REWIND, scan lines, the whole action scrubs back to the station | on "rewind" |
| Fix | the setup | the station turns blue, slides to centre, splits into three, warm-up bars fill, Safe limit chips pop, a dotted green route draws to INBOX; PAUSED | each on its word |
| Play | payoff | PLAY, the hero launches along the green route and lands in INBOX with a green flash | lands on "inbox", hold 30 frames |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words. Open with the command word ("Freeze.") so the flash lands on the first frame of voice.
- One sentence that says how close the failure is ("a split second from the spam folder").
- Up to three causes, each two words or less (label cards hold about 12 characters).
- Name the transport words in the voice: "Rewind", "Play"; the screen shows them on the bar.
- No numbers: no timecode digits, no counts on stations or the swarm.

## Variations

- Sports replay: a ball frozen in front of the goal, the telestrator labels instead of cards.
- Two freezes: freeze once on the problem and once on the win, with the same orbit.
- Split replay: rewind into a scene that plays the bad and the good routes side by side.
- Warm freeze: amber tint instead of ice for a nostalgic "moment before" story.
- Topics that fit: incident reviews, "why it failed", onboarding mistakes, any near miss.

## Sound

`11-whoosh` under the opening motion, `14-hit` plus `15-clunk` on the freeze (the biggest accent), `10-spam` on "spam", `15-sweep` for the orbit, `05-pop` for each label, `10-error` on "why", `15-whir` for the rewind, `05-chip` and `06-ruler` on Mail Infra and the route, `06-slide` for the split, `10-swell` under warm-up, `15-click` for safe limits, `08-launch` on play, `08-land` plus `10-green` on the landing, `05-sting` on the end card.

## Checks

- Label cards never overlap the station, the swarm or the hero in any camera key; move `from` points, not the camera.
- The headline is hidden while labels are up, and never covers a folder in a zoomed shot.
- No still between rewind and play shows the hero floating where nothing holds it (it is hidden until the centre station arrives).
- The last shot keeps all three stations inside `x` 60 to 1020 and above the transport bar.

## Pitfalls

- CSS filters flatten 3D: never put a `filter` on `World`; tint with overlay blends (`Tint`) instead.
- `proj` must use the same perspective (1700) and camera as `World`, or leader lines drift off their targets during the orbit.
- The scene clock is shared: change `FROZEN_S` and the swarm, debris and trails all move together; the hero's frozen position is `FROZEN_S / 60` along the route.
