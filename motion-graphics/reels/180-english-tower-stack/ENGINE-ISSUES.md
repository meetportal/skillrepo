# Wishes of reel 180 to the engine

1. **Film frame = scene frame.** `place.py` keyframes a few props itself (a curtain, a cord that is only there for one shot, `hide_render`). Please render film frame n as `scene.frame_current = n` and do not clear animation of objects that `place.py` made.
2. **Bump.** `{"t": 1.0, "do": "bump", "push": [0.3, 0, 0.8]}` (u/s): the floor jumps for an instant under everything that stands, so towers rattle and stay up ("Steady"). A block falling next to them does not shake a passive floor.
3. **Light may jump on a cut.** `light` entries without `secs` should be hard steps, so the sun can stand differently in each shot.
4. `P.model(name, ...)` returning its root object, and `P.scene` or plain `bpy` allowed inside `build()`: my room has a real window opening, so the sun must be a real sun lamp outside, not a window gobo in front of the lens.
5. **Setting blocks down with weight.** For "stack them slowly" I need `{"t": 0.4, "do": "lower", "block": "tower.7.0", "from": 9, "secs": 0.5, "height": 0.25}`: the block does not exist (hidden) before `t`, comes down from `from` u above its place along an eased path as if a hand carried it, is let go at `height` u above its place, and the solver does the last bit. A plain `drop` from outside the frame hits the tower at 2 to 3 m/s and looks thrown. And for `drop`: is a block hidden before its event, or does it hang in the air? A switch `"hidden": true` until the event would settle it.
6. **About thirty such events in one take**, on a tower of 17 layers, while it stays up.
7. **One block of any size as a foundation**: `{"shape": "cube", "size": [5, 1.6, 1.2]}` under a stack, i.e. stacks need a base height or `"on": "BASE"`.
8. **Word on given blocks that have a gap** ("IT WORKS" on seven cubes) and small letters with a dot on one long block ("mailinfra.co", 12 signs, on a block of 9 x 1.2 x 1.5 u).
