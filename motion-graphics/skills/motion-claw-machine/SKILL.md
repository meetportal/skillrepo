---
name: motion-claw-machine
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as an arcade claw machine at night, drawn in code with no footage. A purple cabinet with a neon marquee, an LED word strip, a glass box full of plush prizes that are emails, a heavy chrome claw on a rail, a red SPAM chute and a green INBOX chute, a joystick, a PAKDO button and a prize door fills the frame; the camera stays close inside the glass. The problem is one greedy grab that drops everything into SPAM, the fix is three small claws named after the sending domains that each lift one prize at a time, and the payoff is a reply plush out of the prize door. Use for "you grabbed too much at once" stories, slow and steady fixes and any try-your-luck metaphor, in Hinglish or English.
---

# motion-claw-machine

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

Everyone has watched a claw grab a prize and drop it. The machine is the argument. The plush prizes are emails, every one stitched with the same domain patch. One heavy claw grabs the whole heap at once, strains, swings toward the chutes and lets go over the red SPAM chute; the yellow invoice plush hangs from a prong for a beat and tumbles in last. A rule card on the glass says why: hasty goes to SPAM, slow goes to INBOX. Then the machine changes: three small claws, each carrying a lit plate with a sending domain, dip one at a time, lift one plush each and carry it over the SPAM chute into INBOX, one a day, while the main domain plush sits safe in a locked display case beside the machine. The last grab is the green Reply plush, which pops out of the prize door with the reply card. The call to action lights up on the marquee. The viewer follows it with the sound off because every plush, plate, chute and strip says what it is.

The device is the argument `device` of this skill: any story where trying to take too much at once fails and patient, separate turns win. What varies per story is the plush kinds and patches, the claw plates, the strip words, the rule card rows, the display case plaque and the reply. The cabinet, glass, chutes, rail, room and light stay.

## Start a new reel

1. Copy `studio/src/v4/reel148/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`HOOK`, `INTRO`, `GRAB`, `LIFT`, `DROP`, `INVOICE`, `RULE`, `SPLIT`, `DAYS`, `MAIN`, `WIN`, `REPLY`, `BRAND`, `OFFER`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges short enough for one line at 60 px) and leave out lines the device shows large.
3. Edit the piles (`OLD_PILE`, `NEW_PILE`, `BUNDLE`, `TARGET`), the strip words in `stripState`, the reply card and the kit defaults (`MarqueeBrand`, `MarqueeOffer`, `RuleCard`, `DisplayCase` plaque), then `sound.ts`, and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by `bun`.
4. Styleframes, stills and typecheck as `motion-build` says, through the machine lock.

Example reel: `reels/148-hinglish-claw-machine/` (composition `ClawGrab`, code in `studio/src/v4/reel148`, kit `studio/src/v4/kits/claw-machine-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Room | `C.room` `#07040F`, purple wall, dark arcade carpet with neon confetti shapes, cropped cabinets either side | the arcade at night |
| Cabinet | `C.body` `#3A1D78` with light and dark tones, chrome glass frame, neon tubes on both glass edges | the machine |
| Neon | `C.pink` `#FF4FB4` (problem act), `C.cyan` `#45E3FF` (fix act), marquee bulbs | trim, only soft breathing and one or two travelling glows |
| Glass | deep indigo back wall with printed stars, a top light, two skewed reflections | the prize box |
| Problem | `C.red` `#FF3B30` SPAM chute, strip, red wash on the back wall | the drop |
| Plush | `PLUSH.main` white with a red patch, `invoice` yellow, `try` orange, `get` violet, `email` teal, `reply` green, `crown` cream with gold | prizes |
| Lanes | `LANE_COLOR` orange, violet, teal | claw bands and plates in the fix |
| Fix | `C.green` `#25C46E` INBOX chute, strip, ticks, Healthy pills | the result |
| Brand | `C.cyan` for the URL on the marquee | only the offer |

