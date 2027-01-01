# Notes for the kit, from film 291

Changed in the kit on this branch, please take over:
1. `tracks`: a runner past its `until` was invisible but still blocked the road. It is now gone from that frame.
2. Tiles that are turned over showed a hair of ground between neighbours in the last frames: they overlap now (`lap` in index.tsx), and an `over` that is more than 98.5 percent open counts as open.
3. `refuse` has `knocks: [frame, ...]`: a stuck tile (`hold: 0.95`, `len: 198`) trembles when something hits it; the check makes the sound.

Useful as helpers in general form (now in reel291/film.ts):
4. `become(was, is)`: an `over` of only those tiles that differ between two whole boards. An `over` with cells "all" also turns tiles that stay the same, and hides the runner on them.
5. A queue that unrolls tile by tile with its runners already on it; runners that are swapped at the moment their tile shows its back.
