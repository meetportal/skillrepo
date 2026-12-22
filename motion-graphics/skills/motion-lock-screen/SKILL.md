---
name: motion-lock-screen
description: Make voiced phone lock screen reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. The whole frame is a generic phone lock screen: a big clock written in words, a soft gradient wallpaper that moves from morning to evening, and glassy notification cards that stack up as the day runs. The bad day piles up bounces and spam until a red "Domain blocked" banner slams on a red stack, a swipe rewinds the same day, and the replay fills the screen with replies. Use for "a day in the life" stories, before and after timelines, alert fatigue, and any message where the system talks instead of a person, in English or Hinglish.
---

# motion-lock-screen

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The lock screen is the viewer's own phone, so the story is told by what the phone says to them. The clock is the timeline, each notification is one event the voice names, the colour of the stack is the mood, and the rewind is the turn from problem to fix. New ideas need new notifications and a new banner; the wallpaper, clock, cards, banner and swipe stay.

Starter: `studio/src/v4/starter-lock-screen/` (composition `LockScreen`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-lock-screen/words.json`). Start a reel with `python3 tools/new_reel.py --from lock-screen --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/36-english-lock-screen/` (code in `studio/src/v4/reel36`), voiced from the starter's sample script. The decisive event, the "Domain blocked" slam, lands at frame 323.

## Design system

| Token | Value | Use |
|---|---|---|
| Wallpaper | `SKIES`, four gradient stops from morning peach to noon blue to afternoon amber to evening violet, blurred blobs, a sun glow, grain | the whole background; `day` from 0 to 1 picks the sky |
| Alarm | `RED` `#E8384A` to `RED_DEEP` `#9E1426` radial wash | `alarm` 0 to 1 on the wallpaper when things go wrong |
| Glass | `GLASS` `rgba(24,22,44,0.42)` with a 34 px backdrop blur and a 2 px light edge | every notification card |
| Tones | `send` blue, `reply` green, `bounce` amber, `spam` red, `good` green check, `brand` Mail Infra icon on blue | the app icon square and the card tint |
| Text | `WHITE` | clock, cards, banner |

- Type: Poppins throughout. Clock Bold at up to 230 px, fitted to the word length (`Clock` sizes it), date SemiBold 50 px, card title Bold 58 px, card body Medium 40 px, app name and "now" SemiBold 32 px (decoration only), banner title ExtraBold 76 px and body 46 px.
- The clock is written in words ("Nine a.m.", "Noon", "Evening"): no digits on screen. Weekday only, never a date with numbers.
- Motion: a new card drops in from 70 px above with a back-out over 14 frames and pushes the others down with expo-out over 12 frames; cards past the fourth compress into a pile behind it; the clock rolls the new word up from below in 10 frames (down when `back` is set); the banner slams from 155 percent in 7 frames with a 16 px shake and a red edge flash; a swipe clears the stack downward in 13 frames; the camera (`screenCam`) eases between framings over 26 frames, at most 1.06 with a degree of tilt.

## Layout

Screen coordinates, no world: status bar and punch hole on top (decoration), padlock at `y` 232, date and clock from `y` 292 to about 620, the stack from `y` 680 with four open slots of 200 px plus 20 px gaps, ending near 1560, with the pile peeking to about 1610. Cards run `x` 80 to 1000 so a 1.06 camera never crops them. The banner sits at `y` 660, `x` 80 to 1000, on top of the first card. Flashlight and camera buttons and the home bar sit below 1700 and carry no meaning.

## Components (`studio/src/v4/kits/lock-screen.tsx`)

| Component | Props | For |
|---|---|---|
| `Wallpaper` | `f`, `day` (0 to 1), `alarm` (0 to 1) | the sky, sun, blobs, red alarm wash, grain; it bleeds 120 px past every edge |
| `track` | `f`, `keys` (`[frame, value][]`) | eased keyframes for `day`, `alarm` or anything else |
| `StatusBar` | `battery` | signal and a battery that drains through the day |
| `Padlock` | `y` | the lock glyph |
| `Clock` | `f`, `times` (`{at, text, back}`), `date`, `y`, `max` | the rolling clock in words |
| `NotificationStack` | `f`, `notes` (`{at, tone, title, body, app, time}`), `top`, `x`, `w`, `open`, `clearAt` (frames), `redAt`, `redUntil` | the stack: pushes, piles, clears, turns red |
| `NoteCard` | `note`, `red`, `w`, `h` | a single card, for a still or a custom layout |
| `AlertBanner` | `f`, `at`, `title`, `body`, `y`, `color`, `icon`, `outAt` | the big slam on top of the stack |
| `Flash` | `f`, `at`, `color`, `dur`, `max` | edge flash with the slam |
| `Swipe` | `f`, `at`, `from`, `to`, `dur` | a touch dot and trail that clears the stack |
| `BottomBar` | `f` | flashlight, camera, home bar |
| `screenCam`, `Shake` | `f`, `shots` (`{at, s, x, y, r}`); `f`, `at`, `amount`, `len` | camera transform for the screen layer (origin `0 0`), the hit |

## Scene grammar

| Scene | Job | Screen | Timing |
|---|---|---|---|
| Hook | the time and the setup | clock already at the first time, two cards already there that state the risky setup, camera settles from 1.16 | first word |
| Rising | things start | the send card, then good news (replies) | each card on its word |
| Trouble | the causes | amber bounce cards, then red spam cards, the clock jumps an hour on each sentence, the wallpaper drifts toward evening, `alarm` rises | cards on the cause words |
| Decisive | the root problem | `AlertBanner` slams, the whole stack turns red, shake and flash, camera pushes to 1.06 | on the naming word ("blocked") |
| Rewind | the turn | `Swipe` down clears stack and banner, the clock rolls back with `back: true`, the sky returns to morning | on "same day" or "again" |
| Fix | the solution | a brand card, then one green check card per fix | each card on its word |
| Payoff | the result | a run of reply cards every 5 frames fills all four slots, evening sky, calm | on the result line, then hold 25 to 40 frames |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 45 words told as a day: a start time, a few events, an evening, then "same day" and the fix.
- Name the times in words the clock can show ("Nine A.M.", "By evening"). Never say a number the screen would need to show.
- Card titles at most 18 characters (Marked as spam, Delivery failed), bodies at most 24.
- One banner, at most 16 characters ("Domain blocked", "Account paused").

## Variations

- A week instead of a day: the clock shows weekday names and the date line shows "This week".
- A night shift: start in the evening sky and run toward morning for a "while you sleep" story.
- A good-news-only version: one run, the stack fills with replies and the banner is a green "Meeting booked".
- A split replay: keep the red stack dimmed at the bottom and play the fix in the top slots.
- Topics that fit: deliverability, alert fatigue, onboarding day one, a launch day, any timeline.

## Sound

`11-click` as the screen wakes, `05-send` for the campaign, `09-ding` for each reply, `10-error` for each bounce, `10-spam` for each spam card, `14-hit` plus `09-buzzer` for the banner slam, `14-suck` for the rewind, `05-pop` for the brand card, `10-green` for each fix card, a run of soft `09-ding` and `10-chime` for the reply flood, `14-whoosh` and `05-sting` on the end card.

## Checks

- No digits anywhere: clock words, weekday only, "now" for every time stamp.
- Cards and banner stay inside `x` 60 to 1020 in every camera shot (keep the camera at or under 1.06 and the stack 920 wide).
- The camera focus `y` keeps the wallpaper edges out of frame: at scale `s`, use `y` between `960 / s` and `1920 - 960 / s` plus the 120 px bleed.
- Every card says what the voice says at that moment; one card per spoken event, extra cards only inside a flurry.
- The last card lands and holds at least 20 frames before the end card dissolves.

## Pitfalls

- Cards with the same `at` sit on the same slot; give pre-existing cards negative `at` values a few frames apart.
- `clearAt` only clears cards whose `at` is before it, so the second run needs no extra setup; a card that should survive a clear must start after it.
- `redAt` tints every visible card, including replies, which is the point; set `redUntil` past the clear so the second run starts clean.
- The clock roll is cut off by its own box: a long word at a large `max` overflows sideways, so keep clock words under eleven characters.
