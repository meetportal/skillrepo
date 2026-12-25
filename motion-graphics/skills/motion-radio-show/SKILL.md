---
name: motion-radio-show
description: Make voiced vertical reels (1080x1920, 30 fps) in Remotion styled as a late-night radio show, drawn in code with no footage. A big broadcast microphone with a show flag, a softly glowing ON AIR sign, rain on the studio window, a call screener with line lamps and a board screen, a mixing desk whose taped channel strips, faders, LED meters and VU needles tell the story, and a sponsor read card on a clipboard as the call to action. Use for "a caller has a problem, the host gives the fix, the caller calls back" stories in English or Hinglish.
---

# motion-radio-show

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it disagrees with `motion-build`, `motion-brief`, `motion-voice` or `motion-sound` on fonts, sizes, colours, safe zones, the ending or sound, those skills win.

The studio is the argument. The caller's problem shows on the call screener (a lamp and a board screen), the cause shows on the mixing desk (every channel taped to one domain, every fader slammed up at once, the needles pinned in the red), the host's advice is the desk being re-patched (new taped channels, faders raised slowly, the main channel muted under a guard cover), the update is the same lamp turning green with the reply on the same screen, and the sponsor read card carries the offer. A viewer follows it with the sound off because the tape labels, the faders, the needles and the lamps say what is happening.

The device is the argument `device` of this skill: any story that can be told as a call-in show. What varies per story is the show name on the mic flag, the caller and his screen, the channel tape labels, the reply and the sponsor card. The microphone, ON AIR sign, rain window, lamps, desk, meters and clipboard stay.

## Start a new reel

1. Copy `studio/src/v4/reel153/` to `studio/src/v4/reel<NN>/` and rename the composition in `entry.ts` and `index.tsx`.
2. Point `timing.ts` at `studio/public/vo/<id>/words.json`, set `DURATION` to the bed length times 30, and remap every beat object (`CALL`, `DESK`, `TURN`, `FIX`, `UPDATE`, `BRAND`, `CTA`) to word indexes with `w(i)`, `wEnd(i)` and `beat()`. Nothing is typed as a frame number. Rebuild `GROUPS` (caption word ranges, one line of at most about 26 characters each) and stop captions where the sponsor card shows the words.
3. Edit the texts in `index.tsx`: the mic flag, the lamp tape note, `CALLER_ROWS`, `OUTBOX`, `SPAMBOX`, the strip labels, the long tapes, the reply and the two sponsor cards. Then edit `sound.ts` and write `reels/<id>/cues.json` and `shots.json` from `buildCues()` and `buildShots()` with a short script run by bun.
4. Styleframes, stills and typecheck as `motion-build` says.

Example reel: `reels/153-english-radio-show/` (composition `LateNightInbox`, code in `studio/src/v4/reel153`, kit `studio/src/v4/kits/radio-show-pro.tsx`).

## Design system

| Token | Value | Use |
|---|---|---|
| Wall | `RS.wall` `#12151C` navy with acoustic foam wedges (`StudioWall`), warm light from the top left | every studio shot |
| Night | `RainWindow`: deep blue to plum sky, city towers, warm and cool bokeh, falling streaks, drops and runs | behind the microphone |
| On air | `RS.onAir` `#E3342A`, a lit red glass box with a soft halo, `breathe()` only | the show is live; never blinks |
| Lamps | `TONE.amber` waiting, `TONE.red` problem, `TONE.green` fixed, `TONE.off` idle | Line one lamp, the Air key |
| Desk | `RS.strip` `#2C2F36` channel strips, silver fader caps, cream tape labels in Kalam 700 | the cause and the fix |
| Meters | cream backlit VU face, ink scale, red zone, peak lamp; LED columns green, amber, red | loudness as pressure, no numbers |
| Problem | `RS.red` `#E5372C` | long red tape, LEDs pinned, Spam screen, red lamp |
| Fix | `RS.green` `#22B567` | green tape, green caps and LEDs, Replied, Healthy |
| Card | `RS.card` `#FAF6EC` on a dark clipboard, a red "Sponsor read" tab | brand and call to action |

