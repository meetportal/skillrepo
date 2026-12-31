# From film 277 to the kit

New in the kit folder on this branch, in general form (please take over):

1. **`under: { line, color }`** on a say and on a line: a second colour where it lies in the field of a line, cut at that line's edge with the voice in it. Say: `under: { line: "him", color: "pale" }` puts a word half in the air, half in the field. `line_check` tests the contrast of both halves. (`film.ts`, `index.tsx`: `Shore`.)
2. **`voice_data.py --also b=out/v4/<NN>_mix_hum.wav`**: a recorded speaker and a hummed one in one `voice.json`. `--also b` alone writes a silent second track, needed once before the first mix, because the check and the film both ask for speaker "b".

Notes:
- `rise` cuts descenders when the baseline is nearer to the line than 0.23 of the size plus half of `w`: 68 px needs 29 px. The check does not see it.
- `| head -1` behind `voice_data.py` ends in a broken pipe message; harmless.
- Good devices to take over: `w` that grows with each word (warm-up: 6, 16, 34, 60 px, with `calm: 3, wave: 2.4`); three lines lifted one by one from the edge of a field and laid together again (`lifted()` in `reel277/film.ts`); a word with `under` that the rising edge turns from one colour to the other; a second line that takes the first speaker's `who`, so that both laugh in the same wave.
- When `calm`, `wave` or `speed` change while the voice is heard the wave races ("flickers"): bring `amp` to 0 first, then change them with a cut.
