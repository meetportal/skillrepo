# Wishes and faults from film B (attic bedroom, rain, later morning)

Written against ENGINE-PLAN.md. Most important first.

1. **A hook for the film's own layer.** `reels/<id>/layer.py` with `draw(img, t, cam, buf)` called on the linear picture before lens blur, bloom and grain (`buf`: depth, world position or enough to rebuild it, tube depth). Film B needs it for rain on the window glass whose streaks light up and spell a word. If it exists I write the rain myself and you need not touch it.
2. **`T.window` or any glass opening**: I will build frame and outside myself from `T.box` and emitters; please let an image (own png or HDRI) be an emitter material: `T.picture(name, path, power, group)`.
3. **Lamp groups that go from night to morning**: groups `lamp`, `night`, `dawn`, `sun` cross-faded, sun is just a strong group. No moving sun needed.
4. Words of two lines at once (START / FREE, MAIN / DOMAIN), and a thin legible face for `mailinfra.co`.
5. `leave: "sleep"`: tubes sink slowly and dim one after the other. `enter: "grow"`: from stubs, one by one, gently.
6. Words standing on more than one level (desk, sill) and mirrored in the desk only.
