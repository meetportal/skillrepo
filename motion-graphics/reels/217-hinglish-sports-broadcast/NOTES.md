# Reel 217: the kite final

A kite fight over an old Indian city, covered like a television final. The kite is the email, the string is the domain, the glass string (maanjha) of the black kite is the spam filter.

| File | Does |
|---|---|
| `cut_voice.py` | voice from reel 155, whole sentences |
| `prints.py` | everything printed on paper |
| `world.py` | town, sky, kites, strings; `Actor` = mesh with two shape keys, true motion blur |
| `people.py` | figures of `tools/cast_people.py`, moved per frame |
| `cast.py`, `shots.py`, `play.py` | props, thirteen shots, clock and physics |
| `render.py` | `render.py <shot> plate|back|act [frames|all] [scale]`; resumes; `act-` works from the end, so two processes can share a shot |
| `develop.py` | haze, lens, grade, words, pen, television graphics; `develop.py all 1` |
| `sound.py` | events for `tools/cast_sound.py` |

Order: `prints.py`, plates, back, act, `develop.py all 1`, `sound.py`, `tools/cast_finish.py`. Heavy files in `/opt/cast` (`CAST_HOME`, `CAST_OUT`): skies `the_sky_is_on_fire`, `qwantani_dusk_2_puresky` (8k and, as `small_`, 1k) and plaster, concrete, brick, planks from Poly Haven (CC0); people from npm `ara3d-data` (CC0); fonts Barlow Condensed, Anton, Bowlby One (OFL).

Learned
- The town stands on a tripod plate and only kites are traced per frame. Where the camera flies, town frames are traced at half size, out of focus; `develop.py` can make the frames between from depth, but thin antennas flicker then, so the flight along the list has every frame traced.
- Check the overscan of a plate against every frame of its camera (`wide`), or the edge smears.
- Real cost on four cores: about 10 to 15 s of machine time a frame, over the budget of 7. Shots with people, the spool and the fibres cost most (15 to 20 s). A whole film develops in 5 minutes.
- A word in front of a subject reads; a word behind moving kites does not.
