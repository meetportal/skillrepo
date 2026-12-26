---
name: motion-clay-stopmotion
description: Make voiced claymation reels (1080x1920, 30 fps) in Remotion with no footage, for any topic. A matte plasticine character (Pip, a clay envelope with boots, arms and a wax seal nose) lives on one tiny felt set under a warm key light; everything moves on twos with a per-pose surface boil, fingerprints and tool marks, volume-keeping squash and stretch and soft contact shadows. The story runs in one set: the character suffers the problem (falls into a SPAM bin), the fix is built piece by piece (new houses, a warm-up headband, a gauge), then the character hops into the INBOX. Use for character stories, before and after, "a day in the life" explainers, in Hinglish or English.
---

# motion-clay-stopmotion

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

The set is the argument: the character is the email (or the user), the props are the causes and the fixes, and one hop shows the outcome. New ideas need new props and a new obstacle; the felt floor, sky backdrop, clay material, stepped timing, caption plaque and Pip stay.

Starter: `studio/src/v4/starter-clay-stopmotion/` (composition `ClayStopmotion`, sample English script in its `script.json`, placeholder word timings in `studio/public/vo/starter-clay-stopmotion/words.json`). Start a reel with `python3 tools/new_reel.py --from clay-stopmotion --id <NN>-<language>-<slug> --comp <Name>` and follow "Make a new reel in any style" in the README. Preview a script before voicing it with `python3 tools/sample_words.py reels/<id>/script.json --out studio/public/vo/<id>/words.json`.

Example reel: `reels/60-english-clay-stopmotion/` (code in `studio/src/v4/reel60`), voiced from the starter's sample script.

## What makes it read as clay (do not drop any of these)

1. **Stepped time.** Every animated value comes from `pose(f)` (on twos, 15 poses a second). The camera is stepped too (`camAt` steps its frame). Never animate from the raw frame; a smooth camera or a smooth hop over clay looks like CG.
2. **Boil.** `clayMat` patches the vertex shader: a fixed per-object lump (imperfect geometry) plus a small noise displacement whose seed changes every pose (`setBoil`, six seeds in rotation). Normals are rebuilt from the displaced surface, so the shading boils with the silhouette. Big shapes stay stable; only the skin shifts.
3. **Fingerprints and tool marks.** `clayPrints()` builds one procedural normal map (thumb prints with ridges, three modelling tool drags, grit, soft dents). Every material gets its own random offset and rotation of it, so prints never repeat on neighbours.
4. **Matte material.** `MeshPhysicalMaterial` with `diffuseRoughness` 0.85, roughness about 0.74, low specular, a faint sheen a little lighter than the base, emissive at 6 percent of the base colour (fake subsurface), and a soft room environment.
5. **Hand placement.** `Placed` adds a sub-pixel offset and rotation per pose, seeded per object. Wrap every prop in it.
6. **Light.** One warm key from front-left with soft shadows, a cool hemisphere fill, a warm bounce from the front, contact shadow blobs (`ContactShadow`) under everything that touches the floor, and an exposure flicker of about 2 percent per pose.
7. **Squash and stretch.** `squash(s)` keeps volume (`y = s`, `x = z = 1 / sqrt(s)`); `hop` anticipates (squash to 0.8), stretches in the air and lands at 0.72 then settles at 0.97, a slight permanent dent. Below `s` 0.6 `squash` scales uniformly, so pops and shrinks never explode sideways.
8. **Miniature lens.** `Miniature` blurs the top and bottom bands and adds a warm vignette, like a tilt-shift on a tabletop set.

## Design system

| Token | Value | Use |
|---|---|---|
| Felt | `CLAY.felt` `#8C8376`, felt normal map, sheen | the floor; it runs to every edge |
| Sky | `CLAY.sky` `#7DB7D9` | painted card backdrop with a cove, never empty: hills, sun, clouds |
| Cream | `CLAY.cream` `#F2E6D0`, flap `#DCC6A2`, seal `CLAY.terracotta` | Pip |
| Palette | terracotta `#C8553D`, mustard `#E1A93B`, teal `#2F8F83`, plum `#6B3E5E`, moss `#7A9A4A`, pink `#E39486` | props and houses; muted, warm, never neon, never pure white or black |
| Problem | `CLAY.plum` bin, `CLAY.grey` `#A79D93` sad envelopes, `CLAY.red` letters | spam, the crowd |
| Fix | `CLAY.teal` crate, `CLAY.green` gauge zone, flags | inbox, safe |

