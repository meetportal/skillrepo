---
name: motion-vital-signs
description: Make voiced patient monitor reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A bedside monitor where a glowing ECG trace sweeps across a dark screen, the heartbeat speeds up and turns irregular as alarm rows pop in red, the line flatlines with a red alarm, then a charging bar fills, a defibrillator shock flashes the screen, and a steady green pulse returns while each alarm row flips to a green fix. Use for "health check" hooks, warning signs, rescue and recovery stories, and anything that dies and comes back, in Hinglish or English.
---

# motion-vital-signs

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The heartbeat is the metaphor: the patient is the domain, its pulse is its reputation, the alarms are the mistakes, the flatline is spam, and the shock is the fix. New ideas need a new patient label, new alarms and new fixes; the monitor, trace, heart, status word, alarm rows, charge bar and shock stay.

Starter: `studio/src/v4/starter-vital-signs/` (composition `VitalSigns`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-vital-signs/words.json`). Start a reel with `python3 tools/new_reel.py --from vital-signs --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/33-english-vital-signs/` (code in `studio/src/v4/reel33`, final `mailinfra_reel33_vital-signs_english.mp4`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Screen | `SCREEN` `#04120D` with a 60 px green grid and scanlines, inside a grey plastic bezel (`Monitor`) | the whole frame |
| OK | `OK` `#39FF8A` | healthy trace, heart, status and fixed rows |
| Warn | `WARN` `#FFC53D` | strained trace, charging |
| Alert | `ALERT` `#FF4757` | critical trace, alarm rows, the flashing border |
| Dim | `DIM` `#2F6B4E` | the heart during a flatline |

- Type: JetBrains Mono ExtraBold (`MONO`, loaded by the kit): status word 92 px with a glow, alarm rows 54 px, the patient label 46 px.
- Motion: the trace sweeps left to right over 75 frames with a 46 px erase gap ahead of a bright head dot, like a real monitor; each beat is a full PQRST shape; the heart pulses 18 percent on each beat; alarm rows slide in and blink; the shock is a white flash plus a 16 px jolt; the camera starts pushed in on the trace and slowly settles.
- No numbers: the monitor shows status words (STEADY, STRAINED, CRITICAL, FLATLINE, HEALTHY), never a heart rate.

## Layout

The bezel fills `x` 50 to 1030 and `y` 240 to 1660; the screen inside starts at (80, 270). Inside the screen: the patient label at the top, the trace in a 860 x 500 band under it, a divider, the heart and status word at 710, an optional charge bar at 826, and three alarm rows at 920, 1050 and 1180. Everything carries meaning, so nothing goes in the lowest 150 px of the screen.

## Components (`studio/src/v4/kits/vitals.tsx`)

| Component | Props | For |
|---|---|---|
| `Monitor` | `alarm` (0 to 1), children | bezel, screen, grid, scanlines and the red alarm wash |
| `rhythm` | `segments` (`{from, interval, amp}`; `interval` can be `[min, max]` for an irregular beat), `until`, `flats` (`[from, to]`), `shocks` | the beat schedule for the whole reel |
| `Trace` | `f`, `rhythm`, `x`, `y`, `w`, `h`, `window`, `color`, `gain` | the sweeping ECG line |
| `ecg`, `lastBeat` | `tau`, `rhythm` | the waveform value at a time, and the last beat before a frame |
| `Heart` | `f`, `beat`, `color`, `x`, `y`, `size` | the pulsing heart |
| `Readout` | `f`, `items` (`{at, text, color, blink}`), `x`, `y`, `size` | the status word |
| `AlarmRow` | `f`, `at`, `text`, `fixAt`, `fix`, `x`, `y`, `w` | an alarm that flips to a green fix |
| `Flash` | `f`, `at` | the shock flash |

Build the rhythm once at module level from the timing constants, so every frame reads the same beats.

## Scene grammar

| Scene | Job | Monitor | Timing |
|---|---|---|---|
| Hook | the patient | pushed in on a calm green trace, STEADY | from frame 0 |
| Stress | the cause | beats come faster, the trace turns amber, the first alarm row | interval drops on the stress words |
| Mistakes | more causes | an irregular beat, more alarm rows, CRITICAL blinking, red border | each row on its word |
| Flatline | the failure | the line goes flat, FLATLINE, then SENT TO SPAM, camera pushes in | flat on the failure word |
| Charge | the brand | CHARGING with an amber bar filling | from the brand name to the shock word |
| Shock | the fix | flash, jolt, one big beat, RECOVERING, alarm rows flip to fixes | shock on "back", each fix on its word |
| Payoff | the result | a slow even green rhythm, HEALTHY | on the result word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words with medical words: pulse, heartbeat, flatline, critical, bring it back, steady, healthy.
- Alarm rows at most 12 characters, fixes at most 16 (SEPARATE DOMAINS fits); status words at most 12 characters.
- Leave about 4 seconds between the flatline word and the shock word, so the charge can build.

## Variations

- Two patients: two traces stacked, one domain flatlines while the separate ones keep beating.
- A pulse oximeter: a smooth wave and a filling bar instead of ECG spikes.
- An intensive care wall: four small monitors, one per sending domain.
- A heartbeat logo: the final steady trace draws the Mail Infra envelope on its last beat.
- Topics that fit: domain health, reputation checks, warm-up, revival of a burnt domain.

## Sound

A short `09-tick` or `14-tick` on every beat (-24 dB, it follows the rhythm), `10-error` when the first alarm row appears, `09-buzzer` looping softly while CRITICAL blinks, a held tone from `14-buzz` during the flatline, `10-swell` under CHARGING, `05-thud` plus `14-hit` on the shock, `12-snap` for each fix, `10-chime` with HEALTHY, `05-sting` on the end card.

## Checks

- The trace never shows a beat inside a flat window, and the shock beat lands exactly on its word.
- The status word, trace colour and heart colour always agree.
- No digits anywhere on the monitor.
- Alarm rows stay inside the screen at 54 px (16 characters at most).
- The flash covers no more than 10 frames.

## Pitfalls

- `Trace` samples the past from the current frame, so a beat added at frame `x` only appears once the sweep reaches it; time big events to the sweep head, not to the left edge.
- Very short intervals (under 8 frames) merge beats into a smear; keep stress beats at 9 frames or more.
- `Readout` fades each new word in, so two items closer than 10 frames flicker; drop one.
