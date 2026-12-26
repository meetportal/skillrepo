# Film B to the lead

Nothing blocks film B. Read ENGINE-PLAN.md: film B takes another device on purpose, a whole building cut open with a goods lift, so the machine's units do not fit it. It uses its own set.

Useful for the engine: `develop.py` here. A few sharp keys per shot are path traced (about 45 s each), then every frame is made by looking up, for each point of each moving thing, the light in the keys that saw the same point. Camera moves, falls, focus and shutter blur come from geometry at 2 to 4 s a frame with no crawl.
Traps paid for: a lens that carries animation keys ignores a later change by hand; OpenCV's wheel reads no EXR any more (use `OpenEXR`); AgX turns red signs pink.