- Type: the caption plaque (`ClayCaption`) is a lumpy cream slab with grain, Poppins Black 76 px, ink or one accent colour (red for SPAM, brand blue for Mail Infra, teal for inbox). It pops on twos with squash and boils through an SVG displacement filter that switches seed every pose. Labels on props are `Letters` (canvas lettering on a clay plate), at least 0.42 world units wide so they read at about 60 px.
- Motion: hops 12 to 18 frames, pops 8 to 12 frames (overshoot to 1.18), the camera eases between keys over 24 to 30 frames, all stepped. Nothing holds perfectly still because the boil never stops.

## Layout

World units: floor at `y` 0, backdrop at `z` -2, camera looking down about 27 degrees. Stack the set in depth, which suits a vertical frame: houses at the back (`z` -0.6 to -0.8, top third of the frame), the character in the middle (`z` -0.2 to 1.1), the big problem prop at the front (`z` 1.5, lower third). The wide shot is `pos [0, 2.5, 4.4]`, `look [0, 0.45, 0.4]`, `fov 38`: at that framing keep props inside `x` -0.7 to 0.7 at the front and -1.0 to 1.0 at the back. The caption plaque sits at screen `y` 280 over the backdrop; keep the sun and clouds below world `y` 1.4 so they stay in frame under it. Hero close-ups put the camera about 2.3 units from Pip (Pip about 800 px wide).

## Components (`studio/src/v4/kits/clay-stopmotion.tsx`)

| Component or helper | Props | For |
|---|---|---|
| `ClayStage` | `f`, `cam` (`CamKey[]`: `at`, `pos`, `look`, `fov`, `dur`), `warm` 0 to 1 | the three.js canvas, lights, environment, stepped camera, boil and flicker |
| `ClayFilters`, `ClayCaption`, `Miniature` | `f`, `items` (`{at, text, color}`), `outAt`, `top` | HTML layer over the canvas: boil filters, the plaque, lens blur and vignette |
| `Floor`, `Backdrop`, `Hill`, `Sun`, `Cloud`, `Stone`, `Tuft` | `position`, `scale` or `s`, `color`, `seed` | the set |
| `Envelope` | `tone`, `flap`, `seal`, `face` (happy, sad, shock, calm), `blink`, `look`, `wave`, `band`, `legs`, `arms`, `cheeks`, `seed` | Pip and any envelope extra (grey crowd: no legs, arms or cheeks, sad) |
| `House` | `w`, `h`, `d`, `wall`, `roof`, `door`, `windows`, `seed` | a domain; children ride on it |
| `Bin`, `Crate` | `lid`, `lift`, `label`; `flag`, `label` | the SPAM bin (lid drops from above when `lift` goes to 0, hidden when `lift` is 3 or more) and the INBOX crate with a flag |
| `Gauge`, `Flag`, `Heart`, `Letters` | `needle` 0 safe to 1 red; `color`, `sway`; `s`; `text`, `w` | limits, ownership, payoff, labels |
| `Placed`, `Squash`, `ContactShadow` | `seed`, `f`, `position`; `s`; `x`, `z`, `w`, `d`, `opacity` | hand placement, volume-keeping scale, soft contact |
| `pose`, `nudge`, `hop`, `land`, `pop`, `keyframes`, `squash` | | stepped motion helpers |
| `clayMat`, `blobBox`, `ball`, `rod`, `sausage`, `arc`, `turned`, `gable` | `clayMat(color, {seed, lump, boil, freq, prints, repeat})` | build new props: densely tessellated geometry so the boil shows |

## Scene grammar

