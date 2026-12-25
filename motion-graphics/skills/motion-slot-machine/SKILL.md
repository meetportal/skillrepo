---
name: motion-slot-machine
description: Make voiced arcade slot machine reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A chunky lacquered cabinet with chrome or gold trim, chasing bulbs, three spinning reels behind glass, an LED result panel and a pull lever fills the frame. The lever is pulled on the voice and the reels land bad outcomes with a buzzer and red lights, then a sweep rebuilds the cabinet as the Mail Infra machine whose reels land the fixes one by one and finally a triple jackpot that sprays envelopes out of the tray. Use for "stop gambling with X" hooks, luck versus setup stories and before and after comparisons, in Hinglish or English.
---

# motion-slot-machine

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The machine is the argument: one pull is one send, each losing line is a failure the voice names, and the rebuilt machine shows that a good setup makes the jackpot certain instead of lucky. New ideas need new symbols and new panel words; the cabinet, bulbs, reels, panel, lever and payout stay.

Starter: `studio/src/v4/starter-slot-machine/` (composition `SlotMachine`, sample Hinglish script in its `script.json`, placeholder word timings in `studio/public/vo/starter-slot-machine/words.json`). Start a reel with `python3 tools/new_reel.py --from slot-machine --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/41-hinglish-slot-machine/` (code in `studio/src/v4/reel41`), voiced from the starter's sample script.

## Design system

| Token | Value | Use |
|---|---|---|
| Gamble cabinet | `GAMBLE`: red lacquer `#A3161F`, gold trim `GOLD`, gold title | the machine of the problem |
| Mail Infra cabinet | `INFRA`: brand blue `#1F57A8`, chrome trim `CHROME`, white title MAIL INFRA | the rebuilt machine |
| Lose | `LOSE` `#E8343F` | losing symbols, blinking bulbs, red payline, panel words for failures |
| Win | `WIN` `#33D39A` | fix symbols, reel glow, green payline, INBOX |
| Panel light | `LIGHT` `#FFE8A3` | neutral LED words |
| Casino | `Casino`: dark plum room with soft bokeh and a dotted carpet | background behind the cabinet |

- Type: Poppins Black 118 px for the marquee title (keep it to ten characters), JetBrains Mono ExtraBold (`MONO`) for the LED panel, sized automatically from 112 px down to 56 px by text length. Nothing else on screen carries text.
- Symbols (`SYMBOLS`): envelope, star, bell, gem (neutral fillers), spam, blocked, bounce (losers), domain, warm, limits, inbox (fixes). Each is a 200 px tile drawn in SVG. Add new keys for new topics and put them on the strip.
- Motion: a reel is a pure function of the frame (`reelPos`): a small backward kick when it starts, cubic deceleration to the target, and a damped wobble for 12 frames after it stops. Speed becomes a vertical blur. Three reels stop six frames apart so the last one lands on the word. The lever swings down in 7 frames and springs back. Bulbs chase in `idle`, blink red in `lose`, race in `win`.

## Layout

World coordinates equal screen coordinates at camera scale 1. The cabinet spans `x` 90 to 950 (centre 520) and `y` 170 to 1720: marquee `y` 170 to 460, reel window `y` 500 to 930, LED panel `y` 975 to 1145, button deck with coin slot `y` 1185 to 1335, payout tray `y` 1395 to 1585. The lever pivot is at (968, 780) on the right side. The full machine shot is about scale 1.0 centred at (525, 950); the reel close up is scale 1.12 centred at (530, 790), which keeps reels and panel inside the safe area.

## Components (`studio/src/v4/kits/slot.tsx`)

