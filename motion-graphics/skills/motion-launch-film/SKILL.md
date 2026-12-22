---
name: motion-launch-film
description: Make voiced product launch film reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A calm, premium light film on a cream ground with slow drifting colour glows, headlines that rise word by word on the voice with an accent pill that wipes in under the key word, white product cards that rise and settle, a progress line that lights each step as it reaches it, status tags that wipe from SPAM to INBOX, and a word that swaps for another. Use for launches, feature reveals, "introducing" reels, how-it-works in three steps and before and after stories, in English or Hinglish.
---

# motion-launch-film

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The look of a product launch film: restrained, light and smooth. Nothing bounces or slams; everything arrives with a long soft settle, something is always moving, and one idea is on screen at a time. The cards and headlines carry the story; the camera only breathes.

Starter: `studio/src/v4/starter-launch-film/` (composition `LaunchFilm`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-launch-film/words.json`). Start a reel with `python3 tools/new_reel.py --from launch-film --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. To preview a script before voicing it, run `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/30-english-launch-film/` (code in `studio/src/v4/reel30`, final `mailinfra_reel30_launch-film_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Ground | `BG` cream `#F4F0E8`, glows `creamGlowBlue` top left and `creamGlowPeach` bottom right, drifting slowly | every scene (`Backdrop`), with a 5 % grain |
| Ink | `INK` `#141828`, `MUTED` `#6B6E7A` for eyebrows and card lines | text |
| Accent | `ACCENT` brand blue `#2870BC` | the highlight pill, lit icons, the progress line. One accent per frame |
| Problem | `BAD` `#F05468` | the mistake: the highlight on the problem word, burned tags, red envelopes |
| Fix | `GOOD` `#30C898` | healthy and INBOX tags |
| Cards | white, radius 34, a soft two-layer shadow (`SHADOW`) | product UI and steps |

- Type: Poppins ExtraBold headlines at 112 to 124 px, tracking -0.03 em, two or three short lines. Eyebrows 44 px Bold, letter-spaced 0.18 em, muted. Card titles 58 px, card lines 44 px.
- Motion: words rise 26 px with a 6 px blur clearing over 22 frames (expo out). Cards rise 70 to 90 px from 96 % scale over 26 to 28 frames. Camera pushes or pulls 3 to 8 % over each scene. Colour changes are wipes, never cross-fades. Pings ring out in 27 frames and are gone.
- Hand-offs: the outgoing scene lifts 30 px and fades over 12 frames (`Leave`) starting 8 frames before the next scene, whose first word arrives 6 frames after its start, so text never ghosts over text.

## Layout

Headlines centred at `y` 300 (or centred in the frame for the hook and payoff). Product cards from `y` 700 to about 1400, left edge 100 to 150, width 820 to 880. A vertical progress line at `x` 92 runs from the first step's icon to the last. Nothing meaningful below 1650.

## Components (`studio/src/v4/kits/launch.tsx`)

| Component | Props | For |
|---|---|---|
| `Backdrop` | `f`, `tint` | the cream ground with drifting glows |
| `Camera` | `f`, `from`, `to`, `zoom` (`[start, end]`), `drift` | a slow push or pull over a scene |
| `Leave` | `f`, `at`, `dur` | the hand-off out of a scene |
| `Rise` | `f`, `at`, `dur`, `y`, `scale` | any element arriving with a soft settle |
| `Headline` | `f`, `lines` (`[{text, at, hl}]` per line), `size`, `hlColor`, `align` | the word-by-word headline; `hl` wipes a pill in under that word with its arrival, the white text wiping with it |
| `Eyebrow` | `f`, `at`, `text` | INTRODUCING, FROM, NEW |
| `Card` | `style` | a white product card |
| `StepCard` | `f`, `at`, `litAt`, `icon`, `title`, `line`, `dimAt` | a step with an icon disc that wipes to the accent and pings when lit |
| `Progress` | `f`, `value`, `reach`, `at`, `height`, `vertical` | the line that fills (`value`) along a track that grows with the cards (`reach`) |
| `Tag` | `f`, `swapAt`, `from`, `to`, `fromColor`, `toColor` | a status pill that wipes from one state to another (SPAM to INBOX, HEALTHY to BURNED) |
| `Swap` | `f`, `at`, `from`, `to`, `strikeAt` | a big word that strikes, lifts out and is replaced by another rising in |
| `MailRow` | `f`, `at`, `title`, `tag` | an inbox row with an icon, a title and a `Tag` |
| `Ping`, `Icon`, `IconDisc` | | a ring that rings out, an icon from `lib/icons`, a lit icon disc |
| `arrive`, `whenReaches` | | the expo-out arrival curve, and the frame where an eased line passes a fraction |

Drive a progress line through its steps with `track` from `kits/replica.tsx`: points at the frames each step lights, so the line never stops between steps. Light a step when the line reaches it, never at a guessed time.

## Scene grammar

| Scene | Job | On screen | Timing |
|---|---|---|---|
| Hook | the promise | INTRODUCING, the headline word by word, the key word on the accent pill | each word on its word |
| Problem | the mistake | a red-highlighted headline and one product card showing the mistake building up: envelopes filling one domain, a reputation bar draining, the tag wiping to BURNED | the burn on the failure word |
| Fix | the solution | the brand headline (brand name on the pill), then one step card per fix item with the line lighting each | each card on its word, lit 12 frames later |
| Swap | before and after | FROM, the old word struck and replaced, an inbox card whose tags wipe from SPAM to INBOX one by one | the swap on "to", tags on the result word |
| Payoff | the line to remember | a centred headline with the last word on the pill | on its words |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | 8 frames before the URL word |

## Writing a script for this style

- 35 to 45 words, five sentences: promise, mistake, fix (naming each item), before and after, the line to remember. Then `mailinfra.co`.
- Headlines repeat the voice's words; at most six words per headline, three per line.
- The fix sentence names three items, so there are three step cards. Each card has a two to three word title and a three word line.
- No numbers anywhere: no step numbers, percentages or counts on cards. Steps are told apart by icon and title.

## Variations

- Dark launch: `BG` the navy top colour with the glows at 30 %, white cards become navy panels, ink becomes cream.
- Feature reveal: replace the problem scene with a single product card pushing in (`Camera` zoom 1 to 1.15) and a `Ping` on the detail.
- Comparison: two cards side by side for the swap scene, the left dimmed to 60 % when the right one lands.
- Checklist: the fix scene as one card whose rows tick in turn as the line passes them.
- Topics that fit: launch of a new setup, onboarding steps, "what you get", migration from a single domain.

## Sound

A soft `08-launch` whoosh under each headline, `05-tick` when each card lands (-24 dB), `09-ding` on each step lighting, `10-error` on the BURNED tag, `10-swell` into the swap, `05-sting` on the end card (all in `studio/public/sfx`). Fewer is better: the style is calm.

## Checks

- Every highlight wipes in with its word, and the text on the pill turns white only where the pill already is.
- No two headlines on screen at once at a hand-off; the overlap frames show one lifting out and the next not yet in.
- The progress line track never shows ahead of the cards, and each icon lights exactly when the line reaches it.
- Meaningful text at least 44 px; cards inside x 60 to 1020; nothing below 1650.
- The gold CTA pill only on the end card; the accent pill is blue (or red for the mistake).

## Pitfalls

- `Headline` lines use `nowrap`: a line over about 900 px at 124 px runs out of the frame. Split it, or drop to 112 px.
- `Tag` widths are fixed so the row does not reflow when the text changes; size them for the longer word.
- A `Leave` that starts after the next scene's first word ghosts two headlines; keep it at the next scene start minus 8.
- `color-mix` is used to blend envelope colours; it needs the bundled Chrome, which Remotion 4 provides.
