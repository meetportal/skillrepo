---
name: motion-pocket-pet
description: Make voiced pocket pet toy reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A glossy egg-shaped handheld pet toy (generic and unbranded) with a key ring, a pixel LCD screen with a status icon row and three candy buttons fills the frame. A pixel creature hatches, is overfed with pixel envelopes until it swells, turns sick with X eyes and a skull, the screen inverts and blinks SPAM, then a Mail Infra sticker lands on the shell and each button press is a care step: the pet splits into three small pets, gets one envelope each, warms up, a limit bar fills to its mark, and the pets jump with pixel hearts while real hearts float out of the toy. Use for "care and feeding" stories, health, habits and over-use explainers, in Hinglish or English.
---

# motion-pocket-pet

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The toy is the argument: the pet is the thing you are responsible for, food is volume, sickness is the cost of too much at once, and every button is one habit that keeps it healthy. New ideas need new LCD words and maybe a new sprite; the shell, LCD, icon row, buttons, sprites and hearts stay.

Starter: `studio/src/v4/starter-pocket-pet/` (composition `PocketPet`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-pocket-pet/words.json`). Start a reel with `python3 tools/new_reel.py --from pocket-pet --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/44-hinglish-pocket-pet/` (code in `studio/src/v4/reel44`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Shell | `SHELL` `#C9B5F0` lilac with `SHELL_LIGHT` and `SHELL_DARK`, speckle, a big top highlight, a seam line | the toy body |
| LCD | `LCD_BG` `#B9C8A2` with a faint pixel grid, `LCD_INK` `#25301F` pixels; inverted for alarms (`ink(invert)`) | the screen |
| Buttons | yellow `#FFD36B`, pink `#FF9EC0`, blue `#8EC5FF` | care actions; each press dips and rings |
| Hearts | `PINK` `#FF7FA8` | the real hearts outside the toy |
| Brand | `BRAND` `#1F57A8` | the MAIL INFRA sticker on the shell |
| Room | pastel pink to lilac to blue gradient with soft bokeh | the background |

- Type: everything on the LCD is the 5 by 7 pixel font from `kits/pixel.tsx` (`PixelText`): the text line at 8 px per pixel (56 px tall, at most 12 characters), alarm words at 18 px per pixel. Poppins Black 70 px for the brand sticker.
- Sprites (`SPRITES`): `egg`, `idle`, `eat`, `sick`, `sleep`, `happy` (16 by 14), and small icons `HEART`, `SKULL`, `CROSS`, `SUN`, `BARS`, `DROP`, `SMALL_ENV`, plus `ENVELOPE` and `FLAME` from the pixel kit. Sprites snap to the 15 px LCD grid so motion reads as a real LCD.
- Motion: everything on the LCD moves in steps (`step`, `floor(f / n)`): idle bounce every 6 frames, sick wobble every 4, happy jumps every 5, text types one character per 1.2 frames. The toy itself floats with a slow smooth sway; shakes hit on the sick and SPAM words.

## Layout

World coordinates equal screen coordinates at camera scale 1. The egg is centred at (540, 960), 900 by 1240; the key ring sits above it. The LCD is a 600 by 510 box at (240, 550) with its own coordinates: icon row at the top (`y` 16 to 98), pet ground at `y` 400, text line at `y` 424. Buttons at (360, 1240), (540, 1300), (720, 1240); the sticker at (540, 1450). Camera: hook and sick close ups at scale 1.3 to 1.35 centred near `y` 820 (the LCD fills the width), the brand moment at 1.0 (the whole toy), the care routine at 1.12 to 1.2.

## Components (`studio/src/v4/kits/pet.tsx`)

| Component | Props | For |
|---|---|---|
| `Room` | `f`, `tint` | background |
| `petCam` | `f`, `shots` (`{at, x, y, s, r}`) | transform for the world layer (origin `0 0`) |
| `Shell` | `f`, `color`, `dark`, `light` | egg body, key ring, LCD bezel |
| `LcdScreen` | `f`, `invert`, `flicker`, children | the LCD with grid, glare and children in LCD coordinates |
| `Sprite` | `art`, `x`, `y` (bottom centre), `px`, `color` | any pixel sprite, grid snapped |
| `IconRow` | `f`, `icons`, `active` (`{at, index}`), `color`, `bg` | the status icons; the active one blinks inverted |
| `LcdText` | `f`, `items` (`{at, text}`), `y`, `px`, `color`, `blink` | the typed text line |
| `Feed` | `f`, `times`, `to`, `from`, `dur` | pixel envelopes flying to a mouth, landing on each time |
| `PixelHearts` | `f`, `at`, `xs`, `y` | hearts rising on the LCD |
| `LimitBar` | `f`, `at`, `x`, `y`, `w`, `fill` | a segmented bar that stops at its limit mark |
| `Button` | `f`, `x`, `y`, `presses`, `color` | one candy button |
| `BrandSticker` | `f`, `at`, `x`, `y` | MAIL INFRA slapped on the shell |
| `RealHearts` | `f`, `at`, `count`, `x`, `y`, `spread` | hearts floating out from both sides of the toy |
| `Shake` | `f`, `hits` | hits |

## Scene grammar

| Scene | Job | Toy | Timing |
|---|---|---|---|
| Hook | the metaphor | close on the LCD, the egg wobbles and hatches into the pet with a flash | hatch on "pet" |
| Overfeed | the habit | pull back to show the buttons; envelopes fly into the pet in a fast rhythm while button A is mashed; the pet swells and sweats | food lands on the volume words |
| Sick | the decisive event | push in, X eyes, skull icon, LCD flicker, shake | on the "sick" word |
| Spam | consequence | the LCD inverts and blinks SPAM over a small sick pet | on "spam" |
| Care | the turn | wide shot, MAIL INFRA sticker slaps on, the pet sleeps, a medicine cross, then it bounces again | sticker on the brand name |
| Routine | the method | button A splits it into three pets, button B feeds one envelope each and flames warm them, button C fills the limit bar to its mark | each press on its fix word |
| Payoff | happiness | pets jump, pixel hearts rise, real hearts float out of the toy | on "happy" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 40 words. Care words carry it: pet, feed, sick, care, every day, happy.
- LCD lines at most 12 characters (two short words); one alarm word of at most 5 characters (SPAM).
- One fix per button, three at most.
- The overfeeding needs about a second and a half of voice so the pet can visibly swell before the sick word.
- No numbers: no ages, weights, hunger meters with digits or counters.

## Variations

- A garden in a pot: overwatered plant wilts, then a watering schedule.
- A pixel fish tank: too many fish, cloudy water, then separate tanks.
- Change the shell colour per topic (`color`, `dark`, `light`), keep it pastel.
- Topics that fit: sender reputation, team burnout, any "health of the system" story.

## Sound

`15-tick` for the boot, `05-pop` for the hatch, `12-click` for each feed press, `14-fail` plus `11-squish` for sick, `10-spam` plus `14-buzz` for SPAM, `13-slap` for the sticker, `10-tick-hi` for the medicine, `12-click` plus `05-pop` for each care press, `05-chip` for the small meals, `10-swell` for warm-up, `06-ruler` for the limit bar, `10-green` plus `10-chime` for happy, `05-sting` on the end card.

## Checks

- The LCD text line fits: 12 characters at 8 px per pixel is the most the 600 px LCD can hold.
- Pixel text is at least 56 px on screen (it is 56 px at scale 1.0, more in close ups).
- Real hearts stay off the LCD: they start beside the toy and float outward.
- The pet never grows into the icon row (cap the size at `px` 21).
- Each care button press lands on its fix word and the matching icon blinks at the same time.

## Pitfalls

- `Sprite` positions are bottom centre and snapped to the 15 px grid; sub-cell motion looks smooth and breaks the LCD illusion, so move sprites in whole cells.
- `LcdScreen` children use LCD coordinates, not world coordinates; anything outside the LCD (sticker, hearts) belongs outside it.
- The SPAM alarm swaps ink and background with `ink(invert)`; pass the same colour to every sprite and to `IconRow` or parts vanish while inverted.
- `PixelText` from the pixel kit has no `=` glyph and uppercases everything.