- Type: Geist 780 to 880 for the marquee, strip, chutes, plates, plush patches, rule card and captions; Instrument Serif italic for the marquee tagline, the offer line and the case plaque; Inter for the reply card and the Mailinfra tag. Two families per frame.
- Light: one key from the top left (a screen-space wash), the machine's neon on wall and floor. Never strobe: neon breathes slowly (`breathe`) and the marquee bulbs carry at most two soft travelling glows (`glide`). Accents are one soft pulse that decays (the SPAM chute on the drop, the INBOX chute on each landing).
- Motion: the claw moves on the rail with `EASE.inOut`, descends wide open, closes with `EASE.in`, swings with damped `ring()` kicks at every start and stop, and trembles (`jitter`) while overloaded. Released plushes fall with gravity toward the chute centre and disappear behind the chute face.

## Layout

World units: the cabinet `M` is 1240 by 2560 with its top left at (0, 0). Marquee y 0 to 600; LED strip y 612 to 724; glass `M.glass` x 60 to 1180, y 770 to 1670; control panel from y 1708 with joystick and PAKDO button; lower body with speaker panel and the prize door `M.door` (x 830, y 2200). The display case stands at x 1340 to 2100; side cabinets start at x minus 1000 and x 2160.

Glass coordinates (`G`, origin at the glass top left): rail at y 30, floor at y 900; SPAM chute x 584 to 856, INBOX chute x 884 to 1112, both with their rim at y 540 and a lit face from y 600. The heap sits at x 0 to 580. Big claw grab point `(280, 130)`, home `(860, 50)`. Small claws at scale 0.8 park at x 187, 560 and 933 with housing at y 190; held plush centre 265 below the housing; plates ride on the cable, the middle one higher so they never overlap.

Cameras that work (world x, y, zoom): hook over the SPAM chute `(800, 1300, 1.42)`; heap and grab `(440, 1300, 1.38)`; drop `(790, 1300, 1.4)`; hanging invoice `(920, 1280, 1.62)`; rule card `(620, 1200, 1.04)`; three claws `(560, 1305, 1.3)` panning to `(700, 1305, 1.3)` for deliveries; display case `(1700, 1200, 1.42)`; reply grab `(400, 1280, 1.34)`; prize door `(760, 2010, 1.05)`; wide establishing `(620, 930, 0.9)`; marquee offer `(620, 660, 1.0)`. These keep the chute labels above the caption line (screen y 1222) and the claw below the top 14 percent.

## Components (`studio/src/v4/kits/claw-machine-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `World`, `rig`, `shakeAt`, `ring`, `breathe`, `glide` | `cam`, `shake` / start and keys / time, amplitude / period | camera, impacts, damped swings, soft neon |
| `ArcadeRoom`, `FloorGlow`, `SideCabinet` | `glow` / `color` / `title` | wall, carpet, light spill, cropped neighbours |
| `Cabinet` | `marquee`, `strip`, `glass`, `tilt`, `press`, `buttonGlow`, `door`, `doorGlow`, `neon` | the whole machine |
| `Marquee`, `MarqueeBrand`, `MarqueeOffer`, `Bulbs` | children, `light` / `title`, `tag` / `free`, `url`, `under`, `pay` | the sign in its two states |
| `LedStrip` | `text`, `color`, `pips` | word strip; pips count days without digits |
| `BackWall`, `GlassFront`, `Rail` | `tint`, `tintO` / `f` / `y`, `color` | inside of the glass and its reflections |
| `ClawRig`, `Claw`, `Cable`, `Carriage`, `ClawPlate` | `x`, `drop`, `open`, `swing`, `jitter`, `s`, `band`, `held`, `plate`, `plateUp` | a claw on its rail; `held` renders between the back prong and the front prongs |
| `Plush` | `kind`, `mood` (`happy`, `dizzy`, `calm`), `label` | an envelope plush with a stitched flap, face and patch |
| `Pile` | `items`, `hide` | the heap, drawn back to front by y |
| `ChuteBack`, `ChuteFront` | `tone` (`spam`, `inbox`), `glow`, `text` | the two raised chutes; falling plushes go between them |
| `Joystick`, `GrabButton`, `PrizeDoor` | `tilt` / `press`, `glow` / `open`, `glow`, children | controls and the prize door |
| `RuleCard` | `rows`, `marks` | the hasty versus slow rule sticker |
| `DisplayCase`, `Padlock`, `HandsOff` | `lock`, `sign`, `glow`, `plate` | the main domain kept out of reach |
| `SettingsTag`, `ReplyCard` | `rows`, `warm`, `limit` / name, subject, text | the Mailinfra settings tag and the reply |
| `ClawCaptions`, `Place` | `lines` / `x`, `y`, `rot`, `s` | captions on a dark pill with a pink rim; centring a child on a point |

