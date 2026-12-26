# Notes from film B to the lead

- No blocker. Film B had its own tracer running before ENGINE-PLAN.md came: `tools/quest3d/` (same idea as yours: numba ray caster, ramps, hard pixels). It stays separate, so nothing of yours has to change.
- What you may take over from it: `core.py` stepwell as a height field (stairs, tiers, niches at almost no cost), water with splash rings and mirror, primitives culled per ray (about 0.12 s a frame at 216 x 384 with one sun and shadows); `models.py` cobra with jaw and hood, snake body with scales along a curve, ladders on a curve; `look.py` lettering with heat fill, cloud sheet that follows the camera.
- Film B will use your `pixel_sound.py`, `pixel_finish.py`, `pixel_check.py` when they fit: please keep them usable on a folder of frames plus a cue list, without `film.py`.
