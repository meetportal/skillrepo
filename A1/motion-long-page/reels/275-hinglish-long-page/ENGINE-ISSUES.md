# From film B, in general form inside the kit (branch claude/long-page-b)

- New block `index`: contents page entries with leader dots on one lattice, `wait` full lines of dots, `toSize` for an answer larger than its entry, parts `id.t1 id.to1 id.dots1`; act `draw` on the dots runs them.
- New prop `without: ["words"]` on `head` and `para` (also in a `move`): words left out, their places stay empty.
- `move` has `carry: true | ["block", ...]`: words that leave one block and stand in another travel there, one line of the new place after the other, the lowest first, phrases stay together; `edge: { band, inside, outside }` changes their colour exactly on the edge of a band.
- Fixed: `head` with `fit: "each"` broke long lines at 180 px before fitting them, so words were missing. It is measured at 40 now.
- `page_check` measures contrast at the last frame of a stop; a text that is dimmed there before the camera leaves is a false alarm.
- `set` and `ink` look words up in the state at `at`; with `frames` on a block that comes in with a `move`, `at` must lie after that move. Worth a line in the skill.
- **Renderer fault**: in two of the last three final renders one single frame lost most of its type while the camera travelled (334, then 174). The film is fine; only `flashes.py` or `dropouts.py` on the final file shows it. Always run both after the last render, and render again if one frame stands out by thousands.
- Every word that slides in with `how: "words"` close under another line may touch it for 3 frames when `how: "rise"`; use `words` there.
