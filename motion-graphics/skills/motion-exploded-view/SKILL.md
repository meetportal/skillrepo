---
name: motion-exploded-view
description: Make voiced 3D exploded-view reels (1080x1920, 30 fps) in Remotion with @remotion/three and no footage. A big colourful product made of stacked modules sits on a light technical studio floor; it explodes vertically from the inside out while its base stays fixed, then the camera names one module at a time with a big callout card on a leader line while the other modules dim, each module showing what it does (domains split, inboxes warm up, shields stand and lock, a dial swings into the safe zone), and on the payoff everything slams back together at once before the end card. Use for "what is inside your setup" explainers, stack and anatomy explainers and feature breakdowns where the product is a pile of layers, in Hinglish or English.
---

# motion-exploded-view

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The stack is the argument: every module is one part of the setup the voice names, its position in the stack follows the script ("neeche", "uske upar", "sabse upar"), and the module itself acts out its job when it is named. New ideas need new modules and new jobs; the plinth, the trays, the explode, the callout card and the slam stay.

Starter: none. The example reel is the reference: start a new reel with `python3 tools/new_reel.py --from 63 --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README.

Example reel: `reels/63-hinglish-exploded-stack/` (composition `ExplodedStack`, code in `studio/src/v4/reel63`, kit `studio/src/v4/kits/exploded.tsx`), voiced with the voice-over of reel 15.

## Design system

| Token | Value | Use |
|---|---|---|
| Paper | `EX.paper` `#EDF1F7` to `EX.paperWarm` `#F7F3EC`, 90 px grid lines at 7.5 percent, a soft white glow and vignette (`Backdrop`) | the studio; the grid fades out at the floor line |
| Housing | `EX.navy` `#1C2C5C` gloss, `EX.trim` `#9CC3FF` light seams, a green LED | the fixed plinth (with "Mail Infra" and the envelope mark on its front) and the cap |
| Domains | `TONES.domains` blue `#2F7FD3`, globe icon | white tiles with a globe on each |
| Inboxes | `TONES.inboxes` orange `#EE8A34`, flame icon | inbox blocks that warm from cold grey to glowing cream with flames |
| Auth | `TONES.auth` green `#2FBF8F`, shield icon | shields that stand up and lock green with a check |
| Limit | `TONES.limit` yellow `#F2BE1E`, gauge icon | a dial that leans up, needle from red into green |
| Brand | `TONES.brand` brand blue, mail icon | the Mail Infra callout |
| Dimmed | `EX.dimTo` `#E4E8EF` | other modules mix 60 percent toward it while a callout is up |

- Every module has its own colour, its own icon (on the tray front and in the callout disc) and its own content, so no two layers look alike.
- Materials: trays and housing are clear-coated gloss (`useSkin("gloss")`), tile tops and the dial face ceramic, warm parts use an emissive glow. Room environment at 0.42 for reflections, neutral tone mapping, a 2048 shadow map so upper modules shade lower ones.
- Type: callout cards are white, radius 34, a 92 px icon disc in the module colour, a Lora bold italic kicker at 46 px in the deep tone, the name in Poppins ExtraBold 74 px, a 14 px colour bar at the bottom. Headlines (hook and payoff) are Poppins ExtraBold 100 to 124 px centred at `y` 290 with a Lora italic orange line under them.
- Motion: explode with a back-out overshoot over 24 frames, staggered 4 frames per ring from the centre gap outward; reassembly all at once in 9 frames (expo in) with a small bounce; leader lines draw in 7 frames, the card follows 5 frames later; text lines mask up on their words.

## Layout

The world origin is the centre of the plinth on the floor. Parts are stacked by `partY` from `PLAN.heights` (plinth 0.5, four trays 0.26, cap 0.18) plus `PLAN.gap` (1.08) times each gap's open amount. Exploded, the column runs from about `y` 330 to 1610, two thirds of the frame. During callouts the camera view offset moves the stack right (`sx` 172), so the stack fills `x` 470 to 1010 and the card sits in `x` 64 to 484 at the height of its module (pass `cy` to lift it off neighbours). Closed, the unit fills about three quarters of the width under the headline (`sy` 120 to 170).

## Components (`studio/src/v4/kits/exploded.tsx`)

