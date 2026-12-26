# Notes for the engine from reel 182

1. **Crash:** a block `colour` given as `[r, g, b]` stops `tower_film.py` in `cast()` (`c in tb.INK`, a list cannot be looked up). Fixed on this branch: `isinstance(c, str) and c in tb.INK`.
2. A sleeping stack wakes as soon as anything on the table is hit, and a tall one (ten layers) then sinks about 0.1 u and can lean by itself if its feet are 0.5 u deep. `sleep` until a real contact, or a longer settling with gravity, would help. Here the feet are deeper.
3. A block print fills 70 % of the smaller side. For a sheet (invoice, poster) a `size` on the print would be welcome; this film sticks its own film on the block in `place.py`.
4. Seeds do not vary `blocks` given one by one. `reels/182-english-tower-stack/layout.py` brings its own search (order of the fall and the word).
5. Loudness: one huge slam eats the headroom; `finish` stops at -16 LUFS. `"gain": -5` in `sound` brought it to -14.2. The report could suggest that number itself.
6. A word painted on several sides of a beam can leave one letter peeping out beside the key word after the fall. `check` could warn about half hidden words next to a painted one.