## Scene grammar

| Scene | Job | Machine | Timing |
|---|---|---|---|
| Overloaded | hook, frame 0 tension | close on the stuffed claw over the SPAM chute, dizzy plushes slipping in | first line |
| The machine | the promise | wide, marquee lit, strip lights PAKDO, button pressed | on the device name |
| Whole list | the cause | every patch reads the main domain; the claw drops wide and clamps the whole tower | on "poori list, ek saath" |
| Pakda | the struggle | the claw strains up, trembles and swings toward the chutes | on each "pakda" |
| Spam | decisive event | the prongs give, everything tumbles into SPAM, one red pulse | on "gir gaya, spam" |
| Invoice | the cost | push in on the invoice plush hanging from a prong; it drops last | on "invoice" |
| Rule | the reason | the rule card slaps on the glass, rows and marks on the words | on the rule line |
| Three claws | the fix | hard cut to three small claws, each plate lights its domain, each dips in turn | one per name, one per turn |
| A little a day | warm-up and limit | one claw a day carries one plush over SPAM into INBOX, strip steps day words with pips | on "roz thoda" |
| Main domain | protect the main asset | pan to the display case, sign lands, padlock shuts | on "haath mat lagao" |
| Pakda | the result | the first claw lowers onto the Reply plush and grips it firmly | on "pakda!" |
| Reply | proof | follow it to the prize door, the flap opens, the reply card rises | on "reply" |
| Brand | the product | the Mailinfra claw settings tag swings onto the glass | on the brand words |
| Offer | call to action | tilt up to the marquee: start free, the URL, the offer line | on "free" |

## Writing a script for this style

- 70 to 90 words, short lines, the voice of a friend at the arcade daring you to try.
- Give the strain its own repeated word with pauses ("Pakda... pakda...") and the drop its own short line ("Gir gaya. Spam mein.").
- Repeat the strain word at the payoff with a different ending ("Ab dekho... pakda!") so the second grab answers the first.
- One line per fix idea: separate claws, one turn each, a little every day, the main domain kept out of reach.
- No digits on screen: days are words, counts are pips, no credits or prices.

## Variations

- A crane game with a single big prize: the fix is nudging it a little each day.
- A coin pusher: shoving all coins at once drops them in the side gutters; one coin at a time tips the ledge.
- A gumball machine: turning the handle hard jams it; one turn per gumball.
- Topics that fit: sending volume, onboarding pace, outreach cadence, anything grabbed in one go.

## Sound

`r6-room-1` under the whole reel; `r6-toggle-1` for rail moves; `r6-riser-1` under the descent and the strain; `r6-click-*` when prongs close or open; `r6-thud-*` as plushes land in a chute; `r6-spam-1` plus `r6-thud-2` on the SPAM pulse (the biggest accent); `r6-tap-*` for the strain trembles; `r6-pop-*` and `r6-check-*` for rule rows, plates and INBOX landings; `r6-click-1` for the padlock; `r6-notify-1` as the reply card rises; `r6-pop-*` and `r6-marker-*` for the marquee offer.

## Checks

- Frame 0 shows the stuffed claw over the SPAM chute large, never a calm machine.
- Every glass shot is close: claw, heap and chutes fill the frame and are cropped at the sides; the wide shot is only the short establishing beat.
- The chute labels sit above the caption line and the claw stays below the top 14 percent in every camera.
- Plates and patches are at least 40 px on screen after the camera zoom.
- Neon breathes, bulbs glide; nothing blinks on and off.
- The marquee is the largest thing in the last two to three seconds and holds with only the neon breathing and a slow push.
- No digits anywhere.

## Pitfalls

- Held plushes must keep the same position at the instant of the grab: compute their position relative to the claw from the heap position, then compact them, or they jump.
- A falling plush starts where the claw held it, including swing and jitter; use `rotatePoint` from the carriage.
- Draw the active small claw last so it passes in front of the parked ones, and keep the plates on different heights.
- The glass is shallow on purpose: a taller glass pushes the chute labels under the captions.
- In zsh, pass the stills frame list as one comma-separated argument; an unquoted variable is not split.