| Component | Props | For |
|---|---|---|
| `Casino` | `f`, `tint` | background room, switch the tint after the rebuild |
| `slotCam` | `f`, `shots` (`{at, x, y, s, r}`), `len`, `drift` | transform for the world layer (origin `0 0`), with a slow push |
| `Cabinet` | `f`, `theme`, `modes` (`{at, mode}`), `titleScale` | body, marquee with title and bulbs, bezels, buttons, coin slot, tray |
| `Rebuild` | `f`, `at`, `dur`, `from`, `to` | a glowing scan line that rebuilds one cabinet into another, with sparks |
| `SlotReel` | `f`, `idx`, `spins` (`{start, stop, land, loops}`), `strip`, `glows` (`{at, end, color}`) | one reel; spins chain from wherever the last one stopped |
| `Payline` | `f`, `flashes` (`{at, color}`) | the line and arrows across the middle row |
| `ResultPanel` | `f`, `items` (`{at, text, color}`), `blinkAt` | LED words that change on the voice |
| `Lever` | `f`, `pulls`, `knob` | the pull handle |
| `FeedStream` | `f`, `at`, `count`, `every` | envelopes flying into the coin slot |
| `Payout`, `TrayPile` | `f`, `at`, `count` | envelopes spraying out of the tray, then resting in it |
| `Rays`, `Confetti` | `f`, `at` | jackpot light rays behind the marquee and falling confetti |
| `Shake` | `f`, `hits`, `amount` | the hit on every landing |

## Scene grammar

| Scene | Job | Machine | Timing |
|---|---|---|---|
| Hook | the risky habit | close on the machine, envelopes fly into the coin slot, panel asks the question | stream on the "all" word |
| Gamble | name it a gamble | pull back to the full machine, bulbs race, panel calls it a gamble | on "gamble" |
| Pulls | the failures | three pulls; each lands three losing symbols, red payline, red blink, buzzer and shake | lever on the pull word, last reel on the failure word |
| Rebuild | the turn | the scan line rebuilds the cabinet as MAIL INFRA, room turns blue, panel says it is setup, not luck | sweep on the brand name |
| Fix | the solution | camera on the reels, each reel lands one fix symbol with a green glow | each reel on its fix word |
| Jackpot | the payoff | one more pull, three INBOX symbols, bulbs race, rays, envelopes spray out, confetti | INBOX on its word, hold 30 frames |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

## Writing a script for this style

- 30 to 45 words. Gambling words carry it: pull, lever, luck, jackpot, every time.
- Three failures at most, each a single panel word of at most 8 characters (SPAM, BLOCKED, BOUNCE).
- Three fixes, one per reel; the panel word for each at most 13 characters (ALAG DOMAINS, SAFE LIMITS).
- Leave at least a second between the last fix word and the jackpot word so the final pull has room to spin.
- No numbers: never a payout amount, a credit counter or a lucky seven.

## Variations

- A prize wheel instead of reels: the same cabinet with one big wheel behind the glass.
- A claw machine: the claw grabs SPAM twice, then the rebuilt machine grabs INBOX.
- Two machines side by side: the gamble machine loses while the Mail Infra one wins on every pull.
- Topics that fit: shortcuts versus process, buying lists, "growth hacks", any luck versus system story.

## Sound

`05-chip` as envelopes go in, `11-bell` on the gamble word, `15-clunk` plus `15-whir-short` for each pull, `09-buzzer` on every losing landing, `15-sweep` for the rebuild, `11-lock1`, `11-lock2`, `11-lock3` as each fix reel locks, `10-chime` plus `11-bell` plus `10-rack` for the jackpot, `05-sting` on the end card.

## Checks

- Each reel's last `stop` lands on its word; the first two reels stop 12 and 6 frames earlier.
- Panel words fit: count characters, at least 56 px after the auto size.
- The marquee title stays inside the glass (ten characters at most, or pass a smaller `titleScale`).
- Payout envelopes never cover the INBOX panel word.
- The jackpot holds at least 30 frames before the end card.

## Pitfalls

- `reelPos` chains spins: a spin's start position is wherever the previous one stopped, so keep spins in time order and never overlap them on one reel.
- A spin shorter than about 16 frames with two loops blurs into a smear; use `loops: 1` for short spins.
- `Rebuild` renders two full cabinets while it runs; draw reels, panel and lever after it so they are not clipped.
- The lever sits outside the cabinet on the right; a camera centred left of 520 at scale above 1.15 crops the knob.

## Premium kit

`studio/src/v4/kits/mela-slot-pro.tsx` rebuilds the device as a lit 3D place in three.js: a vintage brass and red lacquer slot machine at an Indian night fair, under one warm key light from the top left, with marigold garlands on the cabinet edges and the marquee arch, chasing bulbs that glow softly (no strobing), a striped tent wall, string lights and out of focus fair lights and a turning wheel behind. The camera works close: the glass reel window and the chrome lever fill the frame. Reels are real drums behind glass with a shader motion blur that follows their speed, a backward kick when the lever drops, and a weighted overshoot and settle when they stop. The marquee is a painted trivision sign whose slats turn in a wave to change the message, so the call to action is painted on the machine itself at hero size. Use it instead of `kits/slot.tsx` for new reels; build to `motion-build`.

