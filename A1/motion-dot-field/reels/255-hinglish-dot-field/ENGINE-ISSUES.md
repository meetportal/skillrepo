# Engine issues and new parts from 255

New part, general, in the kit folder: `studio/src/v4/kits/dot-field/convoy.ts`
- `convoy({ path, wide, cars, head })`: blocks of dots that drive along a track with corners through a grid that never moves; colour, jolt (`push`) and presence (`on`) for each car.
- `board(grid, [{ at, by, state }])`: a film told as states of one still grid; each takes over behind a front (`sweep`, a growing `lightSource`). With it `turns` stays empty and there is no assignment, so many dots cost little: here 5,184.
- `rail({ path, r, from, to })`: the track itself, drawn and taken away; two of them make a set of points.
- `roomFor(says, face)`: the grid gives way word by word to the smooth type, instead of a blank band across the frame.
- `placeOn(path, wide)`: where a point lies on a track, for own carriages.
- `over(...states)`: the largest state at a point wins.

New tool: `tools/snap_word.ts` moves size, weight, y and each letter by less than half a gap until the strokes of a word fall on whole columns of a still grid. Half swollen dots went from 19 to 8 percent of the letter; this is what takes the look of an old LED sign away.

Notes
- `dot_check.ts`: a line that comes word by word is looked at 8 frames after its last word, because the room opens word by word.
- Let the gaps between carriages rest on straight track (see `long` in film 255): a gap that stands in a bend looks like a fault.
- `ENGINE-READY.md` says a word in a still grid needs gap 32 for four or five letters. Gap 20 with dots of radius 9 is calm at 270 px and reads better (weakest letter 0.83 and up): letters stop looking like an old LED sign.
- `new_reel.py` stops when the reel folder already holds a storyboard or a voice cut, which film B always writes first.
- `shimmer.py` marks rings sent out every 12 frames; every 20 is quiet.
