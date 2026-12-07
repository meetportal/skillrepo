---
name: motion-clay-diorama
description: Build a voiced clay miniature reel (1080x1920, 30 fps) in Remotion with @remotion/three: a tilt-shifted isometric island where matte clay houses, envelopes, characters, locks and a gate act out the story on twos (stop-motion), with an orbiting camera, push-ins and a crane up into the sky for the end card. Use for Mail Infra explainers that compare one overloaded domain with separate warmed domains, or any SaaS story that reads as "a little world" (rooms, gates, queues, heaters), in Hinglish or English.
---

# motion-clay-diorama

Reference build: `reels/11-hinglish-clay-diorama` (composition `ClayDiorama`, code in `studio/src/v4/reel11/`, entry `entry.ts`). Voice: Bella (Hinglish), `tools/space_vo.py --gap 0.3`. Cues and shots come from `reels/11-hinglish-clay-diorama/cues.py` (keyed to the word timings, run it after any timing change). Build:

```bash
GL=swangle ENTRY=src/v4/reel11/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=62 MUSIC_DB=-12 \
  tools/build.sh 11-hinglish-clay-diorama ClayDiorama mailinfra_reel11_clay-diorama_hinglish 7.4
```

## Story shape

| Beat | Set | Camera |
|---|---|---|
| Hook "ghar kaisa hai?" | one house on a round grass island, envelopes start dropping in | high iso three-quarter, slow orbit |
| One room, one domain | envelopes pile inside the single room, the roof reddens with heat | push-in to the doorway |
| Toot jaata hai | crack lines grow and the roof halves split, then the walls topple outward with a bounce, the roof drops on the pile, dust bursts from the impact points, a dark vignette pulse and a 2 frame jolt | small pull-back on the hit |
| Mail Infra, alag domains | the old house squashes into the ground with a dust ring, three small rooms pop up with stop-motion squash, each with its own sign | orbit to the other side |
| Har inbox warm | an envelope character in each room turns from cold blue to warm peach and smiles as its heater coils glow | crane down to one room, sign fully in frame |
| SPF, DKIM, DMARC | an orange clay splat wipes to the gatehouse, three padlocks swing and snap shut on the words, yellow to green | straight-on, wide enough for all three labels |
| Safe limit | the gate slides open, envelopes leave one by one at an even pace, a dial needle settles in green | orbit right, dial inside x 900 |
| Payoff | everything on one island | wide high iso, then a cubic crane up into the pastel sky |
| End | `EndCard reveal="fade"` over the sky | the sky's cream and pale blue are the palette bridge |

## Kit

| File | What |
|---|---|
| `clay.tsx` | procedural clay bump map (blotches, thumb arcs, tool marks) on `MeshStandardMaterial` roughness 0.86; cached rounded boxes, spheres, lathes, prisms; `squash()` decaying squash and stretch; envelope, puff, tree, bush and cloud models |
| `set.tsx` | island, table, house (walls, gables, split roof, crack, sign on the door beam), envelope character with blink and smile, heater with emissive coils and heat rings, padlock with label plate, gate with sliding rails, dial, flying envelope arc |
| `scene.tsx` | camera keyframes (`pos`, `tgt`, `shift` view offset, optional fov), hemisphere plus warm key with a 2048 soft shadow map and two fills, sky dome shader, fog, the world driven on twos (`Math.floor(f / 2) * 2`) while the camera stays on ones |
| `index.tsx` | clay headline type (stacked text shadow for depth, gradient face, pop with squash and an accelerating squash-out), tilt-shift blur bands, orange splat wipe, end card |
| `palette.ts` | pastel brand-derived palette |

## Rules from the blind review

- A break must be a real mechanical event: pivot each wall at its base and topple it outward with a bounce, drop the roof, burst dust at the impacts, jolt the camera for 2 frames, and put a low thud under it. Never just squash the model.
- Small props must carry their identity at phone size: an envelope needs a dark V flap and a seal, and a pile must face the camera.
- Vary the title move by meaning (rise, crack, drop, stamp); one pop-from-nothing move for every title reads as a template.
- No milky full-frame flashes; use a dark vignette pulse.
- Frame so at least one full sign reads, and keep props that hang in front (locks) below the line of sight to the sign.
- Keep the end card on screen at least 3 s after it builds.

## Rules found while building

- Animate the world on twos and the camera on ones: it reads as stop-motion without the camera judder.
- Keep shadows to one caster at 2048 and modest sphere segment counts; CPU (swangle) renders about 2 to 4 s per frame here, so check with stills at half scale and render the full film once.
- Signs and labels must be readable whole: put signs on the door beam, under the roof eave, or the eave crops the top of the letters in every low shot.
- Frame for x 60 to 900: padlock labels and the limit dial clipped at the frame edge until the camera moved back about 1.5 units and the target shifted toward the dial.
- Headlines start at y 290 or lower; the Instagram top bar eats anything above.
- Say and show the brand once, big: "MAIL INFRA" in brand blue clay type lands on the spoken word, then the line continues with "ALAG DOMAINS."
- Smoke and dust puffs are translucent: end them before the next headline arrives or they sit behind the letters.
- Clear the last headline before the end card dissolves in, or the two sets of words double expose.
- Placeholder domains only on signs (`yourbrand.com`, `getbrand.co`, `trybrand.co`, `brandhq.co`); no numbers on the dial.

## Sound

`studio/public/sfx/11-*.wav`: plop (envelopes landing), crack, squish (house sinking, splat wipe), pop (rooms), bell (warm-up), click (locks), whoosh (camera moves), sting (end card pill).

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 11 --id <NN>-<language>-<slug> --comp ClayDioramaNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a tilt-shifted isometric clay island, matte clay props acting on twos, orbiting camera, push-ins, crane up to the end card.
- Change for the new idea: the houses and props per beat, the characters, what breaks and what gets fixed.
- Scene grammar: island hook; the problem acted by props; push-in on the cause; props rebuilt for each fix; crane up; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 6 to 8 sentences that can be acted by small objects; at most 50 words.
- Variations: clay palette, island shape, props (houses, shops, post offices).
- Fits: stories with places and movement, before and after towns.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.
