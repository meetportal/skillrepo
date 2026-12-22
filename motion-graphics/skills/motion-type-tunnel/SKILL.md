---
name: motion-type-tunnel
description: Make voiced kinetic type tunnel reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. Warm paper, heavy black type, one orange accent and depth haze: the camera dollies forward through a corridor of receding type frames, each phrase grows toward the lens on its word and rushes past while the next waits small and hazy behind it; the decisive phrase is rushed through so its orange letters wash over the screen, and the reel ends still on the logo. Use for bold "one hard truth" statements, manifestos, myth busting and punchy lists, in Hinglish or English.
---

# motion-type-tunnel

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The dolly is the argument: the script is a road of phrases and the viewer travels through it at the speed of the voice. Nothing cuts and nothing slides in from the side; everything comes from straight ahead. The next phrase is always visible, small and hazy, so the viewer is pulled forward, and the one word that matters is the one the camera crashes through.

Starter: `studio/src/v4/starter-type-tunnel/` (composition `TypeTunnel`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-type-tunnel/words.json`). Start a reel with `python3 tools/new_reel.py --from type-tunnel --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/54-hinglish-type-tunnel/` (code in `studio/src/v4/reel54`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Paper | `PAPER` `#F2EADB` with a warm centre glow, stepped grain (`Paper`) and a brown vignette (`Vignette`) | the only background |
| Ink | `INK` `#17140F` | every phrase, tunnel frames, speed lines, strike bars |
| Accent | `ORANGE` `#E88838` | at most one word per phrase (SACH, SETUP, SPAM, INBOX) and the pass-through wash |
| Haze | phrases mix toward paper and fade with distance (`fog` over 1600 units past reading distance) | depth |

- Type: Poppins Black 900, uppercase, tracking -0.035em, line height 0.92. `fitSize` sizes each line to the phrase width (820 by default, 940 for the decisive phrase), capped at 300 px, so short words are huge and long words still fit. Brand words keep their case: "Mail", "Infra:".
- Tunnel: `Tunnel` draws a type frame every 420 units, each edge a strip of repeated small black type at 16 percent, twisting slightly with depth, so the corridor reads as made of words.
- Motion: `dolly` moves the camera along depth. Each phrase sits `GAP` (1100) behind the last; the camera reaches reading distance (`READ` 600, scale 1) on the phrase's word, creeps forward while it is read, then rushes to the next stop in 8 to 14 frames (Hermite, so speed is continuous). Passing phrases blur and fade under 300 units. Speed lines appear with velocity. A stressed word can `pop` (a 12 percent scale bump) with a screen `jolt`.

## Layout

Phrases are centred; alternate `y` offsets of plus or minus 40 give a slight weave. At reading distance a phrase is at most 940 px wide and grows about 20 percent while it is read, so it stays inside `x` 60 to 1020. Stacks of two or three lines fill about half the frame height. The final stop puts the colour logo (620 px wide) above the last two lines and creeps to a stop.

## Components (`studio/src/v4/kits/type-tunnel.tsx`)

| Component | Props | For |
|---|---|---|
| `dolly` | `f`, stops (`{at, z, rush, creep}`) | camera depth: arrives on each stop's word, creeps, rushes to the next |
| `Phrase` | `cam`, `z`, `lines` (`*accent*`), `x`, `y`, `width`, `max`, `strike`, `pop`, children | one phrase at a depth; children render above the lines (the logo) |
| `fitSize` | `line`, `max`, `width` | the font size for a line |
| `Tunnel` | `cam`, `f`, `text`, `spacing`, `twist` | the corridor of type frames |
| `SpeedLines` | `v`, `f` | radial streaks when the camera is fast |
| `Paper`, `Vignette` | | background and edge darkening |
| `velocity`, `jolt`, `flash` | | camera speed, screen shake on a hit, a short flash ramp |

## Scene grammar

| Beat | Job | Tunnel | Timing |
|---|---|---|---|
| Hook | the claim | first phrase arrives from slightly further away | first word |
| Truth | the turn | the accent word in orange | on the noun |
| Strike | the myth | the wrong word gets a black strike bar | on "nahi" or "not" |
| Causes | the problem list | one phrase per cause, weaving left and right | each on its first word |
| Crash (decisive) | the cost | SEEDHA SPAM pops on SPAM with a jolt, then the camera rushes through it in 26 frames: the orange letters fill the screen and wash it orange | pop on "spam", rush ends on "Mail Infra" |
| Fix | the solution | brand phrase, then one phrase per fix | each on its word |
| Logo stop | payoff | logo over SACH MEIN INBOX, the camera eases to a stop and holds | on "sach", hold to the end card |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words of short sentences; every phrase is at most three lines of one or two words.
- Leave at least 25 frames of voice between phrase starts; merge two quick phrases into one stack ("WARM-UP / AUR SAFE / LIMITS.").
- One accent word per phrase at most, and only for the words that carry the argument.
- No numbers, and avoid long single words (over nine letters they get small).

## Variations

- Night tunnel: ink paper, cream type, the same orange.
- Spiral: raise `twist` so the corridor turns as it goes.
- Reverse: the camera pulls back so phrases recede into the haze, for "leave this behind" stories.
- Quote tunnel: one long sentence split one word per stop for a slow, heavy read.
- Topics that fit: manifestos, hard truths, checklists, "stop doing this".

## Sound

`15-whoosh` or `14-whoosh` at every rush (quiet, -26 dB), `12-thump` when a key phrase lands, `06-pen` for the strike, `14-hit` plus `10-spam` on the decisive pop (the biggest accent), `11-whoosh` for the rush through it, `05-chip` on the brand, `10-green` on INBOX, `05-sting` on the end card.

## Checks

- At the end of each creep the phrase is still inside `x` 60 to 1020; if not, lower `width` or shorten the line.
- The phrase waiting behind is light enough that the front phrase reads cleanly.
- No still is a blank paper frame: a phrase is always within reading range except inside a rush.
- The last 30 frames are still: the final stop's `creep` is small and eases out.

## Pitfalls

- A rush longer than the gap between two words starts before the previous phrase has been read; `rush` defaults to 40 percent of the gap, between 8 and 14 frames.
- `Phrase` z-order is by depth; children (the logo) ride inside the phrase, so they scale with it.
- The orange wash is driven by the camera passing the decisive phrase's depth; if you move that phrase in the list, the wash follows it automatically.
