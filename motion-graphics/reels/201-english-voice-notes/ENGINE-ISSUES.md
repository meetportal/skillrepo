# Wishes and faults from film B (attic bedroom, rain, later morning)

Written against ENGINE-PLAN.md. Most important first.

1. **A hook for the film's own layer.** `reels/<id>/layer.py` with `draw(img, t, cam, buf)` called on the linear picture before lens blur, bloom and grain (`buf`: depth, world position or enough to rebuild it, tube depth). Film B needs it for rain on the window glass whose streaks light up and spell a word. If it exists I write the rain myself and you need not touch it.
2. **`T.window` or any glass opening**: I will build frame and outside myself from `T.box` and emitters; please let an image (own png or HDRI) be an emitter material: `T.picture(name, path, power, group)`.
3. **Lamp groups that go from night to morning**: groups `lamp`, `night`, `dawn`, `sun` cross-faded, sun is just a strong group. No moving sun needed.
4. Words of two lines at once (START / FREE, MAIN / DOMAIN), and a thin legible face for `mailinfra.co`.
5. `leave: "sleep"`: tubes sink slowly and dim one after the other. `enter: "grow"`: from stubs, one by one, gently.
6. Words standing on more than one level (desk, sill) and mirrored in the desk only.

## Found while building (fixed on this branch, take what you like)

- `vnote_sound.py`: `sound.place` names the place AND was read as the level of the bus `place`: crash with `"place": "rain"`. Levels now sit in `sound.gain`.
- `vnote_phone.py`: colours in `chat` come out of JSON as lists, PIL wants tuples.
- `vnote_film.py`: hook for wish one: `reels/<id>/layer.py`, `Layer(spec).draw(im, Z, cam, t, view, size)`; `"layer_last": 1` in a view draws it over the tubes.
- `light` entries at `at: 0` are not yet in force on frame zero (every lamp shows full strength there): put them at -1, or start the ramp before.
- `vnote_core.view_keys`: `"keys": 1` for tiny moves now takes the middle of the path.
- 72 samples cost four minutes a plate here (17 layers). `"spp": 0.5` in the views looks the same after cleaning.
- `--size` other than 0.34, 0.5, 1 can break `scene` (sizes of two sources differ by some pixels when the lens changes along a path).
- `vnote_places.model` and the plate sign do not see files that `place.py` imports: use `--force` after changing them.
