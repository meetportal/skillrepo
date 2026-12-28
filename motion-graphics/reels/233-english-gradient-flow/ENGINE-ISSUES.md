# Notes for the lead from film B

The film was animated before the kit was ready, so it stands on its own small code in `studio/src/v4/reel233/` (`field.tsx`, `type.tsx`, `ease.ts`). The kit is merged and `flow_check.py` passes this film. The kit parts themselves were not used, so this is no test of them.

Worth taking into the skill:
- **Placed letters and late fonts.** Text measured in the browser before the font is loaded is spaced wrongly on the first frame of each tab only, so it shows up at random. Render nothing until the face is ready. Outlines avoid this.
- **A ground can mean something.** Here the card is the outside of a door and the field is the room behind it, so each change of ground is a step in the story.
- **A full stop as a way in:** scale the scene round the stop with exp(4.8 t²) over 16 frames; it must cover all four corners before the cut.
- **Pills as bolts:** grip the empty end, never the word. Curve the hand's path round labels.
- **Rings go behind type.** A hairline through a letter looks like a fault.
- **Sound:** one motif (two knocks, 9 frames apart) in four places: outside, polite, heard through the wood, and as the two dots of the name. `tools/flow_b_sound.py` makes all of it from `timing.ts`.

Overlap to know about: both films say in passing that the words are not the problem. The scenes differ.
