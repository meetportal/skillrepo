---
name: motion-xray-scanner
description: Make voiced airport security x-ray scanner reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A big x-ray monitor above a conveyor scanner: a suitcase (the viewer's setup) rides into the tunnel, the monitor builds a false-colour x-ray (orange for organic, blue for metal, green for mixed) behind a moving scan line, red detection boxes flag each risky item, a flashing ALERT stamp and a red beacon stop the belt, then a second case goes through, every item gets a green box, CLEAR stamps, and the monitor turns into an INBOX screen. Use for audits, "what is inside your setup" checks and hidden-risk explainers, in Hinglish or English.
---

# motion-xray-scanner

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The scan is the argument: the suitcase is the setup, each x-ray item is one thing the voice names, the red box is the diagnosis and the green box is the fix. New ideas need new items inside the case; the hall, monitor, status bar, scanner, belt, boxes and stamps stay.

Starter: `studio/src/v4/starter-xray-scanner/` (composition `XrayScanner`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-xray-scanner/words.json`). Start a reel with `python3 tools/new_reel.py --from xray-scanner --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/47-hinglish-xray-scanner/` (code in `studio/src/v4/reel47`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Screen | `SCREEN` `#050B19` with a faint grid, scanlines and live noise | the x-ray view |
| Organic | `ORGANIC` `#FF9A3C` glow | soft, dense things: piles of envelopes, warm fill |
| Metal | `METAL` `#3FA9FF` glow | hard things: the case frame, globes, thermometer, dial |
| Mixed | `MID` `#5CE08A` | the safe zone of dials, the legend |
| Alert | `ALERT` `#FF3B4E` | red boxes, ALERT stamp, red beacon, red screen tint |
| Clear | `CLEAR` `#2FE08B` | green boxes, CLEAR stamp, INBOX screen, exit sign |
| Machine | `MACHINE` `#C9D3DE`, `MACHINE_DARK` `#7F8EA2`, hazard stripes | the scanner and belt |

- Type: JetBrains Mono ExtraBold (`MONO`, loaded by the kit). Status bar 64 px with a glow in the phase colour; stamps 150 px; the INBOX screen 120 px; the machine label 46 px; tags 44 px.
- Motion: the case eases along the belt (in-out), the x-ray image is revealed by `reveal(progress)` with a `ScanLine` tied to the case position, detection boxes drop from 135 percent in 10 frames and pulse, stamps slam from 180 percent in 7 frames, the alert stamp blinks every 6 frames, the camera pushes in on the monitor while items are flagged and pulls back for the case swap.

## Layout

The monitor sits at `MON` (`x` 60, `y` 250, 960 by 900); its view (`VIEW`) is 900 by 640 with the status bar under it. The scanner tunnel spans `x` 300 to 780 from `y` 1200 down to the belt at `BELT_Y` 1520; the bag stays visible through a smoked window with a sweeping scan light. Inside the view, `XrayCase` is 820 by 560 and items use case coordinates; add the case offset (40, 80) to place `Detect` boxes. The exit sign stands at the right end of the belt inside the safe area.

## Components (`studio/src/v4/kits/xray-scanner.tsx`)

| Component | Props | For |
|---|---|---|
| `Hall` | | the security hall background |
| `Monitor` | `f`, `status`, `statusColor`, `alert` 0 to 1, `clear` 0 to 1, children | the screen, header, legend and status bar; children are the x-ray |
| `XrayCase` | `w`, `h`, children | the case outline in metal blue |
| `Envelopes` | `x`, `y`, `w`, `h`, `count`, `seed`, `color`, `tidy` | a messy pile (problem) or a tidy row (fix) |
| `DomainGlobe`, `Thermo`, `Dial` | position, size, `fill` 0 to 1, `needle` 0 safe to 1 red | domains, warm-up, limits |
| `reveal`, `ScanLine` | `progress` | the line-scan build of the image |
| `Detect` | `f`, `at`, `x`, `y`, `w`, `h`, `tone` (bad or good), `label` | detection box with corner brackets; without a label it shows a round cross or tick |
| `AlertStamp` | `f`, `at`, `text`, `tone`, `outAt` | ALERT and CLEAR |
| `InboxPanel` | `f`, `at` | the payoff screen: envelope, tick, INBOX |
| `Machine` | `f`, `beltSpeed`, `beacon` (off, red, green), `scanning`, `exitLabel`, `exitAt`, children | belt, tunnel window, beacon and exit sign; bags go in as children so they sit behind the tunnel frame |
| `Suitcase`, `Tag` | `x`, `tone`, `tag`, `tilt`; `text` or `logo` | the bag on the belt and its luggage tag (the Mail Infra case carries the logo) |
| `sceneCam`, `shakeAt` | shots, hits | camera transform for the whole scene and impact shakes |

## Scene grammar

| Scene | Job | Device | Timing |
|---|---|---|---|
| Hook | the subject | the case with its tag on the belt, an empty monitor reading the subject | first word |
| Scan | the question | the case rolls into the tunnel, the image builds behind the scan line, status SCANNING | on "scan" |
| Items | the causes | push in on the monitor, one red box per cause, the status bar names it | each box on its word |
| Alert | the decisive event | ALERT stamp, red tint and border, red beacon, shake, status ALERT | on "alert" |
| Swap | the turn | the belt reverses the bad case out and the image slides away; the Mail Infra case rides in and scans | on the brand words |
| Fix | the solution | the same item types, now separate, warm and in the safe zone; one green box per fix word | each box on its word |
| Clear | the payoff | CLEAR stamp, green beacon, green border | on "clear" |
| Ready | the result | the case leaves toward the INBOX sign, the monitor becomes the INBOX screen | on "inbox" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 35 to 50 words, inspection language: scan, inside, alert, clear, ready.
- At most three items per case; the fix case has the same item types so the viewer can compare.
- Status bar texts at most 20 characters; Hinglish stays in Roman letters on screen.
- No numbers: no weights, counts or percentages on the monitor.

## Variations

- Two monitors side by side for a before and after, one case each.
- Hand luggage tray instead of a suitcase for small topics; a parcel for e-commerce topics.
- A medical x-ray light box: the same items as bones and implants.
- Night shift: dimmer hall, brighter screen glow.
- Topics that fit: deliverability audits, security checks, "what your tools are hiding", onboarding health checks.

## Sound

`15-whir-short` when the belt moves, `15-whir` under the scan, `15-sweep` as the image builds, `14-buzz` for each red box, `09-buzzer` plus `14-hit` on ALERT (the biggest accent), `10-green` for each green box, `07-stamp` plus `10-chime` on CLEAR, `11-bell` on the INBOX screen, `05-sting` on the end card.

## Checks

- The status bar always says what the voice is saying; boxes appear on their words.
- Red and green boxes cover their item and do not overlap each other.
- The bag is visible on the belt or through the tunnel window in every frame of a scan; its tag is readable at the start.
- Nothing important outside `x` 60 to 1020 and `y` 250 to 1650.

## Pitfalls

- `Detect` positions are in view coordinates; items are in case coordinates. Use one helper (`box` in the starter) to add the case offset.
- Bags must be children of `Machine`, or the tunnel frame will not cover them as they enter.
- `reveal` clips the whole image; put `Detect` boxes outside the revealed wrapper or they are cut too.
- The scene camera scales the whole frame; keep pushes at 1.07 or less so the monitor never crops.
