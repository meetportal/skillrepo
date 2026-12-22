---
name: motion-retro-collage
description: Make voiced retro magazine collage reels (1080x1920, 30 fps) in Remotion with no footage. One fictional retro magazine, one recurring host character (a halftone cut-out presenter in a teal suit) on every page, a fixed four-colour palette (cream, tomato red, teal, ink black), halftone cut-out props with white outlines and two shadows, stop-motion on twos, and pages that tear in half to reveal the next page of the same magazine. Every cause or fix is one cut-out object with a torn label. Use for countdown hooks, "it's not X, it's Y" reveals, cause lists and fix lists, in English or Hinglish.
---

# motion-retro-collage

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The magazine is the world and the host is the guide: every page is a new page of the same issue, the host reacts and points at what the voice names, and each idea is one cut-out object. New ideas need new pages and new props; the masthead, palette, host, cut-out look and page tear stay.

Starter: none. Start a reel from the example reel with `python3 tools/new_reel.py --from 64 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/64-english-collage-show/` (code in `studio/src/v4/reel64`, composition `CollageShow`), voiced with the voice-over of reel 16.

## Design system

| Token | Value | Use |
|---|---|---|
| Cream | `P.cream` `#F2E8D5` with paper grain and a faint dot screen | every page |
| Tomato | `P.tomato` `#E04A3A` | the problem: sunburst behind the host, cause labels, the spam bin, the open padlock |
| Teal | `P.teal` `#1F8A87` | the host's suit and the fix: sunburst, fix labels, stamps, mailboxes |
| Ink | `P.ink` `#1B1A1F` | type, outlines, halftone dots |
| Skin, white | `P.skin` `#EFC3A0`, `P.white` `#FFFDF7` | the host's face and hands, the white cut-out outline |

No other colours. Halftone dots (`Shade`, patterns from `HalftoneDefs`) shade every prop and the host from the right.

- Type: Playfair Display Black (`SERIF_DISPLAY`) for the masthead and serif headlines, Poppins Black for sans headlines and labels. Headlines 120 to 160 px (`Headline` fits a line to 940 px) with a misregistered second-colour copy that settles; labels 58 to 62 px in two lines.
- Material: every prop and the host is a cut-out: `cutout(lift)` draws a 5 px white outline, a tight dark shadow and a soft one that grows while a piece lifts.
- Motion: everything moves on twos and jitters on its own seed. Props slap in over four poses; the host holds poses and snaps between them with a small overshoot, his head bobs on fours and he blinks now and then. Pages change only by `TearAway`: the page rips along a jagged diagonal with a white paper core and the halves fly off over 14 frames, showing the next page beneath.

## Layout

The masthead sits at `y` 232 to 340. The headline band is `y` 430 to 640. The host stands bottom left (`x` 250 to 290, feet at `y` 1980, scale 1 to 1.08) on a 980 px sunburst disc centred at (250, 1240), so his head sits at about `y` 1100 to 1500. Props live in the right column (`x` 600 to 1040) in up to three rows at `y` 750, 1100 and 1450, each prop about 70 px above its row with its label 140 px below; the host's pointing arm reaches each row with arm angles of about 112, 92 and 70.

## Components (`studio/src/v4/kits/collage-show.tsx`)

