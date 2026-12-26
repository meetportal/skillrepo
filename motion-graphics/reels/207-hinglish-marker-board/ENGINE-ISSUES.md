# Film B: notes for the lead

No faults blocking film B. `board_sound.py` and `board_finish.py` are used as they are.

Film B is drawn on paper and its drawings stand up, fold flat and throw moving shadows, which `board_film.py` does not do by design. So this branch adds a sister tool, free to take over:

- `tools/popup_ink.py`: brush pen lines, paint marker fills, lettering, window lights, order of drawing (T channel).
- `tools/popup_core.py`: numba tracer for hinged sheets, turned objects (marker, paper roll), sun with window shadow, lamp, wet ink, lens, shutter.
- `tools/popup_sound.py`: card noises, small horns and motors added to `board_sound.EVENTS`.
- `tools/popup.py <id> textures | look <seconds> [scale] [full] | film | sound | finish <name>`; needs `POPUP_ROOM` (a room .hdr) and `POPUP_WOOD` (a wood .jpg), both CC0 from Poly Haven (`artist_workshop`, `wood_table_worn`).
- Example: `reels/207-hinglish-marker-board/` (`drawing.py`, `film.py`).

Wish: `board_finish.py` could take the sound script as an option, so that the wrapper in `popup.py` is not needed.
