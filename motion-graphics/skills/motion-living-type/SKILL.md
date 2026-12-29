---
name: motion-living-type
description: Make a film (1080x1920, 30 fps) in Remotion in which the letters act and nothing else is on screen.
---

# motion-living-type (first version, grows while the films are made)

Kit `studio/src/v4/kits/living-type/`, starter `studio/src/v4/starter-living-type/` (shows every part once). Parts and names: `ENGINE-PLAN.md`.

- A letter is **redrawn** through `per` (weight, width, slant, size; neighbours give way) or **moved** through `act` (neighbours stay). Never scale a letter in one direction.
- One family, one ink, at most one accent. The word is read first (12 to 18 frames), then it acts (10 to 20), then it rests.
- Same colour of type in every width: `keepStem(look, stemOf(first))`, or `stem` in `fitRow` and `Block`.
- A wave travels at most one letter in three frames, `spread` 3 or more, otherwise it flickers.
- `Block`: `h` between 0.7 and 2 for rows of four letters in `roboto` or `google`; wider letters need `science`. If the check says "spaced out", the axis is at its end.
- `fallHit` gives the frame for the sound of a landing.