| Component | Props | For |
|---|---|---|
| `Page`, `Masthead` | `f`, `seed`; `title`, `kicker` | the cream page and the magazine masthead |
| `HalftoneDefs`, `Shade` | `d`, `tone`, `opacity` | halftone patterns (render `HalftoneDefs` once) and shading paths |
| `Host` | `f`, `x`, `y` (feet), `scale`, `poses` (`{at, arm, arm2, hand, face}`) | the recurring presenter; `hand` is `open`, `point` or `thumb`, `face` is `smile`, `grin`, `frown` or `shock` |
| `SunDisc`, `Burst` | `x`, `y`, `size`, `colors` | the sunburst behind the host or a prop |
| `Cutout` | `f`, `at`, `x`, `y` (centre), `w`, `h`, `rot`, `seed`, `lift`, children | any prop as a cut-out |
| `Headline` | `f`, `at`, `y`, `size`, `font`, `color`, `seed` | headline with a settling misprint |
| `Label` | `f`, `at`, `x`, `y`, `lines`, `color`, `size` | the torn label under a prop |
| `Stamp` | `f`, `at`, `x`, `y`, `text`, `color` | FINE, BUILT RIGHT |
| `TearAway` | `f`, `at`, `dur`, `seed`, children | wraps a page and tears it at `at` |
| `LogoPlate` | `f`, `at`, `x`, `y`, `w` | the Mail Infra logo on a white plate |
| Props | `EnvelopeArt`, `MailboxArt` (`stuffed`, `flagUp`), `ThermoArt` (`level`, `hot`), `IceBlock`, `PadlockArt` (`open`), `GaugeArt` (`angle`), `SpamBinArt`, `LetterArt`, `MachineArt` (`broken`), `Pinned` | one object per idea |

The kit reuses `arrive`, `jitter`, `onTwos`, `paper`, `rnd` and `tornClip` from `kits/zine.tsx`.

## Scene grammar

| Page | Job | Contents | Timing |
|---|---|---|---|
| Hook | grab attention | the host points at a sunburst sign whose word changes on each count, thumbs up on the last | sign on each count word |
| Problem | name the pain | sans headline, serif headline in tomato, one big prop (spam bin) with envelopes falling in, the host shocked | headline on its words, host reacts on the pain word |
| Reveal | it's not X, it's Y | X with a FINE stamp, then Y slapped over it, the host points at Y | stamp on X, Y on its word |
| Causes | the list | one prop and one tomato label per cause, the host points at each | prop on the cause word, label a few frames later |
| Fix | the decisive event | the causes page tears away to the same layout in teal: logo plate, BUILT RIGHT stamp, one fix prop and label per row, the host ends with a thumbs up | tear 8 frames before the brand word, each fix on its word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | `END_AT = t(<url word>) - 6` |

## Writing a script for this style

- 35 to 50 words; a hook line, the problem, one reveal, at most three causes and three fixes, then `mailinfra.co`.
- Each cause and fix must be a thing a prop can show (one mailbox, a frozen thermometer, an open lock, several mailboxes, a warm thermometer, a gauge).
- Labels at most two lines of 11 characters; headlines at most 16 characters.
- No numbers on screen: write counts as words.

## Variations

- A quiz page: the host holds up two cut-outs and one gets the FINE stamp.
- A letters page: viewer questions on torn letters, the host answers with a prop.
- A night issue: ink pages with cream type, the host under a spotlight disc.
- A two-host issue: a second presenter in tomato argues the wrong side.
- Topics that fit: myths, checklists, "three reasons" lists, before and after setups.

## Sound

`13-slap` for each count and prop, `07-stamp` on the last count, `07-tear` on every page tear (loudest on the fix page), `14-whoosh` under falling envelopes, `09-thud` for the problem and for Y in the reveal, `06-stamp` for stamps, `11-pop` for fix props, `06-ruler` for the gauge needle, `10-chime` on the final thumbs up, `05-sting` on the end card.

## Checks

- Every page: the host and his sunburst visible, the right column filled, no large bare cream.
- Only the four palette colours plus skin and white.
- Headlines inside `x` 60 to 1020; labels never cover the prop entirely.
- Each tear finishes before the first word of the next page lands.
- The end card dissolve shows no page pieces on top (pages are isolated).

## Pitfalls

- `HalftoneDefs` must be rendered once in the composition or every shade and cheek disappears.
- The host's `arm` turns his screen-right arm up from hanging (90 points right, 168 is a thumbs up); `arm2` raises the other arm.
- `Label` and `Stamp` carry a `zIndex`; `Page` isolates them, so keep every page inside `Page`.
- Two poses closer than 6 frames never finish their snap.
