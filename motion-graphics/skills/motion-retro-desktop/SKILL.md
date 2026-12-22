---
name: motion-retro-desktop
description: Make voiced retro computer reels (1080x1920, 30 fps) in Remotion with no footage. One beige CRT computer on a wooden desk stays fully in frame for the whole reel, its screen filling the top of the frame with one 90s-style desktop (teal wallpaper, grey bevelled windows, icons, a taskbar and a cursor). The cursor opens a window, error popups pile up, the cursor drags them to the trash, an installer wizard ticks each fix and a "Setup sorted." dialog closes it with a chime. Use for "your setup is broken, here is the fix" stories, checklists and tech myths, in Hinglish or English.
---

# motion-retro-desktop

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The desktop is the story: everything the voice says happens as something a 90s computer user would see, on one screen that never cuts away. Problems are dialogs, the cleanup is a drag to the trash, the fix is a wizard. New ideas need new window text, popup messages and wizard items; the computer, desktop, chrome and cursor stay.

Starter: none. Start a reel from the example reel with `python3 tools/new_reel.py --from 65 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/65-hinglish-desktop-fix/` (code in `studio/src/v4/reel65`, composition `DesktopFix`), voiced with the voice-over of reel 19.

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `D.wall` `#3B4656`, desk `D.wood` `#8B5B3A` | behind and under the computer |
| Plastic | `D.beige` `#E6DDC6` with `D.beigeDark` and `D.beigeShadow` | monitor, keyboard, mouse |
| Desktop | `D.desk` `#0E7C7B` with a fine dot dither | the wallpaper; a soft glow when the job is done |
| Chrome | `D.grey` `#C3C3C3`, `BEVEL_OUT` and `BEVEL_IN`, title bar `D.title` navy gradient (grey when inactive) | every window, button, checkbox and the taskbar |
| Signals | `D.red` `#D62828` errors and the power LED while broken, `D.green` `#1E9E50` checks, OK and the LED when fixed, `D.yellow` the click ring | one meaning each |

- Type: Poppins 700 to 900 for all UI text (window titles 40 px, rows 52 px, values 48 px, big dialog text 70 to 82 px, small popups 40 px), Lora italic 46 to 50 px for the spoken aside (subtitle, balloon, wizard sign-off).
- Motion: windows open with a zoom from the icon or point that launched them (9 frames, expo out) and close by shrinking into a target (8 to 12 frames, in-out): the trash for errors, the taskbar for finished windows. The cursor glides between keys in 8 frames, presses shrink it and show a yellow ring. Big errors shake the monitor for 8 frames. The scanline glass, vignette and reflection sit on the screen only.
- Camera: `deskCam` pushes in to scale 1.03 while errors pile up, eases back on the fix and settles at 1.02 on the payoff. Never more, so the whole computer stays in frame.

## Layout

`Computer` draws the monitor at (30, 80) to (1050, 1340), the stand, the desk from `y` 1370, the keyboard and the mouse on a teal pad. The screen is `SCREEN` = 896 by 1060 px at (92, 150); everything inside `screen` uses screen coordinates (0 to 896, 0 to 1060). The taskbar takes the bottom 92 px of the screen. Desktop icons sit in the left column at `x` 110 (`y` 70, 270, 470) with the trash at `y` 790; windows go to the right of the icons (`x` 190 and up, 670 to 836 px wide). Keep text below screen `y` 100 so it stays inside the safe area.

## Components (`studio/src/v4/kits/crt-desktop.tsx`)