- Type: Geist for lamp labels, screen titles, tapes in display style and the sponsor card; Inter for screen rows (42 and 36 px) and chips (36 px or more); Kalam 700 for hand-written tape; Instrument Serif italic once per card. Two families per frame.
- Motion: faders step with `EASE.inOut`, slam with `snap`; needles follow the faders within five frames and jitter slightly; tapes unroll left to right with a clip over 12 to 14 frames; lamps crossfade over 8 frames; the screen flips its folder on a hard state change, rows drop in with `settle` four frames apart; the guard cover drops with `EASE.in` and locks with a click.

## Layout

Every scene is screen-space with a slow `Push` (2 to 4 percent), cut hard on beats. Hero objects fill the frame and are cropped by it:

- Mic: `Microphone` d 400, len 1440, its top at y -260, rotated 8 degrees from x 800, so the flag sits at y 350 to 670 and the grille ends near y 1180. ON AIR sign 470 by 200 at x -30, y 150, clear of the flag; `RainWindow` 520 by 1180 at x 640, cropped right; `LampUnit` 360 by 400 at x 40, y 790; desk, headphones and two strips fill the bottom.
- Screener: `LampPanel` 1020 by 280 at y 236 (Line one lit, Line two dark), `BoardScreen` 1020 by 650 at y 548 (header 104, five rows of 98), three `PhoneKey`s at y 1330 and headphones on the desk below.
- Desk problem: a tall world tilted by `TILT` 1190. First the four strips fill the frame (tapes at y 276, long tape at y 432, faders resting about two thirds up so the caps fill the middle and clear the caption band), then the camera tilts to the meter bridge (two `VUMeter` 500 by 420 at y 160), the Line one lamp box and the board screen (y 680 to 1210), with the slammed fader caps at the bottom.
- Desk fix: strips 360 wide fill the frame (three domains, each with its own green "Cold email" tape where the red tape was), then a hard cut moves the view 360 px right to the main domain strip with its cover. A pan would crop the tape labels mid-move, so cut instead.
- Sponsor: `Clipboard` 960 by 1040 at y 250 with a `SponsorSheet` 900 by 956; ON AIR sign at the top centre, the mic grille cropped top right behind the clipboard, the four taped strips below.
- Captions: `RadioCaptions` at y 1200 on a dark pill with a red mic mark; hidden from the sponsor card on.

## Components (`studio/src/v4/kits/radio-show-pro.tsx`)

| Component | Props | For |
|---|---|---|
| `StudioWall` | `id`, `w`, `h`, `light` | navy acoustic foam with warm light falloff |
| `RainWindow` | `w`, `h`, `f`, `id` | night city through a rainy window, animated |
| `OnAirSign` | `w`, `h`, `glow`, `text` | the lit sign; feed `glow` with `breathe(f)` |
| `Microphone` | `d`, `len`, `id`, `flag` | broadcast mic with shock mount, flag and mesh grille, hanging down |
| `Rod` | `x1`, `y1`, `x2`, `y2`, `t`, `tone` | boom arm pieces |
| `LineLamp` | `d`, `tone`, `lit` | chrome lamp with glass dome and halo; blend tones with `mixTone` |
| `VUMeter` | `w`, `h`, `level`, `peak`, `label` | needle meter, `level` 0 to 1, past 1 pins it |
| `ChannelStrip`, `STRIP` | `level`, `label`, `labelP`, `mute`, `led`, `ledTone`, `cap`, `cover`, `coverLabel` | one desk channel: knobs, tape, Mute, LED column, fader, optional guard cover |
| `Tape` | `lines`, `size`, `tone`, `ink`, `p`, `font` | masking or vinyl tape label, written on with `p` |
| `Knob` | `d`, `angle`, `cap` | desk knobs |
| `BoardScreen`, `ScreenHeader`, `MailRow`, `Chip`, `InvoiceIcon` | | the screen and its rows |
| `PhoneKey` | `text`, `tone`, `lit` | Hold, Air, Drop keys |
| `Headphones`, `DeskTop`, `ArmRest` | | desk props that fill the bottom |
| `Clipboard`, `SponsorSheet`, `StatusRow`, `BrandLogo` | | the sponsor read cards and the product panel |
| `RadioCaptions` | `f`, `lines`, `y` | captions |
| `Push`, `breathe`, `shakeAt`, `mixTone`, `TONE` | | slow push, soft glow, impact shake, lamp colours |

