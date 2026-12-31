# From film 277 to the kit

New in the kit folder on this branch, in general form (please take over):

1. **`under: { line, color }`** on a say and on a line: a second colour where it lies in the field of a line, cut at that line's edge with the voice in it. Say: `under: { line: "him", color: "pale" }` puts a word half in the air, half in the field. `line_check` tests the contrast of both halves. (`film.ts`, `index.tsx`: `Shore`.)
2. **`voice_data.py --also b=out/v4/<NN>_mix_hum.wav`**: a recorded speaker and a hummed one in one `voice.json`. `--also b` alone writes a silent second track, needed once before the first mix, because the check and the film both ask for speaker "b".

Notes:
- `rise` cuts descenders when the baseline is nearer to the line than 0.23 of the size plus half of `w`: 68 px needs 29 px. The check does not see it.
- `| head -1` behind `voice_data.py` ends in a broken pipe message; harmless.
