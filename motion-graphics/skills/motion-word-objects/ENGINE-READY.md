# Engine ready

From `motion-graphics/`, after `cd studio && npm install --legacy-peer-deps` and `python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow pyloudnorm`:

```bash
cd studio
node word-objects.mjs stills starter-word-objects /abs/out 0.5 every:15     # stills, about 10 s
FAST=1 node word-objects.mjs render starter-word-objects /abs/draft.mp4 0.25   # draft
JOBS=4 node word-objects.mjs render <reel folder> /abs/film.mp4               # full size
cd ..
.venv/bin/python -I tools/word_objects_check.py studio/src/v4/<reel>/film.json draft.mp4 reels/<id>/cues.json
.venv/bin/python -I tools/word_objects_sound.py studio/src/v4/<reel>/film.json reels/<id>/cues.json mix.wav
```

- Start a film by copying `studio/src/v4/starter-word-objects/` (`film.json`, `index.tsx`, `entry.ts`). Kit: `studio/src/v4/kits/word-objects.tsx`.
- `film.json` holds cards, words and event frames. Picture, sound and check all read it.
- New objects: `tools/word_objects_blender.py` (needs `pip install bpy`), PNG with alpha into `studio/public/word-objects/`. Other letters or faces: `tools/word_glyphs.py`.
- A voiced film uses the sound tool for the effects only, then mixes the voice over it with `tools/mix.py`; keep the bed off with `"beat": false`.
- Look at reel 230 (`studio/src/v4/reel230`) for every object in use. Its objects and palette are taken.
