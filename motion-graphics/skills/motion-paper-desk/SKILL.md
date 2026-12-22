---
name: motion-paper-desk
description: Make voiced top-down paper-craft desk reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A cut-paper laptop on a coloured desk, paper arms that type in stop motion, the script typed on the laptop screen as the caption, and desk props that react to the story (mug steam, a bin that swallows envelopes, sliding paper tags, a heart mug), ending with a zoom into the screen. Use for calm, relatable "your workday" explainers, how-tos and before and after stories, in Hinglish or English.
---

# motion-paper-desk

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

A desk seen from above, made of paper, where the laptop screen carries the words and the props carry the feeling. New ideas only need new screen content and different props.

Reference build: reel 17, `reels/17-hinglish-paper-desk`, composition `PaperDesk`, code `studio/src/v4/reel17/`. Start a new one with `python3 tools/new_reel.py --from 17 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README.

## Design system

| Token | Value | Use |
|---|---|---|
| Desk | `DESK` `#E2474D` | any saturated flat colour works (brand blue `#2F6FAE`, mustard `#E0A42E`, teal `#1F8A8A`); keep it one colour for the whole reel |
| Screen idle | `SCREEN` `#857B72` | the default laptop screen |
| Screen problem | `#B9232F` red | the failure moment |
| Screen fix | `C.navyPanel` | the brand moment |
| Screen payoff | `#F4EFE4` cream | the calm ending (email draft, success) |
| Paper | `CREAM` `#F6F1E8`, sleeves `SLEEVE` `#F289A6`, skin `SKIN` `#F0C3A0` | props and arms |

- Type on screen: Poppins 700, 52 to 68 px, `lineHeight` 1 to 1.12; one accent line in yellow `#F6C93C` or Lora italic. The screen text is the caption, so it follows the voice word by word with `typed()`.
- Material: flat paper with a hard offset shadow (`PAPER`: `drop-shadow(0 10px 0 rgba(120,20,30,0.28))`); tint the shadow toward the desk colour on other desks.
- Motion: stop motion at 15 fps feel (`step(f, 2)`), a 1.5 px camera wobble, typing hands that alternate a 14 px lift; the screen dips for 4 frames when its content changes.

## Layout

The laptop is fixed: lid `LX` 110 to 970, `LID_Y` 560 to 1060 with the screen inside (`SX`, `SY`, `SW` 772, `SH` 420); keyboard deck below to 1490. Arms come up from the bottom between x 290 and 790. Free space for props: top left (mug), top centre (tags), top right (notebook), bottom right (bin). Keep props out of the lid and the arm lanes.

## Components (`studio/src/v4/kits/desk.tsx`)

| Component | Props | For |
|---|---|---|
| `Lid` | `bg`, children | the screen; put any content inside (it is 772 x 420) |
| `Keyboard` | | key rows and trackpad |
| `Hands` | `typing`, `reach` | paper arms; set `typing` while the screen is typing |
| `Lines` | `lines` (`{text, at, color, size, font}`) | typed caption lines with a block cursor |
| `Mug` | `kind` (`plain`, `heart`), `heat` 0 to 1, `x`, `y` | mood: more steam for "warm", heart mug for the happy ending |
| `Notebook` | | sketchbook and pencils, set dressing |
| `Bin` | `inAt`, `outAt`, `label`, `x`, `y` | the place failures go (SPAM, BOUNCED, BLOCKED); label sits above it |
| `Tags` | `names`, `at`, `outAt`, `x`, `y`, `gap` | paper tags sliding onto the desk (domains, inbox names, steps) |
| `Envelope` | `w`, `color` | paper envelopes for stacks and flights |
| `Cursor` | | blinking cursor (used by `Lines`) |

The reel file adds its own screens (problem, fix checklist, email draft) and the envelope flight from the screen into the bin; copy those from reel 17 and change their text.

## Scene grammar

| Scene | Job | Screen | Desk | Timing |
|---|---|---|---|---|
| Typing intro | relatable opener | `Lines` typing the first two sentences | mug steaming, notebook | lines start at their first word |
| Problem build | show the cause | a pill or list that fills (envelopes stack on one domain) | hands keep typing | one item per spoken word |
| Failure | the cost | red screen, one huge word ("SPAM.") | desk shake 8 f, envelopes fly into the `Bin` | on the failure word |
| Fix checklist | the solution | navy screen, logo, checklist rows ticking | `Tags` slide in, mug heats up | row on its word, tick 10 f later |
| Payoff | the calm after | cream screen, an email typing, Send turns to "Sent" | heart mug | button on the last verb |
| Zoom to end card | CTA | | camera zooms into the screen 2.2x over 22 f | end card fades up at the URL word |

## Writing a script for this style

- 30 to 45 words. Open with a time or a mood ("Monday hai", "New quarter, new list"). Keep sentences short enough to type on the screen: at most about 16 characters per screen line, three lines per screen.
- One failure word and one list of three to four fixes. End on something the viewer does ("Phir aap bas likhiye", "You just write").

## Variations

- Desk colour per brand or mood; arms in a different sleeve colour; a second pair of hands for a team story.
- Props: a phone that buzzes, sticky notes, a calendar page that flips, a plant that grows across the reel, a coffee that empties.
- Screen styles: chat app, inbox list with rows going green, a dashboard with paper bars, a calendar.
- Topics that fit: daily routines, onboarding steps, before and after a setup, "what happens when you hit send".

## Sound

`10-keys` every 36 frames while typing (-27 dB), `11-click` on screen changes, `pop` on items, `10-error` on the failure, `14-whoosh` and `11-plop` for the envelope flight, `10-chime` on the logo, `07-rustle` for tags, `05-send` on Send, `05-sting` on the end card.

## Checks

- Screen text at least 50 px; checklist rows `lineHeight: 1` so four rows fit in 420 px.
- No prop under the lid or in the arm lanes; bin labels above the bin.
- The screen never sits blank for more than 4 frames.

## Pitfalls

- Props drawn before the laptop disappear under it; place them in the free corners listed under Layout.
- Long bin labels below the bin get hidden by the right arm; the kit puts the label above.
- A dip of the screen at each change is enough; a full white flash reads as a glitch.
