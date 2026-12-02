---
name: motion-glass-ui
description: Build a light, voiced product-film reel (1080x1920, 30 fps) in Remotion with no footage. A pastel off-white world, one frosted glass card that changes state on every spoken idea, a cursor on curved paths that clicks, flips toggles and drags sliders, glossy pastel 3D icons (envelope, folders, shield) and centred Poppins headlines with Lora italic accents. Use for Mail Infra explainer reels in Hinglish or English, or any SaaS that swaps in its own brand.json.
---

# motion-glass-ui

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
