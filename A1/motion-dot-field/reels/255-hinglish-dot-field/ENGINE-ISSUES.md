# Engine issues and new parts from 255

New part, general, in the kit folder: `studio/src/v4/kits/dot-field/convoy.ts`
- `convoy({ path, wide, cars, head })`: blocks of dots that drive along a track with corners through a grid that never moves; colour, jolt (`push`) and presence (`on`) for each car.
- `board(grid, [{ at, by, state }])`: a film told as states of one still grid; each takes over behind a front (`sweep`, a growing `lightSource`). With it `turns` stays empty and there is no assignment, so many dots cost little: here 5,184.
- `over(...states)`: the largest state at a point wins.

Notes
- `ENGINE-READY.md` says a word in a still grid needs gap 32 for four or five letters. Gap 20 with dots of radius 9 is calm at 270 px and reads better (weakest letter 0.83 and up): letters stop looking like an old LED sign.
- `new_reel.py` stops when the reel folder already holds a storyboard or a voice cut, which film B always writes first.
- `shimmer.py` marks rings sent out every 12 frames; every 20 is quiet.
