---
name: motion-globe-arcs
description: Build a dark, voiced "globe arcs" reel (1080x1920, 30 fps) in Remotion with no footage. A dot-matrix night globe drawn from real coastlines, glowing great-circle arcs that launch, fall short in red or land with a pulse, one continuous camera that dives from orbit to the horizon and back, HUD pills on leader lines, a pacing meter, and top-left Poppins headlines with Lora italic kickers. Use for any "every message takes a trip" story: deliverability, routing, sending infrastructure, global reach.
---

# motion-globe-arcs

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/08-english-globe-arcs` (composition `GlobeArcs`, entry `studio/src/v4/reel08/entry.ts`). Same voice and mix pipeline as `skills/motion-kinetic-type/SKILL.md`. Render with
`bash reels/08-english-globe-arcs/make_bed.sh`, then `GL=swangle CONC=2 ENTRY=src/v4/reel08/entry.ts OUT=out/v4 MUSIC=out/v4/08-english-globe-arcs_bed.wav MUSIC_START=60 MUSIC_DB=-9 tools/build.sh 08-english-globe-arcs GlobeArcs mailinfra_reel08_globe-arcs_english 7.3`. Stills for checks need `--gl=swangle` (WebGL fails under plain swiftshader).

## Look

- Space `#040814`, ocean sphere navy with a view-space key light and a brand blue fresnel rim, additive back-face atmosphere at 1.16 R.
- Land is about 15k points on an equal-area lat/lon grid, sampled from a packed 720x360 bitmask of Natural Earth 110m land (`reels/08-english-globe-arcs/make_land.py` writes `land-mask.ts`, 43 KB). Dots are round point sprites sized in screen pixels, lit by the same key light and faded at the limb.
- Colour is meaning, never decoration: teal = mail in flight, red = spam, orange = warming, green = authenticated or safe, brand blue = sender domains.

## Kit (`studio/src/v4/reel08/`)

| Piece | File | What it does |
|---|---|---|
| `ll`, `landDots`, `arcCurve`, `quatFacing`, `slerpLL` | `geo.ts` | lat/lon to world, land dot field, great-circle arcs lifted by distance, a tangent-frame quaternion to lay rings flat on the surface |
| `KEYS`, `camAt`, `applyCam`, `project`, `camSpeed` | `camera.ts` | one camera path for the whole reel: keyframes of camera lat/lon/distance, look point, fov, roll and a pixel `shift` (via `setViewOffset`) that drops the globe under the headline; monotone cubic interpolation so holds never overshoot; `project` places DOM labels on 3D points |
| `ARCS`, `SENDERS`, `INBOXES`, `PAL` | `plan.ts` | every arc is data: from, to, launch frame, duration, fail, turn-red frame, keep trail, colour, lift, width |
| `GlobeScene`, `zoomOf`, `heatOf` | `scene.tsx` | globe, stars, arcs as tubes with a head/tail shader, impact rings, pins with heat, inbox glows, auth rings, dotted domain trails |
| `Headline`, `Leader`, `Pill`, `HeatBar`, `Meter`, `Chip` | `hud.tsx` | masked line reveals auto-fit to 920 px, leader lines that draw on before the pill pops, sending-pace meter with a safe band |

## Recipe

1. Script under 50 words with one image per sentence: trip, falls short, one domain burns, spread, warm, authenticate, pace, land.
2. Lay out shots as camera keyframes, not cuts: orbit wide for the idea, dive to a horizon close-up for the problem, whip back out (motion blur only on frames where `camSpeed` is high), close-up for detail, horizon again for pace, pull far back for the payoff.
3. Put every arc in `plan.ts` keyed to word frames (`t(i)`); fail arcs aim at an ocean point with high lift and turn red on the word that names the problem.
4. Probe framings with a throwaway bun script that calls `project` before rendering; keep the hero point between x 300 and 780 and below the headline.
5. Bundle once (`remotion bundle`) and render stills from the bundle for fast checks.
6. End: the globe pulls away and the cream end card opens as a circle from the globe's projected centre.

## Pitfalls found

- Plain Catmull-Rom tangents through "hold" keys overshoot by tens of degrees; the hero leaves frame. Use monotone (Fritsch-Carlson) tangents.
- World-sized pins, rings and tubes become giant pink discs in close-ups. Scale them by `zoomOf(f)` (camera altitude) and thin arc tubes in the vertex shader along their normals.
- Labels placed above the pin collide with the headline in close-ups; flip leader direction by zoom and by screen edge.
- Sixteen additive arcs at full brightness clip to white; keep the head gain near 1.1.
- Remotion entries must contain the literal `registerRoot` call.

## Pitfalls from the blind review (5.5/10, fixed in round 2)

- One blurred whip zoom between every shot read as a single trick and smeared the UI into grey bars. Mix a pin dive, hard cuts on bass hits with a colour flash, a push and a pull back; never put motion blur on HUD layers.
- Additive arcs shine straight through a soft gradient scrim. The headline band needs a near-opaque scrim (0.95 or more) down to the bottom of the text.
- Chips that slide on their own drift away from their 3D points: project every chip from its anchor on every frame and draw a leader.
- Land each headline segment on its own word (KEEPS EACH INBOX on "keeps", SAFE LIMIT. on "safe"), and start the first block before frame 0 so the hook is never an empty globe.
- Clamp every pill and chip to x 900 and fit headlines to 820 px from x 76.

## Sound

Synthesized in `reels/08-english-globe-arcs/make_sfx.py`: launch (band-pass noise sweep up plus a glide), land (two soft bells), fail (falling glide into a thud), whip, lock (two-note chime with a click), tick (pacing). Cue the launch on the word, the fail on "never land" and "spam", locks 8 frames after each of SPF, DKIM, DMARC, and ticks on every paced launch.
- Round 2 lessons: headlines need about 128 px with two words per line; a headline swap must never put two headlines in the same mask (exit in 4 frames ending exactly on the next entry); projected labels must be de-overlapped against each other and kept below the headline band; HUD panels enter only after the previous panel has left; use neutral yourbrand placeholder domains, never stock demo names.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 08 --id <NN>-<language>-<slug> --comp GlobeArcsNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: dot-matrix night globe from real coastlines, glowing arcs that launch, fall short in red or land with a pulse, one continuous camera, HUD pills on leader lines.
- Change for the new idea: the origins and destinations of arcs, which fail and which land, the HUD texts.
- Scene grammar: orbit hook; arcs failing for the problem; dive to the horizon for the cause; arcs landing for the fix; pull out; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 6 to 8 sentences about reach, sending, travel or spread; at most 50 words.
- Variations: arc colours, globe tint, which regions the camera visits.
- Fits: global sending, reach, delivery paths.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.
