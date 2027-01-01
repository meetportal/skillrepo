# Notes for the kit, from film 291

Changed in the kit on this branch, please take over:
1. `tracks`: a runner past its `until` was invisible but still blocked the road. It is now gone from that frame.
2. Tiles that are turned over showed a hair of ground between neighbours in the last frames: they overlap now (`lap` in index.tsx), and an `over` that is more than 98.5 percent open counts as open.
3. `refuse` has `knocks: [frame, ...]`: a stuck tile (`hold: 0.95`, `len: 198`) trembles when something hits it; the check makes the sound.

Useful as helpers in general form (now in reel291/film.ts):
4. `become(was, is)`: an `over` of only those tiles that differ between two whole boards. An `over` with cells "all" also turns tiles that stay the same, and hides the runner on them.
5. A queue that unrolls tile by tile with its runners already on it; runners that are swapped at the moment their tile shows its back.

Added after the first merge:
6. `tracks`: two runners that meet head on both wait until a tile turns; they used to drive through each other.
7. `speed: 0` stands exactly where `start` puts it, whatever is near.
8. A runner stops at the edge of a tile that is stuck askew (`refuse` with `hold` over 0.5), not under its corner.
9. Words: `screen: [[frame, left, top, size], ...]` with `set: true` pins a text to the picture while the camera moves under it (a name that stays from the town to the address); `bed` names the colour behind a `plate`.
10. Marks of turning tiles overlap their edge, no light hairline round a stuck tile.

Lessons: a stuck tile must be seen working first. Three hard crops of one and the same crossing make a list. A row of letters may run off the lower edge: it fills the lower third and says "without end". Yellow dots on a mustard ground read as holes until they are a step lighter than the ground.
