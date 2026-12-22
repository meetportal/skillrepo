---
name: motion-build
description: Build a premium Mail Infra motion reel in Remotion once its script, voice and music exist. Holds the design, type, layout, motion, sound cue and review rules every reel must follow, whatever its style, and overrides the older style skills where they disagree. Use when animating a reel, restyling an old one, or briefing someone to build one.
---

# motion-build

Order of work: `motion-brief` (idea and script), `motion-voice`, `motion-sound` (the bed), this skill, `motion-sound` again (cues and mix), `motion-review`. The style skill gives the device; this skill decides how it looks.

Quality bar: `studio/src/v4/reel69` (lock screen, real light and colour), `reel70` (paper, pen, close camera), `reel72` (shader-drawn material), `reel73` (a lit 3D scene). Look at their stills before starting.

## Start with a world, not a layout

- The reel happens in one physical or on-screen place with its own light, material and logic. A card floating on plain paper is not a place.
- One object carries the story from first frame to last: the invoice that never arrived, the broken bone, the overloaded bar.
- The problem and the fix are the same object in two states, so the change is visible without sound.
- The people who fail to answer in the first half are the ones who reply in the second.

## Rules

1. **Frame 0 has tension.** The problem or the outcome is readable at once, large, with one focal point.
2. **One readable thing at a time**, 900 px or wider, inside x 70 to 1010 and y 270 to 1300. The app covers the top 14 percent and bottom 35 percent; the scene still fills them.
3. **Never** half-faded layers behind text, blurred placeholders, an empty frame longer than 8 frames, or a word cropped by the frame edge.
4. **Type.** Geist 600 to 720 for statements at 110 px or more, Inter for interface text at 40 px or more, captions at 54 px or more, Kalam for handwriting, Instrument Serif for one accent. Sizes are measured on screen after the camera scale. Two families per frame at most.
5. **Colour.** High contrast. One bold accent per beat; red and green are solid fills, not pale pills.
6. **Light.** One key light from the top left, shadows down and right, `Grain` on every frame, a soft `Vignette`.
7. **Motion.** `EASE.out` or `settle` to enter, `EASE.inOut` to move, `snap` only for clicks and toggles. Camera moves 45 to 90 frames and then holds. A result stays readable for at least 36 frames. Hard cuts on beats; never a crossfade between layouts.
8. **Proof is an outcome.** Replies arrive on screen. The compact Mailinfra panel appears in the fix beat, before the call to action.
9. **No end card.** The call to action appears in the device's own language and is the largest thing on screen for the last 2 to 3 seconds: start free, mailinfra.co, and the offer line exactly as the voice says it.
10. **Captions** follow the voice, never cover the device, and hide while the device shows the same words large.
11. **Real things behave like real things**: status text, stacking order, ticks, gravity.
12. **Words.** The brand is "Mailinfra" on screen. No digits anywhere: words, dials, ticks and bars instead. Fictional sender Sam at Willowrig; no real company or app look-alike.

Never use Poppins, Lora, `EndCard`, gradient blobs, gradient text, emoji as icons, or a static logo card.

## Code

- Files: `studio/src/v4/reel<NN>/` with `entry.ts`, `index.tsx`, `timing.ts`, and one kit in `studio/src/v4/kits/`, built on `kits/premium.tsx`.
- Every frame number comes from `words.json` through a `w(index)` helper, so the voice can be replaced. `DURATION` is the bed length times 30.
- Hand lettering drawn letter by letter is positioned by adding single letter widths. Measuring "fi" as a pair returns the joined glyph and squeezes the letters.
- Shader scenes need `--gl=angle`, which `tools/build.sh` already passes.

## Check as you go

1. Three styleframes at full size: hook, decisive event, payoff. If they would not work as posters, fix the design before animating.
2. Stills every 30 frames plus every transition: `cd studio && JOBS=2 nice node stills.mjs src/v4/reel<NN>/entry.ts <Comp> <absolute folder> <frames>`. Look at all of them.
3. After the render, look at the busiest transitions in the video itself, not only the stills.
4. Scan every frame for one-frame glitches: `.venv/bin/python tools/flashes.py out/v4/final/<name>.mp4`. Look at each flagged frame with its neighbours: a sign flicker or a shake is fine, a missing element means render again. Always do this when the render log shows `react-dom` lines.
5. `motion-review` for the rubric and the slop checklist.
