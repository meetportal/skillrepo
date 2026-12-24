---
name: motion-cricket-commentary
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a live TV cricket broadcast with excited commentary, drawn in code with no footage. Batter cam close-ups in afternoon light, a high camera over an oval ground with a pitch, boundary rope and named stands, a score strip told with ball dots instead of numbers, a replay stinger, a third umpire screen with a slow-mo replay and a bat loupe, a giant OUT, a batting order sheet, a pavilion balcony and a stadium screen as the call to action. Use for "first innings goes wrong, second innings goes right" stories in Hinglish or English, especially for Indian audiences.
---

# motion-cricket-commentary

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The match is the argument. The first innings is the problem: one batter slogs every ball at once, the same fielder catches everything, the third umpire checks the evidence and gives it OUT. The second innings is the fix: a new batting order, small safe runs every day, the old batter resting in the pavilion, and one clean shot over the rope into the stand that carries the good outcome. A viewer follows it with the sound off because the score strip, lower thirds, umpire screen and stand names say what happened.

The device is the argument `device` of this skill: any story that can be told as a cricket match. What varies per story is the cast (kits and the words on bats and shirts), the stand names (the good and bad outcome), the umpire rows (the evidence) and the batting order rows (the fix). The ground, batter cam, score strip, stinger, umpire screen and stadium screen stay.

## Start a new reel

