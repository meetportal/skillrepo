# 250-english-one-control, film B

Delivered: yes. `one-control-v2-english.mp4`, 28.0 s, 840 frames, 1080x1920, 30 fps.
Sizes: normal copy 15.5 MB, Drive copy 6.35 MB, same picture size. Sound -14.5 LUFS, true peak -2.5 dB and -1.4 dB.

Critics, a fresh one each round: 7.6, 7.4, 8.0, 8.2. The aim of 8.5 was not reached in the four rounds allowed. After the last one its two real faults were fixed (last frames blurred, double outline on the first drop), together with the end card, the shadows and the second refusal. Nobody has marked the version after that.

Checked: `control_check`, `flow_check`, `qa.py` (no pops, no judder), `flashes.py`, the whole film at 6 frames a second, the transitions frame by frame, twelve contacts against the sound (all on their frame), colour of the delivery file against the still, stills at 270 px width.

`flashes.py` lists frames 20 to 37 (one wave of drops crossing the frame, once) and 612 to 615 (the empty lilac control before its words). Neither is a flash.
`qa.py` lists frames outside the safe area: these are drops and the ends of the wide button, the words are inside.

Weak:
- Tuesday to Thursday use one diagonal three times; only the number of drops, the size and the melody grow.
- Friday and Saturday roll past too fast to be read. Meant as a skip.
- What the product does is said in one line at the end only.
- The sound was only measured, nobody heard it.

For the kit, see ENGINE-ISSUES.md: `Shed`, `joinAll`, `Wheel base`, `Control lift`, last-frame fix, `GRAIN`.

Commands: `bun ../tools/control_check.ts src/v4/reel250/film.ts` (from `studio`), then `tools/flow_sound.py` and `GRAIN=3 tools/flow_render.sh src/v4/reel250/entry.ts OneControl250 840 250-english-one-control one-control-v2-english`.
