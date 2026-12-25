# Reel 181 (courtyard, painted blocks): what this film needs from the engine

Written against ENGINE-PLAN.md, before any code. In order of importance.

1. **A block with its own mesh.** The heavy weight is a wooden toy kettlebell (about 5 u wide, 6 u high, flat foot). Wish:
   `{"id": "BIG", "shape": "mesh", "mesh": "kettlebell", ...}` where `reels/<id>/shapes.py` has
   `def kettlebell(): return verts, faces, parts` with `parts` = convex pieces for the simulation, metres or u, and
   `"mass"` or `"density"` for the block. It appears in two takes: once it breaks the tower, once it is set down and is carried.
2. **`place.py` may define `def update(P, frame, seconds, pose)`**, called before every frame, `pose(block_id)` giving the
   matrix. I hang a rope on the kettlebell's handle and move a jali shadow with it.
3. **`set` and `drop` for a heavy block that arrives slowly**: `{"do": "set", "from": [x, y, z], "to": [x, y, z], "secs": s}` with
   collisions on, then let go, so the "same weight" can be laid down on the broad structure.
4. **Blocks that arrive one by one in one take**, waiting off the picture until their `drop` (a day each), without lying in view before.
5. **Words on chosen cubes that are dropped in** (`"blocks": ["i","n","b","o","x"]`, own ids, not only `stack.layer.index`).
6. Letters should fill at least 75 % of the face height, so a five letter row stays near 150 px high.
7. A take that is shown backwards and never forwards (rubble that builds itself): a rest at `show: 0` must be exactly the clean structure.
