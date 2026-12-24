---
name: motion-fight-game
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as an arcade fighting game, drawn in code with original characters. A rooftop stage at night or dawn with parallax skyline, two health bars and a day dial, round banners, move-name cards, hit sparks, hit stop, screen shake, a neon SPAM wall and a continue screen as the call to action. Use for "round one goes wrong, round two goes right" stories, rematches, and any problem and fix told as two rounds of a fight.
---

# motion-fight-game

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The fight is the argument. Round one is the problem: the hero throws one huge move, gets blocked twice, is countered into the SPAM wall and loses everything it carried. Round two is the fix: new, smaller fighters tag in, land small moves on a calm schedule, the opponent stops blocking and hands over the reward. The viewer reads it with the sound off because health bars, banners and move cards say what happened.

The cast is what varies. Hero (`Brawler` with a `LOOKS` entry), opponent (`ShieldBot`), the wall label and the reward object change per story; the stage, HUD, banners, sparks and continue screen stay.

## Start a new reel

1. Copy `studio/src/v4/reel127/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every key in `T` to word indexes with `w(i)` and `beat()`. Nothing is typed as a frame number.
3. Edit the beats in `index.tsx` (camera keys `CAMS`, hero and trio poses, banner texts), then `sound.ts` for cues and shots, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by `bun`.
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/127-english-fight-game/` (composition `RoundTwo`, code in `studio/src/v4/reel127`, kit `studio/src/v4/kits/fight-game-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Ink | `FG.ink` `#120F1C`, 7 to 11 px outlines | every character, prop and plate |
| Paper | `FG.paper`, `paperShade`, `paperFlap` | envelope fighters |
| Steel | `FG.steel`, `steelShade`, `steelLight` | the robot opponent |
| HUD | `FG.gold` frame, `FG.bar` yellow, `FG.barLow` red under a third, `FG.trail` white damage trail, `FG.hudPanel` | bars, dial, plates, captions |
| Problem | `FG.spam` and `FG.spamHot`, red visor `FG.visor` | SPAM wall, counter, K.O., FLAGGED |
| Fix | `FG.good`, `FG.calm` green visor | NO BLOCK, DAILY LIMIT, reply, Healthy |
| Team | `FG.teal`, `FG.amber`, `FG.violet`, hero `FG.red` | gloves, flaps and bars of each fighter |
| Night and dawn | `tone(night, dawn, mood)` | every stage colour; round one at `mood` 0, round two at 1 |

- Type: Geist 800 to 900, skewed `-9deg`, with an ink stroke and a solid stepped shadow (`ArcadeText`) for game graphics; Inter 700 for captions and reply text. No gradient fills on text.
- Light: moon or low sun top left, shadows down and right, neon red from the SPAM wall when it is lit. `Grain` and `Vignette` on top.
- Motion: slam banners with `snap`, camera moves 10 to 70 frames with `EASE.inOut`, hard cuts on beats, hit stop on impacts (`frozen`), shakes from `shakeAt`.

## Layout

World coordinates: the floor line is `FLOOR` 1170. Hero stands at x 290, robot at x 830 (round one) or 930 (round two), the trio at x 80, 255, 430, the SPAM wall spans x -900 to 110 with its dent at (-300, 880), the bench corner sits at x 1500. `camFloor(x, s, floorOnScreen)` places the floor where you want it on screen (1210 to 1260 for wide shots).

Screen: health bars at y 290 (x 70 to 460 and 620 to 1010), names under them at y 358, day dial at (540, 318). In round two the left side becomes three team bars at y 284, 344, 404 with the domain names inside. Move cards at y 480 left, day and limit plates centred at y 470, banners centred at y 620 to 680 (PERFECT at 880), captions at y 1228. The crowd fills y 1560 to the bottom.

## Components (`studio/src/v4/kits/fight-game-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Sky`, `Moon`, `Skyline` (`near`), `Parapet`, `Corner`, `SpamWall`, `Floor`, `FloorFade`, `Reflect` | `mood`, `f`, wall `glow`, `crack`, `dent`, `signY` | the stage; wrap each in `layer(cam, k)` for parallax |
| `Crowd` | `f`, `mood`, `cheer`, `y` | foreground fans with glow sticks |
| `Brawler` | `x`, `y`, `scale`, `pose`, `look`, `face`, `blink`, `spin`, `flapOpen`, `bandage`, `tint` | envelope fighter with gloves; `LOOKS` main, teal, amber, violet |
| `POSE`, `poseAt`, `mixPose`, `breathe` | keyframes `[frame, pose, blendFrames]` | stance, guard, charge, thrust, jab, hurt, fly, splat, ko, win, cheer, sit, thumb, bow, rest |
| `ShieldBot`, `BOT`, `botAt` | `pose`, `visor`, `narrow`, `slot`, `breath` | the opponent; idle, block, braced, windup, bash, lowered, open, kneel |
| `Swarm` | `count`, `radius`, `spin`, `heat`, `burst` | the "whole list" special move |
| `Spark`, `SpeedLines`, `Flash` | `at`, position, `size`, colours | impacts, charges, impact frames |
| `HealthBar`, `NamePlate`, `DayDial` | `value`, `trail`, `side`, `label`, `labelInside`, `flash`, `turn` | the HUD |
| `Banner`, `MoveCard`, `Plate` | `at`, `outAt`, text, colours, `band` (`"none"` for no band) | ROUND ONE, FIGHT!, BLOCKED, COUNTER, K.O., PERFECT, move names, day plates |
| `Invoice`, `ReplyCard`, `MiniLetter` | `stamp`, `open` | what the hero loses and what it wins |
| `TrainerCard` | `rows` (`name`, `color`) | the compact Mailinfra panel in the fix |
| `FightCaptions` | `words`, `voAt`, `hide` ranges | captions that step aside for big banners |
| `frozen`, `shakeAt`, `pulseAt`, `camFloor`, `layer`, `tone` | | hit stop, shake, pulses, camera and colour helpers |

## Scene grammar

| Scene | Job | Device | Timing |
|---|---|---|---|
| Face-off | hook | wide shot, ROUND ONE without a band so the robot's visor shows, both names on the HUD | frame 0 |
| Names | setup | push in on the hero, whip to the opponent who slams its shield, FIGHT! | on each name |
| Big move | the mistake | the hero charges a `Swarm`, move card names the move, a plate names the pace | on the move words |
| Blocked | first failure | ball hits the shield, sparks, letters scatter, BLOCKED, bar drops with a white trail | on "blocked" |
| Watching | rising threat | close-up on the narrowing visor, then a red reticle and FLAGGED on the hero | on "watching" |
| Counter | decisive event | COUNTER, shield bash with hit stop and a flash, hero flies into the SPAM wall, sign lights, K.O. | impact on "spam" |
| Loss | the cost | flap opens, the carried items fall onto the spam pile and get stamped | on the item word |
| Round two | the turn | hard cut to dawn, ROUND TWO, new fighters drop in, team bars light with their names | on "round two" |
| Bench | protection | pan to the corner where the old hero rests, SAFE ON THE BENCH | on "stays out" |
| Small moves | the method | one jab per day with day plates and the dial turning, then DAILY LIMIT REACHED and a bow | one jab per beat |
| No block | the change | the shield lowers, the visor turns green, a clean hit, NO BLOCK | on "doesn't block" |
| Reward | proof | the opponent's chest slot opens and a reply flies out, PERFECT | on "reply" |
| Trainer | product | `TrainerCard` with the Mailinfra logo and Healthy rows | on the brand name |
| Continue | call to action | CONTINUE? panel with ring timer, START FREE, mailinfra.co, the offer line, fighters cheering below | to the end |

## Writing a script for this style

- 85 to 100 words in announcer voice: short lines, "Round one.", "Blocked.", "Counter.", "Perfect round."
- Name the hero and the opponent in the first line. Two failures before the counter, so the third hit lands.
- One method word per beat in round two (small, daily, limit) so each gets a plate.
- The offer line is spoken exactly as it will appear on the continue screen.

## Variations

- A tournament ladder between rounds: the hero climbs a bracket instead of a bench pan.
- A training mode round: the trainer card first, then the fight.
- Different opponents: a vault door bot, a judge bot, a gatekeeper with a lantern; keep `ShieldBot`'s parts and change the emblem and visor.
- Single fighter reels: one hero, three rounds, each round adds one fix.
- Topics that fit: rematches, "what we changed", comebacks, before and after setups.

## Sound

Round six pack: `r6-thud` on banners and impacts (the wall and the bash are the loudest, about -16 dB), `r6-spam` under BLOCKED and the wall, `r6-riser` under each charge, `r6-send` on each launch, `r6-whoosh` on whips and the round two cut, `r6-tap` per small jab, `r6-toggle` per day turn, `r6-check` on names and DAILY LIMIT, `r6-notify` on the reply and PERFECT, `r6-pop` on the URL. The bed is arcade chiptune rock at 120 BPM with a drop before round two.

## Checks

- Frame 0 shows ROUND ONE, both names, both bars and the robot's visor.
- Every banner, move card and plate is inside x 70 to 1010 and y 270 to 1300, and banners never hide the fighter the line is about.
- Captions hide while a banner says the same word.
- No digits anywhere: the dial and day names replace the timer, bars replace numbers, no combo counts.
- The compact Mailinfra panel appears before the continue screen; the continue screen is the largest thing for the last seconds.
- Characters stay original: envelope fighters with gloves and coloured flaps, a funnel-shield robot. No headbands, gis, signature poses or costumes from known games.

## Pitfalls

- `frozen(f, STOPS)` holds a pose during hit stop and then jumps ahead; start fast moves after the stop ends, not during it.
- `Brawler` glove positions are relative to the body centre while feet are relative to the ground origin; mirror `fg` and `bg` with `flip` instead of negating them, or the arms cross.
- Large `Spark` sizes cover the fighter; draw wall impacts behind the hero.
- Banners with a band cover a strip about 1.3 times their size; at frame 0 use `band="none"` so the opponent's face stays visible.
- Shrinking a `ReplyCard` below about 0.7 makes its text unreadable; swap it for a `MiniLetter` instead.
- Full-frame flashes above 0.4 opacity read as a glitch at phone size.
