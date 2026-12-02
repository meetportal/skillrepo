# Round 3 references: code-drawn premium motion

Two references the owner sent on 2026-12-01, studied for reels 03 and 04. Downloads stay in `research/untrusted/r3/` (ignored); nothing from them is copied into the reels.

## 1. Zane Hoyer, a launch-film prompt walkthrough

https://www.youtube.com/watch?v=qgZsNSs5qX0 (5:53, about 157k views). The description links a public prompt doc with five prompts: a launch film from reference images, a 3D software promo, a premium SaaS launch, two talking-head reel prompts, and a sound design prompt.

What the finished pieces in the video look like (contact sheets at 1 fps):

- Two looks. Dark vertical reels: near-black tinted to one accent colour (green or blue), soft light shafts from above, one glossy glass hero object per shot (hourglass, knot, coins, arrow through rings), a huge condensed word with the object weaving through it, a small serif-italic kicker above and a tiny caption below. Light product films: off-white or pale tint, iridescent glass torus and frosted UI cards, a glass folder icon ("Any workflow → Done."), a search pill, toggles.
- Every shot has one hero idea and one big word. Nothing is a paragraph.

Rules from the prompts that we adopted:

- Springs, not tweens. Closed form damped spring; heavy objects about 1 Hz with damping 0.55 to 0.8, UI pops 2 to 2.6 Hz with damping 0.38 to 0.5. (`v3/motion.ts`: `heavy`, `pop`, `snap`.)
- Text rises out of blur, staggered; exits reverse with blur. Big words get a different move per shot: slam (scale 1.9 to 1 with blur), flip-up cascade, sheen sweep after landing.
- Something always moves: idle drift on every object (sum of slow sines), slow camera push, drifting dust, breathing light.
- Cuts are designed: the camera pushes forward and blurs out, a soft horizontal light streak in the brand colour flares at the cut, the next shot resolves out of it. A bloom to white carries a dark film into a bright finale.
- Glass needs something to refract. A studio environment of softboxes (key, strip, rim) gives the reflections; the backdrop has to live inside the 3D scene or the glass shows black.
- Interactions prove features: a cursor on curved eased paths, press squish, ripple ring, a visible state change (toggle flips, check draws, slider snaps into a safe zone).
- Sound: score the gesture once, not every element; sync the meaningful part of the sound; strongest accent only on the biggest moment.

## 2. Nafay 3D style library

https://nafay3d.com/ : 62 code-drawn styles (the site says 52 in places), each a full animation with sound, a preview and its source page. Families: Kinetic Type, Hand-Drawn, Screen and UI, Data, Talking Head, Illustrated, 3D (Three.js: clay diorama, glass icons, exploded view, product turntable, globe arcs, data city, iso cutaway and more), Retro, Shorts Format (quiz, top 5, tier list, chat story, versus, myth or fact), Edit Overlay, Character Story.

Previews studied: glass icons, product turntable, evidence board, myth or fact, clean tech, terminal, chat story, swiss grid, exploded view, globe arcs, creator motion, data city. Their 3D is built from extruded rounded shapes with `MeshPhysicalMaterial` clearcoat and coloured point lights, with UI drawn in canvas on top. Takeaways: one strong format per reel, a fixed type pair per style, numbers count, labels on leader lines, a takeaway card at the end.

## How the two new reels use this

- Reel 03 (`v3/reel03`, English): the dark glass-words look. Glass envelope, domain tile that heats and cracks, three tiles splitting, warming envelopes in rings, padlock with orbiting SPF, DKIM and DMARC chips, a gauge that springs into the green, an arrow rising through rings. Big Poppins Black words in 3D that the glass refracts, Lora italic kickers, push-blur cuts with a light streak, bloom to the cream end card.
- Reel 04 (`v3/reel04`, Hinglish): the light product-film look. Pastel off-white backdrop, one frosted glass card that morphs between states, a cursor that clicks Send, splits domains, starts the warm-up, flips SPF, DKIM and DMARC toggles and drags a limit slider into the safe zone, glossy pastel 3D envelope, folders and shield. Light body, so the cream end card no longer jars.