| Scene | Job | Set | Timing |
|---|---|---|---|
| Hook | meet the character | close on Pip waving in front of the problem house, plaque names him | first word |
| Problem setup | the cause | stepped pull back to the wide set, the sun rises, the crowd jostles in the windows | on the time word ("every morning") |
| Decisive event | the failure | Pip hops along the stones, a big hop with a shock face, drops into the bin, the lid drops and the bin squashes, plaque turns red | landing on "spam" |
| Fix | the solution | the old house squashes flat, new houses pop one per word, flags on the domain word, the lid flies off and Pip hops out home | one prop per fix word |
| Fix details | each step | close-up hero for one step (headband and growing hops for warm-up), then wide for the next (gauge needle swings into green) | on each fix word |
| Payoff | the result | the bin shrinks away, the INBOX crate pops in its place, Pip hops in, flag up, hearts | landing just before "inbox" |
| End card | CTA | `EndCard reveal="dissolve" top={420}` | at the URL word |

The payoff rhymes with the decisive event: same spot, same hop, opposite result. Keep that rhyme in new ideas.

## Writing a script for this style

- 30 to 45 words told as a little story with a named character: "Meet Pip", "every morning", "so", "now".
- One problem prop and one payoff prop in the same place; at most three fix steps, each with a prop that can pop on its word.
- Plaque texts at most 22 characters a line, two lines at most, 3 to 6 words.
- No numbers anywhere: no counters, dates or day numbers on props.

## Variations

- A different character: a clay laptop, a clay mailbox, a clay founder; keep the envelope proportions (wide, flat, big eyes).
- Night set: deep blue backdrop, a clay moon, warm window lights in the houses.
- Seasons: the sun arc repeats for "every day", clouds rain clay drops for bad days.
- Topics that fit: deliverability habits, onboarding stories, customer journeys, "before and after you switched".

## Sound

Clay sounds only: `11-pop` when Pip appears and when props pop, `11-squish` on each hop, squash and headband, `11-plop` for landings and each new house, `11-thud` for the lid slam (the biggest accent, keep it alone), `14-whoosh` under big hops, `12-snap` for flags, `15-click` and `15-tick` for the gauge, `11-bell` plus `10-chime` on the inbox landing, `05-sting` on the end card.

## Checks

- Look at stills for the four clay tells: fingerprints visible on the hero, lumpy silhouettes, soft contact shadows, nothing glossy. If something looks like plastic, raise its `prints` and `lump`, lower `glow`.
- Every prop stays inside the frame in every camera key; the wide shot leaves no empty floor band larger than a quarter of the frame (add stones, tufts, flowers).
- The plaque never covers the character's face; lower a hop or move the look target.
- Pip is never inside another mesh: shrink Pip (`scale 0.8`, no arms) inside containers and hide him while a lid is shut.
- Text on screen at least 56 px; prop letters at least `w` 0.42.

## Pitfalls

- `squash` of a scale near zero used to make props explode sideways; it now scales uniformly below 0.6, so always pop through `squash` or `pop`, never by dividing by `Math.sqrt(s)` yourself.
- `keyframes` holds the last value: a lid rotation keyed open must be keyed closed again, or it hovers tilted later in the reel.
- A hinged lid standing upright behind a bin hides the whole back of the set; drop lids from above instead.
- Low-tessellation geometry (plain `BoxGeometry`, extrude caps) does not boil; use `blobBox`, `ball`, `sausage` and `turned`.
- The bin squash on impact scales only the bin; anything inside it pokes through unless it is hidden or inside the same `Squash`.
- `ThreeCanvas` needs `gl: "angle"` stills (already set in `stills.mjs`); each still takes a few seconds, render one batch at a time.

## Premium kit

`studio/src/v4/kits/claymation-town-pro.tsx` draws the same handmade claymation look entirely in 2D SVG, with no three.js and no CSS 3D, so it renders reliably at any concurrency. Every shape is plasticine: a soft superellipse, ellipse, rounded polygon or sausage whose outline is pushed in and out by a fixed per-object lump plus a boil that changes every drawing (three drawings in rotation, on twos), filled with a warm radial key gradient, a cool rim band on the upper right, a core shadow on the lower left, a soft gloss spot and a baked fingerprint and tool-mark relief. Depth is faked by draw order, a felt board that darkens toward the horizon, and blur on far and near layers.

Example reel: `reels/164-hinglish-clay-stopmotion/` (code in `studio/src/v4/reel164`, composition `PipKiKahani`). Start a new reel by copying that folder, renaming the composition in `entry.ts`, pointing `timing.ts` at the new `words.json` and rewriting the scene components in `index.tsx`; `sound.ts` builds `cues.json` from the same timing names.