| Component | Props | For |
|---|---|---|
| `Computer` | `f`, `screen`, `led`, `shake` | the whole machine, desk and room; `screen` is the desktop content |
| `deskCam` | `f`, `keys` (`{at, s, y}`) | gentle push on the whole computer |
| `Wallpaper`, `Taskbar` | `glow`; `tasks` (`{label, active, icon}`) | desktop background, the bottom bar with Start and open windows |
| `DeskIcon`, `IconGlyph` | `x`, `y`, `kind` (`folder`, `trash`, `inbox`, `computer`, `setup`, `brand`), `label`, `selected`, `full`, `pop` | icons; the trash fills with papers as `full` grows |
| `Win` | `f`, `x`, `y`, `w`, `title`, `motion` (`{openAt, from, closeAt, to, dur}`), `active`, `icon`, children | any window with open and close motion |
| `ErrorBox` | `f`, `x`, `y`, `w`, `text`, `sub`, `size`, `motion` | error dialogs, small (40 px) or big (78 px) |
| `Wizard` | `f`, `x`, `y`, `w`, `title`, `heading`, `items` (`{label, at, parts}`), `progress`, `nextDown`, `done` | the installer that ticks the fixes; `parts` ticks words inside one row; `done` swaps to the finish page |
| `Cursor`, `cursorAt` | keys `{at, x, y, press, drag}` | the pointer; `drag` keeps it pressed while it moves |
| `Button`, `Check`, `Progress`, `TitleBar`, `ErrIcon`, `OkIcon` | | parts for custom windows |

## Scene grammar

| Beat | Job | On screen | Timing |
|---|---|---|---|
| Open | the question | cursor already on an icon, double-click, the setup window opens with a big question | open by frame 16 |
| Symptoms | name the causes | red value badges fill the window rows | each badge on its word |
| Pile-up | the pain | small error popups cascade, then one big dialog per pain word; monitor shakes, LED blinks red, camera pushes in | popups 6 to 10 frames apart, big dialogs on their words |
| Cleanup | the turn | a balloon names the brand, the cursor drags each big dialog into the trash, the small ones stream in after | first drag on the brand word |
| Wizard | the fixes | the brand wizard opens; the cursor clicks Next and each row ticks on its word, the progress bar steps | ticks on the fix words |
| Payoff | done | "Setup sorted." with a green check and a chime, Finish is clicked, the window closes to a calm glowing desktop | on the closing words |
| End card | CTA | `EndCard reveal="dissolve" top={420}` with a headline in the reel's language | `END_AT = t(<url word>) - 6` |

## Writing a script for this style

- 35 to 50 words: a question about the reader's setup, two or three symptoms, three short pain words, the brand, up to four fixes, a two-word sign-off, then `mailinfra.co`.
- Window rows at most 10 characters per label and 8 per value; big dialog words one word with a full stop; wizard rows at most 15 characters.
- Popup messages are invented UI text: no numbers, codes or real product names.

## Variations

- A virus scan: a scanner window finds each cause and quarantines it into the trash.
- A file copy: emails as files copying slowly between two folders, then fast after the fix.
- Night mode: the room lights go down and only the screen glows until the fix.
- A chat window on the desktop where a colleague asks the question.
- Topics that fit: audits, migrations, onboarding checklists, "is your setup broken" hooks.

## Sound

`12-click` for every click and drag start, `15-whir-short` when a window opens, `10-error` for badges and small popups, `14-buzz` for each big dialog, `14-whoosh` for each drag into the trash, `12-wipe` when the rest are swept, `11-pop` for the wizard, `10-tick-hi` with each tick (`10-tick` for words inside a row), `10-chime` for "Setup sorted.", `05-sting` on the end card.

## Checks

- The monitor, keyboard and mouse are fully in frame on every still, including the pushed-in shots.
- Window text at least 40 px on screen; the pain words and the payoff at least 70 px.
- Every badge, dialog and tick matches the word being spoken.
- Nothing important sits under the taskbar or behind the cursor at the moment it is named.
- The LED is red only while errors are on screen.

## Pitfalls

- `cursorAt` holds a key until the next one: a press needs its own key with `press`, and a drag needs `drag: true` on the move into the trash.
- `ErrorBox` and `Win` positions are their top left corner; the close target `to` is also a top left corner, so aim it just above the trash icon.
- Windows render in source order; give the big dialogs a `z` so they stay above the small ones.
- A push above 1.03 crops the monitor on the left or right.
