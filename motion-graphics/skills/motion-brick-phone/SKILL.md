---
name: motion-brick-phone
description: Make voiced retro brick-phone SMS reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A big original candybar phone whose green pixel LCD types each line in a 5x7 pixel font, with phone UI widgets (signal bars, battery, [OK] rows, a meter, pixel icons), while the background hard-cuts on every sentence between grungy textures (spray-painted wall, halftone city, burning paper, torn paint, pink abstract, brand navy, gold). Use for short punchy messages that read like texts, in English or Hinglish written in Latin letters.
---

# motion-brick-phone

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

One object, one screen, many worlds. The phone stays in the centre and the message types on its LCD; the energy comes from the background cutting to a new texture on every sentence. A new idea needs new LCD screens and a new order of backgrounds.

Reference build: reel 18, `reels/18-english-brick-phone`, composition `BrickPhone`, code `studio/src/v4/reel18/`. Start a new one with `python3 tools/new_reel.py --from 18 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README.

## Design system

| Token | Value | Use |
|---|---|---|
| LCD | `LCD` `#A9CF92` to `LCD_DARK` `#8DB878` | screen glow |
| Pixels | `PIX` `#1F3322` | all LCD text and icons |
| Pixel size | `PX` 8 px | 56 px tall glyphs, 10 characters per 490 px line; use 9 to 11 for one-word screens, 7 for labels; keep the phone at scale 0.86 so glyphs stay above 44 px and the phone inside the safe area |
| Phone | navy body, silver face plate, `label` text | our own design; the label is the brand or the topic, never a real handset name |

- Backgrounds (each a component): `Wall` (concrete with spray scribbles), `City` (halftone skyline, slow pan), `Burn` (animated fire paper), `Paint` (`bg`, `paint`, optional `marks` crosses: torn paint of any two colours), `Abstract` (pink collage rectangles). `Paint` with brand colours gives the fix scenes; `#FFF3C2` plus `#FFD700` gives the payoff.
- Motion: the phone floats 10 px on a slow sine, the background wobbles 0.4 degrees held 3 frames, every cut has a 2 frame light flash, the failure beat shakes the phone 10 frames.

## Components (`studio/src/v4/kits/phone.tsx`, `studio/src/v4/kits/pixel.tsx`)

| Component | Props | For |
|---|---|---|
| `Phone` | `label`, `body`, children (the LCD content, 520 x 400) | the handset |
| `Typed` | `lines` (`{text, at, size}`), `top` | LCD lines typing at 1.2 frames per character |
| `PixelText` | `text`, `px`, `on` | any pixel text (A to Z and `. , ! ? - > : [ ] / *`; no digits by design) |
| `PixelIcon` | `rows`, `px`, `on` | pixel icons; `ENVELOPE`, `FLAME`, `CHECK` included, add your own as rows of 0 and 1 |
| `StatusBar` | `bars` 0 to 4 | signal and battery at the top of the LCD |
| `Meter` | `at`, `low`, `high`, `mark`, `level` | a pixel gauge with a threshold mark; place its wrapper at `top` -40 to 40 inside the LCD |
| `Wall`, `City`, `Burn`, `Paint`, `Abstract` | | backgrounds |

The reel file holds the `Screen` switch (which LCD content shows in which sentence) and the background order; copy those from reel 18 and change them.

## Scene grammar

Each sentence is one LCD screen and one background.

| Screen type | Job | LCD content | Background idea |
|---|---|---|---|
| Notification | hook | blinking `ENVELOPE`, "NEW MESSAGE" or "1 MISSED CALL"; the phone starts on a pasted poster and pops out | `Wall` |
| Statement | the problem | `Typed`, 2 to 4 lines of 5 to 10 characters | `City` |
| Hit | the cost | `FLAME` or another icon plus one big word (`px` 11) | `Burn`, phone shake |
| Header menu | brand moment | inverted header bar with the brand, a typed list below | `Paint` green |
| Indicator | something growing | `StatusBar` or growing bars next to typed words | `Paint` orange |
| Checklist | the fixes | label column plus "[OK]" per item, each on its word | `Abstract` |
| Gauge | limits, thresholds | typed line plus `Meter` | `Paint` navy and blue |
| Delivered | payoff | envelope plus check, "MESSAGE DELIVERED." | `Paint` gold |

Cut the background on the first word of each sentence (`S_X = t(i) - 5`). End by clearing the LCD text and the face-plate label (`labelOpacity`), pushing into the screen, then a 16-frame circle reveal of the end card (`wipeFrames={16}`) from the screen centre; a cross-fade ghosts the phone under the card.

## Writing a script for this style

- 35 to 45 words, 7 to 9 short sentences. Every sentence must fit an LCD: at most 4 lines of 10 characters. Prefer plain words; avoid digits (the pixel font has none on purpose, which also keeps the reel free of numbers).
- Open with a phone event ("New message.", "Missed call.", "Battery low."), close with a matching one ("Message delivered.").

## Variations

- Phone body colour (`body`), the `label` on the face plate, a red or amber LCD instead of green (change `LCD`, `LCD_DARK`, `PIX`).
- Screens: a snake-style progress path, a contact list, an inbox list with arrows, a menu with ">" selection.
- Backgrounds: torn posters, neon signs (dark `Paint` with bright paint), photocopy noise, a map.
- Topics that fit: deliverability tips, "texts from your domain", reminders, short myth-busting lines.

## Sound

`10-chime` (notification), `14-whoosh` (pop-out), `12-snap` on every background cut (-24 dB), `10-keys` under typing (-28), `07-fire` and `14-fail` (hit), `10-tick-hi` per [OK], `10-green` (meter in the safe zone), `05-send` (delivered), `05-sting` (end card).

## Checks

- LCD lines fit: a 290 px label column plus "[OK]" inside 490 px; a meter's labels inside 400 px of height.
- Pixel text at `PX` 8 for anything spoken, 7 or more for labels, with the phone at scale 0.86.
- The phone never covers the top 250 px safe zone with the face plate label hidden; keep `top` about 200.

## Pitfalls

- A strong end zoom crops left-aligned LCD text; zoom at most about 2x with the origin near the screen centre.
- Never copy a real handset's silhouette, logo or name.
- Too many backgrounds of one family in a row lose the energy; alternate dark and light grounds.