Textures (public, generated in code, mounted once through `Preload` so the renderer waits for them): `claymation-town/prints.png` (tileable fingerprint, tool drag and pit relief as light and dark alpha) and `claymation-town/felt.png` (felt fibres).

| Component or helper | Props | For |
|---|---|---|
| `ClayStage` | `f`, `cam` (`s`, `x`, `y`), `shake`, `overlay` | one SVG with all defs, the stepped camera as an SVG transform, key, rim and exposure flicker overlays |
| `Clay`, `Rope` | `pts` or `line`, `color`, `d`, `seed`, `lump`, `boil`, `prints`, `rim`, `ao`, `gloss` | any plasticine shape; `Rope` is a sausage along a polyline (arms, posts, mouths, seams) |
| `superellipse`, `ellipse`, `chaikin`, `quad`, `sausage`, `crescent`, `scallop` | sizes and point counts | point builders for new props |
| `on2`, `drawingOf`, `keyed`, `ramp`, `pop`, `hopY`, `squashT`, `jit` | | timing on twos, overshoot pops, hops with anticipation and landing squash, volume-keeping squash, per-drawing hand jitter |
| `ClayText`, `Plate` | `text`, `size`, `color` or `plate` and `ink`, `posts`, `hang`, `minW` | clay letters (extruded, rounded strokes, prints on big sizes, per-letter jitter; `boil` adds a displacement edge, off by default) and signs on clay plates |
| `Backdrop`, `Felt`, `Cloud`, `Hill`, `Tree`, `Tuft`, `Pebble`, `Flower` | `horizon`, `night`, `d`, `seed` | the tabletop set; wrap far props in `cl-dof7` or `cl-dof11` and the front row in `cl-dof7` |
| `Envelope` | `face` (happy, smile, shock, sad, grumpy, proud, calm, worried), `hat`, `armL`, `armR`, `walk`, `squash`, `crowd`, `tag`, `tear`, `hold`, `body` | the hero (stamp hat, stubby arms, boots) and lighter crowd envelopes |
| `Person`, `ThoughtBubble` | `skin`, `hair`, `shirt`, `wave` | prospects and ideas |
| `Office` | `door`, `peek`, `rattle`, `sign`, `signPulse`, `small`, `smallText` | the main domain building with a roof sign, peeking windows and a small side sign |
| `FilterMachine`, `Gate`, `SpamBox`, `Mailbox` | `mood` 0 grumpy to 1 smiling, `look`, `chomp`; `open`; `lid`, `squash`, `labelY`; `flag` | the filter, its barrier, the spam box with a slamming lid, the inbox |
| `Cottage`, `Road`, `Sun`, `Moon`, `CounterFlag`, `Heart` | `squash`, `doorOpen`, `lit`; `line`, `width`, `reveal`; `value`, `at` | the fix: sending-domain cottages, a road that unrolls, day and night on wires, a counter flag |
| `ReplyCard`, `MailinfraMark`, `ClayCaption`, `Preload` | `name`, `subject`, `lines`; `words`, `hide` | the payoff card, the clay brand mark, a lumpy caption plaque, texture preloading |

Rules that keep it premium and stable:

- Animate only from `on2(f)`; never from the raw frame, the camera included. Pop and squash every entrance, and give each move an anticipation squash.
- Build characters in local coordinates and place them with a transform, so the fingerprint pattern rides with them instead of swimming.
- Labels at least 46 px on screen, inside y 270 to 1300; put the shop sign on the prop itself rather than on a separate post when three props share the frame.
- Keep crowd envelopes in `crowd` mode (no prints, rim or gloss) and cull them once they leave the frame; about forty on screen renders comfortably.
- Gradients are shared per colour (`ClayGradients`, mounted by `ClayStage`), fingerprints only go on shapes over about 120 px and the blur filters have bounded regions; keep it that way, since per-shape gradients, prints on small parts and unbounded blur push the GPU into tiled or half-drawn frames.
- No full-frame blend modes, no grain overlay and no CSS 3D; texture layers are plain alpha.
- Check a 150-frame real video for single-frame luma spikes at normal machine load; spikes that come and go with load are the shared GPU, not the scene, and the final render repairs them.
