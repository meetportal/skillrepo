# Notes from film B to the engine

1. `slot_film.py` `splat`/`fetch`: numba 0.6x refuses the generator `px, py, pz = (... for k in range(3))` ("yield in a closure is unsupported"), so no camera path can be developed. Fixed here by writing the three lines out.
2. A plate's name does not contain the machine (colours, plate words) or `place.py`: after a change the old plates are used silently. Please add both to `request()`, or say in the docs that `rev` must be raised.
3. A coin entry is only found when its `at` is not later than the first frame of the shot after rounding to frames. `at` and `from` of 12.45 differ (12.45 and 12.467). Round `at` the same way.
4. Wishes: `"buttons": false` for a free deck; coins of `kind: "own"` from a film's own npz (works today because an existing file with the same key is kept); a token mesh of the film; a quality between draft and good (added here as `mid`).
5. `coins_still`: tokens that never move counted as moving in their first frame (`>` instead of `>=`), which made a patch with an empty border and "Image too small" from Blender. Fixed here; the black-drum crop is also kept at 64 x 64 or more.
6. A coin entry may bring `"shutter"` (added here): slow motion with the normal shutter smears a falling stack into one shape.
7. A part that moves outside the picture (the lever settling after the cut) gave an empty patch and stopped the run. Fixed here in `wanted()`.
8. IMPORTANT for every camera path: behind the window pane the depth pass holds the pane, not the drums, so between two keys the drums show twice (ghost letters). Fixed here in `slot_film.py`: `drum_depth()` works out the drums' depth from the printed coordinates. Please take it over; keys closer together (`every` 3) clean the rest of the window edge.
9. The lever ball floated about 9 mm above its rod; the rod is longer now (`slot_machine.py`, `lever-arm`).
