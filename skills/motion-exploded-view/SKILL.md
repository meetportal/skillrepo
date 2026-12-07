---
name: motion-exploded-view
description: Build a voiced product-engineering exploded-view reel (1080x1920, 30 fps) in Remotion with @remotion/three and no footage. A sleek closed "sending unit" (a housing and a lid) sits on a soft cream studio floor; the lid lifts, then the layers rise out of the housing from the bottom up as the voice names them, with chip labels on leader lines and a section title at the top; then everything sinks back into the housing, the lid clunks shut and a light sweeps across before the cream end card. Use for "what is inside your setup" explainers where the product is a stack of parts (domains, inboxes, authentication, limits), in Hinglish or English.
---

# motion-exploded-view

Reference build: `reels/15-hinglish-exploded-view` (composition `ExplodedView`, code in `studio/src/v4/reel15/`, entry `studio/src/v4/reel15/entry.ts`). Style reference: `research/untrusted/r3/sheets/exploded-view.jpg` (ideas only).

Build: `GL=swangle ENTRY=src/v4/reel15/entry.ts OUT=out/v4 MUSIC=studio/public/music/hear-what-they-say.mp3 MUSIC_START=108 MUSIC_DB=-10 tools/build.sh 15-hinglish-exploded-view ExplodedView mailinfra_reel15_exploded-view_hinglish 15.5`. Stills need `--gl=swangle`. About 7 s per half-scale still on the shared CPU box.

## The look

- Light studio, not dark: a cream-to-warm-grey CSS backdrop with a soft floor band behind a transparent `ThreeCanvas` (alpha, ACES tone mapping, dpr 1), a shadow-only floor plane plus a radial contact shadow that spreads as the stack lifts.
- Lights: a cream hemisphere light, one warm key with a 1024 shadow map, a cool fill and a white rim from behind. No environment map, no transmission, no glass.
- Materials: anodized parts are `MeshPhysicalMaterial` (metalness 0.45, roughness 0.3, clearcoat 0.5); trays are satin (metalness 0.05, roughness 0.55). Brand blue domain plates, cream inbox modules with a warm emissive glow and additive glow sprites, a graphite auth plate with three metal rings, a white limiter plate with a dial (green, amber, red arcs and a needle), a navy lid carrying the official white logo as a canvas texture and a pulsing green LED strip.
- Type: 2D overlay. A section title is always on screen top left at y 290 (Lora italic kicker plus Poppins 800), short chip labels alternate left and right per layer on 4 px leaders that draw on from a 10 px dot on the layer, SPF, DKIM and DMARC as green chips. Only the active layer's chip is at full strength.

## Recipe

1. Layout is one function of the frame (`layout.ts`): an open-top housing sits on the floor and holds the four layers; each layer's base is the housing floor plus the layers below plus the open fraction of each gap. The lid half-opens on "Dekho" first, then each gap opens with a back-out overshoot as its layer is named. The close runs top first, 5 frames apart: the layers stack up, sink into the housing, and the lid lands last.
2. The camera orbits about 26 degrees (inOut) between the lid opening and the close, pushes in on each layer for about 1.5 s after it is named, follows the stack height and is held back once the stack is complete; the stack stays centred.
3. Labels project their 3D anchor every frame (`corner`) and sit in the gap above their layer on alternating sides, clamped to x 72 to 900.
4. Each layer does its own thing on its word: the domain slab splits into three plates on "alag alag", inbox modules warm up, each ring stops wobbling and locks green with a pin dropping in on SPF, DKIM and DMARC, the dial needle swings from red into the safe zone with overshoot.
5. Reassembly on "Safe domains": layers slam down top first with clicks and sink into the housing, the lid lands with a clunk and a deep thunk, a point light sweeps across the lid, then the end card dissolves in while the last title exits (`endcard.tsx`).

## Sound

`sfx.py` synthesizes a two-part mechanical click, a servo whir (long and short), a whoosh, a low thunk, a lock clunk (pitched thud plus metal partials), a ring tick, a shimmer sweep, a sting and a hit; every layer separation gets a whoosh, a clack and a thunk; `cues.py` places them from the same beat constants as `timing.ts`.

## Pitfalls

- Labels for neighbouring layers overlap as soon as the gaps are under about 130 px on screen; always run the de-overlap pass.
- Distance tied only to stack height makes the closed unit at the end much bigger than at the start; hold the distance after the stack is complete.
- Keep the stack below the headline band (target height shifted up as the stack grows) or the lid runs into the second headline line.
- `@remotion/three` stills fail with a WebGL error under plain swiftshader; use swangle.

## Files

| Piece | File |
|---|---|
| Beat constants | `studio/src/v4/reel15/timing.ts` |
| Layer layout, camera, projection | `studio/src/v4/reel15/layout.ts` |
| Studio, lights, housing, layers, lid logo texture, sweep light | `studio/src/v4/reel15/scene.tsx` |
| Section titles, chip labels, backdrop, end transition | `studio/src/v4/reel15/index.tsx` |
| End card | `studio/src/v4/reel15/endcard.tsx` |
| Script, pauses, sfx, cues, shots | `reels/15-hinglish-exploded-view/` |
- A stack with no housing has nowhere to close into: the inner parts peek out of the sides and split pieces splay. Build the product as a housing plus lid and re-align every part before it sinks back.
- Never let a part exist where it would poke through a closed lid (the ring pins), and never swap geometry on one frame; lift the lid first, then raise the internals.
- A screen-blended 2D sweep with a clip rectangle can composite as a lighter box over the canvas; do light sweeps with a moving 3D light.
- One camera angle for the whole build reads as static: orbit 15 to 25 degrees and push in on each named layer.
- Keep a section title on screen throughout and only the active label at full strength; a growing column of labels crowds the frame.
- Leaders under 4 px vanish at phone size.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 15 --id <NN>-<language>-<slug> --comp ExplodedViewNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: a sleek closed unit on a cream studio floor, the lid lifts, layers rise out bottom up as the voice names them, chips label each layer, then reassemble.
- Change for the new idea: the unit, the layer names and order, the chip labels.
- Scene grammar: closed unit hook; lid lifts; one layer per spoken part; a full exploded view; reassemble; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: a question about what is inside, then four to six named parts; at most 50 words.
- Variations: unit shape and colour, number of layers, chip style.
- Fits: what is inside a product, stack explainers, feature anatomies.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.
