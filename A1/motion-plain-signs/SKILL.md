---
name: motion-plain-signs
description: Make a brand film (1080x1920, 30 fps, 18 to 28 s) in Remotion in which one flat sign at a time does its one proper thing and by one clean change is the next sign. Use for pictograms, icon animation, wayfinding, symbols, signs on plates, dry icon jokes.
---
# motion-plain-signs (first version, grows while the example films are made)

Blocks with one gap; one wedge is arrow head, flap and roof; three flat colours; a sign is 600 to 1000 px large. See `ENGINE-READY.md` for the commands and `studio/src/v4/kits/plain-signs/film.ts` (types `Actor`, `Do`, `Word`) for all properties.

1. One sign, one act, one change. A sign stands about 15 frames before anything happens to it, changes take 10 to 14.
2. What can stay in place stays. Use `part: { head: "flap" }` to say what becomes what.
3. A sign must be understood in half a second without its word.
4. Words: one to three, large, never on a sign (`on` puts a word on a block).
