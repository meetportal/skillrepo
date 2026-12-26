# 166-hinglish-split-flap: Myth ya fact

A quiz show in a television studio of the seventies. One board of five giant flaps gives the verdict, the strip under it carries the claim.
Between words the drums show black flaps; before a verdict red and green ones, and the last one hangs.

| File | Does |
|---|---|
| `cut_voice.py` | cuts the voice out of 76-hinglish-myth-or-fact |
| `plan.py` | shots, words, landings, light, cameras, moving things: the whole film in one file |
| `check.py` | landings, sizes, safe area, problems; writes shots.json |
| `studio_set.py`, `camera.py`, `cine.py`, `prints.py` | the set in real metres, the camera, flaps, printed faces |
| `shoot.py <draft, still, good> [shots]` | pictures: a plate per lamp group and crops for still shots, whole frames for the three real moves; goes on where it stopped |
| `develop.py <quality> part k/12` | light, lens, grain |
| `sound.py`, `finish.py <quality> <name>` | sound, loudness, both copies |

Needs `tools/flap.sh setup`, then `python tools/flap_setup.py tex:rectangular_parquet tex:linoleum_brown tex:teak_veneer` and Kalam Bold from
`studio/public/fonts/r6-Kalam-Bold.ttf` as `out/flap/cache/fonts/kalam-700.ttf`. Good quality takes about three and a half hours on four cores.
It uses its own frame by frame renderer beside the engine of the skill, because props stand and move in front of the board.
