# What film 305 added to the kit, and what it stumbled on
New, in general form (branch of film B, all in `kits/plain-list/`, each with a cell in the gallery):
- `heave: "row", by: 8, hold: 11`: somebody lifts one end of the row (degrees, pivot at its mark), it trembles and falls back. With a `place` in `curve: "fall"` the row lands on one corner and then flat.
- `jolt: ["a", "b"], by: 0.2`: rows hop because something heavy landed.
- `grow` with `over: true`: the mark stands above the first line, so a poster can take the whole width and still be ticked.
- `light: "row", share: 0.4`: part of the way back from dim to ink.
- `remark` with `len: 1` takes the old mark away at once. `add` with `from: "above"` takes `curve: "fall"` and lies in front of what it passes.
- Face `golos` (Golos Text 400 to 900, licence beside it): the blackest one, for rows that differ in weight.
Found:
- `"tempo"` in voice-cut.json was ignored by `tools/voice_lines.py`. Replaced by the version of ink-line, which knows it (0.95 to 1.07).
- `rename` from two lines to one: the old second line lay under the new word. Words below the first line now leave in 4 frames. For a clean change start the rename 4 to 5 frames early and give `beats` for the new word: old and new then never share the line.
- Rows pushed away by `grow` come back into the frame when their list is placed meanwhile. Place the list with the `back`, not before.
- A ring that belongs to the list and not to the heavy word: an `add` with `say: ""` and its own list for the words. The ring stays when the words fall, and can be renamed later.
- `flow_check` wants 75 frames after the last information; with a voice that speaks to the end that is hard to reach (56 here).
- Later: `refuse` with `hold: 5` (the tick stands a moment before it is taken back) and a longer half tick: at 0.5 it was drawn as a small heart. `add` with later `beats`: the others make way first, then the words roll in, nothing overlaps.
- `LIMIT=0.82 tools/flow_render.sh ...`: the limiter of the copies at 0.64 cost this film 1 dB (-15.0 LUFS). With 0.82 it is -14.2 and -1.3 dB true peak. The default is unchanged.
