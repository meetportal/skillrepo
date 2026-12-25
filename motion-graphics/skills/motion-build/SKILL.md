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

## Finish

A reel can follow every rule above and still look unfinished. These are the faults viewers call "not clean" or "still AI", and each one came from real feedback:

1. **One frame rate.** Everything moves at 30 fps. Objects stepping on twos or threes under a camera that glides judder. Stepped motion is only for styles that are stop motion by name, and there the camera steps too. `qa.py` lists stretches under `judder`.
2. **Full size.** Render at 1080x1920 or larger and shrink. Never enlarge a smaller render: grain does not hide the softness.
3. **Nothing passes through anything.** Look at each landing two frames before, on and two frames after contact: corners poking through the sheet above, a prop under a page, an object cut by another.
4. **Things touch what they rest on**: a tight dark shadow at the contact, a soft one further out. Paper has a fold, a wave or a lifted corner; it is never a perfect rectangle.
5. **Moving type stays type.** Short motion blur (a fifth of a frame), and arrivals that come in low along the surface, not past the lens as a grey smear over the headline.
6. **Marks do not collide by accident**: a stamp over an address or a ring through a letter has to look meant.
7. **No known faults in anything you send**, previews included. If only part of it is ready, say so before the link.

## Shoot paper on a real desk

Paper, print and stationery styles can leave the drawn background behind. `tools/desk.sh` takes pages from any composition and lays them on a photo-scanned desk in Blender, with window light, real shadows, physics, flames and a handheld phone camera. Use it when a reel should look filmed. It is a render, so never call it real footage.

- Fits styles whose device is a sheet seen from above: `motion-newsprint`, `motion-red-pen`, `motion-receipt-printer`, `motion-instruction-manual` (all four tested), `motion-paper-zine`, `motion-warmup-calendar`, `motion-comic-page`, `motion-blueprint`, `motion-raw`. Not for screens, glass, 3D scenes or characters.
- Write `reels/<id>/desk.py`: which frames of the style to print (`PRINTS`), and one physical event per beat. Pick states where all marks are already on the page.
- Print the page flat: export its page component and render it alone in a small `art.tsx`, 1080 wide from the top, without the drawn desk, shadow or camera, then use `st.print`. `st.cut_out(frame, "<Comp>", (x, y, width, height))` takes a sheet out of a finished frame; it is quicker, but the drawn shading comes along.
- Look at the flat prints before anything else. The drawn camera hides faults at the edge of a sheet: pen loops that run off the paper, a stamp or figure cut by the edge. Give those pages about 5 percent more margin.
- A page is a still once printed. Pen strokes or ticks that appear while we watch need one print per state, laid on in turn, or stay in the drawn version. The page is also smaller in the frame than in the drawn style, so keep small print out of it.
- Events, commands and the example (`reels/127-english-desk-print/desk.py`) are in `motion-raw`, section "The desk".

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
5. Read `judder` and `pops` in the `qa.py` report, and for desk reels run `tools/desk.sh check <id>`, which finds pages that cut through each other before anything is rendered.
6. `motion-review` for the rubric and the slop checklist.
