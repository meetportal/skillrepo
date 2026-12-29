# From reel 242

- New part in the kit folder: `carry.tsx`. `standRow(text, look, width, h, stem)` keeps the ink width and the stem while the height changes: press a word flat, let it stand up, let it lift a load. `Carry` lets letters two words share go from one to the other, redrawn on the way. Import it from `../kits/living-type/carry`; please export it from `index.tsx`.
- The render script hung once: one of three browsers stood idle for nine minutes without an error. Pieces of 105 frames, each under `timeout` and tried again, take 50 s for a draft. Worth taking into `flow_render.sh`.
- Pairs that touch in Google Sans Flex: `{ zy: 0.024, ft: 0.024, rt: 0.014 }`. At weight 900 and more it wants `track` 0.014 or the bowls clot.
- The i dot of Google Sans Flex at weight 940 is taller than the l: rows under each other need about 70 px there, not 26.