## Scene grammar

| Scene | Job | Studio | Timing |
|---|---|---|---|
| On air | hook, frame 0 tension | mic, ON AIR glow, rain, Line one amber over "no replies" | first words |
| Caller | the problem | screener: lamp, screen rows stamped No reply | on "caller" and "nobody" |
| Collateral | what else broke | invoice rows slide in, then go to dashed ghosts tagged Missing | on "invoices", "disappearing" |
| Cause | why | strips taped by purpose, one long red tape "All from" the main domain | on "company domain" |
| Blast | all at once | every fader slams up, LEDs red, shake, tilt to the meters | on "All at once" |
| Spam | decisive event | needles pinned, peak lamps, Line one red, screen flips to Spam with the invoices | on "spam" |
| Advice | the turn | back on the mic, closer | on "Here's what you do" |
| Fix | the answer | new strips labelled by hand, a green tape, faders step up slowly | one move per fix phrase |
| Main domain | protection | cut along the desk to the main strip: fader down, Mute, guard cover drops | on "main domain alone" |
| Update | payoff | screener again: the same lamp turns green, the reply rises on the same screen | on "update" and "reply" |
| Sponsor | the product | sponsor card: the logo and three status rows | on the brand words |
| Call to action | offer | the card flips: Start free, the URL underlined, the offer line | on "Start" |

## Writing a script for this style

- 80 to 100 words, a warm late-night host: "You're listening to...", "Our first caller...", "Let me guess.", "Here's what you do.", "Oh, we have an update."
- Name the show in the first line; the mic flag says the same.
- The problem is told about the caller in the third person, so the screener can show it.
- The fix is three short phrases (split, warm up, protect), each a desk move.
- The sponsor line ("This hour comes to you from...") leads into the offer, so the call to action is read off a card.

## Variations

- Morning drive show: daylight window, a traffic board instead of rain, a cheerful yellow ON AIR.
- Podcast booth: two mics facing each other, a laptop as the board screen.
- Hinglish phone-in: the lamp tape and card in Latin-script Hinglish, the same desk grammar.
- Topics that fit: any "caller has a problem, host explains, caller calls back" story: support, onboarding, security.

## Sound

`r6-room-1` under everything, `12-click` for the lamp, `15-thunk` and `15-clunk` on hard cuts, `r6-tap-*` on No reply stamps and fader steps, `10-error` when the invoices go missing, `07-tear` for every long tape, `12-snap` plus `r6-thud-1` on the fader slam, `14-buzz` very low when the lamp goes red, `r6-spam-1` and `06-hit` on the Spam flip, `r6-marker-short-*` as tapes are written, `r6-click-1` on Mute, `11-lock1` when the guard cover lands, `10-green` when the lamp turns green, `r6-notify-1` plus `10-chime` on the reply, `06-sheet` for the card, `r6-check-*` for the status rows, `06-flip` on the card flip and `09-ding` on Start free.

## Checks

- Frame 0 shows the microphone, the ON AIR sign and the amber lamp large, never a wide studio.
- Every scene opens with its main object already on screen and fills the frame edge to edge, bottom included.
- No digits anywhere: no frequencies, clocks or meter numbers; meters use ticks, needles and colour.
- The ON AIR sign and lamps only glow softly; nothing blinks or strobes.
- The red tape and the green tape sit in the same place on the desk, so problem and fix read as the same object in two states.
- The reply lands on the same screen and lamp that carried the problem.
- Captions sit at y 1200 and hide on the sponsor cards.

## Pitfalls

- The SVG ids in `StudioWall`, `RainWindow` and `Microphone` must be unique per instance; pass a distinct `id`.
- `ChannelStrip` labels are Kalam on a 144 px tape: two short lines fit, long domains must be split at the dot.
- The guard cover uses `rotateX` inside a perspective wrapper; keep it under 82 degrees or it shows edge-on.
- Faders resting near the bottom leave a bare dark band mid-frame, and caps resting at half height sit under the captions; rest them about two thirds up (level 0.63 to 0.7) and keep every resting cap above y 1180.
- A fader slam with `snap` overshoots: clamp the level at about 1.02 so the cap never leaves its slot.
- Rain streaks and drops are deterministic from `random(id)`; change the `id` for a second window or the two will match.