1. Copy `studio/src/v4/reel128/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `LIST`, `CATCH`, `NAME`, `REVIEW`, `OUT`, `ORDER`, `RUNS`, `REST`, `SHOT`, `SIX`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `CAPTIONS` from word ranges.
3. Edit the scene components in `index.tsx` (texts on plates, rows and the stadium screen), then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script (bundle it with the studio's `esbuild` and run it with `node`).
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/128-hinglish-cricket-commentary/` (composition `PehliBall`, code in `studio/src/v4/reel128`, kit `studio/src/v4/kits/cricket-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Grass | `C.grass` `#3D8B38`, `C.grassDark` mowing bands that widen toward camera | outfield in `Yard` and `Field` |
| Pitch | `C.pitch`, `C.pitchDark`, `C.crease` | the strip and creases |
| Stands | `C.stand`, `C.standDark`, `Crowd` figures in mixed shirt colours | behind the rope, tinted per stand |
| Graphics | `C.panel` `#121725` panels, white lower-third card with a colour tab, `C.gold` accent | score strip, umpire screen, team sheet |
| Problem | `C.red` `#E23B3B`, the SPAM stand and `KITS.filter` (black kit, red cap) | catch, OUT, spam tags |
| Fix | `C.green` `#22A35F`, the INBOX stand, `KITS.try`, `KITS.get`, `KITS.email` (teal, blue, violet) | runs, safe tags, the six |
| Main domain | `KITS.main` navy with gold trim, bat label `willowrig.co` | the batter who gets out and then rests |
| Willow | `C.willow`, `C.willowDark` | bats and the loupe |

- Type: Geist 720 to 820 for verdicts (`OUT` at 360 px, `CATCH!` at 190 px), lower-third titles (84 px), panel titles (54 px) and the stadium screen (158 px); Inter 700 to 850 for strips, rows, tags and captions (40 px and up, captions 58 px). Two families per frame.
- Light: afternoon sun from the top left (`url(#sun)` wash), every figure casts a ground shadow down and to the right, `Grain` and `Vignette` on top.
- Motion: lower thirds wipe in from the left over 12 frames with `EASE.out`; verdicts drop from 1.8x scale with `snap`; score dots pop with `snap`; the camera eases in on each cut over the scene length and then holds; shake only on bat contact, the catch, OUT and the six.

## Layout

- Screen safe band: everything readable sits in x 60 to 1020, y 270 to 1300. The score strip is top left at y 276, extra chips under it at y 400 and 500, lower thirds at y 960, the commentary caption bar at y 1196, the umpire and team panels from y 270 to 1170.
- `Yard` (batter cam): sky to y 260, stand with crowd to y 760, ad board strip y 760 to 846 with scrolling words, grass below. A figure at `s` 1.95 with feet at y 1140 stands from about y 400 to 1140.
- `Field` (high camera): an oval ground centred at (540, 1420) with radii 1180 by 930, so the rope crosses y 490 at the top; two named stands above it, INBOX on the left and SPAM on the right, each with its own crowd and tint; the pitch runs from the near crease at y 1560 to the far crease at y 850. Use `scaleAt(y)` style perspective for figures moving along the pitch.

## Components (`studio/src/v4/kits/cricket-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `Cricketer` | `pose`, `kit`, `x`, `y` (feet), `s`, `flip`, `batLabel`, `shirtText`, `holding`, `noBat`, `shadow` | a rigged player: two-bone limbs solved to hand and foot targets, helmet or cap, pads, gloves, a bat with an engraved label |
| `POSE`, `walkPose`, `runPose`, `mixPose`, `poseKeys` | phases and frame keys | stance, backlift, impact, follow, stand, ready, catchUp, hold, sit; walking (optionally carrying something) and running |
| `KITS`, `DOMAIN` | | the main batter, the spam fielder and three sending-domain openers |
| `Yard` | `f`, `boards`, `tint`, `cheer` | batter cam backdrop with stand, scrolling ad boards and mown grass |
| `Field` | `f`, `inbox`, `spam`, `cheer` | the high camera ground with named stands that light up |
| `Crowd` | `f`, area, `rows`, `seed`, `size`, `cheer`, `tint` | living crowd that bobs and raises arms |
| `Ball`, `Tracer`, `arc`, `Stumps` | positions, `u`, `h`, `fly` | a seamed ball, a broadcast flight tracer with ground shadow, stumps (place them behind the batter in batter cam) |
| `ScoreStrip` | `f`, `at`, `label`, `color`, `dots` (`{at, kind}`), `slots`, `tag` | the over told as dots: white, hot (amber), out (red with a slash), run (green), six (gold glow); overflow wraps |
| `LowerThird` | `f`, `at`, `outAt`, `title`, `sub`, `color`, `y` | name plates |
| `ReplayStinger` | `f`, `at`, `label` | a wall of diagonal broadcast bands that fully covers the screen for five frames around `at`, with the label on an ink plate; cut scenes under it |
| `Panel` | `x`, `y`, `w`, `h`, `title`, `pill`, `pillColor` | broadcast screens: third umpire, batting order |
| `Verdict` | `f`, `at`, `text`, `color`, `size` | OUT, CATCH! slabs |
| `SheetRow` | `f`, `at`, `kit`, `name`, `tag`, `tagColor`, `strike` | batting order rows with a helmet bust |
| `InvoiceSheet`, `Tick` | `stamp`, `p` | the invoice that follows the main domain, success ticks |
| `ReplyCard` | `f`, `at`, `name`, `text` | the reply that lands after the six |
| `MailinfraPanel` | `rows`, `warm`, `limit`, `logo` | the compact product panel styled as a team sheet |
| `LedScreen` | `f`, box, children | stadium screen with LED dot mask and a slow scan band, for the call to action |
| `Commentary` | `f`, `lines` | caption bar with a mic icon and word-by-word highlight |

## Scene grammar

| Scene | Job | Picture | Timing |
|---|---|---|---|
| Hook | tension at frame 0 | batter cam, main batter already in full backlift, ball incoming, strip and name plate on screen | swing lands on the boast word |
| Whole list | the cause | high camera, the batter slogs ball after ball toward the SPAM stand, the over strip overflows amber then red | one hit every 7 frames through the line |
| Catch | the failure | close at the rope, the fielder leaps, freeze flash, `CATCH!` | the catch word |
| Name | who caught it | fielder over a heap of caught balls and the invoice, lower third names the filter | the name word |
| Third umpire | decisive event | stinger, umpire `Panel` with slow-mo, bat loupe on the domain word, evidence rows, DECISION PENDING blinking | one row per evidence word |
| Out | verdict | giant `OUT`, the panel picture grows to show the batter walking off with the invoice | the out word, hold 36 frames |
| Batting order | the fix | stinger, team sheet rows pop per opener, tags flip to the fix words, old batter tagged PAVILION | one row per word |
| Singles | slow and steady | high camera, openers run between the wickets, green run dots, day chips, safe pace tag | each run on its word |
| Pavilion | main domain safe | balcony, sign, the old batter with chai, SAFE tag | the safe word |
| Shot and six | payoff | batter cam lofted shot, cut to the high camera, the ball lands in the INBOX stand, crowd up, reply card | the stand lights on the outcome word |
| Mailinfra | product | team sheet panel with domains Healthy, warm-up toggle, daily limit tick, `Wordmark` | brand word |
| Offer | call to action | stadium `LedScreen` with the offer lines, crowd below, floodlights | each line on its word, hold to the end |

## Writing a script for this style

- 70 to 90 words of commentary voice: short shouts ("Aur yeh... catch!", "Out.", "Dekho yeh shot!"), questions answered at once ("Fielder ka naam? Spam filter.").
- One failing innings (slog, catch, review, out), one new batting order, one or two calm beats, one big shot, the brand line and the offer.
- Lower-third titles at most 14 characters, subs at most 28. Batting order rows hold one domain each.
- No digits anywhere: no score, no overs, no shirt numbers, no clock. Runs are dots, days are words.

## Variations

- Night match: floodlights, darker sky, glare in the corners.
- Run chase: the strip shows a row of empty dots to fill, each fix word fills one.
- Super over: two batters, six balls, each ball one fix step.
- Test match whites: white kits, red ball, slower beats for a calmer English voice.
- Other topics: a team change that rescued a launch, a hiring process, any "we changed the line-up" story.

## Sound

Room tone at the start, `r6-thud` on every bat contact with a short `r6-whoosh` after it, `r6-tap` per slog in the whole-list beat, `r6-thud-1` plus `r6-spam-1` on the catch and again on OUT, `r6-riser-1` under the review, `r6-key-1` ticks while DECISION PENDING blinks, `r6-pop` per batting order row and `r6-check` per fix tag and per run, `r6-notify` on the six and the reply, `r6-toggle-1` on warm-up, pops on each offer line.

## Checks

- Every figure's feet meet its shadow; the bat stays in the hands through the swing.
- No digits anywhere, including ad boards and strips; dots only.
- The bat label is readable once at large size (the loupe), not only as a tiny engraving.
- Captions hide while `CATCH!`, `OUT` and the stadium screen show the same words.
- No real team, league, broadcaster or player look-alike: invented kits, invented ad boards, no logos but Mailinfra.
- The call to action is the largest thing in the last two to three seconds and lives on the stadium screen.

## Pitfalls

- `Cricketer` solves limbs from targets; a hand or foot target further than the limb length straightens the limb. Keep `hand` within about 125 units of the shoulder and feet within 190 of the hip.
- The swing reads only if bat angles rise continuously (backlift about 196, impact about 384, follow about 566); wrapping them to 0 to 360 makes the bat spin the wrong way.
- `Crowd` draws many small shapes; keep `rows` and `size` so a stand has a few hundred figures, not thousands, or frames slow down.
- `Panel` clips its children; a scene drawn inside it at 1080 by 1920 needs its own translate and scale wrapper.
- A flipped `Cricketer` mirrors its drawing; bat labels, shirt text and anything passed as `holding` are counter-flipped inside the kit, so pass them unflipped.
- `ReplayStinger` starts 10 frames before its `at`, so render it at the top level, not inside the scene that begins at the cut.