Example reel: `reels/85-hinglish-slot-machine/` (composition `KismatKaKhel`, code in `studio/src/v4/reel85`). Hook: the lever is already down and the reels are a blur under DAAV LAGAO. An envelope stack is pushed into the coin slot engraved with the main domain, then three pulls land SPAM, BLOCKED and INVOICE, and an invoice slides down a brass chute into a SPAM bin. The camera cranes up to the KISMAT marquee, which dims on "nahi chalta". The lower door swings open on a wiring board: three sending domain plates flip down and cable up to the reels, a WARM-UP gauge climbs in daily steps and a flyball governor stops at a SAFE LIMIT ring. The door shuts, the reels wear domain labels, the coin plate now reads safe, and every spin lands INBOX; the jackpot lands REPLY, pours envelopes into the tray and a reply card springs up out of it. The marquee slats turn to the logo and then to the call to action.

| Component | Props | For |
|---|---|---|
| `MelaStage` | `f`, `cam` (`pos`, `tgt`, `fov`, `roll`), `mood`, children | the canvas: fair background, tent, string lights, bokeh, wheel, ground and petals, key light with soft shadows, rim and fills |
| `SlotMachine` | `f`, `mood`, `m` (`MachineState`), `domains`, `labels`, `shake` | the whole cabinet: front with painted borders, crown, bulbs, garlands, and every part below |
| `MachineState` | `reels`, `sign`, `lever`, `door`, `gleam`, `locked`, `labels`, `payline`, `paylineLevel`, `comp`, `faces`, `turn` | one object per frame that drives the machine |
| `reelLook(f, spins, rest)`, `landOn(strip, sym, after, loops, pick)` | `Spin`: `start`, `stop`, `land` (tile position) | drum position and speed with kick, blur and settle; a landing position for a symbol at least `loops` turns away |
| `PROBLEM_STRIP`, `FIX_STRIP`, `Sym` | `env`, `flower`, `diya`, `star`, `spam`, `blocked`, `invoice`, `inbox`, `reply` | painted tiles; a reel look can add a coloured `edge` per sending domain |
| `ResultSign` | `text`, `color`, `level` | the lit glass sign under the reels, sized to its text |
| `Lever`, `leverAngle(f, pulls)` | pull frames | the chrome lever with a red knob, a six frame drop and a damped spring back |
| `Door` | `open`, `gleam`, `locked` | the lower front door with the coin plate; `locked` covers the slot with a green safe tag |
| `Compartment`, `CompState` | `plates`, `cables`, `dial`, `days`, `gov` (`spin`, `rise`, `limit`), `lamp` | the wiring board behind the door: domain plates, cables, the WARM-UP gauge and the governor |
| `Trivision`, `triTurn(f, changes, stagger, dur)` | `faces` (three `FaceArt`), `glow` | the turning marquee; `kismatFace`, `logoFace`, `offerFace` are ready faces |
| `FeedStream`, `Payout`, `ReplyCard`, `InvoiceCard`, `Chute`, `SpamBin` | frames, poses | envelopes into the slot, envelopes out into the tray, the reply popping from the tray, the invoice and the bin |
| `MOOD`, `mixMood` | `fair`, `lose`, `dim`, `fix`, `win` | light levels for bulbs, marquee, reel lamp, key and rim |
| `MelaCaptions` | `f`, `lines` (optional `y` per line) | dark caption pill with a brass edge, near the top of the safe band |

Coordinates are metres with the cabinet front at z 0 and the floor at y 0 (`M` holds every position): window 1.2 wide at y 2.25 to 2.91, sign under it, door 0.86 to 1.76, tray at 0.36, marquee centre at 3.98. A 40 degree lens about 3.7 away frames the window and sign at full width; a 3/4 view from the right adds the lever.

Rules that keep it working: every frame comes from `words.json`; the last reel stops on the result word and the other two 6 frames earlier; swap a reel strip only while the window is off screen; keep sign text short (it shrinks to fit); captions sit near the top of the safe band so they never cover the window or the sign, and hide while the sign shows the same word; the call to action is painted on a marquee face, never overlaid.
