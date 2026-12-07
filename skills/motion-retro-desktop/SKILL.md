---
name: motion-retro-desktop
description: Make voiced retro-computer reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A beige CRT, case and keyboard built in CSS 3D in a dark brick room, a 90s-style desktop with our own windows, buttons, icons and a cursor that clicks, error popups that multiply and then flood the whole frame, RGB glitch cuts, a chrome brand emblem, a setup wizard that ticks the fixes, and a calm final desktop. Use for "your setup is broken, here is the fix" stories, tech myths and checklists, in Hinglish or English.
---

# motion-retro-desktop

Nostalgic 90s computing as a stage: the problem shows up as error dialogs, the fix as a wizard. A new idea needs new window text, new popup messages, a new wizard list and a new emblem title.

Reference build: reel 19, `reels/19-hinglish-retro-desktop`, composition `RetroDesktop`, code `studio/src/v4/reel19/`. Start a new one with `python3 tools/new_reel.py --from 19 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README.

## Design system

| Token | Value | Use |
|---|---|---|
| Desktop, problem | `PURPLE` gradient | the broken state |
| Desktop, fixed | `TEAL` gradient | the calm ending; any other gradient works for a different mood (orange, navy) |
| Window grey | `WIN` `#C6C6C6` with `BEVEL` | every window and button |
| Title bars | `TITLE` blue gradient; errors use a red gradient | normal windows, error dialogs |
| Room | `Bricks`: purple-grey bricks, dark floor, top spotlight, vignette | the scene around the CRT |
| Fix scene | near-black radial purple with `Glitch` lines | emblem and wizard |

- Type: Poppins 700 to 900 in windows. On the CRT screen size text at 60 to 66 px, because the monitor is scaled to about 0.72 and screen text must stay above 44 px. Full-frame dialogs use 120 px words.
- Motion: slow orbit of the CRT (`rotY` from -24 to -8 degrees) with a small push, a 2 frame brightness flicker, the cursor eases to its target and the button presses for 5 frames, the camera shakes while errors cascade, RGB glitch for 12 frames around the cut to the fix.

## Components (`studio/src/v4/kits/retro-os.tsx`)

| Component | Props | For |
|---|---|---|
| `CRT` | `rotY`, `rotX`, children (an 800 x 600 screen) | monitor, case and keyboard in CSS 3D; wrap it in a div with `perspective: 2200` and scale about 0.72 |
| `Bricks` | | the room |
| `Win` | `title`, `w`, `x`, `y`, `titleColor`, `scale`, children | any window or dialog |
| `Button` | `label`, `pressed`, `w` | dialog buttons |
| `Cursor` | `x`, `y`, `down` | arrow cursor |
| `Icons` | `items` (`{c, l}`) | desktop icons in a column |
| `ErrIcon` | `size` | red round error mark |
| `Popup` | `i`, `x`, `y`, `w`, `messages` | error dialog; pass your own messages list |
| `FloodWord` | `words` (`{at, w, sub}`), `top` | one huge error dialog per spoken failure word |
| `Glitch` | `amount` 0 to 1, `band` | RGB glitch lines; `band` keeps them to the top and bottom while text is on screen |
| `Chrome` | `at`, `title`, `subtitle`, `subtitleAt`, `top` | metallic emblem with the brand or topic name |
| `Wizard` | `items` (`{at, label}`), `at`, `endAt`, `title`, `x`, `y` | checklist window with ticks and a block progress bar |

## Scene grammar

| Scene | Job | Pieces | Timing |
|---|---|---|---|
| Question on screen | hook | CRT in the room, a dialog asks the question, the cursor glides and clicks | click on the question word |
| Status window | name the problems | a settings window lists problems row by row in red values | one row per spoken problem |
| Cascade | it gets worse | `Popup`s stack every 3 frames over the window, camera shakes | starts on the "errors" word |
| Flood | the cost | full-frame popups plus a `FloodWord` per failure word | each word slams on its own word |
| Glitch cut | the turn | dense `Glitch` for 12 frames | 8 frames before the brand word |
| Emblem and wizard | the fix | `Chrome` with the brand, `Wizard` ticking one item per word | tick 8 frames after each word |
| Calm desktop | payoff | CRT again on the fixed gradient, a success dialog, cursor clicks OK | OK on the last word before the URL |

## Writing a script for this style

- 35 to 45 words. Open with a question about the viewer's setup. Name two or three problems, then three short failure words for the flood ("Spam. Blocked. Bounced."), then the fix as a list of three or four, then a two-word payoff ("Setup sorted.").
- Popup messages are written per reel: short, specific, no numbers ("SPF missing", "Domain flagged").

## Variations

- Desktop gradients and room light colour per mood; a green phosphor terminal inside the CRT for a hacker feel.
- Replace the flood with a progress bar that crashes, a "blue screen" of our own design, or a virus-scan style list.
- The emblem can be any short title in chrome (the topic, a feature name).
- Topics that fit: audits and checklists, "is your setup broken", migrations, security basics, launch announcements.

## Sound

`10-swell` (open and the fix reveal), `12-click` and `11-click` (cursor and window changes, -24 dB), `10-error` per popup (-26), `14-fail` plus `10-error` per flood word, `glitch` before the cut, `15-hit` on the emblem, `10-tick-hi` per wizard tick, `10-chime` on the calm desktop, `05-sting` on the end card.

## Checks

- The CRT stays inside the frame: scale about 0.72, centred; the keyboard may run off the bottom only.
- Screen text at least 60 px before scaling; window text outside the CRT at least 44 px.
- `Glitch` with `band` while any text is visible.

## Pitfalls

- The CRT is 960 px wide before perspective; at scale 0.86 or more it crops on both sides.
- Dense glitch lines over the emblem subtitle or the wizard make them unreadable.
- Numbers in status windows break the no-numbers rule; use words ("Just one", "OFF").
