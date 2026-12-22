---
name: motion-glass-ui
description: Build a light, voiced product-film reel (1080x1920, 30 fps) in Remotion with no footage. A pastel off-white world, one frosted glass card that changes state on every spoken idea, a cursor on curved paths that clicks, flips toggles and drags sliders, glossy pastel 3D icons (envelope, folders, shield) and centred Poppins headlines with Lora italic accents. Use for Mail Infra explainer reels in Hinglish or English, or any SaaS that swaps in its own brand.json.
---

# motion-glass-ui

> **Build to `motion-build`.** This skill supplies the device, the scene ideas and the code starting point. Where it names fonts, text sizes, colours, safe zones, an end card, a script length or stock sounds, `motion-build`, `motion-brief`, `motion-voice` and `motion-sound` win: no Poppins or Lora, no `EndCard`, no library music.

Reference build: `reels/04-hinglish-glass-ui` (composition `GlassUI`, code in `studio/src/v3/reel04/`). Research: `research/r3-references.md`; review history in `research/review-log.md`. Same pipeline as `skills/motion-kinetic-type/SKILL.md`; add sentence pauses with `tools/space_vo.py --gap 0.3`, then `OUT=out/v3 CONC=4 MUSIC_DB=-11 MUSIC=... tools/build.sh <reel> GlassUI <name> <cover s>` (renders in about 45 s).

## Kit (`studio/src/v3/reel04/`)

| Piece | File | What it does |
|---|---|---|
| `LightBackdrop`, `Headline`, `MorphGlass`, `Cursor`, `Row`, `Toggle`, `Pill`, `Status`, `Shine`, `Sparkles` | `ui.tsx` | pastel orbs and dot grid; centred headline blocks auto-fit to 880 px, each line appearing whole on its first word; one frosted card whose height eases between segments while content slides up out and in from below; macOS-style cursor with press and ripple on bezier paths; rows with red cross, green check or dashed pending ring |
| `IconCanvas`, `GlossEnvelope`, `GlossFolder`, `GlossShield`, `at()` | `icons3d.tsx` | transparent ThreeCanvas over the DOM with a light softbox environment and ACES; glossy clearcoat pastel icons placed in screen pixels |

## Rules the reviews proved

- Accents mean one thing each: red problem, green fix, brand blue for Mail Infra. Neutral words stay ink.
- The envelope lands inside the folder: it flies behind the opening lid and sits on the back plate before the lid shuts; hold the success state at least 20 frames with a sting before the end card.
- Push-ins centre on x 540 and stay under 10 % so the card keeps 45 px margins.
- Rows that the voice has not reached yet turn into pending rings when the fix is announced; never show "set up for you" over red crosses.
- The cursor is on screen only while it is about to act; it never parks on the end card.
- The end card fades in whole (`reveal="fade"`), one CTA press.

## Make a new reel in this style

Start: `python3 tools/new_reel.py --from 04 --id <NN>-<language>-<slug> --comp GlassUINew`, then follow "Make a new reel in any style" in the README (script, voice, word indexes, stills, beats, render).

- Keep: pastel off-white world, one frosted card that changes state per idea, a cursor on curved paths that clicks, toggles and drags, glossy pastel 3D icons.
- Change for the new idea: the card states, what the cursor does on each word, the icons.
- Scene grammar: hook card; cursor actions per problem; the brand state; actions per fix; done state; end card. Key every scene start to the first word of its sentence (`t(i) - 6`) and every hit to its own word.
- Script shape: 5 to 7 sentences with a verb the cursor can perform (click, switch, drag, check); at most 50 words.
- Variations: pastel palette, icon set, card layout (list, settings, form).
- Fits: setup walkthroughs, onboarding, toggle-style feature lists.
- Check before rendering: stills of every scene and transition, meaning text at least 44 px, safe area x 60 to 1020 and y 250 to 1650, no numbers or claims, end card from the reference reel.
