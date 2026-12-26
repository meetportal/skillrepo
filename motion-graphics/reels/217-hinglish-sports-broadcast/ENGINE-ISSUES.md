# Notes from film B for the engine

Film B uses `cast_people.py` and `cast_sound.py` as they are; the town, kites and developer step are its own (`world.py`, `cast.py`, `render.py`, `develop.py` in this folder) because the subject flies.

1. `cast_people.Person`: vertex 0 of the skin is torn about 0.3 m above the head (seen as a thin dark spike) for `tall=.7`, skin `middleage_african_male`. Probably index 0 collects the padding of a target. Work-around: put it back to the mean of its neighbours (see `people.py`).
2. `cast_people`: a pose dict needs `elbow` even when `elbowL` and `elbowR` are given (KeyError).
3. Wish: feet at z 0. The figures stand about 0.8 m lower than the docstring says; I shift by the lowest point of `pose(stand=1)`.
4. For other films worth taking over: actors as meshes with two shape keys and a driver `frame/2` (true motion blur for flutter, strings, cloth, people) in `world.py: Actor`; type standing behind the actors in `develop.py: behind`.
