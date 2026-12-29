# motion-dot-and-line: done

**What it holds**
- `SKILL.md`: look, numbers, from copy to picture, devices with frames and kit part, six film structures, three worked subjects that are not email, call list, film format, sound, commands, traps.
- Kit `studio/src/v4/kits/dot-and-line/`: dots and lines that keep their identity and cannot jump, curl and morph, floods that invert everything at their edge, gravity, hop, orbit, swing, shelf, ripple, knock, a stiff line that bows and tips, a sentence that can be pushed, a camera, a last scene. Three typefaces (Figtree, Outfit, Onest).
- A film is one pure file, `score.ts`. `tools/dot_film.ts` walks through every frame of it and tests it in under a second.
- Starter `starter-dot-and-line`, entry in `tools/new_reel.py`, rows in `README.md` and `CREDITS.txt`. `flow_render.sh` got a time limit with a second try, a draft with sound and `FLAT=1`.

**Films**, all delivered, all three render from this branch (drafts of 244 and 245 and stills of 243 were rendered again on the merged kit and look like the delivered films; after that only small additions to the kit)

| Reel | Critics, a new one each round | After the last round |
|---|---|---|
| 243 the road between two people | 7.4, 7.6, 7.9, 7.9 | five points fixed, not marked again |
| 244 no answer | 7.8, 7.6, 7.9, 7.8 | the middle rebuilt, not marked again |
| 245 the filter speaks | 7.6, 7.6, 7.7, 8.0 | five defects fixed, not marked again |

**The aim of 8.5 was not reached by any of them.**

**Blind tests**: a new agent each time, skill and starter only, ten seconds, no voice.

| Subject | Film looks like the skill | What it stumbled on, all fixed since |
|---|---|---|
| A bakery that sells out | yes | no rules for a ten second scene, `rest_from` not explained, no call list, no shelf for several weights, a dot in a flying ring became an egg, crossing dots not reported |
| A mountain hut without a signal | yes | a dot that becomes the ground never came back, `draw` not explained, a dent in `spline`, no way from x to a place on a line |
| A piano teacher | yes | the `half` flood had no example (kit source opened once), a band along a bent line was filled |
| A repair shop for radios | yes, a little thin | `shelf` takes numbers, not points (source opened once), leaps of uneven height, no running ripple |
| A library without late fees | yes, the best of them | own paths needed a fixed number of points, a double line in `swell` (source opened twice) |
| A ferry without a timetable | yes | **got through without opening the source**; one line about weights while the camera is close was missing |

Every test still found something small. The fixes after the sixth are three sentences of text and have not been tested again.

**What is weak**
- Nobody has listened to any sound of these films or tests; it was only measured.
- In all three films the product moment in the middle is the part critics liked least. The skill says so and says what helped, but has no proof of an 8.5.
- Abstract pictures need their sentence: critics often read a ring as "a container", not "an inbox".
- `dot_film.ts` knows geometry, not meaning. It allows a clean, boring film.
