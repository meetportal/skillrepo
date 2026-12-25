# Wishes of reel 180 to the engine

1. **Film frame = scene frame.** `place.py` keyframes a few props itself (a curtain, a cord that is only there for one shot, `hide_render`). Please render film frame n as `scene.frame_current = n` and do not clear animation of objects that `place.py` made.
2. **Bump.** `{"t": 1.0, "do": "bump", "push": [0.3, 0, 0.8]}` (u/s): the floor jumps for an instant under everything that stands, so towers rattle and stay up ("Steady"). A block falling next to them does not shake a passive floor.
3. **Light may jump on a cut.** `light` entries without `secs` should be hard steps, so the sun can stand differently in each shot.
4. `P.model(name, ...)` returning its root object, and `P.scene` or plain `bpy` allowed inside `build()`: my room has a real window opening, so the sun must be a real sun lamp outside, not a window gobo in front of the lens.
