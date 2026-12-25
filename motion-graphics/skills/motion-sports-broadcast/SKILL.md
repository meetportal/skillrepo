---
name: motion-sports-broadcast
description: Make voiced live sports broadcast reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A football pitch seen from a tilted broadcast camera with stands and ad boards, a score bug where the score is told with ball markers instead of digits, a lower third that names each beat, a replay stinger wipe, and a yellow telestrator that draws circles, passing arrows and a shooting lane on the frozen pitch before the play runs into the goal. Use for play-by-play stories, "what went wrong and how to fix it" breakdowns and comeback arcs, in Hinglish or English.
---

# motion-sports-broadcast

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The match is the argument: the first play is the problem (the runner trips and the ball rolls into the wrong net), the replay wipe is the turn, the telestrator is the explanation, and the second play is the fix scoring. New ideas need new plays and new goal labels; the pitch, broadcast camera, score bug, lower third, replay wipe and telestrator stay.

Starter: `studio/src/v4/starter-sports-broadcast/` (composition `SportsBroadcast`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-sports-broadcast/words.json`). Start a reel with `python3 tools/new_reel.py --from sports-broadcast --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/46-english-sports-broadcast/` (code in `studio/src/v4/reel46`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Grass | `GRASS` `#2E8B3E` and `GRASS_DARK` `#267A35` mowing stripes, turf noise | the pitch, `Pitch` |
| Lines | `LINE`, 8 px white | touchlines, boxes, centre circle |
| Stands | dark navy tiers with crowd noise that shifts every 8 frames, ad boards (`MATCH DAY`, `COLD EMAIL CUP`, `LIVE`) | `Stand`, behind and around the pitch |
| Problem | `HOME` `#E0453A` runner kit, `BAD` `#F0465A` SPAM goal and banner | the failing play |
| Fix | `AWAY` (brand blue) kit, `GOOD` `#2FCB8B` INBOX goal and banner | the winning play |
| Telestrator | `TELE` `#FFE03A` with glow and a drop shadow | circles, arrows, lanes |
| Graphics | `BUG` `#0F1626` glass bug, white lower-third bar with a colour tab | broadcast chrome |

- Type: Poppins Black and ExtraBold, upper case. Lower third title 72 px, sub 52 px, score bug team names 56 px, banners 170 px, replay 170 px, goal boards 72 px.
- Motion: the lower third wipes in from the left over 12 frames (expo out) and only re-animates when its title changes; banners stretch in skewed with a shine sweep; the replay wipe is a diagonal red, white, navy, white, blue band crossing in 18 frames; telestrator strokes draw over 10 to 16 frames (in-out) and arrowheads pop at the end; camera moves 12 to 30 frames; small shakes on the trip, the spam goal and the inbox goal.

## Layout

World coordinates: the pitch runs `x` 40 to 1040, `y` 150 (INBOX goal, far end) to 2850 (SPAM goal, near end). `Broadcast` tilts the world by `TILT` 26 degrees with perspective 2400 and puts the camera point (`cam.x`, `cam.y`) at screen (540, 1000); raise `cam.y` to move the view toward the near end. Players, balls and goals are `Upright` billboards that stand on their world point (feet at the point) with a ground `Shadow`.

Screen: score bug top left at `y` 250, telestrator chip top right at `y` 270, lower third at `y` 1470, banners centred at `y` 860 (problem) or 1180 (when the goal must stay visible above it). Keep the net that scores above the lower third in the goal shots: camera `y` about 2410 for the near goal, about 500 for the far goal at scale 1.

## Components (`studio/src/v4/kits/sports-broadcast.tsx`)

| Component | Props | For |
|---|---|---|
| `Broadcast` | `cam` (`{x, y, s}`), `shake`, `f`, children | the tilted 3D world |
| `camShot` | `f`, `shots` (`{at, x, y, s, dur}`) | eased camera between keys |
| `Stand`, `Pitch` | `f`, `boards` | stadium, ad boards and the field |
| `Goal` | `x`, `y`, `label`, `color`, `f`, `rippleAt` | a goal with a label board; the net bulges and glows on `rippleAt` |
| `Player` | `x`, `y`, `kit`, `trim`, `f`, `pose` (run, stand, trip, down, jump, kick), `speed`, `fall`, `facing`, `scale`, `badge` | billboard footballer with a run cycle |
| `Ball` | `x`, `y`, `z` (height), `f`, `scale` | spinning ball with a ground shadow |
| `along` | `pts`, `u` | position along a polyline for passes |
| `TeleCircle`, `TeleArrow`, `TeleLane` | `f`, `at`, positions, `dashed`, `bend`, `fade` | telestrator drawings in world space, so they sit on the grass under perspective |
| `TeleChip` | `f`, `at`, `outAt`, `text` | the ANALYSIS pen chip |
| `ScoreBug` | `f`, `home` and `away` (`{name, color, balls: frames}`) | team rows; each frame in `balls` adds a glowing ball marker and flashes the row |
| `LowerThird` | `f`, `items` (`{at, title, sub, color, logo}`), `outAt`, `top` | the beat names; `logo` adds the Mail Infra logo |
| `Banner`, `ReplayWipe`, `SpeedLines`, `Confetti`, `BroadcastFrame` | `f`, `at` | goal banners, the stinger, the sprint, the celebration, the vignette |

## Scene grammar

| Scene | Job | Pitch | Timing |
|---|---|---|---|
| Kickoff | the setup | camera tracks the red runner up from his own goal (labelled SPAM), lower third names him | first word |
| Too fast | the cause | speed lines, faster run cycle, lower third in red | on "fast" |
| Down | the failure | trip, shake, the ball rolls back into the SPAM net, SPAM banner, the bug's SPAM row gets a marker | ball in the net on "spam" |
| Replay | the turn | `ReplayWipe` covers the cut; the second half starts under it with the blue team on the far half | on "but" |
| Telestrator | the fix, decisive event | ANALYSIS chip, a circle under each blue player (one per separate thing), dashed passing arrows (gradual steps), a lane and a shot arrow to the INBOX goal | one drawing per fix word |
| Goal | the payoff | the drawings fade, the ball follows the arrows, the net ripples, INBOX banner, confetti, the bug's INBOX row gets a marker | ball in the net on "inbox" |
| Celebration | brand | players run to the goal and jump, lower third "what a setup" with the logo | on the brand words |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words in commentary voice: "here comes", "he's down", "watch this play", "and it's in".
- One failing play, one replay line, three telestrator beats at most, one goal.
- Lower third titles at most 18 characters, subs at most 22.
- No numbers on screen: no clock, no score digits, no shirt numbers. The score is ball markers in the bug.

## Variations

- Basketball court: the same camera over a wooden floor, hoops instead of goals.
- A race: lanes and a finish line, the telestrator marks pacing.
- Penalty shootout: each fix is one penalty that lands, the bug fills with markers.
- Night match: floodlight glare in the corners, darker grass.
- Topics that fit: deliverability comebacks, "the play that saved our launch", process breakdowns, team setups.

## Sound

`10-swell` crowd at kickoff and on the goal, `12-wipe` for each lower third, `15-whoosh` on the sprint, `09-thud` on the trip, `09-buzzer` plus `12-thump` on the spam goal, `15-sweep` under the replay wipe, `13-marker-short` and `13-marker` for each telestrator stroke, `05-tick` on the passes, `08-whip` for the shot, `14-hit` on the inbox goal (the biggest accent), `05-sting` on the end card.

## Checks

- Every player's feet touch its shadow (billboards stand on their point).
- The scoring net is visible above the lower third and the banner on both goals.
- Telestrator drawings start on their words and never cover the lower third.
- Nothing important outside `x` 60 to 1020 and `y` 250 to 1650; the bug and chip never overlap.
- No digits anywhere: ad boards, bug and lower thirds use words.

## Pitfalls

- `Upright` children anchor at their bottom centre; wrapping them in another positioned box with `bottom: 0` lifts them off the grass.
- `Broadcast` uses CSS 3D (`preserve-3d`); an element with `overflow: hidden`, `filter` or `opacity` below 1 between the world and a billboard flattens it. Put shadows and glows on the inner element.
- Large camera scales below about 0.8 show the stands as a dark band at the top and make players small; frame the action, not the whole pitch.
- `LowerThird` treats consecutive items with the same title as one card; add a `sub` on a later item to extend it without re-wiping.
