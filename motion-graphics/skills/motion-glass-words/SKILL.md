---
name: motion-glass-words
description: Build a dark, voiced 3D "glass words" reel (1080x1920, 30 fps) in Remotion with no footage. One lit glass hero object per shot under a huge Poppins Black word that the glass refracts, Lora italic kickers, springs, varied camera cuts (push, match cut, tilt, pull, side whip) with a light streak, and a bloom into the cream end card. Use for Mail Infra explainer reels in English or Hinglish, or any brand that swaps in its own brand.json.
---

# motion-glass-words

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/03-english-glass-words` (composition `GlassWords`, code in `studio/src/v3/reel03/`). Research: `research/r3-references.md`; review history in `research/review-log.md`. The pipeline (script, voice, shot list, render, QA, mix, export, blind review loop) is the one in `skills/motion-kinetic-type/SKILL.md`; build with `OUT=out/v3 CONC=4 MUSIC_DB=-9 MUSIC=... tools/build.sh <reel> GlassWords <name> <cover s>`.

## Kit (`studio/src/v3/`)

| Piece | File | What it does |
|---|---|---|
| springs, easing | `motion.ts` | closed-form damped spring: `heavy` (1 Hz, 0.62), `pop` (2.3 Hz, 0.42), `snap`; `expoOut`, `expoIn`, `inOut`, `drift` (sum of slow sines) |
| `GlassCanvas`, `useGlass`, `Glow` | `glass.tsx` | ThreeCanvas with AgX tone mapping and a PMREM studio of softboxes (key, strip, rim, front); transmission glass with dispersion, iridescence, clearcoat and an optional inner emissive; additive glow sprites |
| `Word3D` | `word3d.tsx` | per-glyph 3D word from a canvas gradient; entrances `slam` (whole word 1.3 to 1), `flip`, `rise`; exits `flipOut`, `drop`, `fade`; sheen sweep; opaque with alpha-to-coverage once landed so the glass refracts it |
| props | `props.tsx` | `Backdrop3D` (the backdrop must be inside the scene or glass refracts black), fading grid `Floor`, `Horizon` glow, `GlassEnvelope`, `GlassTile`, `Ring` |
| stage | `stage.tsx` | light `Shafts`, `Dust`, `Vignette`, `Streak` (anamorphic flare at a cut), `Kicker` (Lora italic, parts with their own start frame) |

## Rules the reviews proved

- Glass needs something bright behind it: put the haze of the backdrop behind the object, and add a small emissive so it never reads as black plastic. Too much emissive turns glass into clay.
- One idea and one big word per shot; the object overlaps the lower part of the word so the word refracts through it. Keep words inside 85 % of the width.
- Slams scale the whole word, never per letter (letters overlap into junk words). The old word finishes leaving at least 9 frames before the next arrives.
- Vary the cut: push with streak, a match cut on the same object (same position, same drift seed, camera continuous), tilt up, pull back, side whip. Never the same move six times. Every move gets its own whoosh.
- Frame 0 has the big word and the object on screen. Objects enter from inside the frame, never from off-frame into an empty shot.
- Keep the scene low: camera target raised so objects sit around y 1000 to 1300 and kickers at y 560.
- Into the cream end card: bloom to cream, the card background is solid from its first frame and only its content dissolves in; a riser and an impact on the bloom, a CTA press with a sting.
- Render the intermediate at crf 6 and encode with `-tune grain`, with grain at about 17 %, or the glows band.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 03 --id <NN>-<language>-<slug> --comp GlassWordsNew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: one glass hero object per shot under one huge word it refracts, Lora italic kicker, a different camera move per cut, bloom into the end card.
- Change for the new idea: the word per shot, the glass object per shot, the kicker lines.
- Scene grammar: one shot per sentence: object plus word; a turn shot with the brand; the fix shots; bloom to end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 6 to 8 short sentences, each with one hero word of 4 to 8 letters; at most 50 words.
- Variations: object library (envelope, shield, key, globe), colour of the light, cut order.
- Fits: bold one-word statements, manifestos, product values.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.
