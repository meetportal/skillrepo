---
name: motion-pixel-quest
description: Make voiced 8-bit side-scroller reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. An original pixel-art game where an envelope hero runs through a blocky world, a reputation heart bar in the HUD drains as red flags hit it, it falls into a SPAM pit for GAME OVER, a MAIL INFRA continue screen unlocks power-ups, and in level two the hero jumps into item boxes for each fix, refills its hearts and reaches the INBOX mailbox for LEVEL CLEAR, with an RPG dialog box typing the captions. Use for quest and journey stories, "level up" explainers, gamified checklists and failure then retry arcs, in Hinglish or English.
---

# motion-pixel-quest

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The game is the metaphor: the hero is the email, hearts are reputation, hazards are mistakes, item boxes are fixes and the goal is the inbox. The dialog box carries every caption. The look is an original game: no characters, tiles, sounds or layouts from any real game, and no "?" blocks, pipes, mushrooms or coins.

Starter: `studio/src/v4/starter-pixel-quest/` (composition `PixelQuest`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-pixel-quest/words.json`). Start a reel with `python3 tools/new_reel.py --from pixel-quest --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/27-english-pixel-quest/` (code in `studio/src/v4/reel27`, final `mailinfra_reel27_pixel-quest_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Grid | `U` = 10 px per game pixel | every position and size is a multiple of `U`; shakes snap to it |
| Sky | `SKY_TOP` `#5DB8F5` to `SKY_BOTTOM` `#B4E6FF` in six hard bands, blocky clouds and two parallax hill layers | the world |
| Ground | `GRASS` `#3FBF4A`, `DIRT` `#9A6235` with dots, top at `GROUND_Y` 1200 | floor; gaps make pits |
| Outline | `OUTLINE` `#1B1B2F` | every sprite edge, box borders |
| Accents | `GOLD` `#F6C04A` power-ups and wins, `RED` `#E8402F` damage, spam and game over, `BLUE` `#4A8EDB` Mail Infra and the mailbox | |
| Night | `NIGHT` `#0E0B1E` | game over overlay, dialog box |

- Type: the 5x7 pixel font from `kits/pixel.tsx` through `Text` (drop shadow one game pixel), at `px` 7 or more for anything that carries meaning (49 px tall). Big titles at `px` 16 to 20.
- Motion: everything moves in whole frames with no easing on sprites: the run cycle swaps legs every 4 frames with a one-pixel bob, jumps are sine arcs of 18 frames (`jumpY`), the camera scrolls at a constant 7 px per frame (`V`), boxes bump 3 pixels when hit, titles drop in over 6 frames, and the dialog types 1.2 characters a frame.
- Scanlines at 12 percent over everything except the end card.

## Layout

HUD (hearts) at `y` 250, play area from the sky down to the ground at 1200, dialog box at `y` 1390 to 1640. The hero stays at screen `x` 240 (`HERO_SX`) while the world scrolls; item boxes sit at `y` 670 so a jump peak hits their bottom; signs stand on the ground with their boards near `y` 940. Big titles centre at `x` 540 between `y` 370 and 1100.

## Components (`studio/src/v4/kits/quest.tsx`)

| Component | Props | For |
|---|---|---|
| `Sprite` | `rows` (strings of palette keys, `.` is empty), `pal`, `u`, `x`, `y`, `flip` | any pixel sprite, drawn as run-length rects |
| `Text` | `text` (`\n` for lines), `px`, `color`, `x`, `y`, `center`, `shadow` | pixel type |
| `Sky`, `Ground`, `Pit` | `camX`, `gaps`, `x0`, `x1`, `label` | world layers in world coordinates; pass the same `camX` |
| `Hero` | `x`, `y` (feet), `air`, `hurt`, `glow` | the envelope hero with run, jump, hurt flash and a power-up glow |
| `jumpY` | `f`, `peaks` (frames), `height`, `half` | the hero's lift for jumps peaking on given frames |
| `Hearts` | `total`, `steps` (`{at, n}`), `label` | the HUD meter; changed hearts blink |
| `Projectile` | `hitAt`, `x`, `y` | a red flag flying in to hit on a frame |
| `Sign` | `camX`, `x`, `text` | a wooden sign that scrolls past |
| `ItemBox`, `Pickup`, `Burst` | `hitAt`, `at`, `text`, `outAt` | a power-up box, its rising label and pixel sparks |
| `Mailbox` | `camX`, `x`, `raiseAt`, `label` | the goal; the flag rises when reached |
| `Dialog` | `steps` (`{at, text, color}`), `outAt` | the typed caption box |
| `BigText` | `at`, `text`, `px`, `color`, `y`, `outAt` | GAME OVER, MAIL INFRA, LEVEL CLEAR |
| `Scanlines` | `opacity` | CRT lines |

Place world objects by the frame the hero should reach them: an object at world `x` is under the hero at frame `T` when `x = V * (T - levelStart) + HERO_SX` (see `boxX` and `GOAL_X` in the starter).

## Scene grammar

| Scene | Job | Game | Timing |
|---|---|---|---|
| Hook | the quest | the hero runs, full hearts, dialog states the goal | dialog on the first word |
| Setup | the mistake | a sign with the mistake scrolls under the hero | sign centred on its spoken word |
| Damage | it costs | flags hit, a heart lost per hit, hero blinks | one hit per stressed word |
| Game over | the failure | the hero walks into the SPAM pit and falls, the screen darkens, GAME OVER drops in, last heart lost | fall on "game", last heart on the failure word |
| Continue | the brand | GAME OVER swaps for MAIL INFRA in blue, POWER-UPS in gold | on the brand words |
| Level two | the fix | fresh level, one item box per fix item, the hero jumps into each, its label rises, hearts refill, glow on | each jump peaks on its item word |
| Clear | the result | the hero reaches the mailbox, the flag rises, LEVEL CLEAR, a victory hop | on the result word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words in game words: quest, level, power-up, game over, continue, boss, checkpoint, level clear.
- Dialog lines at most 18 characters, two lines at most. Pickup labels at most 8 characters (DOMAINS, WARM-UP, LIMITS).
- The pixel font has capitals and `. , ! ? - > : [ ] / * +` only: no digits and no apostrophes, which also keeps numbers off screen. Write "YOURE" or reword instead.

## Variations

- A boss fight: the spam filter as a big pixel monster with a health bar; each fix item is a hit that drains it.
- A dungeon: dark tiles, torches, keys for SPF, DKIM and DMARC that open three doors.
- A runner with checkpoints: flags at each warm-up step, the hero getting faster as reputation grows.
- An overworld map: a pixel path between level nodes (domains), each turning gold when cleared.
- Topics that fit: onboarding steps, levelling up a setup, mistakes as hazards, any "try again, the right way" story.

## Sound

Build bleeps from `05-chip`, `11-click` and `09-tick` (-24 dB): a chip per dialog line, `11-pop` per jump, `05-pop` on each box hit, `09-buzzer` on each lost heart, `14-fail` for GAME OVER, `09-ding` for each pickup, `10-chime` for LEVEL CLEAR, `05-sting` on the end card. Keep them short; nothing longer than half a second under the voice.

## Checks

- All sprite positions on the 10 px grid; no smooth subpixel motion on sprites.
- Item labels do not overlap: give each `Pickup` an `outAt` at the next pickup.
- The hero never runs into a box or sign it should pass behind or under (check stills at each jump peak).
- Hearts match the story at every frame, and the last heart goes on the failure word.
- Dialog text finishes typing before the next step starts (1.2 characters a frame).

## Pitfalls

- `Text` shows unknown characters as spaces; digits and apostrophes silently vanish.
- Two jumps closer than 18 frames merge into one long hang; space item words or lower `half` in `jumpY`.
- `Ground` only draws near the camera; objects far past the right edge need the camera to reach them before they show.
