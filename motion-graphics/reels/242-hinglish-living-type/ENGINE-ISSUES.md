# From reel 242

- New part in the kit folder: `carry.tsx`. `standRow(text, look, width, h, stem)` keeps the ink width and the stem while the height changes: press a word flat, let it stand up, let it lift a load. `Carry` lets letters two words share go from one to the other, redrawn on the way. Import it from `../kits/living-type/carry`; please export it from `index.tsx`.
- The render script hung once: one of three browsers stood idle for nine minutes without an error. Pieces of 105 frames, each under `timeout` and tried again, take 50 s for a draft. Worth taking into `flow_render.sh`.
- Pairs that touch in Google Sans Flex: `{ zy: 0.024, ft: 0.024, rt: 0.014 }`. At weight 900 and more it wants `track` 0.014 or the bowls clot.
- The i dot of Google Sans Flex at weight 940 is taller than the l: rows under each other need about 70 px there, not 26.
- `Word`: `in.solid` keeps full colour from the first frame; with `floor` and `rise` 1.25 a caption comes up from behind a line instead of fading.
- `Carry` travellers have `tx` (own timing sideways, so letters pass under each other) and `into`/`m` (turns into another letter on the way).
- Lesson: when weight means strength, a word must gain weight before it gains height. The other way round the lift looks false.
- Lesson: a widening hyphen drawn over its word reads as a strike-through. Let it push the word out.