| Component | Props | For |
|---|---|---|
| `ExplodedStage` | `cam`, `spread`, children | transparent `ThreeCanvas`, lights, environment, floor shadow and contact shadow |
| `camAt`, `project` | `f`, keys (`{at, dur, yaw, pitch, dist, ty, sx, sy, fov}`); `cam`, world point | eased camera between keys; the screen point of a 3D anchor for callouts |
| `partY`, `gapOpen`, `closeK`, `stackTop` | `f`, `plan` (`heights`, `gap`, `openAt`, `stagger`, `dur`, `closeAt`, `closeDur`) | inside-out explode, all-at-once reassembly |
| `Plinth` | `w`, `d`, `h`, `dim`, `f` | the fixed base with the brand plate and LED |
| `Tray` | `w`, `d`, `h`, `tone`, `dim`, children | one module: coloured tray, icon on its front, content on its floor |
| `Cap` | `w`, `d`, `h`, `dim`, `f` | the lid with the envelope mark and seams |
| `DomainTiles` | `split`, `dim` | tiles that slide apart on "alag alag" |
| `InboxBlocks` | `warm` (per block), `dim`, `f`, `face` (camera yaw), `flames` | blocks that warm up with flames facing the camera |
| `ShieldBadge` | `text`, `lock`, `stand`, `dim`, `x` | a shield that stands up and locks green |
| `Dial` | `value` (1 red, 0 green), `stand`, `dim`, `lean` | a gauge that leans up and swings |
| `Axis` | `from`, `to`, `dim` | the dashed centre line showing the explode axis |
| `SweepLight` | `k`, `y` | a moving point light across the closed unit |
| `Callout` | `f`, `at`, `out`, `anchor`, `cy`, `tone`, `kicker`, `lines`, `sub` | the one big label with dot, ring and leader line |
| `Headline`, `Backdrop`, `Icon`, `useSkin`, `useDecal`, `iconTex`, `useWordTex`, `useBrandTex` | | headlines, studio, icons, dimmable materials and canvas textures |

## Scene grammar

| Scene | Job | Stack | Timing |
|---|---|---|---|
| Hook | the question | closed striped unit spins in, big, headline above | first word |
| Explode | "look inside" | gaps open from the centre outward, base stays put, camera pulls back and starts a slow orbit | the "look" word |
| Modules | one part per sentence | the callout for the named module, others dimmed, the module acts out its job on its word, camera nudges toward it | kicker on the position word, the job on its word, at least 1.5 s per card |
| Brand | who builds it | all modules lit, callout on the brand plate of the base | brand name |
| Payoff | it is one product | every gap closes at once, clunk, camera pushes into the closed unit, light sweep, headline | the "stack" word |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | `END_AT = t(<url word>) - 6` |

## Writing a script for this style

- A question about what is inside, then three or four parts named bottom to top with position words (below, above that, on top), then who builds the whole stack, then the benefit and the URL; at most 50 words.
- Each part has a visible job: something splits, warms, locks or settles on its word.
- Card names at most 7 characters a line at 74 px (DOMAINS, INBOXES, DMARC); kickers at most 14 characters a line, two lines at most.
- No numbers on cards or dials.

## Variations

- Different module count: change `PLAN.heights`; the inside-out stagger follows the centre of any stack.
- Cards on the right: `side="right"`, `x` about 596, `sx` negative.
- A missing module: leave a gap empty during the explode and slide the module in from the side as the fix before the slam.
- A dark product shot: keep the trays bright and darken only the backdrop; never make the modules dark.
- Topics that fit: what is inside a setup, the layers of email authentication, a sending pipeline, any product anatomy.

## Sound

`15-whir-short` under the spin-in, `15-whoosh` and `15-whir` on the explode with three `15-click` lands for the three rings, `15-tick` plus `05-pop` for each callout, `06-slide` for the domain split, `10-swell` for the warm-up, `08-lock` for each shield, `15-whir-short` and `15-click` for the dial, `05-bloom` for the brand, `14-whoosh` into the slam, `15-clunk` plus `15-thunk` on the landing, `15-sweep` for the light, `10-chime` on the benefit, `05-sting` on the end card.

## Checks

- Exactly one callout on screen at a time and each held at least 1.5 s; the other modules dimmed while it is up.
- The column stays inside `y` 250 to 1650 and `x` 60 to 1020 in every frame of the callout phase; the card never covers its own module.
- Anchors sit on the specific thing the card names (a tile, a block, the edge of a shield, the dial), not on the dot of another icon.
- The headline after the slam appears only once every part has landed.
- Stills of every beat and every handoff between cards.

## Pitfalls

- Uprights (shields, dial, flames) must fold or fade before the gaps close (`fold` in the reel), or they poke through the module above.
- A camera move that starts before the slam crops the still-open column; key the payoff camera at `CLOSE` with a duration close to the slam.
- An SVG logo drawn into a canvas texture can arrive after the frame is captured; draw the brand plate on canvas with the loaded font (`useBrandTex`).
- Three's soft shadow mode is gone; use `shadows` on the canvas.
- Stills of `@remotion/three` need the GL flag `stills.mjs` already sets; run one stills job at a time.
